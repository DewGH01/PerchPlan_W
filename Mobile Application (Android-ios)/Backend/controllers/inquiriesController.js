const db = require('../db'); // Assuming MySQL connection is set up here

// Function to create a new inquiry
const createInquiry = async (req, res) => {
  // Assuming inquiry can be submitted by a logged-in user or anonymously
  // If submitted by a logged-in user, req.user.id will be available from verifyToken middleware
  const { subject, message } = req.body;
  const userId = req.user ? req.user.id : null; // Link to user if logged in, otherwise null

  if (!subject || !message) {
    return res.status(400).json({ message: 'Subject and message are required for an inquiry.' });
  }

  try {
    const [result] = await db.execute(
      'INSERT INTO inquiries (user_id, subject, message, status) VALUES (?, ?, ?, 1)',
      [userId, subject, message]
    );
    res.status(201).json({ message: 'Inquiry submitted successfully', inquiryId: result.insertId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Function to view all inquiries (Admin only)
const getAllInquiries = async (req, res) => {
  try {
    // Fetch all inquiries, ordered by creation date (newest first)
    const [inquiries] = await db.execute('SELECT * FROM inquiries ORDER BY created_at DESC');
    res.status(200).json(inquiries);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Function to view a single inquiry by ID (Admin only)
const getInquiryById = async (req, res) => {
  const { id } = req.params;

  try {
    const [inquiry] = await db.execute('SELECT * FROM inquiries WHERE id = ?', [id]);
    if (inquiry.length === 0) {
      return res.status(404).json({ message: 'Inquiry not found' });
    }
    res.status(200).json(inquiry[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Function to update an inquiry (Admin only)
const updateInquiry = async (req, res) => {
  const { id } = req.params;
  const { subject, message, status } = req.body; // Allow updating subject, message, and status

  // Validate input
  if (subject === undefined && message === undefined && status === undefined) {
    return res.status(400).json({ message: 'No fields provided for update.' });
  }

  // Build dynamic update query
  let updateFields = [];
  let queryParams = [];

  if (subject !== undefined) {
    updateFields.push('subject = ?');
    queryParams.push(subject);
  }
  if (message !== undefined) {
    updateFields.push('message = ?');
    queryParams.push(message);
  }
  if (status !== undefined) {
    // Ensure status is 0 or 1
    if (status !== 0 && status !== 1) {
      return res.status(400).json({ message: 'Status must be 0 (inactive) or 1 (active).' });
    }
    updateFields.push('status = ?');
    queryParams.push(status);
  }

  if (updateFields.length === 0) {
    return res.status(400).json({ message: 'No valid fields to update.' });
  }

  const query = `UPDATE inquiries SET ${updateFields.join(', ')} WHERE id = ?`;
  queryParams.push(id);

  try {
    const [result] = await db.execute(query, queryParams);
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Inquiry not found or no changes made' });
    }
    res.status(200).json({ message: 'Inquiry updated successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Function to soft delete an inquiry (Admin only)
const softDeleteInquiry = async (req, res) => {
  const { id } = req.params;

  try {
    // Set status to 0 (inactive/closed) for soft delete
    const [result] = await db.execute('UPDATE inquiries SET status = 0 WHERE id = ?', [id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Inquiry not found' });
    }
    res.status(200).json({ message: 'Inquiry soft deleted (status set to 0) successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

module.exports = {
  createInquiry,
  getAllInquiries,
  getInquiryById,
  updateInquiry,
  softDeleteInquiry,
};
