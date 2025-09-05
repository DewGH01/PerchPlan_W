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

// Function to create a new land listing
const createLandListing = async (req, res) => {
  console.log('--- Inside createLandListing ---');
  console.log('req.body:', req.body);
  console.log('req.files:', req.files); // Check if express-fileupload populated req.files

  const { location, area, area_unit, price, description } = req.body;
  const pictureFile = req.files && req.files.picture ? req.files.picture : null;
  let picturePath = null; // Path to be stored in DB

  if (!location || area === undefined || !area_unit || price === undefined || !description) {
    if (pictureFile) {
      await deleteFile(pictureFile.tempFilePath); // Delete temp file if validation fails
    }
    return res.status(400).json({ message: 'Location, area, area unit, price, and description are required.' });
  }

  // Basic numeric validation
  const parsedArea = parseFloat(area);
  const parsedPrice = parseFloat(price);

  if (isNaN(parsedArea) || parsedArea <= 0) {
    if (pictureFile) { await deleteFile(pictureFile.tempFilePath); }
    return res.status(400).json({ message: 'Area must be a valid positive number.' });
  }
  if (isNaN(parsedPrice) || parsedPrice < 0) {
    if (pictureFile) { await deleteFile(pictureFile.tempFilePath); }
    return res.status(400).json({ message: 'Price must be a valid non-negative number.' });
  }

  try {
    if (pictureFile) {
      const fileName = `${pictureFile.md5}${path.extname(pictureFile.name)}`;
      const uploadDir = path.join(__dirname, '../uploads'); // Ensure this matches your server.js static path
      const uploadPath = path.join(uploadDir, fileName);

      await fs.mkdir(uploadDir, { recursive: true }); // Ensure the uploads directory exists

      await pictureFile.mv(uploadPath); // Move the file from temp location
      picturePath = `/uploads/${fileName}`; // Store the public URL path
      console.log('File moved to:', uploadPath);
      console.log('Picture path to save in DB:', picturePath);
    }

    const [result] = await db.execute(
      'INSERT INTO land_listings (location, area, area_unit, price, description, picture, status) VALUES (?, ?, ?, ?, ?, ?, 1)',
      [location, parsedArea, area_unit, parsedPrice, description, picturePath]
    );
    res.status(201).json({ message: 'Land listing added successfully', listingId: result.insertId });
  } catch (err) {
    console.error('Error in createLandListing:', err);
    if (pictureFile) {
      await deleteFile(pictureFile.tempFilePath); // Delete temp file on any DB error
    }
    res.status(500).json({ error: err.message });
  }
};

// Function to view all land listings
const getAllLandListings = async (req, res) => {
  console.log('--- Inside getAllLandListings ---');
  try {
    const [landListings] = await db.execute('SELECT * FROM land_listings ORDER BY location ASC');
    res.status(200).json(landListings);
  } catch (err) {
    console.error('Error in getAllLandListings:', err);
    res.status(500).json({ error: err.message });
  }
};

// Function to view a single land listing by ID
const getLandListingById = async (req, res) => {
  console.log('--- Inside getLandListingById ---');
  const { id } = req.params;
  try {
    const [landListing] = await db.execute('SELECT * FROM land_listings WHERE id = ?', [id]);
    if (landListing.length === 0) {
      return res.status(404).json({ message: 'Land listing not found' });
    }
    res.status(200).json(landListing[0]);
  } catch (err) {
    console.error('Error in getLandListingById:', err);
    res.status(500).json({ error: err.message });
  }
};

