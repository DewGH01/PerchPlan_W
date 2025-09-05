// backend/Server.js
const express = require('express');
const cors = require('cors');
const path = require('path');
const { addUser, getAllUsers, updateUser } = require('./Controllers/userController'); // Import controller functions
const { router: authRoutes } = require('./Controllers/authController'); // <--- CORRECTED IMPORT
const bodyParser = require('body-parser');
const houseModelsRoutes = require('./Controllers/houseModels'); // Import house models routes
const contactRoutes = require('./Controllers/contact'); // Import contact routes
const contractorRoutes = require('./Controllers/contractorController'); // Import contractor routes
const landRoutes = require('./Controllers/landListings');
const materialEstimationRoutes = require('./Controllers/materialEstimationRoutes'); // Import the routes
const materialValuesRoute = require('./Controllers/materialValues');  
const appointmentsRoute = require('./Controllers/appointments'); 
const appointmentRoutes = require('./Controllers/appointments2'); // Import appointment routes
const predictionRoutes = require('./Controllers/predictionController');
const emailRoutes = require('./Controllers/emailController'); // <--- NEW: Import email router
const chatbotRoutes = require('./Controllers/chatbotController'); // <--- NEW: Import chatbot router
const houseplanController = require('./Controllers/houseplanController'); // Import the controller

const app = express();
app.use(cors());
app.use(express.json());  // For parsing application/json
app.use('/uploads', express.static('uploads'));
app.use(bodyParser.json());
app.use(express.urlencoded({ extended: true })); // Enable parsing of URL-encoded bodies

// Route to add a user
app.post('/api/users/add', addUser);

// Route to view all users
app.get('/api/users/viewall', getAllUsers);

// --- NEW ROUTE: Route to update a user ---
// Use PUT for updates, and include :id in the URL to specify which user to update
app.put('/api/users/update/:id', updateUser);

// Register the routes for signup and login under /api/auth
app.use('/api/auth', authRoutes);  // This will handle /api/auth/signup and /api/auth/login

// Use house models routes
app.use('/api', houseModelsRoutes);

// Use contact routes
app.use('/api', contactRoutes); // Prefix for all contact-related routes

// Register the contractor routes
app.use('/api', contractorRoutes); // Handle routes for contractors

// Serve images from the 'uploads' folder (publicly accessible)
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.use('/api', landRoutes);

// Routes
app.use('/api', materialEstimationRoutes); // Mount the routes

// Use the route for material values
app.use('/api', materialValuesRoute); // Prefix the route with "/api"

 
app.use('/api', appointmentsRoute);  // Add appointments route with '/api' prefix
 
app.use('/api', appointmentRoutes); // Register appointment routes under /api

app.use('/api/house-predictions', predictionRoutes);

app.use('/api', emailRoutes);       // <--- NEW: Email routes (e.g., /api/appointments/send-email)

app.use('/api/chatbot', chatbotRoutes); // <--- NEW: Mount chatbot routes under /api/chatbot

app.use('/api/house-plans', houseplanController);

// Set up server
//const PORT = process.env.PORT || 5000;
//app.listen(PORT, () => {
  //console.log(`Server running on port ${PORT}`);
//});

// Set up server
const PORT = process.env.PORT || 5000;

// This conditional block ensures the server only starts when the file is executed directly.
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}

// Export the app instance for testing frameworks like Supertest
module.exports = app;
