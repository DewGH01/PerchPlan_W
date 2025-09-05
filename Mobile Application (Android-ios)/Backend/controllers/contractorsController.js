const db = require('../db');
const path = require('path');
const fs = require('fs/promises'); // Use fs.promises for async file operations

// Helper function to delete a file asynchronously
const deleteFile = async (filePath) => {
  try {
    await fs.unlink(filePath);
    console.log(`Successfully deleted file: ${filePath}`);
  } catch (err) {
    if (err.code === 'ENOENT') {
      console.warn(`File not found, could not delete: ${filePath}`);
    } else {
      console.error(`Error deleting file ${filePath}:`, err);
    }
  }
};

// Function to create a new contractor (Admin only)
const createContractor = async (req, res) => {
  console.log('--- Inside createContractor ---');
  console.log('req.body:', req.body);
  console.log('req.files:', req.files); // Check if express-fileupload populated req.files

  const { name, email, phone_number, specification } = req.body;
  const pictureFile = req.files && req.files.picture ? req.files.picture : null;
  let picturePath = null; // Path to be stored in DB

  if (!name || !email || !phone_number || !specification) {
    if (pictureFile) {
      // Delete the temporary uploaded file if validation fails
      await deleteFile(pictureFile.tempFilePath);
    }
    return res.status(400).json({ message: 'Name, email, phone number, and specification are required.' });
  }

  try {
    const [existingContractor] = await db.execute('SELECT * FROM contractors WHERE email = ?', [email]);
    if (existingContractor.length > 0) {
      if (pictureFile) {
        await deleteFile(pictureFile.tempFilePath);
      }
      return res.status(400).json({ message: 'Contractor with this email already exists.' });
    }

    if (pictureFile) {
      // Generate a unique filename using MD5 hash from express-fileupload
      const fileName = `${pictureFile.md5}${path.extname(pictureFile.name)}`;
      const uploadDir = path.join(__dirname, '../uploads');
      const uploadPath = path.join(uploadDir, fileName);

      // Ensure the uploads directory exists
      await fs.mkdir(uploadDir, { recursive: true });

      // Move the file from temp location to your uploads folder
      await pictureFile.mv(uploadPath);
      picturePath = `/uploads/${fileName}`; // Store the public URL path relative to /uploads
      console.log('File moved to:', uploadPath);
      console.log('Picture path to save in DB:', picturePath);
    }

    const [result] = await db.execute(
      'INSERT INTO contractors (name, picture, email, phone_number, specification, status) VALUES (?, ?, ?, ?, ?, 1)',
      [name, picturePath, email, phone_number, specification]
    );
    res.status(201).json({ message: 'Contractor added successfully', contractorId: result.insertId });
  } catch (err) {
    console.error('Error in createContractor:', err);
    if (pictureFile) {
      // Delete the temporary file on any error during DB operation
      await deleteFile(pictureFile.tempFilePath);
    }
    res.status(500).json({ error: err.message });
  }
};

// Function to view all contractors (Admin only)
const getAllContractors = async (req, res) => {
  console.log('--- Inside getAllContractors ---');
  try {
    const [contractors] = await db.execute('SELECT * FROM contractors ORDER BY name ASC');
    res.status(200).json(contractors);
  } catch (err) {
    console.error('Error in getAllContractors:', err);
    res.status(500).json({ error: err.message });
  }
};

// Function to view a single contractor by ID (Admin only)
const getContractorById = async (req, res) => {
  console.log('--- Inside getContractorById ---');
  const { id } = req.params;
  try {
    const [contractor] = await db.execute('SELECT * FROM contractors WHERE id = ?', [id]);
    if (contractor.length === 0) {
      return res.status(404).json({ message: 'Contractor not found' });
    }
    res.status(200).json(contractor[0]);
  } catch (err) {
    console.error('Error in getContractorById:', err);
    res.status(500).json({ error: err.message });
  }
};

