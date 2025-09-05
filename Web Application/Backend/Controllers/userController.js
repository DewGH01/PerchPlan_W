// backend/Controllers/userController.js
const bcrypt = require('bcryptjs');
const db = require('../Config/db'); // Path to db.js

// Function to add a user
const addUser = (req, res) => {
  const { username, password, email, role } = req.body;

  // Hash the password using bcryptjs
  bcrypt.hash(password, 10, (err, hashedPassword) => {
    if (err) {
      return res.status(500).json({ message: 'Error hashing password' });
    }

    // Insert the new user into the database
    const query = 'INSERT INTO users (username, password, email, role) VALUES (?, ?, ?, ?)';
    db.query(query, [username, hashedPassword, email, role], (err, result) => {
      if (err) {
        return res.status(500).json({ message: 'Error inserting user into database', error: err });
      }
      return res.status(200).json({ message: 'User added successfully', userId: result.insertId });
    });
  });
};

// Function to get all users
const getAllUsers = (req, res) => {
  const query = 'SELECT id, username, email, role FROM users';
  db.query(query, (err, results) => {
    if (err) {
      return res.status(500).json({ message: 'Error fetching users', error: err });
    }
    res.status(200).json(results);
  });
};

// --- NEW FUNCTION: Function to update a user ---
const updateUser = (req, res) => {
    const { id } = req.params; // Get user ID from URL parameters
    const { username, email, role, password } = req.body; // New data from request body

    let hashedPassword = null;

    // Build the query dynamically based on provided fields
    let queryFields = [];
    let queryValues = [];

    if (username) {
        queryFields.push('username = ?');
        queryValues.push(username);
    }
    if (email) {
        queryFields.push('email = ?');
        queryValues.push(email);
    }
    if (role) {
        queryFields.push('role = ?');
        queryValues.push(role);
    }

    // Handle password update if provided
    if (password) {
        // Hash the new password
        bcrypt.hash(password, 10, (err, hash) => {
            if (err) {
                console.error('Error hashing new password:', err);
                return res.status(500).json({ message: 'Error hashing new password' });
            }
            hashedPassword = hash;
            queryFields.push('password = ?');
            queryValues.push(hashedPassword);

            // Now execute the update query after password hashing
            const updateQuery = `UPDATE users SET ${queryFields.join(', ')} WHERE id = ?`;
            queryValues.push(id); // Add user ID to the end for the WHERE clause

            db.query(updateQuery, queryValues, (err, result) => {
                if (err) {
                    console.error('Error updating user in database (with password):', err);
                    return res.status(500).json({ message: 'Error updating user', error: err.message });
                }
                if (result.affectedRows === 0) {
                    return res.status(404).json({ message: 'User not found' });
                }
                return res.status(200).json({ message: 'User updated successfully' });
            });
        });
    } else {
        // Execute the update query WITHOUT password hashing
        if (queryFields.length === 0) {
            return res.status(400).json({ message: 'No fields provided for update.' });
        }
        const updateQuery = `UPDATE users SET ${queryFields.join(', ')} WHERE id = ?`;
        queryValues.push(id); // Add user ID to the end for the WHERE clause

        db.query(updateQuery, queryValues, (err, result) => {
            if (err) {
                console.error('Error updating user in database (without password):', err);
                return res.status(500).json({ message: 'Error updating user', error: err.message });
            }
            if (result.affectedRows === 0) {
                return res.status(404).json({ message: 'User not found' });
            }
            return res.status(200).json({ message: 'User updated successfully' });
        });
    }
};

module.exports = { addUser, getAllUsers, updateUser };
