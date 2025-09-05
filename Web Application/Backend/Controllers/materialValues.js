const express = require('express');
const db = require('../Config/db');
const router = express.Router();

// CREATE: Add new material values for Admin
router.post('/material-values', (req, res) => {
  const { house_type, bedrooms, perches, cement_quantity, sand_quantity, steel_quantity, cement_price, sand_price, steel_price } = req.body;

  // Check if the house type already exists in the table
  const checkSql = 'SELECT * FROM materials_estimation WHERE house_type = ?';
  db.query(checkSql, [house_type], (err, results) => {
    if (err) {
      return res.status(500).json({ message: 'Error checking if house type exists', error: err });
    }

    if (results.length > 0) {
      return res.status(400).json({ message: 'House type already exists in the database' });
    }

    // Calculate total price based on material quantities and prices
    const total_price = (cement_quantity * cement_price) + (sand_quantity * sand_price) + (steel_quantity * steel_price);

    // SQL query to insert the material values for the new house type
    const sql = `
      INSERT INTO materials_estimation (house_type, bedrooms, perches, cement_quantity, sand_quantity, steel_quantity, cement_price, sand_price, steel_price, total_price)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    db.query(sql, [house_type, bedrooms, perches, cement_quantity, sand_quantity, steel_quantity, cement_price, sand_price, steel_price, total_price], (err, result) => {
      if (err) {
        return res.status(500).json({ message: 'Error adding material values', error: err });
      }

      res.status(201).json({ message: 'Material values added successfully' });
    });
  });
});

module.exports = router;
