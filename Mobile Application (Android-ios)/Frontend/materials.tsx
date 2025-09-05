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
  SafeAreaView, // Import SafeAreaView
} from 'react-native';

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

const MaterialsScreen = () => {
  const [materials, setMaterials] = useState<MaterialData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

   
   
  const backendBaseUrl = Platform.OS === 'web' ? 'http://localhost:3000' : 'http://192.168.8.188:3000';

  useEffect(() => {
    fetchMaterials();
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
        
        const activeMaterials = result.filter((material: MaterialData) => material.status === 1);
        setMaterials(activeMaterials);
      } else {
        setError(result.message || 'Failed to fetch materials.');
        Alert.alert('Error', result.message || 'Failed to fetch materials.');
      }
    } catch (err: any) {
      setError('An error occurred while fetching materials: ' + err.message);
      Alert.alert('Error', 'An error occurred while fetching materials. Please check your network connection and ensure the backend server is running and accessible from your device (correct IP address).');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007bff" />
        <Text style={styles.loadingText}>Loading materials...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>{error}</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <Text style={styles.title}>Available Materials</Text>

        {materials.length === 0 ? (
          <Text style={styles.noDataText}>No active materials found at the moment.</Text>
        ) : (
          <FlatList
            data={materials}
            keyExtractor={(item) => item.id.toString()}
            renderItem={({ item }) => (
              <View style={styles.materialCard}>
                {item.picture ? (
                  <Image
                    source={{ uri: `${backendBaseUrl}${item.picture}` }}
                    style={styles.materialImage}
                    onError={(e) => console.log('Image load error for:', item.picture, e.nativeEvent.error)}
                  />
                ) : (
                  // Fallback for missing images
                  <View style={styles.materialImagePlaceholder}>
                    <Text style={styles.materialImagePlaceholderText}>No Image</Text>
                  </View>
                )}
                <View style={styles.cardDetails}>
                  <Text style={styles.materialName}>{item.name}</Text>
                  <Text style={styles.materialInfo}>Description: {item.description}</Text>
                  {/* Ensure price is parsed to a number before toFixed */}
                  <Text style={styles.materialInfo}>Price: LKR{parseFloat(item.price as any).toFixed(2)} {item.unit}</Text>
                </View>
              </View>
            )}
            contentContainerStyle={styles.listContent}
            style={styles.flatListStyle} // Apply style to FlatList itself
          />
        )}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f0f4f7',
  },
  container: {
    flex: 1,
    paddingHorizontal: 15,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f0f4f7',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#333',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f0f4f7',
    padding: 20,
  },
  errorText: {
    color: 'red',
    fontSize: 16,
    textAlign: 'center',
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
  flatListStyle: {
    width: '100%',
  },
  listContent: {
    paddingBottom: 20,
  },
  materialCard: {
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
    marginHorizontal: 5,
  },
  materialImage: {
    width: 70,
    height: 70,
    borderRadius: 35,
    marginRight: 15,
    borderWidth: 1,
    borderColor: '#eee',
    resizeMode: 'cover',
    flexShrink: 0, // Prevents image from shrinking
  },
  materialImagePlaceholder: {
    width: 70,
    height: 70,
    borderRadius: 35,
    marginRight: 15,
    backgroundColor: '#cccccc',
    justifyContent: 'center',
    alignItems: 'center',
    flexShrink: 0, // Prevents placeholder from shrinking
  },
  materialImagePlaceholderText: {
    fontSize: 10,
    textAlign: 'center',
    color: '#666',
  },
  cardDetails: {
    flex: 1, // Ensures this container takes up remaining space
  },
  materialName: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
    color: '#3498db',
  },
  materialInfo: {
    fontSize: 13,
    color: '#555',
  },
});

export default MaterialsScreen;
