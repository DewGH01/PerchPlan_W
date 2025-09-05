const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../db'); // Assuming MySQL connection is set up here

// User registration function (Create)
const registerUser = async (req, res) => {
  const { name, email, password, role } = req.body;

  try {
    // Check if user already exists
    const [existingUser] = await db.execute('SELECT * FROM users WHERE email = ?', [email]);
    if (existingUser.length > 0) {
      return res.status(400).json({ message: 'Email already exists' });
    }

    // Hash the password before saving to the database
    const hashedPassword = await bcrypt.hash(password, 10);

    // Insert new user into the database
    const [result] = await db.execute(
      'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
      [name, email, hashedPassword, role]
    );

    res.status(201).json({ message: 'User registered successfully', userId: result.insertId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// User login function (Generate JWT Token)
const loginUser = async (req, res) => {
  const { email, password } = req.body;

  try {
    // Find user by email
    const [user] = await db.execute('SELECT * FROM users WHERE email = ?', [email]);
    if (user.length === 0) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    // Compare hashed password
    const validPassword = await bcrypt.compare(password, user[0].password);
    if (!validPassword) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    // Generate JWT token with role and user id
    const token = jwt.sign({ id: user[0].id, role: user[0].role }, '', { expiresIn: '1h' });

    // Respond with the token and role
    res.status(200).json({
      message: 'Logged in successfully',
      token: token,
      role: user[0].role, // Send the user role to frontend
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Middleware for checking user token
const verifyToken = (req, res, next) => {
  // Get token from the Authorization header (Bearer TOKEN)
  const authHeader = req.header('Authorization');
  if (!authHeader) return res.status(401).json({ message: 'Access Denied: No token provided' });

  const token = authHeader.split(' ')[1]; // Extract the token part after 'Bearer '
  if (!token) return res.status(401).json({ message: 'Access Denied: Token format invalid' });

  try {
    // Verify the token using your secret key
    const decoded = jwt.verify(token, ''); // Replace with your secret key
    req.user = decoded; // Attach decoded user information to the request object
    next(); // Proceed to the next middleware/route handler
  } catch (error) {
    res.status(400).json({ message: 'Invalid Token' });
  }
};

// Admin middleware
const isAdmin = (req, res, next) => {
  // Check if the user role from the decoded token is 'admin'
  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Permission denied: Admin access required' });
  }
  next(); // If admin, proceed
};

// Get active users (only active users)
const getActiveUsers = async (req, res) => {
  try {
    const [users] = await db.execute('SELECT * FROM users WHERE status = 1');
    res.status(200).json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Get user by ID (New function to fetch a single user's details)
const getUserById = async (req, res) => {
  const { id } = req.params; // Get user ID from URL parameters

  try {
    // Fetch user details from the database
    const [user] = await db.execute('SELECT id, name, email, role, status FROM users WHERE id = ?', [id]);

    if (user.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Return user details (excluding password for security)
    res.status(200).json(user[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Update user details (only if active)
const updateUser = async (req, res) => {
  const { id } = req.params;
  const { name, email, role } = req.body;

  try {
    // Check if user exists and is active
    const [user] = await db.execute('SELECT * FROM users WHERE id = ? AND status = 1', [id]);
    if (user.length === 0) {
      return res.status(404).json({ message: 'User not found or inactive' });
    }

    // Update user details
    const [result] = await db.execute(
      'UPDATE users SET name = ?, email = ?, role = ? WHERE id = ?',
      [name, email, role, id]
    );

    res.status(200).json({ message: 'User updated successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Soft delete user function (Update status to 0)
const softDeleteUser = async (req, res) => {
  const { id } = req.params;

  try {
    // Update status to 0 (inactive) for soft delete
    const [result] = await db.execute('UPDATE users SET status = 0 WHERE id = ?', [id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.status(200).json({ message: 'User deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

module.exports = {
  registerUser,
  loginUser,
  softDeleteUser,
  updateUser,
  getActiveUsers,
  getUserById, // Export the new function
  verifyToken,
  isAdmin
};
