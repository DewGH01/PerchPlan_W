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
  ScrollView, // Use ScrollView for modal content if it gets long
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { jwtDecode } from 'jwt-decode'; // Ensure you have this installed: npm install jwt-decode

// Define a type for the decoded JWT payload
interface JwtPayload {
  id: number;
  role: string;
  exp: number; // Expiration time
  iat: number; // Issued at time
}

// Define a type for inquiry data
interface InquiryData {
  id: number;
  user_id: number | null; // Can be null for anonymous inquiries
  subject: string;
  message: string;
  status: number; // 1 for active/open, 0 for inactive/closed
  created_at: string;
  updated_at: string;
}

const AdminInquiriesScreen = () => {
  const [inquiries, setInquiries] = useState<InquiryData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isUpdateModalVisible, setUpdateModalVisible] = useState(false);
  const [selectedInquiry, setSelectedInquiry] = useState<InquiryData | null>(null);
  const [updatedSubject, setUpdatedSubject] = useState('');
  const [updatedMessage, setUpdatedMessage] = useState('');
  const [updatedStatus, setUpdatedStatus] = useState(''); // Will be '1' or '0' string

  const router = useRouter();

  // Dynamically change the API URL based on the platform (Web or Mobile)
  // IMPORTANT: For mobile, replace '192.168.8.188' with your actual local IP address
  // where your Node.js backend is running.
  const backendBaseUrl = Platform.OS === 'web' ? 'http://localhost:3000' : 'http://192.168.8.188:3000';

  useEffect(() => {
    const checkAdminAndFetchInquiries = async () => {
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

        // If admin, proceed to fetch inquiries
        fetchInquiries(token);
      } catch (err: any) {
        setError('Authentication check failed: ' + err.message);
        Alert.alert('Error', 'Authentication check failed.');
        setLoading(false);
      }
    };

    checkAdminAndFetchInquiries();
  }, []); // Run once on component mount

  const fetchInquiries = async (token: string) => {
    try {
      setLoading(true);
      const response = await fetch(`${backendBaseUrl}/api/inquiries`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      });

      const result = await response.json();

      if (response.ok) {
        setInquiries(result);
      } else {
        setError(result.message || 'Failed to fetch inquiries.');
        Alert.alert('Error', result.message || 'Failed to fetch inquiries.');
        if (response.status === 401 || response.status === 403) {
          await AsyncStorage.removeItem('token');
          router.push('/login');
        }
      }
    } catch (err: any) {
      setError('An error occurred while fetching inquiries: ' + err.message);
      Alert.alert('Error', 'An error occurred while fetching inquiries.');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdatePress = (inquiry: InquiryData) => {
    setSelectedInquiry(inquiry);
    setUpdatedSubject(inquiry.subject);
    setUpdatedMessage(inquiry.message);
    setUpdatedStatus(inquiry.status.toString()); // Convert number to string for TextInput
    setUpdateModalVisible(true);
  };

  const handleUpdateInquiry = async () => {
    if (!selectedInquiry) return;

    // Basic validation
    if (!updatedSubject.trim() || !updatedMessage.trim() || (updatedStatus !== '0' && updatedStatus !== '1')) {
      Alert.alert('Error', 'Subject, message, and status (0 or 1) are required.');
      return;
    }

    try {
      const token = await AsyncStorage.getItem('token');
      if (!token) {
        Alert.alert('Error', 'No token found.');
        router.push('/login');
        return;
      }

      const response = await fetch(`${backendBaseUrl}/api/inquiries/${selectedInquiry.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          subject: updatedSubject.trim(),
          message: updatedMessage.trim(),
          status: parseInt(updatedStatus), // Convert status back to number
        }),
      });

      const result = await response.json();

      if (response.ok) {
        Alert.alert('Success', result.message || 'Inquiry updated successfully!');
        setUpdateModalVisible(false);
        fetchInquiries(token); // Refresh the inquiry list
      } else {
        Alert.alert('Error', result.message || 'Failed to update inquiry.');
      }
    } catch (err: any) {
      Alert.alert('Error', 'An error occurred while updating inquiry: ' + err.message);
    }
  };

  const handleSoftDeleteInquiry = async (inquiryId: number) => {
    Alert.alert(
      'Confirm Soft Delete',
      'Are you sure you want to close/soft delete this inquiry (status will be set to 0)?',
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

              const response = await fetch(`${backendBaseUrl}/api/inquiries/${inquiryId}`, {
                method: 'DELETE', // This maps to your softDeleteInquiry backend function
                headers: {
                  'Authorization': `Bearer ${token}`,
                },
              });

              const result = await response.json();

              if (response.ok) {
                Alert.alert('Success', result.message || 'Inquiry soft deleted (status set to 0) successfully!');
                fetchInquiries(token); // Refresh the inquiry list
              } else {
                Alert.alert('Error', result.message || 'Failed to soft delete inquiry.');
              }
            } catch (err: any) {
              Alert.alert('Error', 'An error occurred while soft deleting inquiry: ' + err.message);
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
        <Text>Loading inquiries...</Text>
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
      <Text style={styles.title}>Admin Panel - Inquiries</Text>
      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <Text style={styles.logoutButtonText}>Logout</Text>
      </TouchableOpacity>

      {inquiries.length === 0 ? (
        <Text style={styles.noInquiriesText}>No inquiries found.</Text>
      ) : (
        <FlatList
          data={inquiries}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => (
            <View style={styles.inquiryCard}>
              <Text style={styles.inquirySubject}>Subject: {item.subject}</Text>
              <Text style={styles.inquiryDetails}>Message: {item.message}</Text>
              <Text style={styles.inquiryDetails}>User ID: {item.user_id || 'Anonymous'}</Text>
              <Text style={styles.inquiryDetails}>
                Status: {item.status === 1 ? 'Open' : 'Closed/Resolved'}
              </Text>
              <Text style={styles.inquiryDetails}>Created: {new Date(item.created_at).toLocaleString()}</Text>
              <Text style={styles.inquiryDetails}>Updated: {new Date(item.updated_at).toLocaleString()}</Text>
              <View style={styles.buttonContainer}>
                <TouchableOpacity
                  style={[styles.actionButton, styles.updateButton]}
                  onPress={() => handleUpdatePress(item)}
                >
                  <Text style={styles.buttonText}>Update</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.actionButton, styles.deleteButton]}
                  onPress={() => handleSoftDeleteInquiry(item.id)}
                >
                  <Text style={styles.buttonText}>Close Inquiry</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
          contentContainerStyle={styles.listContent}
        />
      )}

      {/* Update Inquiry Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={isUpdateModalVisible}
        onRequestClose={() => setUpdateModalVisible(false)}
      >
        <View style={styles.centeredView}>
          <ScrollView contentContainerStyle={styles.modalScrollViewContent}>
            <View style={styles.modalView}>
              <Text style={styles.modalTitle}>Update Inquiry</Text>
              <TextInput
                style={styles.input}
                placeholder="Subject"
                value={updatedSubject}
                onChangeText={setUpdatedSubject}
              />
              <TextInput
                style={[styles.input, styles.messageInput]}
                placeholder="Message"
                value={updatedMessage}
                onChangeText={setUpdatedMessage}
                multiline
                numberOfLines={4}
                textAlignVertical="top"
              />
              <TextInput
                style={styles.input}
                placeholder="Status (1 for Open, 0 for Closed)"
                value={updatedStatus}
                onChangeText={setUpdatedStatus}
                keyboardType="numeric"
              />
              <View style={styles.modalButtonContainer}>
                <Button title="Cancel" onPress={() => setUpdateModalVisible(false)} color="#6c757d" />
                <Button title="Save Changes" onPress={handleUpdateInquiry} color="#28a745" />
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
  logoutButton: {
    backgroundColor: '#dc3545',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
    alignSelf: 'flex-end',
    marginBottom: 20,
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
  noInquiriesText: {
    fontSize: 18,
    color: '#666',
    marginTop: 50,
  },
  listContent: {
    width: '100%',
    paddingBottom: 20,
  },
  inquiryCard: {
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
  },
  inquirySubject: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 5,
    color: '#007bff',
  },
  inquiryDetails: {
    fontSize: 14,
    color: '#555',
    marginBottom: 3,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 15,
  },
  actionButton: {
    paddingVertical: 8,
    paddingHorizontal: 15,
    borderRadius: 5,
    minWidth: 90,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 3,
  },
  updateButton: {
    backgroundColor: '#007bff',
  },
  deleteButton: {
    backgroundColor: '#dc3545', // Red for "Close Inquiry" (soft delete)
  },
  buttonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 14,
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
    backgroundColor: 'rgba(0,0,0,0.5)', // Dim background
  },
  modalView: {
    margin: 20,
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 35,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
    width: '90%',
    maxWidth: 500, // Max width for larger screens
  },
  modalScrollViewContent: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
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
  messageInput: {
    height: 120, // Larger height for message
    paddingVertical: 10,
  },
  modalButtonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    marginTop: 20,
  },
});

export default AdminInquiriesScreen;
