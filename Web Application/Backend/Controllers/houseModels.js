const express = require('express');
const multer = require('multer');
const path = require('path');
const db = require('../Config/db');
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

// Add New House Model (POST)
router.post('/house-model', upload.single('picture'), (req, res) => {
  const { name, description, perch, price } = req.body;
  const picture = req.file ? req.file.path : ''; // Get the uploaded file's path

  // SQL query to insert a new house model
  const sql = 'INSERT INTO house_models (name, picture, description, perch, price) VALUES (?, ?, ?, ?, ?)';
  db.query(sql, [name, picture, description, perch, price], (err, result) => {
    if (err) {
      return res.status(500).json({ message: 'Error adding house model' });
    }
    res.status(201).json({ message: 'House model added successfully' });
  });
});

// Get All House Models (GET)
router.get('/house-models', (req, res) => {
  const sql = 'SELECT * FROM house_models ORDER BY created_at DESC';
  db.query(sql, (err, results) => {
    if (err) {
      return res.status(500).json({ message: 'Error fetching house models' });
    }
    res.status(200).json(results);
  });
});

// Update House Model (PUT)
router.put('/house-model/:id', upload.single('picture'), (req, res) => {
  const { id } = req.params;
  const { name, description, perch, price } = req.body;
  const picture = req.file ? req.file.path : req.body.picture; // Use uploaded picture or keep the existing one

  const sql = 'UPDATE house_models SET name = ?, picture = ?, description = ?, perch = ?, price = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?';
  db.query(sql, [name, picture, description, perch, price, id], (err, result) => {
    if (err) {
      return res.status(500).json({ message: 'Error updating house model' });
    }
    res.status(200).json({ message: 'House model updated successfully' });
  });
});

// Delete House Model (DELETE)
router.delete('/house-model/:id', (req, res) => {
  const { id } = req.params;

  const sql = 'DELETE FROM house_models WHERE id = ?';
  db.query(sql, [id], (err, result) => {
    if (err) {
      return res.status(500).json({ message: 'Error deleting house model' });
    }
    res.status(200).json({ message: 'House model deleted successfully' });
  });
});

module.exports = router;
