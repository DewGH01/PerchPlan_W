const db = require('../db');
const path = require('path');
const fs = require('fs/promises'); // Use fs.promises for async file operations

// Helper function to delete a file asynchronously
const deleteFile = async (filePath) => {
  try {
    await fs.unlink(filePath);
    console.log(`Successfully deleted file: ${filePath}`);
  } catch (err) {
    if (err.code === 'ENOENT') {
      console.warn(`File not found, could not delete: ${filePath}`);
    } else {
      console.error(`Error deleting file ${filePath}:`, err);
    }
  }
};

// Function to create a new material
const createMaterial = async (req, res) => {
  console.log('--- Inside createMaterial ---');
  console.log('req.body:', req.body);
  console.log('req.files:', req.files); // Check if express-fileupload populated req.files

  const { name, description, price, unit } = req.body;
  const pictureFile = req.files && req.files.picture ? req.files.picture : null;
  let picturePath = null; // Path to be stored in DB

  if (!name || !description || price === undefined || !unit) {
    if (pictureFile) {
      await deleteFile(pictureFile.tempFilePath); // Delete temp file if validation fails
    }
    return res.status(400).json({ message: 'Name, description, price, and unit are required.' });
  }

  // Basic price validation
  const parsedPrice = parseFloat(price);
  if (isNaN(parsedPrice) || parsedPrice < 0) {
    if (pictureFile) {
      await deleteFile(pictureFile.tempFilePath);
    }
    return res.status(400).json({ message: 'Price must be a valid non-negative number.' });
  }

  try {
    if (pictureFile) {
      const fileName = `${pictureFile.md5}${path.extname(pictureFile.name)}`;
      const uploadDir = path.join(__dirname, '../uploads'); // Ensure this matches your server.js static path
      const uploadPath = path.join(uploadDir, fileName);

      await fs.mkdir(uploadDir, { recursive: true }); // Ensure the uploads directory exists

      await pictureFile.mv(uploadPath); // Move the file from temp location
      picturePath = `/uploads/${fileName}`; // Store the public URL path
      console.log('File moved to:', uploadPath);
      console.log('Picture path to save in DB:', picturePath);
    }

    const [result] = await db.execute(
      'INSERT INTO materials (name, description, price, unit, picture, status) VALUES (?, ?, ?, ?, ?, 1)',
      [name, description, parsedPrice, unit, picturePath]
    );
    res.status(201).json({ message: 'Material added successfully', materialId: result.insertId });
  } catch (err) {
    console.error('Error in createMaterial:', err);
    if (pictureFile) {
      await deleteFile(pictureFile.tempFilePath); // Delete temp file on any DB error
    }
    res.status(500).json({ error: err.message });
  }
};

// Function to view all materials
const getAllMaterials = async (req, res) => {
  console.log('--- Inside getAllMaterials ---');
  try {
    const [materials] = await db.execute('SELECT * FROM materials ORDER BY name ASC');
    res.status(200).json(materials);
  } catch (err) {
    console.error('Error in getAllMaterials:', err);
    res.status(500).json({ error: err.message });
  }
};

// Function to view a single material by ID
const getMaterialById = async (req, res) => {
  console.log('--- Inside getMaterialById ---');
  const { id } = req.params;
  try {
    const [material] = await db.execute('SELECT * FROM materials WHERE id = ?', [id]);
    if (material.length === 0) {
      return res.status(404).json({ message: 'Material not found' });
    }
    res.status(200).json(material[0]);
  } catch (err) {
    console.error('Error in getMaterialById:', err);
    res.status(500).json({ error: err.message });
  }
};

