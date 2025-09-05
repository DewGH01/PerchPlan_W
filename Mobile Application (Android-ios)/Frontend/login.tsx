import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, Button, StyleSheet, Alert, Platform, TouchableOpacity } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage'; // Import AsyncStorage
import { useRouter } from 'expo-router'; // Use expo-router's useRouter hook for navigation
import { jwtDecode } from 'jwt-decode'; // Import jwtDecode to check token validity

// Define a type for the decoded JWT payload
interface JwtPayload {
  id: number;
  role: string;
  exp: number; // Expiration time
  iat: number; // Issued at time
}

const LoginScreen = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoggedIn, setIsLoggedIn] = useState(false); // New state to track login status
  const router = useRouter();

  // Dynamically change the API URL based on the platform (Web or Mobile)
  // IMPORTANT: For mobile, replace '192.168.8.188' with your actual local IP address
  // where your Node.js backend is running.
  const backendLoginUrl = Platform.OS === 'web' ? 'http://localhost:3000/api/login' : 'http://192.168.8.188:3000/api/login';

  // Check login status on component mount
  useEffect(() => {
    const checkLoginStatus = async () => {
      try {
        const token = await AsyncStorage.getItem('token');
        if (token) {
          try {
            const decodedToken: JwtPayload = jwtDecode(token);
            // Check if token is expired
            if (decodedToken.exp * 1000 < Date.now()) {
              await AsyncStorage.removeItem('token'); // Remove expired token
              setIsLoggedIn(false);
            } else {
              setIsLoggedIn(true);
            }
          } catch (decodeError) {
            // Token is malformed or invalid
            await AsyncStorage.removeItem('token');
            setIsLoggedIn(false);
          }
        } else {
          setIsLoggedIn(false);
        }
      } catch (e) {
        console.error('Failed to check login status:', e);
        setIsLoggedIn(false);
      }
    };
    checkLoginStatus();
  }, []);

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      return Alert.alert('Error', 'Please fill in both email and password');
    }

    try {
      const response = await fetch(backendLoginUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: email.trim(),
          password: password.trim(),
        }),
      });

      const result = await response.json();

      if (response.ok) {
        await AsyncStorage.setItem('token', result.token);
        setIsLoggedIn(true); // Update login status
        Alert.alert('Success', 'Logged in successfully!');

        if (result.role === 'admin') {
          router.push('/admin');
        } else {
          router.push('/useraccount');
        }
      } else {
        Alert.alert('Login Failed', result.message || 'Invalid credentials or something went wrong!');
      }
    } catch (error) {
      console.error('Login error:', error);
      Alert.alert('Error', 'An error occurred while logging in. Please check your network and server.');
    }
  };

  const handleLogout = async () => {
    try {
      await AsyncStorage.removeItem('token');
      setIsLoggedIn(false); // Update login status
      Alert.alert('Success', 'Logged out successfully!');
      // Optionally redirect to a public screen or stay on login
      router.push('/login'); // Stay on login screen
    } catch (e) {
      Alert.alert('Error', 'Failed to log out.');
    }
  };

  // New function to navigate back to home
  const handleGoHome = () => {
    router.push('/'); // Navigates to index.tsx (root route)
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Welcome Back!</Text>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Login to Your Account</Text>
        <TextInput
          style={styles.input}
          placeholder="Email"
          placeholderTextColor="#888"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
        />

        <TextInput
          style={styles.input}
          placeholder="Password"
          placeholderTextColor="#888"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />

        <TouchableOpacity style={styles.loginButton} onPress={handleLogin}>
          <Text style={styles.loginButtonText}>Login</Text>
        </TouchableOpacity>

        {isLoggedIn && (
          <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
            <Text style={styles.logoutButtonText}>Logout</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#eef2f6', // Light background color
    padding: 20,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#2c3e50', // Darker text for contrast
    marginBottom: 40,
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 15,
    padding: 30,
    width: '100%',
    maxWidth: 400, // Max width for larger screens
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 8, // Android shadow
  },
  cardTitle: {
    fontSize: 24,
    fontWeight: '600',
    color: '#34495e',
    marginBottom: 25,
  },
  input: {
    width: '100%',
    height: 50,
    borderColor: '#bdc3c7', // Light grey border
    borderWidth: 1,
    borderRadius: 10,
    marginBottom: 15,
    paddingLeft: 15,
    fontSize: 16,
    color: '#333',
    backgroundColor: '#f9f9f9', // Slightly off-white input background
  },
  loginButton: {
    backgroundColor: '#3498db', // Blue login button
    paddingVertical: 15,
    paddingHorizontal: 30,
    borderRadius: 10,
    marginTop: 10,
    width: '100%',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 5,
  },
  loginButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  logoutButton: {
    backgroundColor: '#e74c3c', // Red logout button
    paddingVertical: 15,
    paddingHorizontal: 30,
    borderRadius: 10,
    marginTop: 15,
    width: '100%',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 5,
  },
  logoutButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  // NEW: Styles for the Back to Home Button
  homeButton: {
    backgroundColor: '#6c757d', // Grey color for home button
    paddingVertical: 15,
    paddingHorizontal: 30,
    borderRadius: 10,
    marginTop: 15, // Space it from the login/logout buttons
    width: '100%',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 5,
  },
  homeButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },

});

export default LoginScreen;
