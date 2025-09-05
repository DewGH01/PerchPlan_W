// civil3/backend/appointment.js
const express = require('express');
const db = require('../Config/db');
const router = express.Router();

// --- IMPORTANT: Import verifyToken from authController.js ---

// and exports 'verifyToken' as part of an object (e.g., module.exports = { router, verifyToken };)
const { verifyToken } = require('./authController'); 

// CREATE: Add new appointment for users
// Apply the verifyToken middleware to this route.
// This ensures only authenticated users can create appointments,
// and their user ID will be available in req.user.id.
router.post('/appointments', verifyToken, (req, res) => {
    // Extract user_id from the token payload, which is attached to req.user by verifyToken middleware
    const user_id = req.user.id; // This is the ID of the currently logged-in user

    const { contractor_name, customer_name, email, appointment_date, contact_number } = req.body;

    // Validate required fields. user_id is implicitly validated by verifyToken passing.
    if (!contractor_name || !customer_name || !email || !appointment_date) {
        return res.status(400).json({ message: 'Missing required appointment details.' });
    }

    // SQL query to insert the new appointment into the database
    // Now includes the user_id column
    const sql = `
        INSERT INTO appointments (contractor_name, customer_name, email, appointment_date, contact_number, user_id)
        VALUES (?, ?, ?, ?, ?, ?)
    `;
    db.query(sql, [contractor_name, customer_name, email, appointment_date, contact_number, user_id], (err, result) => {
        if (err) {
            console.error('Error adding appointment:', err); // Log the full error for debugging
            return res.status(500).json({ message: 'Error adding appointment', error: err.message });
        }
        res.status(201).json({ message: 'Appointment added successfully', appointmentId: result.insertId });
    });
});

module.exports = router;
