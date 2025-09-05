const express = require('express');
const multer = require('multer');
const path = require('path');
const db = require('../Config/db'); // Database connection

const router = express.Router();

// Set up file upload using multer
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/'); // Save images in 'uploads' folder
  },
  filename: (req, file, cb) => {
    const fileName = Date.now() + path.extname(file.originalname); // Unique filename
    cb(null, fileName);
  }
});

const upload = multer({ storage });

// Add New Contractor (POST)
router.post('/contractor', upload.single('picture'), (req, res) => {
  const { name, description, specialty, contact_number, email } = req.body;
  const picture = req.file ? req.file.path : ''; // Get the uploaded file's path

  // SQL query to insert a new contractor
  const sql = 'INSERT INTO contractors (name, picture, description, specialty, contact_number, email) VALUES (?, ?, ?, ?, ?, ?)';
  db.query(sql, [name, picture, description, specialty, contact_number, email], (err, result) => {
    if (err) {
      return res.status(500).json({ message: 'Error adding contractor' });
    }
    res.status(201).json({ message: 'Contractor added successfully' });
  });
});

// Get All Contractors (GET)
router.get('/contractors', (req, res) => {
  const sql = 'SELECT * FROM contractors ORDER BY created_at DESC';
  db.query(sql, (err, results) => {
    if (err) {
      return res.status(500).json({ message: 'Error fetching contractors' });
    }
    res.status(200).json(results);
  });
});

// Update Contractor (PUT)
router.put('/contractor/:id', upload.single('picture'), (req, res) => {
  const { id } = req.params;
  const { name, description, specialty, contact_number, email } = req.body;
  const picture = req.file ? req.file.path : req.body.picture; // Use uploaded picture or keep the existing one

  const sql = 'UPDATE contractors SET name = ?, picture = ?, description = ?, specialty = ?, contact_number = ?, email = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?';
  db.query(sql, [name, picture, description, specialty, contact_number, email, id], (err, result) => {
    if (err) {
      return res.status(500).json({ message: 'Error updating contractor' });
    }
    res.status(200).json({ message: 'Contractor updated successfully' });
  });
});

// Delete Contractor (DELETE)
router.delete('/contractor/:id', (req, res) => {
  const { id } = req.params;

  const sql = 'DELETE FROM contractors WHERE id = ?';
  db.query(sql, [id], (err, result) => {
    if (err) {
      return res.status(500).json({ message: 'Error deleting contractor' });
    }
    res.status(200).json({ message: 'Contractor deleted successfully' });
  });
});

module.exports = router;
