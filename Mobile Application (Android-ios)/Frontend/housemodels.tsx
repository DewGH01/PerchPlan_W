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
// No need for AsyncStorage, useRouter, jwtDecode for this public view

// Define a type for house model data
interface HouseModelData {
  id: number;
  name: string;
  description: string;
  picture: string | null; // URL or path to the image
  status: number; // 1 for active, 0 for inactive
  created_at: string;
  updated_at: string;
}

const HouseModelsScreen = () => {
  const [houseModels, setHouseModels] = useState<HouseModelData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Dynamically change the API URL based on the platform (Web or Mobile)
  // IMPORTANT: For mobile, replace '192.168.8.188' with your actual local IP address
  // where your Node.js backend is running.
  const backendBaseUrl = Platform.OS === 'web' ? 'http://localhost:3000' : 'http://192.168.8.188:3000';

  useEffect(() => {
    // Directly fetch house models from the public endpoint
    fetchHouseModels();
  }, []); // Run once on component mount

  const fetchHouseModels = async () => {
    try {
      setLoading(true);
      // Fetches from the public /api/housemodels endpoint
      const response = await fetch(`${backendBaseUrl}/api/housemodels`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          // NO Authorization header needed for this public route
        },
      });

      const result = await response.json();

      if (response.ok) {
        // Filter for active house models (status === 1) on the frontend
        const activeHouseModels = result.filter((model: HouseModelData) => model.status === 1);
        setHouseModels(activeHouseModels);
      } else {
        setError(result.message || 'Failed to fetch house models.');
        Alert.alert('Error', result.message || 'Failed to fetch house models.');
      }
    } catch (err: any) {
      setError('An error occurred while fetching house models: ' + err.message);
      Alert.alert('Error', 'An error occurred while fetching house models.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#0000ff" />
        <Text>Loading house models...</Text>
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
      <Text style={styles.title}>Available House Models</Text>

      {houseModels.length === 0 ? (
        <Text style={styles.noDataText}>No active house models found at the moment.</Text>
      ) : (
        <FlatList
          data={houseModels}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => (
            <View style={styles.modelCard}>
              {item.picture && (
                <Image
                  source={{ uri: `${backendBaseUrl}${item.picture}` }}
                  style={styles.modelImage}
                  onError={(e) => console.log('Image load error:', e.nativeEvent.error)}
                />
              )}
              <View style={styles.cardDetails}>
                <Text style={styles.modelName}>{item.name}</Text>
                <Text style={styles.modelInfo}>Description: {item.description}</Text>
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
  modelCard: {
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
  modelImage: {
    width: 70,
    height: 70,
    borderRadius: 35,
    marginRight: 15,
    borderWidth: 1,
    borderColor: '#eee',
    flexShrink: 0, // Prevents image from shrinking
  },
  cardDetails: {
    flex: 1, // Allows this section to take up remaining space
  },
  modelName: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
    color: '#3498db',
  },
  modelInfo: {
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

export default HouseModelsScreen;
