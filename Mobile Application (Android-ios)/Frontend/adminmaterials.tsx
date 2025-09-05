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
  exp: number; 
  iat: number; 
}

// Define a type for material data
interface MaterialData {
  id: number;
  name: string;
  description: string;
  price: number; 
  unit: string;
  picture: string | null; 
  status: number; 
  created_at: string;
  updated_at: string;
}

const AdminMaterialsScreen = () => {
  const [materials, setMaterials] = useState<MaterialData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // State for Add Material Modal
  const [isAddModalVisible, setAddModalVisible] = useState(false);
  const [newName, setNewName] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newPrice, setNewPrice] = useState('');  
  const [newUnit, setNewUnit] = useState('');
  const [newPictureUri, setNewPictureUri] = useState<string | null>(null);  

  // State for Update Material Modal
  const [isUpdateModalVisible, setUpdateModalVisible] = useState(false);
  const [selectedMaterial, setSelectedMaterial] = useState<MaterialData | null>(null);
  const [updatedName, setUpdatedName] = useState('');
  const [updatedDescription, setUpdatedDescription] = useState('');
  const [updatedPrice, setUpdatedPrice] = useState('');  
  const [updatedUnit, setUpdatedUnit] = useState('');
  const [updatedStatus, setUpdatedStatus] = useState<string>('');  
  const [updatedPictureUri, setUpdatedPictureUri] = useState<string | null>(null);  

  const router = useRouter();

  
  const backendBaseUrl = Platform.OS === 'web' ? 'http://localhost:3000' : 'http://192.168.8.188:3000';

  useEffect(() => {
    const checkAdminAndFetchMaterials = async () => {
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
          router.push('/useraccount'); 
          return;
        }

        
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== 'granted') {
          Alert.alert('Permission Denied', 'Sorry, we need camera roll permissions to make this work!');
        }

         
        fetchMaterials();
      } catch (err: any) {
        setError('Authentication check failed: ' + err.message);
        Alert.alert('Error', 'Authentication check failed.');
        setLoading(false);
      }
    };

    checkAdminAndFetchMaterials();
  }, []); 

  const fetchMaterials = async () => {
    try {
      setLoading(true);
      
      const response = await fetch(`${backendBaseUrl}/api/materials`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          
        },
      });

      const result = await response.json();

      if (response.ok) {
        setMaterials(result); 
      } else {
        setError(result.message || 'Failed to fetch materials.');
        Alert.alert('Error', result.message || 'Failed to fetch materials.');
      }
    } catch (err: any) {
      setError('An error occurred while fetching materials: ' + err.message);
      Alert.alert('Error', 'An error occurred while fetching materials.');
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
      console.log('Picked Image URI:', result.assets[0].uri); 
    }
  };

  // Helper function to convert URI (file:// or data:image/base64) to Blob
  const uriToBlob = async (uri: string): Promise<Blob | null> => {
    try {
      const response = await fetch(uri);
      const blob = await response.blob();
      console.log('Converted URI to Blob:', blob); 
      return blob;
    } catch (error) {
      console.error('Error converting URI to Blob:', error);
      Alert.alert('Error', 'Failed to process image for upload.');
      return null;
    }
  };

  // --- Add Material Functions ---
  const handleAddMaterial = async () => {
    if (!newName.trim() || !newDescription.trim() || !newPrice.trim() || !newUnit.trim()) {
      Alert.alert('Error', 'Name, Description, Price, and Unit are required.');
      return;
    }

    const parsedPrice = parseFloat(newPrice.trim());
    if (isNaN(parsedPrice) || parsedPrice < 0) {
      Alert.alert('Error', 'Price must be a valid non-negative number.');
      return;
    }

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('name', newName.trim());
      formData.append('description', newDescription.trim());
      formData.append('price', parsedPrice.toString()); 
      formData.append('unit', newUnit.trim());

      if (newPictureUri) {
        const fileBlob = await uriToBlob(newPictureUri);
        if (fileBlob) {
          const fileName = `material_picture_${Date.now()}.${fileBlob.type.split('/')[1] || 'png'}`;
          formData.append('picture', fileBlob, fileName);
          console.log('Appended picture Blob to FormData:', fileName, fileBlob.type); 
        } else {
          console.warn('No valid image Blob to append to FormData for add.'); 
        }
      }

      console.log('FormData for Add (before fetch):', formData);

      const response = await fetch(`${backendBaseUrl}/api/materials`, {
        method: 'POST',
        headers: {
           
        },
        body: formData,
      });

      const result = await response.json();
      console.log('Backend Add Response:', result); 

      if (response.ok) {
        Alert.alert('Success', result.message || 'Material added successfully!');
        setAddModalVisible(false);
        // Clear form fields
        setNewName('');
        setNewDescription('');
        setNewPrice('');
        setNewUnit('');
        setNewPictureUri(null);
        fetchMaterials(); 
      } else {
        Alert.alert('Error', result.message || 'Failed to add material.');
      }
    } catch (err: any) {
      Alert.alert('Error', 'An error occurred while adding material: ' + err.message);
      console.error('Add Material Error:', err); 
    } finally {
      setLoading(false);
    }
  };

  // --- Update Material Functions ---
  const handleUpdatePress = (material: MaterialData) => {
    setSelectedMaterial(material);
    setUpdatedName(material.name);
    setUpdatedDescription(material.description);
    setUpdatedPrice(material.price.toString()); 
    setUpdatedUnit(material.unit);
    setUpdatedStatus(material.status.toString()); 
    setUpdatedPictureUri(null); 
    setUpdateModalVisible(true);
  };

  const handleUpdateMaterial = async () => {
    if (!selectedMaterial) return;

    // Validate price and status inputs explicitly
    const parsedPrice = parseFloat(updatedPrice.trim());
    if (isNaN(parsedPrice) || parsedPrice < 0) {
      Alert.alert('Error', 'Price must be a valid non-negative number.');
      return;
    }

    const parsedStatus = parseInt(updatedStatus);
    if (isNaN(parsedStatus) || (parsedStatus !== 0 && parsedStatus !== 1)) {
      Alert.alert('Error', 'Status must be 0 (Inactive) or 1 (Active).');
      return;
    }

    if (!updatedName.trim() || !updatedDescription.trim() || !updatedUnit.trim()) {
      Alert.alert('Error', 'Name, Description, and Unit are required.');
      return;
    }

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('name', updatedName.trim());
      formData.append('description', updatedDescription.trim());
      formData.append('price', parsedPrice.toString()); 
      formData.append('unit', updatedUnit.trim());
      formData.append('status', updatedStatus); 

      if (updatedPictureUri) {
        const fileBlob = await uriToBlob(updatedPictureUri);
        if (fileBlob) {
          const fileName = `material_picture_update_${Date.now()}.${fileBlob.type.split('/')[1] || 'png'}`;
          formData.append('picture', fileBlob, fileName);
          console.log('Appended updated picture Blob to FormData:', fileName, fileBlob.type); 
        } else {
          console.warn('No valid image Blob to append for update.'); 
        }
      }

      console.log('FormData for Update (before fetch):', formData);

      const response = await fetch(`${backendBaseUrl}/api/materials/${selectedMaterial.id}`, {
        method: 'PUT',
        headers: {
          
        },
        body: formData,
      });

      const result = await response.json();
      console.log('Backend Update Response:', result); 

      if (response.ok) {
        Alert.alert('Success', result.message || 'Material updated successfully!');
        setUpdateModalVisible(false);
        fetchMaterials(); 
      } else {
        Alert.alert('Error', result.message || 'Failed to update material.');
      }
    } catch (err: any) {
      Alert.alert('Error', 'An error occurred while updating material: ' + err.message);
      console.error('Update Material Error:', err); 
    } finally {
      setLoading(false);
    }
  };

  // --- Soft Delete Material Function ---
  const handleSoftDeleteMaterial = async (materialId: number) => {
    Alert.alert(
      'Confirm Soft Delete',
      'Are you sure you want to soft delete this material (status will be set to 0)?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Confirm',
          onPress: async () => {
            try {
              console.log('Attempting to DELETE material with ID:', materialId); 
              const response = await fetch(`${backendBaseUrl}/api/materials/${materialId}`, {
                method: 'DELETE',
                headers: {
                  
                },
              });

              const result = await response.json();
              console.log('Backend Delete Response:', result); 

              if (response.ok) {
                Alert.alert('Success', result.message || 'Material soft deleted successfully!');
                fetchMaterials(); 
              } else {
                Alert.alert('Error', result.message || 'Failed to soft delete material.');
              }
            } catch (err: any) {
              Alert.alert('Error', 'An error occurred while soft deleting material: ' + err.message);
              console.error('Delete Material Error:', err); 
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
      router.push('/login'); 
    } catch (e) {
      Alert.alert('Error', 'Failed to log out.');
    }
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#0000ff" />
        <Text>Loading materials...</Text>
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
      <Text style={styles.title}>Admin Panel - Materials</Text>
      <View style={styles.topButtonsContainer}>
        <TouchableOpacity style={styles.addButton} onPress={() => setAddModalVisible(true)}>
          <Text style={styles.buttonText}>Add New Material</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Text style={styles.logoutButtonText}>Logout</Text>
        </TouchableOpacity>
      </View>

      {materials.length === 0 ? (
        <Text style={styles.noDataText}>No materials found.</Text>
      ) : (
        <FlatList
          data={materials}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => (
            <View style={styles.materialCard}>
              {item.picture && (
                <Image
                  source={{ uri: `${backendBaseUrl}${item.picture}` }}
                  style={styles.materialImage}
                  onError={(e) => console.log('Image load error:', e.nativeEvent.error)}
                />
              )}
              <View style={styles.cardDetails}>
                <Text style={styles.materialName}>{item.name}</Text>
                <Text style={styles.materialInfo}>Description: {item.description}</Text>
                {/* FIX: Ensure item.price is a number before calling toFixed() */}
                <Text style={styles.materialInfo}>Price: ${parseFloat(item.price as any).toFixed(2)} {item.unit}</Text>
                <Text style={styles.materialInfo}>Status: {item.status === 1 ? 'Active' : 'Inactive'}</Text>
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
                  onPress={() => handleSoftDeleteMaterial(item.id)}
                >
                  <Text style={styles.actionButtonText}>Delete</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
          contentContainerStyle={styles.listContent}
        />
      )}

      {/* Add Material Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={isAddModalVisible}
        onRequestClose={() => setAddModalVisible(false)}
      >
        <View style={styles.centeredView}>
          <ScrollView contentContainerStyle={styles.modalScrollViewContent}>
            <View style={styles.modalView}>
              <Text style={styles.modalTitle}>Add New Material</Text>
              <TextInput style={styles.input} placeholder="Material Name" value={newName} onChangeText={setNewName} />
              <TextInput style={[styles.input, styles.textArea]} placeholder="Description" value={newDescription} onChangeText={setNewDescription} multiline numberOfLines={4} textAlignVertical="top" />
              <TextInput style={styles.input} placeholder="Price" value={newPrice} onChangeText={setNewPrice} keyboardType="numeric" />
              <TextInput style={styles.input} placeholder="Unit (e.g., per sq ft, kg)" value={newUnit} onChangeText={setNewUnit} />
              
              <TouchableOpacity style={styles.imagePickerButton} onPress={() => pickImage(setNewPictureUri)}>
                <Text style={styles.imagePickerButtonText}>Pick Image</Text>
              </TouchableOpacity>
              {newPictureUri && <Image source={{ uri: newPictureUri }} style={styles.pickedImage} />}

              <View style={styles.modalButtonContainer}>
                <Button title="Cancel" onPress={() => setAddModalVisible(false)} color="#6c757d" />
                <Button title="Add Material" onPress={handleAddMaterial} color="#28a745" />
              </View>
            </View>
          </ScrollView>
        </View>
      </Modal>

      {/* Update Material Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={isUpdateModalVisible}
        onRequestClose={() => setUpdateModalVisible(false)}
      >
        <View style={styles.centeredView}>
          <ScrollView contentContainerStyle={styles.modalScrollViewContent}>
            <View style={styles.modalView}>
              <Text style={styles.modalTitle}>Update Material</Text>
              <TextInput style={styles.input} placeholder="Material Name" value={updatedName} onChangeText={setUpdatedName} />
              <TextInput style={[styles.input, styles.textArea]} placeholder="Description" value={updatedDescription} onChangeText={setUpdatedDescription} multiline numberOfLines={4} textAlignVertical="top" />
              <TextInput style={styles.input} placeholder="Price" value={updatedPrice} onChangeText={setUpdatedPrice} keyboardType="numeric" />
              <TextInput style={styles.input} placeholder="Unit (e.g., per sq ft, kg)" value={updatedUnit} onChangeText={setUpdatedUnit} />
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
                selectedMaterial?.picture && (
                  <Image source={{ uri: `${backendBaseUrl}${selectedMaterial.picture}` }} style={styles.pickedImage} />
                )
              )}

              <View style={styles.modalButtonContainer}>
                <Button title="Cancel" onPress={() => setUpdateModalVisible(false)} color="#6c757d" />
                <Button title="Save Changes" onPress={handleUpdateMaterial} color="#007bff" />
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
  paddingBottom: 30,
  paddingHorizontal: 10,
},

  materialCard: {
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
  flexDirection: 'column', 
  alignItems: 'center',
},

  materialImage: {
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
  paddingHorizontal: 5,
},

  materialName: {
  fontSize: 18,
  fontWeight: 'bold',
  marginBottom: 5,
  color: '#007bff',
  textAlign: 'center',
  flexWrap: 'wrap',
},

  materialInfo: {
  fontSize: 14,
  color: '#555',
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
    paddingVertical: 20,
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

export default AdminMaterialsScreen;