// Function to update material details
const updateMaterial = async (req, res) => {
  console.log('--- Inside updateMaterial ---');
  console.log('req.params.id:', req.params.id);
  console.log('req.body:', req.body);
  console.log('req.files:', req.files);

  const { id } = req.params;
  const { name, description, price, unit, status } = req.body;

  const pictureFile = req.files && req.files.picture ? req.files.picture : null;
  let picturePathToSave = undefined; // Will be set if a new picture is uploaded

  // Validate status explicitly
  const parsedStatus = parseInt(status);
  if (status !== undefined && (isNaN(parsedStatus) || (parsedStatus !== 0 && parsedStatus !== 1))) {
    if (pictureFile) { await deleteFile(pictureFile.tempFilePath); }
    return res.status(400).json({ message: 'Status must be 0 (inactive) or 1 (active).' });
  }

  let updateFields = [];
  let queryParams = [];

  if (name !== undefined) {
    updateFields.push('name = ?');
    queryParams.push(name);
  }
  if (description !== undefined) {
    updateFields.push('description = ?');
    queryParams.push(description);
  }
  if (price !== undefined) {
    const parsedPrice = parseFloat(price);
    if (isNaN(parsedPrice) || parsedPrice < 0) {
      if (pictureFile) { await deleteFile(pictureFile.tempFilePath); }
      return res.status(400).json({ message: 'Price must be a valid non-negative number.' });
    }
    updateFields.push('price = ?');
    queryParams.push(parsedPrice);
  }
  if (unit !== undefined) {
    updateFields.push('unit = ?');
    queryParams.push(unit);
  }

  if (pictureFile) { // If a new picture is uploaded
    const fileName = `${pictureFile.md5}${path.extname(pictureFile.name)}`;
    const uploadDir = path.join(__dirname, '../uploads');
    const uploadPath = path.join(uploadDir, fileName);

    await fs.mkdir(uploadDir, { recursive: true }); // Ensure directory exists

    try {
      await pictureFile.mv(uploadPath);
      picturePathToSave = `/uploads/${fileName}`;
      updateFields.push('picture = ?');
      queryParams.push(picturePathToSave);
      console.log('New picture moved to:', uploadPath);

      // Optional: Delete old picture if it exists and a new one was uploaded
      const [oldMaterial] = await db.execute('SELECT picture FROM materials WHERE id = ?', [id]);
      if (oldMaterial.length > 0 && oldMaterial[0].picture) {
        const oldPictureFullPath = path.join(__dirname, '../', oldMaterial[0].picture);
        await deleteFile(oldPictureFullPath);
      }
    } catch (err) {
      console.error('Error moving uploaded file during update:', err);
      await deleteFile(pictureFile.tempFilePath); // Delete temp file if move fails
      return res.status(500).json({ message: 'Error processing picture upload for update.' });
    }
  }

  if (status !== undefined) {
    updateFields.push('status = ?');
    queryParams.push(parsedStatus); // Use the parsed integer status
  }

  if (updateFields.length === 0) {
    if (pictureFile) { await deleteFile(pictureFile.tempFilePath); }
    return res.status(400).json({ message: 'No fields provided for update.' });
  }

  const query = `UPDATE materials SET ${updateFields.join(', ')} WHERE id = ?`;
  queryParams.push(id);

  try {
    const [result] = await db.execute(query, queryParams);
    if (result.affectedRows === 0) {
      if (pictureFile) { await deleteFile(pictureFile.tempFilePath); }
      return res.status(404).json({ message: 'Material not found or no changes made' });
    }
    res.status(200).json({ message: 'Material updated successfully' });
  } catch (err) {
    console.error('Error in updateMaterial:', err);
    if (pictureFile) { await deleteFile(pictureFile.tempFilePath); }
    res.status(500).json({ error: err.message });
  }
};

// Function to soft delete a material (set status to 0)
const softDeleteMaterial = async (req, res) => {
  console.log('--- Inside softDeleteMaterial ---');
  const { id } = req.params;

  try {
    // Optional: Fetch picture path and delete the actual file from storage
    const [material] = await db.execute('SELECT picture FROM materials WHERE id = ?', [id]);
    if (material.length > 0 && material[0].picture) {
      const picturePath = path.join(__dirname, '../', material[0].picture);
      await deleteFile(picturePath); // Delete the actual file
    }

    const [result] = await db.execute('UPDATE materials SET status = 0 WHERE id = ?', [id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Material not found' });
    }
    res.status(200).json({ message: 'Material soft deleted (status set to 0) successfully' });
  } catch (err) {
    console.error('Error in softDeleteMaterial:', err);
    res.status(500).json({ error: err.message });
  }
};

module.exports = {
  createMaterial,
  getAllMaterials,
  getMaterialById,
  updateMaterial,
  softDeleteMaterial,
};
