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

// Define a type for appointment data
interface AppointmentData {
  id: number;
  user_id: number;
  customer_name: string;
  customer_email: string;
  customer_phone_number: string | null;
  appointment_date: string; // YYYY-MM-DD format from DB
  appointment_time: string; // HH:MM:SS format from DB
  description: string | null;
  status: 'pending' | 'confirmed' | 'cancelled';
  created_at: string;
  updated_at: string;
}

const AdminAppointmentsScreen = () => {
  const [appointments, setAppointments] = useState<AppointmentData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // State for Update Appointment Modal
  const [isUpdateModalVisible, setUpdateModalVisible] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState<AppointmentData | null>(null);
  const [updatedCustomerName, setUpdatedCustomerName] = useState('');
  const [updatedCustomerEmail, setUpdatedCustomerEmail] = useState('');
  const [updatedCustomerPhoneNumber, setUpdatedCustomerPhoneNumber] = useState('');
  const [updatedAppointmentDate, setUpdatedAppointmentDate] = useState(new Date()); // Date object for picker
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [updatedAppointmentTime, setUpdatedAppointmentTime] = useState(new Date()); // Date object for picker
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [updatedDescription, setUpdatedDescription] = useState('');
  const [updatedStatus, setUpdatedStatus] = useState<'pending' | 'confirmed' | 'cancelled'>('pending');

  const router = useRouter();

  // Dynamically change the API URL based on the platform (Web or Mobile)
  const backendBaseUrl = Platform.OS === 'web' ? 'http://localhost:3000' : 'http://192.168.8.188:3000';

  useEffect(() => {
    const checkAdminAndFetchAppointments = async () => {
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

        // If admin, proceed to fetch appointments
        fetchAppointments(token);
      } catch (err: any) {
        setError('Authentication check failed: ' + err.message);
        Alert.alert('Error', 'Authentication check failed.');
        setLoading(false);
      }
    };

    checkAdminAndFetchAppointments();
  }, []); // Run once on component mount

  const fetchAppointments = async (token: string | null = null) => {
    setLoading(true);
    try {
      const currentToken = token || await AsyncStorage.getItem('token');
      if (!currentToken) {
        Alert.alert('Error', 'No token found for fetching appointments.');
        router.push('/login');
        return;
      }

      const response = await fetch(`${backendBaseUrl}/api/admin/appointments`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${currentToken}`,
        },
      });

      const result = await response.json();

      if (response.ok) {
        setAppointments(result);
      } else {
        setError(result.message || 'Failed to fetch appointments.');
        Alert.alert('Error', result.message || 'Failed to fetch appointments.');
        if (response.status === 401 || response.status === 403) {
          await AsyncStorage.removeItem('token');
          router.push('/login');
        }
      }
    } catch (err: any) {
      setError('An error occurred while fetching appointments: ' + err.message);
      Alert.alert('Error', 'An error occurred while fetching appointments.');
    } finally {
      setLoading(false);
    }
  };

  // --- Date/Time Picker Handlers ---
  const onChangeDate = (event: any, selectedDate?: Date) => {
    const currentDate = selectedDate || updatedAppointmentDate;
    setShowDatePicker(Platform.OS === 'ios'); // Keep picker open on iOS
    setUpdatedAppointmentDate(currentDate);
  };

  const onChangeTime = (event: any, selectedTime?: Date) => {
    const currentTime = selectedTime || updatedAppointmentTime;
    setShowTimePicker(Platform.OS === 'ios'); // Keep picker open on iOS
    setUpdatedAppointmentTime(currentTime);
  };

  // --- Update Appointment Functions ---
  const handleUpdatePress = (appointment: AppointmentData) => {
    setSelectedAppointment(appointment);
    setUpdatedCustomerName(appointment.customer_name);
    setUpdatedCustomerEmail(appointment.customer_email);
    setUpdatedCustomerPhoneNumber(appointment.customer_phone_number || '');
    setUpdatedAppointmentDate(new Date(appointment.appointment_date)); // Convert date string to Date object
    // Create a Date object for time. Combine date for a valid Date object.
    const [hours, minutes, seconds] = appointment.appointment_time.split(':').map(Number);
    const timeDate = new Date();
    timeDate.setHours(hours, minutes, seconds || 0);
    setUpdatedAppointmentTime(timeDate);
    setUpdatedDescription(appointment.description || '');
    setUpdatedStatus(appointment.status);
    setUpdateModalVisible(true);
  };

  const handleUpdateAppointment = async () => {
    if (!selectedAppointment) return;

    if (!updatedCustomerName.trim() || !updatedCustomerEmail.trim() || !updatedAppointmentDate || !updatedAppointmentTime) {
      Alert.alert('Error', 'Customer Name, Email, Date, and Time are required.');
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

      // Format date and time for backend
      const formattedDate = updatedAppointmentDate.toISOString().split('T')[0]; // YYYY-MM-DD
      const formattedTime = updatedAppointmentTime.toTimeString().split(' ')[0]; // HH:MM:SS

      const updateData = {
        customer_name: updatedCustomerName.trim(),
        customer_email: updatedCustomerEmail.trim(),
        customer_phone_number: updatedCustomerPhoneNumber.trim() || null,
        appointment_date: formattedDate,
        appointment_time: formattedTime,
        description: updatedDescription.trim() || null,
        status: updatedStatus,
      };

      console.log('Update Data sent to backend:', updateData);

      const response = await fetch(`${backendBaseUrl}/api/admin/appointments/${selectedAppointment.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(updateData),
      });

      const result = await response.json();
      console.log('Backend Update Response:', result); // DEBUG: Log backend response

      if (response.ok) {
        Alert.alert('Success', result.message || 'Appointment updated successfully!');
        setUpdateModalVisible(false);
        fetchAppointments(token); // Refresh the list
      } else {
        Alert.alert('Error', result.message || 'Failed to update appointment.');
      }
    } catch (err: any) {
      Alert.alert('Error', 'An error occurred while updating appointment: ' + err.message);
      console.error('Update Appointment Error:', err); // DEBUG: Log full error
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
        <Text>Loading appointments...</Text>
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
      <Text style={styles.title}>Admin Panel - Appointments</Text>
      <View style={styles.topButtonsContainer}>
        {/* No Add button for admin appointments, as customers create them */}
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Text style={styles.logoutButtonText}>Logout</Text>
        </TouchableOpacity>
      </View>

      {appointments.length === 0 ? (
        <Text style={styles.noDataText}>No appointments found.</Text>
      ) : (
        <FlatList
          data={appointments}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => (
            <View style={styles.appointmentCard}>
              <View style={styles.cardDetails}>
                <Text style={styles.appointmentName}>{item.customer_name}</Text>
                <Text style={styles.appointmentInfo}>Email: {item.customer_email}</Text>
                <Text style={styles.appointmentInfo}>Phone: {item.customer_phone_number || 'N/A'}</Text>
                <Text style={styles.appointmentInfo}>Date: {new Date(item.appointment_date).toLocaleDateString()}</Text>
                <Text style={styles.appointmentInfo}>Time: {item.appointment_time.substring(0, 5)}</Text>
                <Text style={styles.appointmentInfo}>Description: {item.description || 'N/A'}</Text>
                <Text style={styles.appointmentInfo}>Status: <Text style={{ color: item.status === 'confirmed' ? '#28a745' : item.status === 'pending' ? '#ffc107' : '#dc3545', fontWeight: 'bold' }}>{item.status.toUpperCase()}</Text></Text>
              </View>
              <View style={styles.cardButtonContainer}>
                <TouchableOpacity
                  style={[styles.actionButton, styles.updateButton]}
                  onPress={() => handleUpdatePress(item)}
                >
                  <Text style={styles.actionButtonText}>Update</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
          contentContainerStyle={styles.listContent}
        />
      )}

      {/* Update Appointment Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={isUpdateModalVisible}
        onRequestClose={() => setUpdateModalVisible(false)}
      >
        <View style={styles.centeredView}>
          <ScrollView contentContainerStyle={styles.modalScrollViewContent}>
            <View style={styles.modalView}>
              <Text style={styles.modalTitle}>Update Appointment</Text>
              <TextInput style={styles.input} placeholder="Customer Name" value={updatedCustomerName} onChangeText={setUpdatedCustomerName} />
              <TextInput style={styles.input} placeholder="Customer Email" value={updatedCustomerEmail} onChangeText={setUpdatedCustomerEmail} keyboardType="email-address" />
              <TextInput style={styles.input} placeholder="Phone Number" value={updatedCustomerPhoneNumber} onChangeText={setUpdatedCustomerPhoneNumber} keyboardType="phone-pad" />
              
              <TouchableOpacity style={styles.datePickerButton} onPress={() => setShowDatePicker(true)}>
                <Text style={styles.datePickerButtonText}>Select Date: {updatedAppointmentDate.toLocaleDateString()}</Text>
              </TouchableOpacity>
              {showDatePicker && (
                <DateTimePicker
                  testID="datePicker"
                  value={updatedAppointmentDate}
                  mode="date"
                  display="default"
                  onChange={onChangeDate}
                />
              )}

              <TouchableOpacity style={styles.datePickerButton} onPress={() => setShowTimePicker(true)}>
                <Text style={styles.datePickerButtonText}>Select Time: {updatedAppointmentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</Text>
              </TouchableOpacity>
              {showTimePicker && (
                <DateTimePicker
                  testID="timePicker"
                  value={updatedAppointmentTime}
                  mode="time"
                  display="default"
                  onChange={onChangeTime}
                />
              )}

              <TextInput style={[styles.input, styles.textArea]} placeholder="Description" value={updatedDescription} onChangeText={setUpdatedDescription} multiline numberOfLines={4} textAlignVertical="top" />
              
              <Text style={styles.label}>Status:</Text>
              <View style={styles.statusOptionsContainer}>
                {['pending', 'confirmed', 'cancelled'].map((statusOption) => (
                  <TouchableOpacity
                    key={statusOption}
                    style={[
                      styles.statusButton,
                      updatedStatus === statusOption && styles.statusButtonSelected,
                      statusOption === 'confirmed' && styles.statusButtonConfirmed,
                      statusOption === 'cancelled' && styles.statusButtonCancelled,
                    ]}
                    onPress={() => setUpdatedStatus(statusOption as 'pending' | 'confirmed' | 'cancelled')}
                  >
                    <Text style={styles.statusButtonText}>{statusOption.toUpperCase()}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              <View style={styles.modalButtonContainer}>
                <Button title="Cancel" onPress={() => setUpdateModalVisible(false)} color="#6c757d" />
                <Button title="Save Changes" onPress={handleUpdateAppointment} color="#007bff" />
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
    justifyContent: 'flex-end', // Align logout to the right
    width: '100%',
    marginBottom: 20,
    paddingHorizontal: 10,
  },
  // Removed addButton styles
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
  },
  appointmentCard: {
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardDetails: {
    flex: 1,
    marginRight: 10,
  },
  appointmentName: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 5,
    color: '#007bff',
  },
  appointmentInfo: {
    fontSize: 14,
    color: '#555',
    marginBottom: 2,
  },
  cardButtonContainer: {
    flexDirection: 'column',
    justifyContent: 'center',
    marginLeft: 10,
  },
  actionButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 5,
    minWidth: 80,
    alignItems: 'center',
    marginBottom: 5,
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
  label: {
    alignSelf: 'flex-start',
    marginLeft: 5,
    marginBottom: 5,
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  statusOptionsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    marginBottom: 20,
  },
  statusButton: {
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ccc',
    backgroundColor: '#f0f0f0',
  },
  statusButtonSelected: {
    borderColor: '#007bff',
    borderWidth: 2,
    backgroundColor: '#e0f7fa',
  },
  statusButtonConfirmed: {
    backgroundColor: '#d4edda', // Light green
    borderColor: '#28a745',
  },
  statusButtonCancelled: {
    backgroundColor: '#f8d7da', // Light red
    borderColor: '#dc3545',
  },
  statusButtonText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
  },
  modalButtonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    marginTop: 20,
  },
});

export default AdminAppointmentsScreen;
