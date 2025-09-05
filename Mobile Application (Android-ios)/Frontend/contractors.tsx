import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  Alert,
  Platform,
  FlatList,
  Image,
} from 'react-native';
// Removed AsyncStorage, useRouter, jwtDecode as they are not needed for public view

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

const ContractorsScreen = () => {
  const [contractors, setContractors] = useState<ContractorData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Dynamically change the API URL based on the platform (Web or Mobile)
  // IMPORTANT: For mobile, replace '192.168.8.188' with your actual local IP address
  // where your Node.js backend is running.
  const backendBaseUrl = Platform.OS === 'web' ? 'http://localhost:3000' : 'http://192.168.8.188:3000';

  useEffect(() => {
    // Directly fetch contractors from the public endpoint
    fetchContractors();
  }, []); // Run once on component mount

  const fetchContractors = async () => {
    try {
      setLoading(true);
      // Changed endpoint to the new public-view route
      const response = await fetch(`${backendBaseUrl}/api/contractors/public-view`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          // NO Authorization header needed for the public route
        },
      });

      const result = await response.json();

      if (response.ok) {
        // Filter for active contractors (status === 1) on the frontend
        const activeContractors = result.filter((contractor: ContractorData) => contractor.status === 1);
        setContractors(activeContractors);
      } else {
        setError(result.message || 'Failed to fetch contractors.');
        Alert.alert('Error', result.message || 'Failed to fetch contractors.');
      }
    } catch (err: any) {
      setError('An error occurred while fetching contractors: ' + err.message);
      Alert.alert('Error', 'An error occurred while fetching contractors.');
    } finally {
      setLoading(false);
    }
  };

  // No logout function needed for a public view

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
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Available Contractors</Text>
      {/* Removed Logout button from JSX */}

      {contractors.length === 0 ? (
        <Text style={styles.noDataText}>No active contractors found at the moment.</Text>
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
                  onError={(e) => console.log('Image load error:', e.nativeEvent.error)}
                />
              )}
              <View style={styles.cardDetails}>
                <Text style={styles.contractorName}>{item.name}</Text>
                <Text style={styles.contractorInfo}>Email: {item.email}</Text>
                <Text style={styles.contractorInfo}>Phone: {item.phone_number}</Text>
                <Text style={styles.contractorInfo}>Specialization: {item.specification}</Text>
              </View>
            </View>
          )}
          contentContainerStyle={styles.listContent}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 15,
    backgroundColor: '#f0f4f7',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    color: '#2c3e50',
    textAlign: 'center',
    marginTop: 10,
  },
  noDataText: {
    fontSize: 16,
    color: '#7f8c8d',
    marginTop: 50,
    textAlign: 'center',
  },
  listContent: {
    paddingBottom: 20,
  },
  contractorCard: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 15,
    marginBottom: 15,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 5,
  },
  contractorImage: {
    width: 70,
    height: 70,
    borderRadius: 35,
    marginRight: 15,
    borderWidth: 1,
    borderColor: '#eee',
    flexShrink: 0, // Prevents image from being compressed
  },
  cardDetails: {
    flex: 1, // Ensures this container takes up remaining space
  },
  contractorName: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
    color: '#3498db',
  },
  contractorInfo: {
    fontSize: 13,
    color: '#555',
  },
  errorText: {
    color: 'red',
    fontSize: 16,
    marginBottom: 20,
    textAlign: 'center',
  },
});

export default ContractorsScreen;
