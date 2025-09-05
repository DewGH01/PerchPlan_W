// backend/controllers/landListings.js
const express = require('express');
const multer = require('multer');
const path = require('path');
const db = require('../Config/db');

const router = express.Router();

// Setup multer for file upload
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/'); // Store in uploads/
  },
  filename: (req, file, cb) => {
    const fileName = Date.now() + path.extname(file.originalname);
    cb(null, fileName);
  }
});
const upload = multer({ storage });

// CREATE
router.post('/land', upload.single('picture'), (req, res) => {
  const { title, description, location, price, perches } = req.body;
  const picture = req.file ? req.file.path : '';
  const sql = `INSERT INTO land_listings (title, description, location, price, perches, picture) VALUES (?, ?, ?, ?, ?, ?)`;

  db.query(sql, [title, description, location, price, perches, picture], (err) => {
    if (err) return res.status(500).json({ message: 'Error adding land listing' });
    res.status(201).json({ message: 'Land listing added' });
  });
});

// READ
router.get('/lands', (req, res) => {
  db.query('SELECT * FROM land_listings ORDER BY created_at DESC', (err, results) => {
    if (err) return res.status(500).json({ message: 'Error fetching land listings' });
    res.status(200).json(results);
  });
});

// UPDATE
router.put('/land/:id', upload.single('picture'), (req, res) => {
  const { id } = req.params;
  const { title, description, location, price, perches } = req.body;
  const picture = req.file ? req.file.path : req.body.picture;

  const sql = `UPDATE land_listings SET title=?, description=?, location=?, price=?, perches=?, picture=?, updated_at=CURRENT_TIMESTAMP WHERE id=?`;
  db.query(sql, [title, description, location, price, perches, picture, id], (err) => {
    if (err) return res.status(500).json({ message: 'Error updating land listing' });
    res.status(200).json({ message: 'Land listing updated' });
  });
});

// DELETE
router.delete('/land/:id', (req, res) => {
  const { id } = req.params;
  db.query('DELETE FROM land_listings WHERE id=?', [id], (err) => {
    if (err) return res.status(500).json({ message: 'Error deleting land listing' });
    res.status(200).json({ message: 'Land listing deleted' });
  });
});

module.exports = router;
