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

// Function to create a new house model
const createHouseModel = async (req, res) => {
  console.log('--- Inside createHouseModel ---');
  console.log('req.body:', req.body);
  console.log('req.files:', req.files); // Check if express-fileupload populated req.files

  const { name, description } = req.body;
  const pictureFile = req.files && req.files.picture ? req.files.picture : null;
  let picturePath = null; // Path to be stored in DB

  if (!name || !description) {
    if (pictureFile) {
      await deleteFile(pictureFile.tempFilePath); // Delete temp file if validation fails
    }
    return res.status(400).json({ message: 'Name and description are required.' });
  }

  try {
    // Optional: Check if house model with this name already exists
    // const [existingModel] = await db.execute('SELECT * FROM house_models WHERE name = ?', [name]);
    // if (existingModel.length > 0) {
    //   if (pictureFile) { await deleteFile(pictureFile.tempFilePath); }
    //   return res.status(400).json({ message: 'House model with this name already exists.' });
    // }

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
      'INSERT INTO house_models (name, description, picture, status) VALUES (?, ?, ?, 1)',
      [name, description, picturePath]
    );
    res.status(201).json({ message: 'House model added successfully', modelId: result.insertId });
  } catch (err) {
    console.error('Error in createHouseModel:', err);
    if (pictureFile) {
      await deleteFile(pictureFile.tempFilePath); // Delete temp file on any DB error
    }
    res.status(500).json({ error: err.message });
  }
};

// Function to view all house models
const getAllHouseModels = async (req, res) => {
  console.log('--- Inside getAllHouseModels ---');
  try {
    const [houseModels] = await db.execute('SELECT * FROM house_models ORDER BY name ASC');
    res.status(200).json(houseModels);
  } catch (err) {
    console.error('Error in getAllHouseModels:', err);
    res.status(500).json({ error: err.message });
  }
};

// Function to view a single house model by ID
const getHouseModelById = async (req, res) => {
  console.log('--- Inside getHouseModelById ---');
  const { id } = req.params;
  try {
    const [houseModel] = await db.execute('SELECT * FROM house_models WHERE id = ?', [id]);
    if (houseModel.length === 0) {
      return res.status(404).json({ message: 'House model not found' });
    }
    res.status(200).json(houseModel[0]);
  } catch (err) {
    console.error('Error in getHouseModelById:', err);
    res.status(500).json({ error: err.message });
  }
};

// Function to update house model details
const updateHouseModel = async (req, res) => {
  console.log('--- Inside updateHouseModel ---');
  console.log('req.params.id:', req.params.id);
  console.log('req.body:', req.body);
  console.log('req.files:', req.files);

  const { id } = req.params;
  const { name, description, status } = req.body;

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

  if (name !== undefined) {
    updateFields.push('name = ?');
    queryParams.push(name);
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
      const [oldModel] = await db.execute('SELECT picture FROM house_models WHERE id = ?', [id]);
      if (oldModel.length > 0 && oldModel[0].picture) {
        const oldPictureFullPath = path.join(__dirname, '../', oldModel[0].picture);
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

  const query = `UPDATE house_models SET ${updateFields.join(', ')} WHERE id = ?`;
  queryParams.push(id);

  try {
    const [result] = await db.execute(query, queryParams);
    if (result.affectedRows === 0) {
      if (pictureFile) { await deleteFile(pictureFile.tempFilePath); }
      return res.status(404).json({ message: 'House model not found or no changes made' });
    }
    res.status(200).json({ message: 'House model updated successfully' });
  } catch (err) {
    console.error('Error in updateHouseModel:', err);
    if (pictureFile) { await deleteFile(pictureFile.tempFilePath); }
    res.status(500).json({ error: err.message });
  }
};

// Function to soft delete a house model (set status to 0)
const softDeleteHouseModel = async (req, res) => {
  console.log('--- Inside softDeleteHouseModel ---');
  const { id } = req.params;

  try {
    // Optional: Fetch picture path and delete the actual file from storage
    const [houseModel] = await db.execute('SELECT picture FROM house_models WHERE id = ?', [id]);
    if (houseModel.length > 0 && houseModel[0].picture) {
      const picturePath = path.join(__dirname, '../', houseModel[0].picture);
      await deleteFile(picturePath); // Delete the actual file
    }

    const [result] = await db.execute('UPDATE house_models SET status = 0 WHERE id = ?', [id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'House model not found' });
    }
    res.status(200).json({ message: 'House model soft deleted (status set to 0) successfully' });
  } catch (err) {
    console.error('Error in softDeleteHouseModel:', err);
    res.status(500).json({ error: err.message });
  }
};

module.exports = {
  createHouseModel,
  getAllHouseModels,
  getHouseModelById,
  updateHouseModel,
  softDeleteHouseModel,
};
