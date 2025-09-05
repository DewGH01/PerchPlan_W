// houseplanController.js
const express = require('express');
const router = express.Router();
const multer = require('multer'); // For handling file uploads
const path = require('path'); // For working with file paths
const fs = require('fs'); // Use 'fs' for callback-based file system ops for consistency
const pool = require('../Config/db'); 

// --- Multer Setup for Image Upload ---
const uploadsDir = path.join(__dirname, '..', 'uploads'); // Path to the uploads folder (e.g., backend/uploads)

// In production, async fs.mkdir is generally preferred.
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
    console.log('Uploads directory created.');
} else {
    console.log('Uploads directory exists.');
}

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadsDir); // Save images in the 'uploads' folder
    },
    filename: (req, file, cb) => {
        // Create a unique filename using timestamp and original extension
        const fileName = Date.now() + path.extname(file.originalname);
        cb(null, fileName);
    }
});

const upload = multer({
    storage: storage,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB file size limit
    fileFilter: (req, file, cb) => {
        // Allow only image files (JPEG, JPG, PNG, GIF)
        const filetypes = /jpeg|jpg|png|gif/;
        const mimetype = filetypes.test(file.mimetype);
        const extname = filetypes.test(path.extname(file.originalname).toLowerCase());

        if (mimetype && extname) {
            return cb(null, true);
        } else {
            // Pass an error to multer to handle in middleware
            cb(new multer.MulterError('LIMIT_UNEXPECTED_FILE', 'Only images (JPEG, JPG, PNG, GIF) are allowed!'));
        }
    }
});

// Helper function to execute database queries with proper connection handling (using callbacks)
// This converts the callback style to a Promise for easier async/await usage in routes
function promisifyQuery(sql, params) {
    return new Promise((resolve, reject) => {
        pool.getConnection((err, connection) => {
            if (err) {
                console.error('Error getting database connection:', err);
                return reject(err);
            }
            // Use connection.query for prepared statements with placeholders '?'
            connection.query(sql, params, (queryErr, results) => {
                connection.release(); // Always release the connection back to the pool
                if (queryErr) {
                    console.error('Error executing query:', queryErr);
                    return reject(queryErr);
                }
                resolve(results);
            });
        });
    });
}

// Helper function for callback-based file deletion (for robustness)
function deleteFileCallback(filePath) {
    fs.unlink(filePath, (err) => {
        if (err) console.error(`Error deleting file ${filePath}:`, err);
        else console.log(`Deleted file: ${filePath}`);
    });
}

// --- API Endpoints for House Plans ---

// POST /api/house-plans: Add a new house plan with an image
router.post('/', upload.single('plan_image'), async (req, res, next) => {
    const {
        name, description, num_bedrooms, num_bathrooms, num_kitchens, num_floors, perches,
        living_room, dining_room, entry, garage, laundry_room, options
    } = req.body;

    const plan_image_url = req.file ? `/uploads/${req.file.filename}` : null;

    // Validate essential fields: name and a successfully uploaded image
    if (!name || !plan_image_url) {
        if (req.file) { // If a file was uploaded but validation failed, delete it
            deleteFileCallback(req.file.path);
        }
        return res.status(400).json({ message: 'Name and a plan image are required.' });
    }

    try {
        const sql = `
            INSERT INTO house_plans (
                name, description, plan_image_url, num_bedrooms, num_bathrooms,
                num_kitchens, num_floors, perches, living_room, dining_room,
                entry, garage, laundry_room, options
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `;
        const params = [
            name,
            description,
            plan_image_url, // This is the image path/URL string
            num_bedrooms ? parseInt(num_bedrooms) : null,
            num_bathrooms ? parseInt(num_bathrooms) : null,
            num_kitchens ? parseInt(num_kitchens) : null,
            num_floors ? parseInt(num_floors) : null,
            perches ? parseFloat(perches) : null,
            // Convert 'true'/'false' strings from frontend to MySQL BOOLEAN (1 or 0)
            living_room === 'true' ? 1 : 0,
            dining_room === 'true' ? 1 : 0,
            entry === 'true' ? 1 : 0,
            garage === 'true' ? 1 : 0,
            laundry_room === 'true' ? 1 : 0,
            options ? JSON.stringify(options.split(',')) : null // Store options as JSON string array
        ];

        const results = await promisifyQuery(sql, params); // Use promisified query
        res.status(201).json({
            message: 'House plan added successfully!',
            id: results.insertId,
            plan: { ...req.body, plan_image_url } // Return full data including image URL
        });
    } catch (error) {
        console.error('Error adding house plan to database:', error);
        if (req.file) { // If a database error occurs, delete the uploaded file
            deleteFileCallback(req.file.path);
        }
        res.status(500).json({ message: 'Error adding house plan', error: error.message });
    }
});

