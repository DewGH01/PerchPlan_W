const express = require('express');
const cors = require('cors');
const fileUpload = require('express-fileupload'); // Import express-fileupload
const path = require('path'); // Node.js built-in path module
const userController = require('./controllers/userController'); 
const inquiriesController = require('./controllers/inquiriesController'); // Import new inquiriesController
const contractorsController = require('./controllers/contractorsController'); // Import new contractorsController
const housemodelsController = require('./controllers/housemodelsController');
const materialsController = require('./controllers/materialsController');
const landlistingsController = require('./controllers/landlistingsController');
const appointmentsController = require('./controllers/appointmentsController');

const app = express();
app.use(cors());
app.use(express.json());

// Configure express-fileupload middleware
// This will make uploaded files available on req.files
app.use(fileUpload({
    // Use tempFileDir to ensure temporary files are handled correctly
    // And ensure this directory has write permissions if not default
    useTempFiles: true,
    tempFileDir: '/tmp/', // Or a path like path.join(__dirname, 'tmp')
    createParentPath: true, // Automatically creates the directory if it doesn't exist
    limits: { fileSize: 50 * 1024 * 1024 }, // Limit file size to 50MB (adjust as needed)
    abortOnLimit: true, // Abort request if file size exceeds limit
    responseOnLimit: 'File size limit has been reached', // Custom response for limit
}));

// Serve static files from the 'uploads' directory
// This makes files in the 'uploads/' folder accessible via /uploads/...
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// User Management Routes
app.post('/api/register', userController.registerUser);
app.post('/api/login', userController.loginUser);
app.get('/api/users', userController.verifyToken, userController.isAdmin, userController.getActiveUsers);
app.get('/api/users/:id', userController.verifyToken, userController.getUserById);
app.put('/api/users/:id', userController.verifyToken, userController.isAdmin, userController.updateUser);
app.delete('/api/users/:id', userController.verifyToken, userController.isAdmin, userController.softDeleteUser);

// NEW: Inquiry management routes
app.post('/api/inquiries', userController.verifyToken, inquiriesController.createInquiry);
app.get('/api/inquiries', userController.verifyToken, userController.isAdmin, inquiriesController.getAllInquiries);
app.get('/api/inquiries/:id', userController.verifyToken, userController.isAdmin, inquiriesController.getInquiryById);
app.put('/api/inquiries/:id', userController.verifyToken, userController.isAdmin, inquiriesController.updateInquiry);
app.delete('/api/inquiries/:id', userController.verifyToken, userController.isAdmin, inquiriesController.softDeleteInquiry);

// NEW: Public route for viewing contractors (no authentication required)
app.get('/api/contractors/public-view', contractorsController.getAllContractors);


// Contractor management routes (All Admin only)
// No specific file upload middleware needed on routes here, as fileUpload is global
app.post('/api/contractors', userController.verifyToken, userController.isAdmin, contractorsController.createContractor);
app.get('/api/contractors', userController.verifyToken, userController.isAdmin, contractorsController.getAllContractors);
app.get('/api/contractors/:id', userController.verifyToken, userController.isAdmin, contractorsController.getContractorById);
app.put('/api/contractors/:id', userController.verifyToken, userController.isAdmin, contractorsController.updateContractor);
app.delete('/api/contractors/:id', userController.verifyToken, userController.isAdmin, contractorsController.softDeleteContractor);


// NEW: House Model Management Routes (Publicly accessible as per request)
// !!! WARNING: CUD operations without authentication are a security risk in production !!!
app.post('/api/housemodels', housemodelsController.createHouseModel);
app.get('/api/housemodels', housemodelsController.getAllHouseModels); // This will serve as the default public view
app.get('/api/housemodels/:id', housemodelsController.getHouseModelById);
app.put('/api/housemodels/:id', housemodelsController.updateHouseModel);
app.delete('/api/housemodels/:id', housemodelsController.softDeleteHouseModel);

// NEW: Material Management Routes (Publicly accessible as per request)
// !!! WARNING: CUD operations without authentication are a security risk in production !!!
app.post('/api/materials', materialsController.createMaterial);
app.get('/api/materials', materialsController.getAllMaterials); // This will serve as the default public view
app.get('/api/materials/:id', materialsController.getMaterialById);
app.put('/api/materials/:id', materialsController.updateMaterial);
app.delete('/api/materials/:id', materialsController.softDeleteMaterial);

// NEW: Land Listing Management Routes (Publicly accessible as per request)
// !!! WARNING: CUD operations without authentication are a security risk in production !!!
app.post('/api/landlistings', landlistingsController.createLandListing);
app.get('/api/landlistings', landlistingsController.getAllLandListings); // This will serve as the default public view
app.get('/api/landlistings/:id', landlistingsController.getLandListingById);
app.put('/api/landlistings/:id', landlistingsController.updateLandListing);
app.delete('/api/landlistings/:id', landlistingsController.softDeleteLandListing);

// NEW: Appointment Management Routes
// Customer creates appointment (requires user token)
app.post('/api/appointments', userController.verifyToken, appointmentsController.createAppointment);

// Admin views/updates appointments (requires admin token)
app.get('/api/admin/appointments', userController.verifyToken, userController.isAdmin, appointmentsController.getAllAppointments);
app.get('/api/admin/appointments/:id', userController.verifyToken, userController.isAdmin, appointmentsController.getAppointmentById);
app.put('/api/admin/appointments/:id', userController.verifyToken, userController.isAdmin, appointmentsController.updateAppointment);



// Handle 404 errors
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

// Start the server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