// Function to update contractor details (Admin only)
const updateContractor = async (req, res) => {
  console.log('--- Inside updateContractor ---');
  console.log('req.params.id:', req.params.id);
  console.log('req.body:', req.body);
  console.log('req.files:', req.files);

  const { id } = req.params;
  const { name, email, phone_number, specification, status } = req.body;

  const pictureFile = req.files && req.files.picture ? req.files.picture : null;
  let picturePathToSave = undefined; // Will be set if a new picture is uploaded

  // Validate status explicitly from req.body
  const parsedStatus = parseInt(status);
  if (status !== undefined && (isNaN(parsedStatus) || (parsedStatus !== 0 && parsedStatus !== 1))) {
    if (pictureFile) {
      await deleteFile(pictureFile.tempFilePath);
    }
    return res.status(400).json({ message: 'Status must be 0 (inactive) or 1 (active).' });
  }

  let updateFields = [];
  let queryParams = [];

  if (name !== undefined) {
    updateFields.push('name = ?');
    queryParams.push(name);
  }

  if (pictureFile) { // If a new picture is uploaded
    const fileName = `${pictureFile.md5}${path.extname(pictureFile.name)}`;
    const uploadDir = path.join(__dirname, '../uploads');
    const uploadPath = path.join(uploadDir, fileName);

    await fs.mkdir(uploadDir, { recursive: true }); // Ensure directory exists

    try {
      await pictureFile.mv(uploadPath);
      picturePathToSave = `/uploads/${fileName}`;
      updateFields.push('picture = ?');
      queryParams.push(picturePathToSave);
      console.log('New picture moved to:', uploadPath);

      // Optional: Delete old picture if it exists and a new one was uploaded
      const [oldContractor] = await db.execute('SELECT picture FROM contractors WHERE id = ?', [id]);
      if (oldContractor.length > 0 && oldContractor[0].picture) {
        const oldPictureFullPath = path.join(__dirname, '../', oldContractor[0].picture);
        await deleteFile(oldPictureFullPath);
      }
    } catch (err) {
      console.error('Error moving uploaded file during update:', err);
      // Delete temp file if move fails
      await deleteFile(pictureFile.tempFilePath);
      return res.status(500).json({ message: 'Error processing picture upload for update.' });
    }
  }

  if (email !== undefined) {
    updateFields.push('email = ?');
    queryParams.push(email);
  }
  if (phone_number !== undefined) {
    updateFields.push('phone_number = ?');
    queryParams.push(phone_number);
  }
  if (specification !== undefined) {
    updateFields.push('specification = ?');
    queryParams.push(specification);
  }
  if (status !== undefined) { // Use parsedStatus if you explicitly parsed it, otherwise use original status
    updateFields.push('status = ?');
    queryParams.push(parsedStatus); // Use the parsed integer status
  }

  if (updateFields.length === 0) {
    if (pictureFile) { await deleteFile(pictureFile.tempFilePath); }
    return res.status(400).json({ message: 'No fields provided for update.' });
  }

  const query = `UPDATE contractors SET ${updateFields.join(', ')} WHERE id = ?`;
  queryParams.push(id);

  try {
    const [result] = await db.execute(query, queryParams);
    if (result.affectedRows === 0) {
      if (pictureFile) { await deleteFile(pictureFile.tempFilePath); }
      return res.status(404).json({ message: 'Contractor not found or no changes made' });
    }
    res.status(200).json({ message: 'Contractor updated successfully' });
  } catch (err) {
    console.error('Error in updateContractor:', err);
    if (pictureFile) { await deleteFile(pictureFile.tempFilePath); }
    res.status(500).json({ error: err.message });
  }
};

// Function to soft delete a contractor (set status to 0) (Admin only)
const softDeleteContractor = async (req, res) => {
  console.log('--- Inside softDeleteContractor ---');
  const { id } = req.params;

  try {
    // Fetch picture path to delete the actual file from storage
    const [contractor] = await db.execute('SELECT picture FROM contractors WHERE id = ?', [id]);
    if (contractor.length > 0 && contractor[0].picture) {
      const picturePath = path.join(__dirname, '../', contractor[0].picture);
      await deleteFile(picturePath); // Delete the actual file
    }

    const [result] = await db.execute('UPDATE contractors SET status = 0 WHERE id = ?', [id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Contractor not found' });
    }
    res.status(200).json({ message: 'Contractor soft deleted (status set to 0) successfully' });
  } catch (err) {
    console.error('Error in softDeleteContractor:', err);
    res.status(500).json({ error: err.message });
  }
};

module.exports = {
  createContractor,
  getAllContractors,
  getContractorById,
  updateContractor,
  softDeleteContractor,
};
