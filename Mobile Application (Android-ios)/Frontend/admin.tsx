import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router'; // Import useRouter for navigation

const AdminScreen = () => {
  const router = useRouter(); // Initialize the router hook

  const handleManageUsersPress = () => {
    router.push('/adminusers'); // Navigate to the adminusers.tsx route
  };

  // New handler for navigating to inquiries screen
  const handleManageInquiriesPress = () => {
    router.push('/admininquiries'); // Navigate to the admininquiries.tsx route
  };


  // NEW handler for navigating to contractors screen
  const handleManageContractorsPress = () => {
    router.push('/admincontractors'); // Navigate to the admincontractors.tsx route
  };

  const handleManageHouseModelsPress = () => {
    router.push('/adminhousemodels'); // Navigate to the adminhousemodels.tsx route
  };

  const handleManageMaterialsPress = () => {
    router.push('/adminmaterials'); // Navigate to the adminmaterials.tsx route
  };

  const handleManageLandListingsPress = () => {
    router.push('/adminlandlistings'); // Navigate to the adminlandlistings.tsx route
  };

  const handleManageAppointmentsPress = () => {
    router.push('/adminappointments'); // Navigate to the adminappointments.tsx route
  };

  return (
    <View style={styles.container}>
      <Text style={styles.text}>Welcome to the Admin Screen</Text>

      {/* Button to navigate to AdminUsersScreen */}
      <TouchableOpacity
        style={styles.button}
        onPress={handleManageUsersPress}
      >
        <Text style={styles.buttonText}>Manage Users</Text>
      </TouchableOpacity>

      {/* NEW Button to navigate to AdminInquiriesScreen */}
      <TouchableOpacity
        style={[styles.button, styles.inquiriesButton]} // Apply base button style and specific inquiriesButton style
        onPress={handleManageInquiriesPress}
      >
        <Text style={styles.buttonText}>Manage Inquiries</Text>
      </TouchableOpacity>

      {/* NEW BUTTON: To navigate to AdminContractorsScreen */}
      <TouchableOpacity
        style={[styles.button, styles.contractorsButton]} // Apply base button style and specific contractorsButton style
        onPress={handleManageContractorsPress}
      >
        <Text style={styles.buttonText}>Manage Contractors</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.button, styles.houseModelsButton]} // New style for distinction
        onPress={handleManageHouseModelsPress}
      >
        <Text style={styles.buttonText}>Manage House Models</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.button, styles.materialsButton]} // New style for distinction
        onPress={handleManageMaterialsPress}
      >
        <Text style={styles.buttonText}>Manage Materials</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.button, styles.landListingsButton]} // New style for distinction
        onPress={handleManageLandListingsPress}
      >
        <Text style={styles.buttonText}>Manage Land Listings</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.button, styles.appointmentsButton]} // New style for distinction
        onPress={handleManageAppointmentsPress}
      >
        <Text style={styles.buttonText}>Manage Appointments</Text>
      </TouchableOpacity>

    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5', // Added a light background
  },
  text: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 30, // Increased margin for spacing
    color: '#333',
  },
  button: {
    backgroundColor: '#007bff', // A nice blue color for the button
    paddingVertical: 12,
    paddingHorizontal: 25,
    borderRadius: 8,
    marginTop: 20, // Space from the text
    shadowColor: '#000', // Basic shadow for depth
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 5, // Android shadow
  },
  inquiriesButton: { // New style for the inquiries button
    backgroundColor: '#28a745', // A green color for distinction
  },
  contractorsButton: { // New style for the contractors button
    backgroundColor: '#ffc107', // Yellow/orange color
  },
  houseModelsButton: { // New style for the house models button
    backgroundColor: '#6f42c1', // A nice purple color
  },
  materialsButton: { // New style for the materials button
    backgroundColor: '#20c997', // A nice teal color
  },

  landListingsButton: { // New style for the land listings button
    backgroundColor: '#28a745', // A nice green color
  },

  appointmentsButton: { // New style for the appointments button
    backgroundColor: '#fd7e14', // A nice orange color
  },
  buttonText: {
    color: '#fff', // White text for the button
    fontSize: 18,
    fontWeight: 'bold',
  },
});

export default AdminScreen;
