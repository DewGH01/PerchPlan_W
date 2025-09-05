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

// Define a type for user data
interface UserData {
  id: number;
  name: string;
  email: string;
  role: string;
  status: number; // 1 for active, 0 for inactive (soft deleted)
}

const AdminUsersScreen = () => {
  const [users, setUsers] = useState<UserData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isUpdateModalVisible, setUpdateModalVisible] = useState(false);
  const [selectedUser, setSelectedUser] = useState<UserData | null>(null);
  const [updatedName, setUpdatedName] = useState('');
  const [updatedEmail, setUpdatedEmail] = useState('');
  const [updatedRole, setUpdatedRole] = useState('');

  const router = useRouter();

  // Dynamically change the API URL based on the platform (Web or Mobile)
  // IMPORTANT: For mobile, replace '192.168.8.188' with your actual local IP address
  // where your Node.js backend is running.
  const backendBaseUrl = Platform.OS === 'web' ? 'http://localhost:3000' : 'http://192.168.8.188:3000';

  useEffect(() => {
    const checkAdminAndFetchUsers = async () => {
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

        // If admin, proceed to fetch users
        fetchUsers(token);
      } catch (err: any) {
        setError('Authentication check failed: ' + err.message);
        Alert.alert('Error', 'Authentication check failed.');
        setLoading(false);
      }
    };

    checkAdminAndFetchUsers();
  }, []); // Run once on component mount

  const fetchUsers = async (token: string) => {
    try {
      setLoading(true);
      const response = await fetch(`${backendBaseUrl}/api/users`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      });

      const result = await response.json();

      if (response.ok) {
        setUsers(result);
      } else {
        setError(result.message || 'Failed to fetch users.');
        Alert.alert('Error', result.message || 'Failed to fetch users.');
        if (response.status === 401 || response.status === 403) {
          await AsyncStorage.removeItem('token');
          router.push('/login');
        }
      }
    } catch (err: any) {
      setError('An error occurred while fetching users: ' + err.message);
      Alert.alert('Error', 'An error occurred while fetching users.');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdatePress = (user: UserData) => {
    setSelectedUser(user);
    setUpdatedName(user.name);
    setUpdatedEmail(user.email);
    setUpdatedRole(user.role);
    setUpdateModalVisible(true);
  };

  const handleUpdateUser = async () => {
    if (!selectedUser) return;

    if (!updatedName || !updatedEmail || !updatedRole) {
      Alert.alert('Error', 'All fields are required.');
      return;
    }

    try {
      const token = await AsyncStorage.getItem('token');
      if (!token) {
        Alert.alert('Error', 'No token found.');
        router.push('/login');
        return;
      }

      const response = await fetch(`${backendBaseUrl}/api/users/${selectedUser.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: updatedName,
          email: updatedEmail,
          role: updatedRole,
        }),
      });

      const result = await response.json();

      if (response.ok) {
        Alert.alert('Success', result.message || 'User updated successfully!');
        setUpdateModalVisible(false);
        fetchUsers(token); // Refresh the user list
      } else {
        Alert.alert('Error', result.message || 'Failed to update user.');
      }
    } catch (err: any) {
      Alert.alert('Error', 'An error occurred while updating user: ' + err.message);
    }
  };

  const handleDeleteUser = async (userId: number) => {
    Alert.alert(
      'Confirm Delete',
      'Are you sure you want to soft delete this user?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Delete',
          onPress: async () => {
            try {
              const token = await AsyncStorage.getItem('token');
              if (!token) {
                Alert.alert('Error', 'No token found.');
                router.push('/login');
                return;
              }

              const response = await fetch(`${backendBaseUrl}/api/users/${userId}`, {
                method: 'DELETE',
                headers: {
                  'Authorization': `Bearer ${token}`,
                },
              });

              const result = await response.json();

              if (response.ok) {
                Alert.alert('Success', result.message || 'User soft deleted successfully!');
                fetchUsers(token); // Refresh the user list
              } else {
                Alert.alert('Error', result.message || 'Failed to soft delete user.');
              }
            } catch (err: any) {
              Alert.alert('Error', 'An error occurred while deleting user: ' + err.message);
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
        <Text>Loading users...</Text>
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
      <Text style={styles.title}>Admin Panel - Active Users</Text>
      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <Text style={styles.logoutButtonText}>Logout</Text>
      </TouchableOpacity>

      {users.length === 0 ? (
        <Text style={styles.noUsersText}>No active users found.</Text>
      ) : (
        <FlatList
          data={users}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => (
            <View style={styles.userCard}>
              <Text style={styles.userName}>{item.name}</Text>
              <Text style={styles.userDetails}>Email: {item.email}</Text>
              <Text style={styles.userDetails}>Role: {item.role}</Text>
              <Text style={styles.userDetails}>Status: {item.status === 1 ? 'Active' : 'Inactive'}</Text>
              <View style={styles.buttonContainer}>
                <TouchableOpacity
                  style={[styles.actionButton, styles.updateButton]}
                  onPress={() => handleUpdatePress(item)}
                >
                  <Text style={styles.buttonText}>Update</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.actionButton, styles.deleteButton]}
                  onPress={() => handleDeleteUser(item.id)}
                >
                  <Text style={styles.buttonText}>Delete</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
          contentContainerStyle={styles.listContent}
        />
      )}

      {/* Update User Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={isUpdateModalVisible}
        onRequestClose={() => setUpdateModalVisible(false)}
      >
        <View style={styles.centeredView}>
          <View style={styles.modalView}>
            <Text style={styles.modalTitle}>Update User</Text>
            <TextInput
              style={styles.input}
              placeholder="Name"
              value={updatedName}
              onChangeText={setUpdatedName}
            />
            <TextInput
              style={styles.input}
              placeholder="Email"
              value={updatedEmail}
              onChangeText={setUpdatedEmail}
              keyboardType="email-address"
            />
            <TextInput
              style={styles.input}
              placeholder="Role (e.g., user, admin)"
              value={updatedRole}
              onChangeText={setUpdatedRole}
            />
            <View style={styles.modalButtonContainer}>
              <Button title="Cancel" onPress={() => setUpdateModalVisible(false)} color="#6c757d" />
              <Button title="Save Changes" onPress={handleUpdateUser} color="#28a745" />
            </View>
          </View>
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
  noUsersText: {
    fontSize: 18,
    color: '#666',
    marginTop: 50,
  },
  listContent: {
    width: '100%',
    paddingBottom: 20,
  },
  userCard: {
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
  userName: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 5,
    color: '#007bff',
  },
  userDetails: {
    fontSize: 16,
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
    backgroundColor: '#dc3545',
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
    maxWidth: 400,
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
  modalButtonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    marginTop: 20,
  },
});

export default AdminUsersScreen;
