const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../Config/db'); 

const router = express.Router();

// --- Middleware to verify JWT token ---
const verifyToken = (req, res, next) => {
    // Get token from header
    const token = req.header(''); // Common header name for JWT

    // Check if no token
    if (!token) {
        return res.status(401).json({ message: 'No token, authorization denied' });
    }

    // Verify token
    try {
        const decoded = jwt.verify(token, ''); 
        req.user = decoded; // Attach decoded user (id, role) to the request object
        next(); // Proceed to the next middleware/route handler
    } catch (err) {
        res.status(401).json({ message: 'Token is not valid' });
    }
};

// Signup Function (POST /signup)
const signupUser = (req, res) => {
    const { username, email, password, role } = req.body;

    // Check if email already exists
    const queryCheckEmail = 'SELECT * FROM users WHERE email = ?';
    db.query(queryCheckEmail, [email], (err, results) => {
        if (err) return res.status(500).json({ message: 'Database error', error: err });

        if (results.length > 0) {
            return res.status(400).json({ message: 'Email already exists' });
        }

        // Hash password before storing it
        bcrypt.hash(password, 10, (err, hashedPassword) => {
            if (err) return res.status(500).json({ message: 'Error hashing password', error: err });

            // Insert the user into the database
            const queryInsertUser = 'INSERT INTO users (username, email, password, role) VALUES (?, ?, ?, ?)';
            db.query(queryInsertUser, [username, email, hashedPassword, role], (err, results) => {
                if (err) return res.status(500).json({ message: 'Error inserting user', error: err });

                res.status(201).json({ message: 'User created successfully' });
            });
        });
    });
};

// Login Function (POST /login)
const loginUser = (req, res) => {
    const { email, password } = req.body;

    // Fetch user by email
    const query = 'SELECT * FROM users WHERE email = ?';
    db.query(query, [email], (err, results) => {
        if (err) return res.status(500).json({ message: 'Database error', error: err });

        if (results.length === 0) {
            return res.status(404).json({ message: 'User not found' });
        }

        const user = results[0];

        // Compare the password
        bcrypt.compare(password, user.password, (err, isMatch) => {
            if (err) return res.status(500).json({ message: 'Error comparing passwords', error: err });

            if (!isMatch) {
                return res.status(401).json({ message: 'Invalid password' });
            }

            // Generate JWT token
            const token = jwt.sign(
                { id: user.id, role: user.role }, // Payload: user ID and role
                'your_jwt_secret', // Your JWT secret key
                { expiresIn: '1h' } // Token expires in 1 hour
            );

            res.status(200).json({
                message: 'Login successful',
                token,
                role: user.role,
                id: user.id, // <--- NEW: Send the user's ID
            });
        });
    });
};

// --- Get User Profile by ID ---
router.get('/profile', verifyToken, (req, res) => {
    // req.user.id is available thanks to the verifyToken middleware
    const userId = req.user.id;

    const query = 'SELECT id, username, email, role FROM users WHERE id = ?';
    db.query(query, [userId], (err, results) => {
        if (err) {
            console.error('Error fetching user profile:', err);
            return res.status(500).json({ message: 'Database error fetching profile', error: err });
        }
        if (results.length === 0) {
            return res.status(404).json({ message: 'User profile not found' });
        }
        res.status(200).json(results[0]); // Send back the user's profile data
    });
});


// Define routes for signup and login
router.post('/signup', signupUser);
router.post('/login', loginUser);

module.exports = {
    router,
    verifyToken
};
