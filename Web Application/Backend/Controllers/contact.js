const express = require('express');
const db = require('../Config/db'); // MySQL connection from db.js
const router = express.Router();

// Handle Contact Us form submission (Insert Query)
router.post('/contact', (req, res) => {
  const { name, email, subject, message } = req.body;

  // Validate required fields
  if (!name || !email || !subject || !message) {
    return res.status(400).json({ message: 'All fields are required' });
  }

  // SQL Query to insert contact form data into the database
  const sql = 'INSERT INTO contact_us (name, email, subject, message) VALUES (?, ?, ?, ?)';
  db.query(sql, [name, email, subject, message], (err, result) => {
    if (err) {
      return res.status(500).json({ message: 'Error saving contact message' });
    }

    res.status(201).json({ message: 'Contact message submitted successfully' });
  });
});

// View All Contact Submissions (Admin Only) - SELECT Query
router.get('/contacts', (req, res) => {
  const sql = 'SELECT * FROM contact_us ORDER BY created_at DESC'; // Fetch all messages, ordered by date
  db.query(sql, (err, results) => {
    if (err) {
      return res.status(500).json({ message: 'Error fetching contact submissions' });
    }

    res.status(200).json(results);
  });
});

// View a Single Contact Submission by ID (Admin Only) - SELECT Query
router.get('/contact/:id', (req, res) => {
  const { id } = req.params;

  // SQL Query to fetch a single contact submission by ID
  const sql = 'SELECT * FROM contact_us WHERE id = ?';
  db.query(sql, [id], (err, results) => {
    if (err || results.length === 0) {
      return res.status(404).json({ message: 'Contact message not found' });
    }

    res.status(200).json(results[0]);
  });
});

// Delete a Contact Submission (Admin Only) - DELETE Query
router.delete('/contact/:id', (req, res) => {
  const { id } = req.params;

  // SQL Query to delete the contact submission by ID
  const sql = 'DELETE FROM contact_us WHERE id = ?';
  db.query(sql, [id], (err, result) => {
    if (err) {
      return res.status(500).json({ message: 'Error deleting contact message' });
    }

    res.status(200).json({ message: 'Contact message deleted successfully' });
  });
});

// Update Submission Status (Optional, for Admin use) - UPDATE Query
router.post('/contact/:id/status', (req, res) => {
  const { id } = req.params;
  const { status } = req.body; // E.g., 'resolved', 'pending', etc.

  if (!status) {
    return res.status(400).json({ message: 'Status is required' });
  }

  // SQL Query to update the status of the contact message
  const sql = 'UPDATE contact_us SET status = ? WHERE id = ?';
  db.query(sql, [status, id], (err, result) => {
    if (err) {
      return res.status(500).json({ message: 'Error updating contact message status' });
    }

    res.status(200).json({ message: 'Contact message status updated successfully' });
  });
});

module.exports = router;
