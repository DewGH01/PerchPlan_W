// civil3/backend/Controllers/predictionController.js
const express = require('express');
const router = express.Router(); // Create an Express Router
const axios = require('axios');
const db = require('../Config/db'); // Import  MySQL connection pool
// Removed: require('dotenv').config(); // No longer loading environment variables

const { verifyToken } = require('./authController');

// --- IMPORTANT: Hardcode the Python ML service URL ---
const PYTHON_ML_SERVICE_URL = 'http://localhost:5001/predict';

// Define the route for making house price predictions directly within the controller
router.post('/predict', verifyToken, async (req, res) => {
    // Extract user_id from the token payload, which is attached to req.user by verifyToken middleware
    const user_id = req.user.id; // This is the ID of the currently logged-in user

    const { perches, bedrooms, location } = req.body;

    // Basic input validation
    if (perches === undefined || bedrooms === undefined || !location) {
        return res.status(400).json({ error: 'Missing required fields: perches, bedrooms, and location.' });
    }
    if (isNaN(parseFloat(perches)) || isNaN(parseInt(bedrooms))) {
        return res.status(400).json({ error: 'Invalid input types: perches must be a number, bedrooms an integer.' });
    }

    try {
        // 1. Call the Python ML Prediction Service
        const pythonResponse = await axios.post(PYTHON_ML_SERVICE_URL, {
            perches: parseFloat(perches),
            bedrooms: parseInt(bedrooms),
            location: location
        });

        const predictedPrice = pythonResponse.data.predicted_price;

        // 2. Save the prediction to MySQL database
        const insertQuery = `
            INSERT INTO predictions (perches, bedrooms, location, predicted_price, user_id)
            VALUES (?, ?, ?, ?,?)
        `;
        await db.execute(insertQuery, [perches, bedrooms, location, predictedPrice, user_id]);
        console.log('Prediction saved to database successfully.');

        // 3. Send the predicted price back to the frontend
        res.json({ predicted_price: predictedPrice });

    } catch (error) {
        console.error('Error during prediction process:', error.message);
        if (error.response) {
            // Error from Python ML service
            console.error('Python ML Service Error Response:', error.response.data);
            return res.status(error.response.status).json({
                error: `ML Service Error: ${error.response.data.error || 'Unknown error'}`
            });
        } else if (error.request) {
            // Request made but no response received (e.g., Python service not running)
            return res.status(503).json({ error: 'Prediction service is currently unavailable. Please try again later.' });
        } else {
            // Other errors (e.g., database error, Axios setup error)
            return res.status(500).json({ error: 'An unexpected server error occurred during prediction.' });
        }
    }
});

// --- NEW ROUTE: Get all predictions from the database using CALLBACKS ---
router.get('/view', (req, res) => { // This route is now callback-based
    const query = 'SELECT * FROM predictions ORDER BY prediction_date DESC';
    console.log('Executing query:', query);

    db.query(query, (err, results) => {
        if (err) {
            console.error('Error fetching predictions from database:', err.message);
            console.error('Full error object:', err);
            return res.status(500).json({ error: 'Failed to retrieve predictions from the database.' });
        }
        console.log('Raw results from db.query:', results);
        console.log('Is results an array?', Array.isArray(results));
        console.log('Length of results:', results ? results.length : 'N/A');
        res.json(results);
    });
});

module.exports = router; // Export the router instance
