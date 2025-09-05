import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, Alert, Platform, Button } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
// FIX: Change this line to use named import
import { jwtDecode } from 'jwt-decode'; // Corrected import statement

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
  status: number;
}

const UserAccountScreen = () => {
  const [userData, setUserData] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  // Dynamically change the API URL based on the platform (Web or Mobile)
  // IMPORTANT: For mobile, replace '192.168.8.188' with your actual local IP address
  // where your Node.js backend is running.
  const backendBaseUrl = Platform.OS === 'web' ? 'http://localhost:3000' : 'http://192.168.8.188:3000';

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        setLoading(true);
        const token = await AsyncStorage.getItem('token');

        if (!token) {
          setError('No token found. Please log in.');
          setLoading(false);
          router.push('/login'); // Redirect to login if no token
          return;
        }

        // Decode the token to get the user ID
        let decodedToken: JwtPayload;
        try {
          decodedToken = jwtDecode<JwtPayload>(token);
        } catch (decodeError) {
          setError('Invalid token. Please log in again.');
          setLoading(false);
          await AsyncStorage.removeItem('token'); // Clear invalid token
          router.push('/login');
          return;
        }

        const userId = decodedToken.id;

        // Fetch user details from the backend
        const response = await fetch(`${backendBaseUrl}/api/users/${userId}`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`, // Send the token in the Authorization header
          },
        });

        const result = await response.json();

        if (response.ok) {
          setUserData(result);
        } else {
          setError(result.message || 'Failed to fetch user data.');
          Alert.alert('Error', result.message || 'Failed to fetch user data.');
          if (response.status === 401 || response.status === 403) {
            // Token expired or invalid, redirect to login
            await AsyncStorage.removeItem('token');
            router.push('/login');
          }
        }
      } catch (err: any) {
        setError('An error occurred while fetching user data: ' + err.message);
        Alert.alert('Error', 'An error occurred while fetching user data.');
      } finally {
        setLoading(false);
      }
    };

    fetchUserData();
  }, []); // Empty dependency array means this effect runs once on component mount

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
        <Text>Loading user data...</Text>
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
      <Text style={styles.title}>Welcome, {userData?.name || 'User'}!</Text>
      <View style={styles.detailContainer}>
        <Text style={styles.label}>Name:</Text>
        <Text style={styles.value}>{userData?.name}</Text>
      </View>
      <View style={styles.detailContainer}>
        <Text style={styles.label}>Email:</Text>
        <Text style={styles.value}>{userData?.email}</Text>
      </View>
      <View style={styles.detailContainer}>
        <Text style={styles.label}>Role:</Text>
        <Text style={styles.value}>{userData?.role}</Text>
      </View>
      <Button title="Logout" onPress={handleLogout} color="#ff6347" />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#f5f5f5',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 30,
    color: '#333',
  },
  detailContainer: {
    flexDirection: 'row',
    width: '90%',
    marginBottom: 15,
    padding: 15,
    backgroundColor: '#fff',
    borderRadius: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    alignItems: 'center',
  },
  label: {
    fontSize: 18,
    fontWeight: '600',
    color: '#555',
    marginRight: 10,
  },
  value: {
    fontSize: 18,
    color: '#000',
    flexShrink: 1, // Allow text to wrap
  },
  errorText: {
    color: 'red',
    fontSize: 16,
    marginBottom: 20,
    textAlign: 'center',
  },
});

export default UserAccountScreen;
