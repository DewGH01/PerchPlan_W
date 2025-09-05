// civil3/backend/appointment.js
const express = require('express');
const db = require('../Config/db');
const router = express.Router();

// Removed: const { verifyToken } = require('./authController'); // No longer needed
// Removed: const authorizeRoles = (allowedRoles) => { ... }; // No longer needed

// CREATE: Add new appointment for users (UNPROTECTED)
// Now expects user_id to be sent in the request body from the frontend.
//router.post('/appointments', (req, res) => { // Middleware removed
    //const { contractor_name, customer_name, email, appointment_date, contact_number, user_id } = req.body; // <--- NEW: user_id expected from frontend

    // Validate required fields. user_id is now explicitly validated from body.
    //if (!contractor_name || !customer_name || !email || !appointment_date || user_id === undefined || user_id === null) {
       // return res.status(400).json({ message: 'Missing required appointment details including user ID.' });
   // }

    // SQL query to insert the new appointment into the database
    //const sql = `
      //  INSERT INTO appointments (contractor_name, customer_name, email, appointment_date, contact_number, user_id)
      //  VALUES (?, ?, ?, ?, ?, ?)
    //`;
    //db.query(sql, [contractor_name, customer_name, email, appointment_date, contact_number, user_id], (err, result) => {
       // if (err) {
         //   console.error('Error adding appointment:', err);
          //  return res.status(500).json({ message: 'Error adding appointment', error: err.message });
       // }
       // res.status(201).json({ message: 'Appointment added successfully', appointmentId: result.insertId });
   // });
//});


// ** View All Active Appointments (UNPROTECTED) **
router.get('/appointments', (req, res) => { // Middleware removed
    const sql = 'SELECT * FROM appointments WHERE status = 1 ORDER BY created_at DESC';

    db.query(sql, (err, results) => {
        if (err) {
            console.error('Error fetching appointments:', err);
            return res.status(500).json({ message: 'Error fetching appointments', error: err.message });
        }
        res.status(200).json(results);
    });
});

// ** Soft Delete Appointment (UNPROTECTED) **
router.put('/appointments/:id', (req, res) => { // Middleware removed
    const { id } = req.params;

    if (!id || isNaN(parseInt(id))) {
        return res.status(400).json({ message: 'Invalid appointment ID provided.' });
    }

    const sql = 'UPDATE appointments SET status = 0 WHERE id = ?';

    db.query(sql, [id], (err, result) => {
        if (err) {
            console.error('Error deleting appointment:', err);
            return res.status(500).json({ message: 'Error deleting appointment', error: err.message });
        }
        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Appointment not found or already deleted.' });
        }
        res.status(200).json({ message: 'Appointment deleted successfully (soft delete)' });
    });
});

module.exports = router;
