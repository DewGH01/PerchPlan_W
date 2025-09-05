import React from 'react';
import { View, Text, StyleSheet, ScrollView, SafeAreaView, Image } from 'react-native';
import { useLocalSearchParams } from 'expo-router';

const DetailsScreen = () => {
  const { title, description, image, details } = useLocalSearchParams();

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#f0f4f7' }}>
      <ScrollView contentContainerStyle={styles.container}>
        <Image source={{ uri: image as string }} style={styles.mainImage} />
        <View style={styles.content}>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.description}>{description}</Text>
          <View style={styles.detailsBox}>
            <Text style={styles.detailsTitle}>Key Features</Text>
            <Text style={styles.detailsText}>{details}</Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingBottom: 20,
  },
  mainImage: {
    width: '100%',
    height: 300,
    resizeMode: 'cover',
  },
  content: {
    padding: 20,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#2c3e50',
    marginBottom: 10,
  },
  description: {
    fontSize: 18,
    color: '#555',
    lineHeight: 26,
    marginBottom: 20,
  },
  detailsBox: {
    backgroundColor: '#ecf0f1',
    padding: 20,
    borderRadius: 12,
  },
  detailsTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#3498db',
    marginBottom: 10,
  },
  detailsText: {
    fontSize: 16,
    color: '#444',
  },
});

export default DetailsScreen;