const express = require('express');
const db = require('../Config/db');
const router = express.Router();

// CREATE: Add new material estimation (for admin)
router.post('/material-estimation', (req, res) => {
  const { house_type, bedrooms, perches } = req.body;

  // Fetch house type details from the database
  const sql = 'SELECT * FROM materials_estimation WHERE house_type = ? AND status = 1';
  db.query(sql, [house_type], (err, results) => {
    if (err) {
      return res.status(500).json({ message: 'Error fetching house type details', error: err });
    }

    if (results.length === 0) {
      return res.status(404).json({ message: 'House type not found' });
    }

    const houseData = results[0];

     
    // Calculate material quantities based on perches and bedrooms
    const cement_quantity = houseData.cement_quantity * perches;
    const sand_quantity = houseData.sand_quantity * perches;
    const steel_quantity = houseData.steel_quantity * perches;

    // Calculate the price based on the price per unit of material
    const cement_price = houseData.cement_price * cement_quantity;
    const sand_price = houseData.sand_price * sand_quantity;
    const steel_price = houseData.steel_price * steel_quantity;

    // Calculate the total price
    const total_price = cement_price + sand_price + steel_price;

    // Generate the response object to be sent to the frontend
    const report = {
      house_type: houseData.house_type,
      bedrooms,
      perches,
      cement_quantity,
      sand_quantity,
      steel_quantity,
      cement_price,
      sand_price,
      steel_price,
      total_price,
    };

    // Send back the calculated data to the frontend
    res.status(200).json({ message: 'Material estimation generated successfully', report });
  });
});

// READ: Get all material estimations (Admin only)
router.get('/material-estimations', (req, res) => {
  const sql = 'SELECT * FROM materials_estimation WHERE status = 1 ORDER BY created_at DESC';
  db.query(sql, (err, results) => {
    if (err) {
      return res.status(500).json({ message: 'Error fetching material estimations', error: err });
    }
    res.status(200).json(results);
  });
});

// UPDATE: Update material estimation record (Admin only)
router.put('/material-estimation/:id', (req, res) => {
  const { id } = req.params;
  const { house_type, bedrooms, perches, cement_quantity, sand_quantity, steel_quantity, cement_price, sand_price, steel_price } = req.body;

  // Calculate total price again
  const total_price = (cement_quantity * cement_price) + (sand_quantity * sand_price) + (steel_quantity * steel_price);

  const sql = 'UPDATE materials_estimation SET house_type = ?, bedrooms = ?, perches = ?, cement_quantity = ?, sand_quantity = ?, steel_quantity = ?, cement_price = ?, sand_price = ?, steel_price = ?, total_price = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?';
  db.query(sql, [house_type, bedrooms, perches, cement_quantity, sand_quantity, steel_quantity, cement_price, sand_price, steel_price, total_price, id], (err, result) => {
    if (err) {
      return res.status(500).json({ message: 'Error updating material estimation', error: err });
    }
    res.status(200).json({ message: 'Material estimation updated successfully' });
  });
});

// DELETE: Soft delete material estimation (set status to 0) (Admin only)
router.delete('/material-estimation/:id', (req, res) => {
  const { id } = req.params;

  const sql = 'UPDATE materials_estimation SET status = 0 WHERE id = ?';
  db.query(sql, [id], (err, result) => {
    if (err) {
      return res.status(500).json({ message: 'Error deleting material estimation', error: err });
    }
    res.status(200).json({ message: 'Material estimation deleted successfully (soft delete)' });
  });
});

// Fetch available house types from the database
router.get('/house-types', (req, res) => {
  const sql = 'SELECT DISTINCT house_type FROM materials_estimation WHERE status = 1';
  db.query(sql, (err, results) => {
    if (err) {
      return res.status(500).json({ message: 'Error fetching house types', error: err });
    }
    res.status(200).json(results); // Send the list of house types
  });
});

module.exports = router;