// Function to update land listing details
const updateLandListing = async (req, res) => {
  console.log('--- Inside updateLandListing ---');
  console.log('req.params.id:', req.params.id);
  console.log('req.body:', req.body);
  console.log('req.files:', req.files);

  const { id } = req.params;
  const { location, area, area_unit, price, description, status } = req.body;

  const pictureFile = req.files && req.files.picture ? req.files.picture : null;
  let picturePathToSave = undefined; // Will be set if a new picture is uploaded

  // Validate status explicitly
  const parsedStatus = parseInt(status);
  if (status !== undefined && (isNaN(parsedStatus) || (parsedStatus !== 0 && parsedStatus !== 1))) {
    if (pictureFile) { await deleteFile(pictureFile.tempFilePath); }
    return res.status(400).json({ message: 'Status must be 0 (inactive) or 1 (active).' });
  }

  let updateFields = [];
  let queryParams = [];

  if (location !== undefined) {
    updateFields.push('location = ?');
    queryParams.push(location);
  }
  if (area !== undefined) {
    const parsedArea = parseFloat(area);
    if (isNaN(parsedArea) || parsedArea <= 0) {
      if (pictureFile) { await deleteFile(pictureFile.tempFilePath); }
      return res.status(400).json({ message: 'Area must be a valid positive number.' });
    }
    updateFields.push('area = ?');
    queryParams.push(parsedArea);
  }
  if (area_unit !== undefined) {
    updateFields.push('area_unit = ?');
    queryParams.push(area_unit);
  }
  if (price !== undefined) {
    const parsedPrice = parseFloat(price);
    if (isNaN(parsedPrice) || parsedPrice < 0) {
      if (pictureFile) { await deleteFile(pictureFile.tempFilePath); }
      return res.status(400).json({ message: 'Price must be a valid non-negative number.' });
    }
    updateFields.push('price = ?');
    queryParams.push(parsedPrice);
  }
  if (description !== undefined) {
    updateFields.push('description = ?');
    queryParams.push(description);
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
      const [oldListing] = await db.execute('SELECT picture FROM land_listings WHERE id = ?', [id]);
      if (oldListing.length > 0 && oldListing[0].picture) {
        const oldPictureFullPath = path.join(__dirname, '../', oldListing[0].picture);
        await deleteFile(oldPictureFullPath);
      }
    } catch (err) {
      console.error('Error moving uploaded file during update:', err);
      await deleteFile(pictureFile.tempFilePath); // Delete temp file if move fails
      return res.status(500).json({ message: 'Error processing picture upload for update.' });
    }
  }

  if (status !== undefined) {
    updateFields.push('status = ?');
    queryParams.push(parsedStatus); // Use the parsed integer status
  }

  if (updateFields.length === 0) {
    if (pictureFile) { await deleteFile(pictureFile.tempFilePath); }
    return res.status(400).json({ message: 'No fields provided for update.' });
  }

  const query = `UPDATE land_listings SET ${updateFields.join(', ')} WHERE id = ?`;
  queryParams.push(id);

  try {
    const [result] = await db.execute(query, queryParams);
    if (result.affectedRows === 0) {
      if (pictureFile) { await deleteFile(pictureFile.tempFilePath); }
      return res.status(404).json({ message: 'Land listing not found or no changes made' });
    }
    res.status(200).json({ message: 'Land listing updated successfully' });
  } catch (err) {
    console.error('Error in updateLandListing:', err);
    if (pictureFile) { await deleteFile(pictureFile.tempFilePath); }
    res.status(500).json({ error: err.message });
  }
};

// Function to soft delete a land listing (set status to 0)
const softDeleteLandListing = async (req, res) => {
  console.log('--- Inside softDeleteLandListing ---');
  const { id } = req.params;

  try {
    // Optional: Fetch picture path and delete the actual file from storage
    const [landListing] = await db.execute('SELECT picture FROM land_listings WHERE id = ?', [id]);
    if (landListing.length > 0 && landListing[0].picture) {
      const picturePath = path.join(__dirname, '../', landListing[0].picture);
      await deleteFile(picturePath); // Delete the actual file
    }

    const [result] = await db.execute('UPDATE land_listings SET status = 0 WHERE id = ?', [id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Land listing not found' });
    }
    res.status(200).json({ message: 'Land listing soft deleted (status set to 0) successfully' });
  } catch (err) {
    console.error('Error in softDeleteLandListing:', err);
    res.status(500).json({ error: err.message });
  }
};

module.exports = {
  createLandListing,
  getAllLandListings,
  getLandListingById,
  updateLandListing,
  softDeleteLandListing,
};
