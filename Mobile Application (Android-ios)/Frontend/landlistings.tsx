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

const LandListingsScreen = () => {
  const [landListings, setLandListings] = useState<LandListingData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

   
  const backendBaseUrl = Platform.OS === 'web' ? 'http://localhost:3000' : 'http://192.168.8.188:3000';

  useEffect(() => {
     
    fetchLandListings();
  }, []);  

  const fetchLandListings = async () => {
    try {
      setLoading(true);
       
      const response = await fetch(`${backendBaseUrl}/api/landlistings`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          // NO Authorization header needed for this public route
        },
      });

      const result = await response.json();

      if (response.ok) {
        // Filter for active land listings (status === 1) on the frontend
        const activeLandListings = result.filter((listing: LandListingData) => listing.status === 1);
        setLandListings(activeLandListings);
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
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Available Land Listings</Text>

      {landListings.length === 0 ? (
        <Text style={styles.noDataText}>No active land listings found at the moment.</Text>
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
  listingCard: {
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
  listingImage: {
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
  listingLocation: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
    color: '#3498db',
  },
  listingInfo: {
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

export default LandListingsScreen;
