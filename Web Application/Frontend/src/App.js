import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';  // Correct imports for version 6+
import Home from './Home';  // Adjust path as necessary
import Login from './Login';
import Signup from './Signup';
import UserAccount from './UserAccount';
import Contact from './Contact'; // Contact Us component
import ContactList from './ContactList';  // Import the Contact List Component
import UserManagement from './UserManagement';  // Import UserManagement from components
import Admin from './Admin';
import HouseModels from './HouseModels'; // Import HouseModels component
import Contractors from './Contractors';  // Import Contractors component
import ContractorList from './ContractorList';  // Import ContractorList component
import LandListings from './LandListings';
import LandListView from './LandListView';
import HouseModelsView from './HouseModelsView'; // Import the view component
import MaterialEstimationForm from './MaterialEstimationForm';
import AdminMaterialEstimation from './AdminMaterialEstimation'; // Import the AdminMaterialEstimation component
import MaterialValuesForm from './MaterialValuesForm';  // Import the form
import AddAppointment from './AddAppointment';  // Adjust path as needed 
import AdminAppointments from './AdminAppointments'; // Import AdminAppointments component
import PredictionMake from './PredictionMake'; // Import your new component
import ViewPredictions from './ViewPredictions';
import Hr from './Hr';
import HrAppointments from './HrAppointments'; // NEW: Import HrAppointments
import Chatbot from './Chatbot'; // NEW: Import Chatbot
import HrHouseModels from './HrHouseModels'; // NEW: Import HrHouseModels
import HrLandListings from './HrLandListings'; // NEW: Import HrLandListings
import HrContractors from './HrContractors'; // NEW: Import HrContractors
import HousePlans from './HousePlans'; // User-facing viewer with filtering
import AdminHousePlan from './AdminHousePlan'; // Admin dashboard for CRUD
import UpdateUsers from './UpdateUsers';

const App = () => {
  return (
    <Router>
      <Routes> {/* Use Routes instead of Switch */}
        <Route path="/" element={<Home />} /> {/* Use element prop with JSX */}
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/useraccount" element={<UserAccount />} />
        <Route path="/contact" element={<Contact />} /> {/* Route for Contact Us */}
        <Route path="/contacts" element={<ContactList />} /> {/* Route to Contact List for Admin */}
        <Route path="/user-management" element={<UserManagement />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="/house-models" element={<HouseModels />} /> {/* Route for HouseModels */}
        <Route path="/house-models-view" element={<HouseModelsView />} /> {/* Change path to house-models-view */}
        <Route path="/contractors" element={<Contractors />} />  {/* Contractors route */}
        <Route path="/view-contractors" element={<ContractorList />} />  {/* View contractors (for Home) */}
        <Route path="/land-management" element={<LandListings />} />
        <Route path="/lands" element={<LandListView />} />
        <Route path="/add-estimation" element={<MaterialEstimationForm />} />
        <Route path="/admin-material-estimation" element={<AdminMaterialEstimation />} />
        <Route path="/add-material-values" element={<MaterialValuesForm />} /> {/* Route for Admin Material Values Form */}
        <Route path="/add-appointment" element={<AddAppointment />} />
        <Route path="/admin-appointments" element={<AdminAppointments />} /> 
        <Route path="/prediction-make" element={<PredictionMake />} />
        <Route path="/prediction-view" element={<ViewPredictions />} />
        <Route path="/hr" element={<Hr />} />
        <Route path="/hr-appointments" element={<HrAppointments />} /> {/* NEW ROUTE */}
        <Route path="/chatbot" element={<Chatbot />} /> {/* NEW ROUTE */}
        <Route path="/hr-house-models" element={<HrHouseModels />} /> {/* NEW ROUTE */}
        <Route path="/hr-land-listings" element={<HrLandListings />} /> {/* NEW ROUTE */}
        <Route path="/hr-contractors" element={<HrContractors />} /> {/* NEW ROUTE */}
        <Route path="/houseplans" element={<HousePlans />} /> {/* NEW ROUTE */}
        <Route path="/admin-house-plan" element={<AdminHousePlan />} /> {/* NEW ROUTE */}
        <Route path="/update-users" element={<UpdateUsers />} /> {/* NEW ROUTE */}
      </Routes>
    </Router>
  );
}

export default App;