// GET /api/house-plans: Get all saved house plans with filtering capabilities
router.get('/', async (req, res) => {
    const {
        bedrooms, bathrooms, kitchens, floors, min_perches, max_perches,
        living_room, dining_room, entry, garage, laundry_room,
        walk_in, balcony, closet, search
    } = req.query;

    let sql = 'SELECT * FROM house_plans WHERE 1=1';
    const params = [];

    // Numeric filters
    if (bedrooms) { sql += ' AND num_bedrooms = ?'; params.push(bedrooms); }
    if (bathrooms) { sql += ' AND num_bathrooms = ?'; params.push(bathrooms); }
    if (kitchens) { sql += ' AND num_kitchens = ?'; params.push(kitchens); }
    if (floors) { sql += ' AND num_floors = ?'; params.push(floors); }
    if (min_perches) { sql += ' AND perches >= ?'; params.push(min_perches); }
    if (max_perches) { sql += ' AND perches <= ?'; params.push(max_perches); }

    // Boolean filters (check for 'true' string from frontend, convert to MySQL boolean 1)
    if (living_room === 'true') { sql += ' AND living_room = 1'; }
    if (dining_room === 'true') { sql += ' AND dining_room = 1'; }
    if (entry === 'true') { sql += ' AND entry = 1'; }
    if (garage === 'true') { sql += ' AND garage = 1'; }
    if (laundry_room === 'true') { sql += ' AND laundry_room = 1'; }

    // Options (walk-in, balcony, closet) - check if JSON string contains the option
    if (walk_in === 'true') { sql += ' AND JSON_CONTAINS(options, \'["walk in"]\')'; }
    if (balcony === 'true') { sql += ' AND JSON_CONTAINS(options, \'["balcony"]\')'; }
    if (closet === 'true') { sql += ' AND JSON_CONTAINS(options, \'["closet"]\')'; }
    
    // Text search (case-insensitive partial match on name or description)
    if (search) {
        sql += ' AND (name LIKE ? OR description LIKE ?)';
        params.push(`%${search}%`, `%${search}%`);
    }

    sql += ' ORDER BY created_at DESC';

    try {
        const rows = await promisifyQuery(sql, params);
        // Parse the 'options' JSON string back into an array for frontend display
        const parsedRows = rows.map(row => ({
            ...row,
            options: row.options ? JSON.parse(row.options) : []
        }));
        res.status(200).json(parsedRows);
    } catch (error) {
        console.error('Error fetching house plans with filters:', error);
        res.status(500).json({ message: 'Error fetching house plans', error: error.message });
    }
});

// GET /api/house-plans/:id: Get a single house plan by ID
router.get('/:id', async (req, res) => {
    const { id } = req.params;
    try {
        const sql = 'SELECT * FROM house_plans WHERE id = ?';
        const rows = await promisifyQuery(sql, [id]);

        if (rows.length === 0) {
            return res.status(404).json({ message: 'House plan not found.' });
        }
        const plan = rows[0];
        plan.options = plan.options ? JSON.parse(plan.options) : []; // Parse JSON string
        res.status(200).json(plan);
    } catch (error) {
        console.error(`Error fetching house plan with ID ${id}:`, error);
        res.status(500).json({ message: 'Error fetching house plan', error: error.message });
    }
});

