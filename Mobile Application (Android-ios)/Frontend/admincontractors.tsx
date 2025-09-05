import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  Alert,
  Platform,
  FlatList,
  TouchableOpacity,
  Modal,
  TextInput,
  Button,
  ScrollView,
  Image,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { jwtDecode } from 'jwt-decode';
import * as ImagePicker from 'expo-image-picker';

// Define a type for the decoded JWT payload
interface JwtPayload {
  id: number;
  role: string;
  exp: number; // Expiration time
  iat: number; // Issued at time
}

// Define a type for contractor data
interface ContractorData {
  id: number;
  name: string;
  picture: string | null; // URL or path to the image
  email: string;
  phone_number: string;
  specification: string;
  status: number; // 1 for active, 0 for inactive
  created_at: string;
  updated_at: string;
}

const AdminContractorsScreen = () => {
  const [contractors, setContractors] = useState<ContractorData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // State for Add Contractor Modal
  const [isAddModalVisible, setAddModalVisible] = useState(false);
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPhoneNumber, setNewPhoneNumber] = useState('');
  const [newSpecification, setNewSpecification] = useState('');
  const [newPictureUri, setNewPictureUri] = useState<string | null>(null); // URI from image picker

  // State for Update Contractor Modal
  const [isUpdateModalVisible, setUpdateModalVisible] = useState(false);
  const [selectedContractor, setSelectedContractor] = useState<ContractorData | null>(null);
  const [updatedName, setUpdatedName] = useState('');
  const [updatedEmail, setUpdatedEmail] = useState('');
  const [updatedPhoneNumber, setUpdatedPhoneNumber] = useState('');
  const [updatedSpecification, setUpdatedSpecification] = useState('');
  const [updatedStatus, setUpdatedStatus] = useState<string>(''); // Changed to string for TextInput
  const [updatedPictureUri, setUpdatedPictureUri] = useState<string | null>(null); // URI for new image

  const router = useRouter();

  // Dynamically change the API URL based on the platform (Web or Mobile)
  // IMPORTANT: For mobile, replace '192.168.8.188' with your actual local IP address
  // where your Node.js backend is running.
  const backendBaseUrl = Platform.OS === 'web' ? 'http://localhost:3000' : 'http://192.168.8.188:3000';

  useEffect(() => {
    const checkAdminAndFetchContractors = async () => {
      try {
        const token = await AsyncStorage.getItem('token');
        if (!token) {
          Alert.alert('Access Denied', 'No token found. Please log in.');
          router.push('/login');
          return;
        }

        let decodedToken: JwtPayload;
        try {
          decodedToken = jwtDecode<JwtPayload>(token);
        } catch (decodeError) {
          Alert.alert('Access Denied', 'Invalid token. Please log in again.');
          await AsyncStorage.removeItem('token');
          router.push('/login');
          return;
        }

        if (decodedToken.role !== 'admin') {
          Alert.alert('Permission Denied', 'You do not have administrative access.');
          router.push('/useraccount'); // Redirect to user account if not admin
          return;
        }

        // Request media library permissions
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== 'granted') {
          Alert.alert('Permission Denied', 'Sorry, we need camera roll permissions to make this work!');
        }

        // If admin, proceed to fetch contractors
        fetchContractors(token);
      } catch (err: any) {
        setError('Authentication check failed: ' + err.message);
        Alert.alert('Error', 'Authentication check failed.');
        setLoading(false);
      }
    };

    checkAdminAndFetchContractors();
  }, []); // Run once on component mount

  const fetchContractors = async (token: string) => {
    try {
      setLoading(true);
      const response = await fetch(`${backendBaseUrl}/api/contractors`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      });

      const result = await response.json();

      if (response.ok) {
        setContractors(result);
      } else {
        setError(result.message || 'Failed to fetch contractors.');
        Alert.alert('Error', result.message || 'Failed to fetch contractors.');
        if (response.status === 401 || response.status === 403) {
          await AsyncStorage.removeItem('token');
          router.push('/login');
        }
      }
    } catch (err: any) {
      setError('An error occurred while fetching contractors: ' + err.message);
      Alert.alert('Error', 'An error occurred while fetching contractors.');
    } finally {
      setLoading(false);
    }
  };

  // --- Image Picker Functions ---
  const pickImage = async (setImageUri: React.Dispatch<React.SetStateAction<string | null>>) => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 1,
      // base64: true, // You might need this for web or if file:// URI is problematic
    });

    if (!result.canceled) {
      setImageUri(result.assets[0].uri);
      console.log('Picked Image URI:', result.assets[0].uri); // DEBUG: Log picked URI
    }
  };

  // Helper function to convert URI (file:// or data:image/base64) to Blob
  const uriToBlob = async (uri: string): Promise<Blob | null> => {
    try {
      const response = await fetch(uri);
      const blob = await response.blob();
      console.log('Converted URI to Blob:', blob); // DEBUG: Log the created Blob
      return blob;
    } catch (error) {
      console.error('Error converting URI to Blob:', error);
      Alert.alert('Error', 'Failed to process image for upload.');
      return null;
    }
  };

  // --- Add Contractor Functions ---
  const handleAddContractor = async () => {
    if (!newName.trim() || !newEmail.trim() || !newPhoneNumber.trim() || !newSpecification.trim()) {
      Alert.alert('Error', 'All fields are required.');
      return;
    }

    setLoading(true);
    try {
      const token = await AsyncStorage.getItem('token');
      if (!token) {
        Alert.alert('Error', 'No token found.');
        router.push('/login');
        return;
      }

      const formData = new FormData();
      formData.append('name', newName.trim());
      formData.append('email', newEmail.trim());
      formData.append('phone_number', newPhoneNumber.trim());
      formData.append('specification', newSpecification.trim());

      if (newPictureUri) {
        const fileBlob = await uriToBlob(newPictureUri);
        if (fileBlob) {
          // Infer filename and type more robustly
          const fileName = `contractor_picture_${Date.now()}.${fileBlob.type.split('/')[1] || 'png'}`;
          formData.append('picture', fileBlob, fileName);
          console.log('Appended picture Blob to FormData:', fileName, fileBlob.type); // DEBUG
        } else {
          console.warn('No valid image Blob to append to FormData for add.'); // DEBUG
        }
      }

      console.log('FormData for Add (before fetch):', formData);

      const response = await fetch(`${backendBaseUrl}/api/contractors`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          // 'Content-Type': 'multipart/form-data' is NOT needed here; fetch will set it automatically
        },
        body: formData,
      });

      const result = await response.json();
      console.log('Backend Add Response:', result); // DEBUG: Log backend response

      if (response.ok) {
        Alert.alert('Success', result.message || 'Contractor added successfully!');
        setAddModalVisible(false);
        // Clear form fields
        setNewName('');
        setNewEmail('');
        setNewPhoneNumber('');
        setNewSpecification('');
        setNewPictureUri(null);
        fetchContractors(token); // Refresh the list
      } else {
        Alert.alert('Error', result.message || 'Failed to add contractor.');
      }
    } catch (err: any) {
      Alert.alert('Error', 'An error occurred while adding contractor: ' + err.message);
      console.error('Add Contractor Error:', err); // DEBUG: Log full error
    } finally {
      setLoading(false);
    }
  };

  // --- Update Contractor Functions ---
  const handleUpdatePress = (contractor: ContractorData) => {
    setSelectedContractor(contractor);
    setUpdatedName(contractor.name);
    setUpdatedEmail(contractor.email);
    setUpdatedPhoneNumber(contractor.phone_number);
    setUpdatedSpecification(contractor.specification);
    setUpdatedStatus(contractor.status.toString()); // Ensure it's a string '0' or '1'
    setUpdatedPictureUri(null); // Reset picture URI for update, user will pick new one if needed
    setUpdateModalVisible(true);
  };

  const handleUpdateContractor = async () => {
    if (!selectedContractor) return;

    // Validate status input explicitly
    const parsedStatus = parseInt(updatedStatus);
    if (isNaN(parsedStatus) || (parsedStatus !== 0 && parsedStatus !== 1)) {
      Alert.alert('Error', 'Status must be 0 (Inactive) or 1 (Active).');
      return;
    }

    if (!updatedName.trim() || !updatedEmail.trim() || !updatedPhoneNumber.trim() || !updatedSpecification.trim()) {
      Alert.alert('Error', 'All fields are required.');
      return;
    }

    setLoading(true);
    try {
      const token = await AsyncStorage.getItem('token');
      if (!token) {
        Alert.alert('Error', 'No token found.');
        router.push('/login');
        return;
      }

      const formData = new FormData();
      formData.append('name', updatedName.trim());
      formData.append('email', updatedEmail.trim());
      formData.append('phone_number', updatedPhoneNumber.trim());
      formData.append('specification', updatedSpecification.trim());
      formData.append('status', updatedStatus); // Send as string, backend will parse

      if (updatedPictureUri) {
        const fileBlob = await uriToBlob(updatedPictureUri);
        if (fileBlob) {
          const fileName = `contractor_picture_update_${Date.now()}.${fileBlob.type.split('/')[1] || 'png'}`;
          formData.append('picture', fileBlob, fileName);
          console.log('Appended updated picture Blob to FormData:', fileName, fileBlob.type); // DEBUG
        } else {
          console.warn('No valid image Blob to append for update.'); // DEBUG
        }
      }

      console.log('FormData for Update (before fetch):', formData);

      const response = await fetch(`${backendBaseUrl}/api/contractors/${selectedContractor.id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        body: formData,
      });

      const result = await response.json();
      console.log('Backend Update Response:', result); // DEBUG: Log backend response

      if (response.ok) {
        Alert.alert('Success', result.message || 'Contractor updated successfully!');
        setUpdateModalVisible(false);
        fetchContractors(token); // Refresh the list
      } else {
        Alert.alert('Error', result.message || 'Failed to update contractor.');
      }
    } catch (err: any) {
      Alert.alert('Error', 'An error occurred while updating contractor: ' + err.message);
      console.error('Update Contractor Error:', err); // DEBUG: Log full error
    } finally {
      setLoading(false);
    }
  };

  // --- Soft Delete Contractor Function ---
  const handleSoftDeleteContractor = async (contractorId: number) => {
    Alert.alert(
      'Confirm Soft Delete',
      'Are you sure you want to soft delete this contractor (status will be set to 0)?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Confirm',
          onPress: async () => {
            try {
              const token = await AsyncStorage.getItem('token');
              if (!token) {
                Alert.alert('Error', 'No token found.');
                router.push('/login');
                return;
              }

              console.log('Attempting to DELETE contractor with ID:', contractorId); // DEBUG: Log ID
              const response = await fetch(`${backendBaseUrl}/api/contractors/${contractorId}`, {
                method: 'DELETE',
                headers: {
                  'Authorization': `Bearer ${token}`,
                },
              });

              const result = await response.json();
              console.log('Backend Delete Response:', result); // DEBUG: Log backend response

              if (response.ok) {
                Alert.alert('Success', result.message || 'Contractor soft deleted successfully!');
                fetchContractors(token); // Refresh the list
              } else {
                Alert.alert('Error', result.message || 'Failed to soft delete contractor.');
              }
            } catch (err: any) {
              Alert.alert('Error', 'An error occurred while soft deleting contractor: ' + err.message);
              console.error('Delete Contractor Error:', err); // DEBUG: Log full error
            }
          },
        },
      ],
      { cancelable: true }
    );
  };

  const handleLogout = async () => {
    try {
      await AsyncStorage.removeItem('token');
      Alert.alert('Success', 'Logged out successfully!');
      router.push('/login'); // Redirect to login screen after logout
    } catch (e) {
      Alert.alert('Error', 'Failed to log out.');
    }
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#0000ff" />
        <Text>Loading contractors...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>{error}</Text>
        <Button title="Go to Login" onPress={() => router.push('/login')} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Admin Panel - Contractors</Text>
      <View style={styles.topButtonsContainer}>
        <TouchableOpacity style={styles.addButton} onPress={() => setAddModalVisible(true)}>
          <Text style={styles.buttonText}>Add New Contractor</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Text style={styles.logoutButtonText}>Logout</Text>
        </TouchableOpacity>
      </View>

      {contractors.length === 0 ? (
        <Text style={styles.noDataText}>No contractors found.</Text>
      ) : (
        <FlatList
          data={contractors}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => (
            <View style={styles.contractorCard}>
              {item.picture && (
                <Image
                  source={{ uri: `${backendBaseUrl}${item.picture}` }}
                  style={styles.contractorImage}
                  onError={(e) => console.log('Image load error:', e.nativeEvent.error)} // DEBUG: Log image loading errors
                />
              )}
              <View style={styles.cardDetails}>
                <Text style={styles.contractorName}>{item.name}</Text>
                <Text style={styles.contractorInfo}>Email: {item.email}</Text>
                <Text style={styles.contractorInfo}>Phone: {item.phone_number}</Text>
                <Text style={styles.contractorInfo}>Spec: {item.specification}</Text>
                <Text style={styles.contractorInfo}>Status: {item.status === 1 ? 'Active' : 'Inactive'}</Text>
                {/* DEBUG: Log the full image URI being used */}
                {item.picture && <Text style={{fontSize: 8, color: '#aaa'}}>URI: {`${backendBaseUrl}${item.picture}`}</Text>}
              </View>
              <View style={styles.cardButtonContainer}>
                <TouchableOpacity
                  style={[styles.actionButton, styles.updateButton]}
                  onPress={() => handleUpdatePress(item)}
                >
                  <Text style={styles.actionButtonText}>Update</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.actionButton, styles.deleteButton]}
                  onPress={() => handleSoftDeleteContractor(item.id)}
                >
                  <Text style={styles.actionButtonText}>Delete</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
          contentContainerStyle={styles.listContent}
        />
      )}

      {/* Add Contractor Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={isAddModalVisible}
        onRequestClose={() => setAddModalVisible(false)}
      >
        <View style={styles.centeredView}>
          <ScrollView contentContainerStyle={styles.modalScrollViewContent}>
            <View style={styles.modalView}>
              <Text style={styles.modalTitle}>Add New Contractor</Text>
              <TextInput style={styles.input} placeholder="Name" value={newName} onChangeText={setNewName} />
              <TextInput style={styles.input} placeholder="Email" value={newEmail} onChangeText={setNewEmail} keyboardType="email-address" />
              <TextInput style={styles.input} placeholder="Phone Number" value={newPhoneNumber} onChangeText={setNewPhoneNumber} keyboardType="phone-pad" />
              <TextInput style={[styles.input, styles.textArea]} placeholder="Specification" value={newSpecification} onChangeText={setNewSpecification} multiline numberOfLines={4} textAlignVertical="top" />
              
              <TouchableOpacity style={styles.imagePickerButton} onPress={() => pickImage(setNewPictureUri)}>
                <Text style={styles.imagePickerButtonText}>Pick Image</Text>
              </TouchableOpacity>
              {newPictureUri && <Image source={{ uri: newPictureUri }} style={styles.pickedImage} />}

              <View style={styles.modalButtonContainer}>
                <Button title="Cancel" onPress={() => setAddModalVisible(false)} color="#6c757d" />
                <Button title="Add Contractor" onPress={handleAddContractor} color="#28a745" />
              </View>
            </View>
          </ScrollView>
        </View>
      </Modal>

      {/* Update Contractor Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={isUpdateModalVisible}
        onRequestClose={() => setUpdateModalVisible(false)}
      >
        <View style={styles.centeredView}>
          <ScrollView contentContainerStyle={styles.modalScrollViewContent}>
            <View style={styles.modalView}>
              <Text style={styles.modalTitle}>Update Contractor</Text>
              <TextInput style={styles.input} placeholder="Name" value={updatedName} onChangeText={setUpdatedName} />
              <TextInput style={styles.input} placeholder="Email" value={updatedEmail} onChangeText={setUpdatedEmail} keyboardType="email-address" />
              <TextInput style={styles.input} placeholder="Phone Number" value={updatedPhoneNumber} onChangeText={setUpdatedPhoneNumber} keyboardType="phone-pad" />
              <TextInput style={[styles.input, styles.textArea]} placeholder="Specification" value={updatedSpecification} onChangeText={setUpdatedSpecification} multiline numberOfLines={4} textAlignVertical="top" />
              <TextInput
                style={styles.input}
                placeholder="Status (1 for Active, 0 for Inactive)"
                value={updatedStatus}
                onChangeText={(text) => {
                  // Allow only '0' or '1' or empty string
                  if (text === '0' || text === '1' || text === '') {
                    setUpdatedStatus(text);
                  }
                }}
                keyboardType="numeric"
                maxLength={1} // Only allow one character
              />

              <TouchableOpacity style={styles.imagePickerButton} onPress={() => pickImage(setUpdatedPictureUri)}>
                <Text style={styles.imagePickerButtonText}>Change Image</Text>
              </TouchableOpacity>
              {updatedPictureUri ? (
                <Image source={{ uri: updatedPictureUri }} style={styles.pickedImage} />
              ) : (
                selectedContractor?.picture && (
                  <Image source={{ uri: `${backendBaseUrl}${selectedContractor.picture}` }} style={styles.pickedImage} />
                )
              )}

              <View style={styles.modalButtonContainer}>
                <Button title="Cancel" onPress={() => setUpdateModalVisible(false)} color="#6c757d" />
                <Button title="Save Changes" onPress={handleUpdateContractor} color="#007bff" />
              </View>
            </View>
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#f0f2f5',
    alignItems: 'center',
    paddingTop: 50,
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    marginBottom: 20,
    color: '#333',
    textAlign: 'center',
  },
  topButtonsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: 20,
    paddingHorizontal: 10,
  },
  addButton: {
    backgroundColor: '#007bff',
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 5,
  },
  logoutButton: {
    backgroundColor: '#dc3545',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 5,
  },
  logoutButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  noDataText: {
    fontSize: 18,
    color: '#666',
    marginTop: 50,
  },
  listContent: {
  width: '100%',
  paddingBottom: 20,
  paddingHorizontal: 10,
},
  contractorCard: {
  backgroundColor: '#fff',
  borderRadius: 10,
  padding: 15,
  marginBottom: 15,
  shadowColor: '#000',
  shadowOffset: { width: 0, height: 2 },
  shadowOpacity: 0.1,
  shadowRadius: 4,
  elevation: 3,
  width: '100%',
  flexDirection: 'column', // Changed from 'row' to 'column'
  alignItems: 'center', // Center content horizontally
},
  contractorImage: {
  width: 100,
  height: 100,
  borderRadius: 50,
  marginBottom: 10,
  borderWidth: 1,
  borderColor: '#eee',
  resizeMode: 'cover',
},
cardDetails: {
  width: '100%',
  paddingHorizontal: 5,
  marginBottom: 10,
},
contractorName: {
  fontSize: 18,
  fontWeight: 'bold',
  marginBottom: 4,
  color: '#007bff',
  textAlign: 'center',
  flexWrap: 'wrap',
},
contractorInfo: {
  fontSize: 14,
  color: '#333',
  marginBottom: 2,
  textAlign: 'center',
  flexWrap: 'wrap',
},
  cardButtonContainer: {
  flexDirection: 'row',
  justifyContent: 'space-between',
  width: '100%',
  paddingHorizontal: 5,
  gap: 10,
},
actionButton: {
  paddingVertical: 8,
  paddingHorizontal: 12,
  borderRadius: 5,
  flex: 1,
  alignItems: 'center',
  shadowColor: '#000',
  shadowOffset: { width: 0, height: 1 },
  shadowOpacity: 0.2,
  shadowRadius: 2,
  elevation: 3,
},
  actionButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 12,
  },
  updateButton: {
    backgroundColor: '#007bff',
  },
  deleteButton: {
    backgroundColor: '#dc3545',
  },
  errorText: {
    color: 'red',
    fontSize: 16,
    marginBottom: 20,
    textAlign: 'center',
  },
  centeredView: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalScrollViewContent: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 20, // Add padding for scrolling
  },
  modalView: {
    margin: 20,
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 35,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
    width: '90%',
    maxWidth: 500,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 20,
    color: '#333',
  },
  input: {
    width: '100%',
    height: 45,
    borderColor: '#ccc',
    borderWidth: 1,
    borderRadius: 8,
    marginBottom: 15,
    paddingLeft: 15,
    fontSize: 16,
    backgroundColor: '#f9f9f9',
  },
  textArea: {
    height: 100,
    paddingVertical: 10,
    textAlignVertical: 'top',
  },
  imagePickerButton: {
    backgroundColor: '#6c757d',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
    marginBottom: 15,
  },
  imagePickerButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  pickedImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
    marginBottom: 15,
    resizeMode: 'cover',
    borderWidth: 1,
    borderColor: '#eee',
  },
  modalButtonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    marginTop: 20,
  },
});

export default AdminContractorsScreen;
