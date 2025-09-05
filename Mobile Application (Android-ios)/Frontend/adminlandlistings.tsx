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

// Define a type for land listing data
interface LandListingData {
  id: number;
  location: string;
  area: number;
  area_unit: string;
  price: number;
  description: string;
  picture: string | null; // URL or path to the image
  status: number; // 1 for active, 0 for inactive
  created_at: string;
  updated_at: string;
}

const AdminLandListingsScreen = () => {
  const [landListings, setLandListings] = useState<LandListingData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // State for Add Land Listing Modal
  const [isAddModalVisible, setAddModalVisible] = useState(false);
  const [newLocation, setNewLocation] = useState('');
  const [newArea, setNewArea] = useState('');
  const [newAreaUnit, setNewAreaUnit] = useState('');
  const [newPrice, setNewPrice] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newPictureUri, setNewPictureUri] = useState<string | null>(null); // URI from image picker

  // State for Update Land Listing Modal
  const [isUpdateModalVisible, setUpdateModalVisible] = useState(false);
  const [selectedLandListing, setSelectedLandListing] = useState<LandListingData | null>(null);
  const [updatedLocation, setUpdatedLocation] = useState('');
  const [updatedArea, setUpdatedArea] = useState('');
  const [updatedAreaUnit, setUpdatedAreaUnit] = useState('');
  const [updatedPrice, setUpdatedPrice] = useState('');
  const [updatedDescription, setUpdatedDescription] = useState('');
  const [updatedStatus, setUpdatedStatus] = useState<string>(''); // '1' or '0' string
  const [updatedPictureUri, setUpdatedPictureUri] = useState<string | null>(null); // URI for new image

  const router = useRouter();

  // Dynamically change the API URL based on the platform (Web or Mobile)
  // IMPORTANT: For mobile, replace '192.168.8.188' with your actual local IP address
  // where your Node.js backend is running.
  const backendBaseUrl = Platform.OS === 'web' ? 'http://localhost:3000' : 'http://192.168.8.188:3000';

  useEffect(() => {
    const checkAdminAndFetchLandListings = async () => {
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

        // If admin, proceed to fetch land listings
        // Using the public /api/landlistings endpoint as per request
        fetchLandListings();
      } catch (err: any) {
        setError('Authentication check failed: ' + err.message);
        Alert.alert('Error', 'Authentication check failed.');
        setLoading(false);
      }
    };

    checkAdminAndFetchLandListings();
  }, []); // Run once on component mount

  const fetchLandListings = async () => {
    try {
      setLoading(true);
      // Fetches from the public /api/landlistings endpoint
      const response = await fetch(`${backendBaseUrl}/api/landlistings`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          // No Authorization header needed as per current backend routes for landlistings
        },
      });

      const result = await response.json();

      if (response.ok) {
        setLandListings(result); // Admin view shows all listings
      } else {
        setError(result.message || 'Failed to fetch land listings.');
        Alert.alert('Error', result.message || 'Failed to fetch land listings.');
      }
    } catch (err: any) {
      setError('An error occurred while fetching land listings: ' + err.message);
      Alert.alert('Error', 'An error occurred while fetching land listings.');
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

  // --- Add Land Listing Functions ---
  const handleAddLandListing = async () => {
    if (!newLocation.trim() || !newArea.trim() || !newAreaUnit.trim() || !newPrice.trim() || !newDescription.trim()) {
      Alert.alert('Error', 'All fields are required.');
      return;
    }

    const parsedArea = parseFloat(newArea.trim());
    const parsedPrice = parseFloat(newPrice.trim());

    if (isNaN(parsedArea) || parsedArea <= 0) {
      Alert.alert('Error', 'Area must be a valid positive number.');
      return;
    }
    if (isNaN(parsedPrice) || parsedPrice < 0) {
      Alert.alert('Error', 'Price must be a valid non-negative number.');
      return;
    }

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('location', newLocation.trim());
      formData.append('area', parsedArea.toString());
      formData.append('area_unit', newAreaUnit.trim());
      formData.append('price', parsedPrice.toString());
      formData.append('description', newDescription.trim());

      if (newPictureUri) {
        const fileBlob = await uriToBlob(newPictureUri);
        if (fileBlob) {
          const fileName = `land_listing_picture_${Date.now()}.${fileBlob.type.split('/')[1] || 'png'}`;
          formData.append('picture', fileBlob, fileName);
          console.log('Appended picture Blob to FormData:', fileName, fileBlob.type); // DEBUG
        } else {
          console.warn('No valid image Blob to append to FormData for add.'); // DEBUG
        }
      }

      console.log('FormData for Add (before fetch):', formData);

      const response = await fetch(`${backendBaseUrl}/api/landlistings`, {
        method: 'POST',
        headers: {
          // No Authorization header needed as per current backend routes for landlistings
        },
        body: formData,
      });

      const result = await response.json();
      console.log('Backend Add Response:', result); // DEBUG: Log backend response

      if (response.ok) {
        Alert.alert('Success', result.message || 'Land listing added successfully!');
        setAddModalVisible(false);
        // Clear form fields
        setNewLocation('');
        setNewArea('');
        setNewAreaUnit('');
        setNewPrice('');
        setNewDescription('');
        setNewPictureUri(null);
        fetchLandListings(); // Refresh the list
      } else {
        Alert.alert('Error', result.message || 'Failed to add land listing.');
      }
    } catch (err: any) {
      Alert.alert('Error', 'An error occurred while adding land listing: ' + err.message);
      console.error('Add Land Listing Error:', err); // DEBUG: Log full error
    } finally {
      setLoading(false);
    }
  };

  // --- Update Land Listing Functions ---
  const handleUpdatePress = (listing: LandListingData) => {
    setSelectedLandListing(listing);
    setUpdatedLocation(listing.location);
    setUpdatedArea(listing.area.toString());
    setUpdatedAreaUnit(listing.area_unit);
    setUpdatedPrice(listing.price.toString());
    setUpdatedDescription(listing.description);
    setUpdatedStatus(listing.status.toString()); // Ensure it's a string '0' or '1'
    setUpdatedPictureUri(null); // Reset picture URI for update, user will pick new one if needed
    setUpdateModalVisible(true);
  };

  const handleUpdateLandListing = async () => {
    if (!selectedLandListing) return;

    // Validate numeric and status inputs explicitly
    const parsedArea = parseFloat(updatedArea.trim());
    const parsedPrice = parseFloat(updatedPrice.trim());
    const parsedStatus = parseInt(updatedStatus);

    if (isNaN(parsedArea) || parsedArea <= 0) {
      Alert.alert('Error', 'Area must be a valid positive number.');
      return;
    }
    if (isNaN(parsedPrice) || parsedPrice < 0) {
      Alert.alert('Error', 'Price must be a valid non-negative number.');
      return;
    }
    if (isNaN(parsedStatus) || (parsedStatus !== 0 && parsedStatus !== 1)) {
      Alert.alert('Error', 'Status must be 0 (Inactive) or 1 (Active).');
      return;
    }

    if (!updatedLocation.trim() || !updatedAreaUnit.trim() || !updatedDescription.trim()) {
      Alert.alert('Error', 'Location, Area Unit, and Description are required.');
      return;
    }

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('location', updatedLocation.trim());
      formData.append('area', parsedArea.toString());
      formData.append('area_unit', updatedAreaUnit.trim());
      formData.append('price', parsedPrice.toString());
      formData.append('description', updatedDescription.trim());
      formData.append('status', updatedStatus); // Send as string, backend will parse

      if (updatedPictureUri) {
        const fileBlob = await uriToBlob(updatedPictureUri);
        if (fileBlob) {
          const fileName = `land_listing_picture_update_${Date.now()}.${fileBlob.type.split('/')[1] || 'png'}`;
          formData.append('picture', fileBlob, fileName);
          console.log('Appended updated picture Blob to FormData:', fileName, fileBlob.type); // DEBUG
        } else {
          console.warn('No valid image Blob to append for update.'); // DEBUG
        }
      }

      console.log('FormData for Update (before fetch):', formData);

      const response = await fetch(`${backendBaseUrl}/api/landlistings/${selectedLandListing.id}`, {
        method: 'PUT',
        headers: {
          // No Authorization header needed as per current backend routes for landlistings
        },
        body: formData,
      });

      const result = await response.json();
      console.log('Backend Update Response:', result); // DEBUG: Log backend response

      if (response.ok) {
        Alert.alert('Success', result.message || 'Land listing updated successfully!');
        setUpdateModalVisible(false);
        fetchLandListings(); // Refresh the list
      } else {
        Alert.alert('Error', result.message || 'Failed to update land listing.');
      }
    } catch (err: any) {
      Alert.alert('Error', 'An error occurred while updating land listing: ' + err.message);
      console.error('Update Land Listing Error:', err); // DEBUG: Log full error
    } finally {
      setLoading(false);
    }
  };

  // --- Soft Delete Land Listing Function ---
  const handleSoftDeleteLandListing = async (listingId: number) => {
    Alert.alert(
      'Confirm Soft Delete',
      'Are you sure you want to soft delete this land listing (status will be set to 0)?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Confirm',
          onPress: async () => {
            try {
              console.log('Attempting to DELETE land listing with ID:', listingId); // DEBUG: Log ID
              const response = await fetch(`${backendBaseUrl}/api/landlistings/${listingId}`, {
                method: 'DELETE',
                headers: {
                  // No Authorization header needed as per current backend routes for landlistings
                },
              });

              const result = await response.json();
              console.log('Backend Delete Response:', result); // DEBUG: Log backend response

              if (response.ok) {
                Alert.alert('Success', result.message || 'Land listing soft deleted successfully!');
                fetchLandListings(); // Refresh the list
              } else {
                Alert.alert('Error', result.message || 'Failed to soft delete land listing.');
              }
            } catch (err: any) {
              Alert.alert('Error', 'An error occurred while soft deleting land listing: ' + err.message);
              console.error('Delete Land Listing Error:', err); // DEBUG: Log full error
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
        <Text>Loading land listings...</Text>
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
      <Text style={styles.title}>Admin Panel - Land Listings</Text>
      <View style={styles.topButtonsContainer}>
        <TouchableOpacity style={styles.addButton} onPress={() => setAddModalVisible(true)}>
          <Text style={styles.buttonText}>Add New Listing</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Text style={styles.logoutButtonText}>Logout</Text>
        </TouchableOpacity>
      </View>

      {landListings.length === 0 ? (
        <Text style={styles.noDataText}>No land listings found.</Text>
      ) : (
        <FlatList
          data={landListings}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => (
            <View style={styles.listingCard}>
              {item.picture && (
                <Image
                  source={{ uri: `${backendBaseUrl}${item.picture}` }}
                  style={styles.listingImage}
                  onError={(e) => console.log('Image load error:', e.nativeEvent.error)}
                />
              )}
              <View style={styles.cardDetails}>
                <Text style={styles.listingLocation}>{item.location}</Text>
                <Text style={styles.listingInfo}>Area: {item.area} {item.area_unit}</Text>
                <Text style={styles.listingInfo}>Price: LKR{parseFloat(item.price as any).toFixed(2)}</Text>
                <Text style={styles.listingInfo}>Description: {item.description}</Text>
                <Text style={styles.listingInfo}>Status: {item.status === 1 ? 'Active' : 'Inactive'}</Text>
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
                  onPress={() => handleSoftDeleteLandListing(item.id)}
                >
                  <Text style={styles.actionButtonText}>Delete</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
          contentContainerStyle={styles.listContent}
        />
      )}

      {/* Add Land Listing Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={isAddModalVisible}
        onRequestClose={() => setAddModalVisible(false)}
      >
        <View style={styles.centeredView}>
          <ScrollView contentContainerStyle={styles.modalScrollViewContent}>
            <View style={styles.modalView}>
              <Text style={styles.modalTitle}>Add New Land Listing</Text>
              <TextInput style={styles.input} placeholder="Location" value={newLocation} onChangeText={setNewLocation} />
              <TextInput style={styles.input} placeholder="Area (e.g., 1000)" value={newArea} onChangeText={setNewArea} keyboardType="numeric" />
              <TextInput style={styles.input} placeholder="Area Unit (e.g., sq ft, perches)" value={newAreaUnit} onChangeText={setNewAreaUnit} />
              <TextInput style={styles.input} placeholder="Price (e.g., 500000)" value={newPrice} onChangeText={setNewPrice} keyboardType="numeric" />
              <TextInput style={[styles.input, styles.textArea]} placeholder="Description" value={newDescription} onChangeText={setNewDescription} multiline numberOfLines={4} textAlignVertical="top" />
              
              <TouchableOpacity style={styles.imagePickerButton} onPress={() => pickImage(setNewPictureUri)}>
                <Text style={styles.imagePickerButtonText}>Pick Image</Text>
              </TouchableOpacity>
              {newPictureUri && <Image source={{ uri: newPictureUri }} style={styles.pickedImage} />}

              <View style={styles.modalButtonContainer}>
                <Button title="Cancel" onPress={() => setAddModalVisible(false)} color="#6c757d" />
                <Button title="Add Listing" onPress={handleAddLandListing} color="#28a745" />
              </View>
            </View>
          </ScrollView>
        </View>
      </Modal>

      {/* Update Land Listing Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={isUpdateModalVisible}
        onRequestClose={() => setUpdateModalVisible(false)}
      >
        <View style={styles.centeredView}>
          <ScrollView contentContainerStyle={styles.modalScrollViewContent}>
            <View style={styles.modalView}>
              <Text style={styles.modalTitle}>Update Land Listing</Text>
              <TextInput style={styles.input} placeholder="Location" value={updatedLocation} onChangeText={setUpdatedLocation} />
              <TextInput style={styles.input} placeholder="Area" value={updatedArea} onChangeText={setUpdatedArea} keyboardType="numeric" />
              <TextInput style={styles.input} placeholder="Area Unit" value={updatedAreaUnit} onChangeText={setUpdatedAreaUnit} />
              <TextInput style={styles.input} placeholder="Price" value={updatedPrice} onChangeText={setUpdatedPrice} keyboardType="numeric" />
              <TextInput style={[styles.input, styles.textArea]} placeholder="Description" value={updatedDescription} onChangeText={setUpdatedDescription} multiline numberOfLines={4} textAlignVertical="top" />
              <TextInput
                style={styles.input}
                placeholder="Status (1 for Active, 0 for Inactive)"
                value={updatedStatus}
                onChangeText={(text) => {
                  if (text === '0' || text === '1' || text === '') {
                    setUpdatedStatus(text);
                  }
                }}
                keyboardType="numeric"
                maxLength={1}
              />

              <TouchableOpacity style={styles.imagePickerButton} onPress={() => pickImage(setUpdatedPictureUri)}>
                <Text style={styles.imagePickerButtonText}>Change Image</Text>
              </TouchableOpacity>
              {updatedPictureUri ? (
                <Image source={{ uri: updatedPictureUri }} style={styles.pickedImage} />
              ) : (
                selectedLandListing?.picture && (
                  <Image source={{ uri: `${backendBaseUrl}${selectedLandListing.picture}` }} style={styles.pickedImage} />
                )
              )}

              <View style={styles.modalButtonContainer}>
                <Button title="Cancel" onPress={() => setUpdateModalVisible(false)} color="#6c757d" />
                <Button title="Save Changes" onPress={handleUpdateLandListing} color="#007bff" />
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
    padding: 10,
    backgroundColor: '#f0f2f5',
    alignItems: 'center',
    paddingTop: 50,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#333',
    textAlign: 'center',
  },
  topButtonsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: 15,
    paddingHorizontal: 5,
  },
  addButton: {
    backgroundColor: '#007bff',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 5,
    flex: 1,
    marginRight: 5,
    alignItems: 'center',
  },
  logoutButton: {
    backgroundColor: '#dc3545',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 5,
    flex: 1,
    marginLeft: 5,
    alignItems: 'center',
  },
  logoutButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  buttonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  noDataText: {
    fontSize: 16,
    color: '#666',
    marginTop: 30,
  },
  listContent: {
    width: '100%',
    paddingBottom: 20,
    paddingHorizontal: 10,
  },
  listingCard: {
  backgroundColor: '#fff',
  borderRadius: 10,
  padding: 10,
  marginBottom: 10,
  shadowColor: '#000',
  shadowOffset: { width: 0, height: 2 },
  shadowOpacity: 0.1,
  shadowRadius: 4,
  elevation: 3,
  width: '100%',
},
  listingImage: {
  width: '100%',
  height: 180,
  borderRadius: 10,
  marginBottom: 10,
  borderWidth: 1,
  borderColor: '#eee',
  resizeMode: 'cover',
},
  cardDetails: {
  width: '100%',
  marginBottom: 10,
},
  listingLocation: {
  fontSize: 16,
  fontWeight: 'bold',
  marginBottom: 4,
  color: '#007bff',
  flexWrap: 'wrap',
},

listingInfo: {
  fontSize: 13,
  color: '#333',
  marginBottom: 2,
  flexWrap: 'wrap',
},
  cardButtonContainer: {
  flexDirection: 'row',
  justifyContent: 'space-between',
  width: '100%',
  marginTop: 5,
  gap: 5,
},

actionButton: {
  paddingVertical: 6,
  paddingHorizontal: 10,
  borderRadius: 5,
  flex: 1,
  alignItems: 'center',
  shadowColor: '#000',
  shadowOffset: { width: 0, height: 1 },
  shadowOpacity: 0.2,
  shadowRadius: 2,
  elevation: 3,
  marginBottom: 5,
},

actionButtonText: {
  color: '#fff',
  fontWeight: 'bold',
  fontSize: 12,
  textAlign: 'center',
},
  updateButton: {
    backgroundColor: '#007bff',
  },
  deleteButton: {
    backgroundColor: '#dc3545',
  },
  errorText: {
    color: 'red',
    fontSize: 14,
    marginBottom: 15,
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
    paddingVertical: 10,
  },
  modalView: {
    margin: 10,
    backgroundColor: 'white',
    borderRadius: 15,
    padding: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
    width: '95%',
    maxWidth: 400,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#333',
  },
  input: {
    width: '100%',
    height: 40,
    borderColor: '#ccc',
    borderWidth: 1,
    borderRadius: 8,
    marginBottom: 10,
    paddingLeft: 10,
    fontSize: 14,
    backgroundColor: '#f9f9f9',
  },
  textArea: {
    height: 80,
    paddingVertical: 8,
    textAlignVertical: 'top',
  },
  imagePickerButton: {
    backgroundColor: '#6c757d',
    paddingVertical: 8,
    paddingHorizontal: 15,
    borderRadius: 8,
    marginBottom: 10,
  },
  imagePickerButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  pickedImage: {
    width: 80,
    height: 80,
    borderRadius: 40,
    marginBottom: 10,
    resizeMode: 'cover',
    borderWidth: 1,
    borderColor: '#eee',
  },
  modalButtonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    marginTop: 15,
  },
});

export default AdminLandListingsScreen;
