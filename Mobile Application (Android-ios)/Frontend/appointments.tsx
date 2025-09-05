import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  Alert,
  Platform,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Button,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { jwtDecode } from 'jwt-decode';
import DateTimePicker from '@react-native-community/datetimepicker'; // Install: npx expo install @react-native-community/datetimepicker

// Define a type for the decoded JWT payload
interface JwtPayload {
  id: number;
  role: string;
  exp: number; // Expiration time
  iat: number; // Issued at time
}

const AppointmentsScreen = () => {
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhoneNumber, setCustomerPhoneNumber] = useState('');
  const [appointmentDate, setAppointmentDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [appointmentTime, setAppointmentTime] = useState(new Date());
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const router = useRouter();

  // Dynamically change the API URL based on the platform (Web or Mobile)
  const backendBaseUrl = Platform.OS === 'web' ? 'http://localhost:3000' : 'http://192.168.8.188:3000';

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const token = await AsyncStorage.getItem('token');
        if (!token) {
          Alert.alert('Authentication Required', 'Please log in to book an appointment.');
          router.push('/login');
          return;
        }
        // Basic token validity check
        try {
          const decodedToken: JwtPayload = jwtDecode(token);
          if (decodedToken.exp * 1000 < Date.now()) {
            Alert.alert('Session Expired', 'Your session has expired. Please log in again.');
            await AsyncStorage.removeItem('token');
            router.push('/login');
            return;
          }
        } catch (decodeError) {
          Alert.alert('Invalid Token', 'Your login session is invalid. Please log in again.');
          await AsyncStorage.removeItem('token');
          router.push('/login');
          return;
        }
      } catch (err: any) {
        setError('Authentication check failed: ' + err.message);
        Alert.alert('Error', 'Authentication check failed.');
      }
    };
    checkAuth();
  }, []);

  // --- Date/Time Picker Handlers ---
  const onChangeDate = (event: any, selectedDate?: Date) => {
    const currentDate = selectedDate || appointmentDate;
    setShowDatePicker(Platform.OS === 'ios');
    setAppointmentDate(currentDate);
  };

  const onChangeTime = (event: any, selectedTime?: Date) => {
    const currentTime = selectedTime || appointmentTime;
    setShowTimePicker(Platform.OS === 'ios');
    setAppointmentTime(currentTime);
  };

  const handleCreateAppointment = async () => {
    if (!customerName.trim() || !customerEmail.trim() || !appointmentDate || !appointmentTime) {
      Alert.alert('Error', 'Customer Name, Email, Date, and Time are required.');
      return;
    }

    setLoading(true);
    try {
      const token = await AsyncStorage.getItem('token');
      if (!token) {
        Alert.alert('Error', 'No token found. Please log in.');
        router.push('/login');
        return;
      }

      // Format date and time for backend
      const formattedDate = appointmentDate.toISOString().split('T')[0]; // YYYY-MM-DD
      const formattedTime = appointmentTime.toTimeString().split(' ')[0]; // HH:MM:SS

      const newAppointment = {
        customer_name: customerName.trim(),
        customer_email: customerEmail.trim(),
        customer_phone_number: customerPhoneNumber.trim() || null, // Allow null if empty
        appointment_date: formattedDate,
        appointment_time: formattedTime,
        description: description.trim() || null, // Allow null if empty
      };

      console.log('New Appointment Data sent to backend:', newAppointment);

      const response = await fetch(`${backendBaseUrl}/api/appointments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(newAppointment),
      });

      const result = await response.json();
      console.log('Backend Create Appointment Response:', result);

      if (response.ok) {
        Alert.alert('Success', result.message || 'Appointment booked successfully!');
        // Clear form fields after successful booking
        setCustomerName('');
        setCustomerEmail('');
        setCustomerPhoneNumber('');
        setAppointmentDate(new Date());
        setAppointmentTime(new Date());
        setDescription('');
      } else {
        Alert.alert('Error', result.message || 'Failed to book appointment.');
      }
    } catch (err: any) {
      Alert.alert('Error', 'An error occurred while booking appointment: ' + err.message);
      console.error('Create Appointment Error:', err);
    } finally {
      setLoading(false);
    }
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
        <Text>Booking appointment...</Text>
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
      <Text style={styles.title}>Book a New Appointment</Text>
      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <Text style={styles.logoutButtonText}>Logout</Text>
      </TouchableOpacity>

      <ScrollView contentContainerStyle={styles.formContainer}>
        <TextInput style={styles.input} placeholder="Your Name" value={customerName} onChangeText={setCustomerName} />
        <TextInput style={styles.input} placeholder="Your Email" value={customerEmail} onChangeText={setCustomerEmail} keyboardType="email-address" autoCapitalize="none" />
        <TextInput style={styles.input} placeholder="Your Phone Number (Optional)" value={customerPhoneNumber} onChangeText={setCustomerPhoneNumber} keyboardType="phone-pad" />
        
        <TouchableOpacity style={styles.datePickerButton} onPress={() => setShowDatePicker(true)}>
          <Text style={styles.datePickerButtonText}>Select Date: {appointmentDate.toLocaleDateString()}</Text>
        </TouchableOpacity>
        {showDatePicker && (
          <DateTimePicker
            testID="datePicker"
            value={appointmentDate}
            mode="date"
            display="default"
            onChange={onChangeDate}
          />
        )}

        <TouchableOpacity style={styles.datePickerButton} onPress={() => setShowTimePicker(true)}>
          <Text style={styles.datePickerButtonText}>Select Time: {appointmentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</Text>
        </TouchableOpacity>
        {showTimePicker && (
          <DateTimePicker
            testID="timePicker"
            value={appointmentTime}
            mode="time"
            display="default"
            onChange={onChangeTime}
          />
        )}

        <TextInput style={[styles.input, styles.textArea]} placeholder="Description (Optional)" value={description} onChangeText={setDescription} multiline numberOfLines={4} textAlignVertical="top" />

        <TouchableOpacity style={styles.bookButton} onPress={handleCreateAppointment}>
          <Text style={styles.bookButtonText}>Book Appointment</Text>
        </TouchableOpacity>
      </ScrollView>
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
  formContainer: {
    width: '100%',
    paddingBottom: 20,
    alignItems: 'center',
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
  datePickerButton: {
    backgroundColor: '#6c757d',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
    marginBottom: 15,
    width: '100%',
    alignItems: 'center',
  },
  datePickerButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  bookButton: {
    backgroundColor: '#28a745',
    paddingVertical: 15,
    paddingHorizontal: 30,
    borderRadius: 10,
    marginTop: 20,
    width: '100%',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 5,
  },
  bookButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  errorText: {
    color: 'red',
    fontSize: 16,
    marginBottom: 20,
    textAlign: 'center',
  },
});

export default AppointmentsScreen;