// PUT /api/house-plans/:id: Update a house plan
router.put('/:id', upload.single('plan_image'), async (req, res) => {
    const { id } = req.params;
    const {
        name, description, num_bedrooms, num_bathrooms, num_kitchens, num_floors, perches,
        living_room, dining_room, entry, garage, laundry_room, options,
        existing_image_url // Frontend sends this if image is not changed
    } = req.body;

    let plan_image_url = existing_image_url; // Default to existing image if no new file uploaded

    // Check if a new file was uploaded
    if (req.file) {
        plan_image_url = `/uploads/${req.file.filename}`;
        // Delete the old image file if it exists and is an uploaded file path
        if (existing_image_url && existing_image_url.startsWith('/uploads/')) {
            const oldImagePath = path.join(uploadsDir, path.basename(existing_image_url));
            deleteFileCallback(oldImagePath); // Use callback-based delete
        }
    }

    // Validate essential fields: name and a plan image URL must exist
    if (!name || !plan_image_url) {
        if (req.file) { // If a new file was uploaded but validation failed, delete it
            deleteFileCallback(req.file.path);
        }
        return res.status(400).json({ message: 'Name and a plan image are required.' });
    }

    try {
        const sql = `
            UPDATE house_plans SET
                name = ?, description = ?, plan_image_url = ?, num_bedrooms = ?, num_bathrooms = ?,
                num_kitchens = ?, num_floors = ?, perches = ?, living_room = ?, dining_room = ?,
                entry = ?, garage = ?, laundry_room = ?, options = ?
            WHERE id = ?
        `;
        const params = [
            name,
            description,
            plan_image_url,
            parseInt(num_bedrooms) || null,
            parseInt(num_bathrooms) || null,
            parseInt(num_kitchens) || null,
            parseInt(num_floors) || null,
            parseFloat(perches) || null,
            living_room === 'true' ? 1 : 0,
            dining_room === 'true' ? 1 : 0,
            entry === 'true' ? 1 : 0,
            garage === 'true' ? 1 : 0,
            laundry_room === 'true' ? 1 : 0,
            options ? JSON.stringify(options.split(',')) : null, // Handle options as JSON
            id
        ];

        const results = await promisifyQuery(sql, params);

        if (results.affectedRows === 0) {
            if (req.file) { // If the record wasn't found, delete any newly uploaded file
                deleteFileCallback(req.file.path);
            }
            return res.status(404).json({ message: 'House plan not found for update.' });
        }
        res.status(200).json({
            message: 'House plan updated successfully!',
            plan: { ...req.body, id, plan_image_url } // Return updated data
        });
    } catch (error) {
        console.error(`Error updating house plan with ID ${id}:`, error);
        if (req.file) { // If a new file was uploaded but a DB error occurred, delete it
            deleteFileCallback(req.file.path);
        }
        res.status(500).json({ message: 'Error updating house plan', error: error.message });
    }
});

// DELETE /api/house-plans/:id: Delete a house plan and its associated image file
router.delete('/:id', async (req, res) => {
    const { id } = req.params;

    try {
        // First, get the image URL to delete the file from disk
        const rows = await promisifyQuery('SELECT plan_image_url FROM house_plans WHERE id = ?', [id]);
        if (rows.length === 0) {
            return res.status(404).json({ message: 'House plan not found.' });
        }
        const imageUrlToDelete = rows[0].plan_image_url;

        // Then, delete the record from the database
        const results = await promisifyQuery('DELETE FROM house_plans WHERE id = ?', [id]);

        if (results.affectedRows === 0) {
            return res.status(404).json({ message: 'House plan not found for deletion.' });
        }

        // Finally, delete the image file from the 'uploads' folder
        if (imageUrlToDelete && imageUrlToDelete.startsWith('/uploads/')) {
            const imagePath = path.join(uploadsDir, path.basename(imageUrlToDelete)); // Get just filename
            deleteFileCallback(imagePath); // Use callback-based delete
        }

        res.status(200).json({ message: 'House plan deleted successfully!' });
    } catch (error) {
        console.error(`Error deleting house plan with ID ${id}:`, error);
        res.status(500).json({ message: 'Error deleting house plan', error: error.message });
    }
});

module.exports = router;
