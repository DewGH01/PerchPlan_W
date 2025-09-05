import React from 'react';
import { View, Text, StyleSheet, ScrollView, SafeAreaView, Image } from 'react-native';

const servicesData = [
  {
    title: 'Architectural Design',
    description: 'Our team of experienced architects will work with you to create a custom design that perfectly fits your vision and lifestyle.',
     
  },
  {
    title: 'Interior Design Consultations',
    description: 'We provide expert advice and creative solutions to help you design a beautiful and functional living space that reflects your personal style.',
     
  },
  {
    title: 'Construction Management',
    description: 'From planning to completion, we manage every aspect of the construction process to ensure your project is delivered on time and within budget.',
     
  },
  {
    title: 'Vastu Dwelling',
    description: 'Incorporate the principles of Vastu Shastra to ensure harmony and positive energy in your home.',
     
  },
];

const ServicesScreen = () => {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#f0f4f7' }}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>Our Services</Text>
        {servicesData.map((service, index) => (
          <View key={index} style={styles.serviceCard}>
             
            <View style={styles.serviceContent}>
              <Text style={styles.serviceTitle}>{service.title}</Text>
              <Text style={styles.serviceDescription}>{service.description}</Text>
            </View>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#2c3e50',
    marginBottom: 20,
    textAlign: 'center',
  },
  serviceCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    marginBottom: 20,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 5,
  },
   
  serviceContent: {
    padding: 15,
  },
  serviceTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#3498db',
    marginBottom: 5,
  },
  serviceDescription: {
    fontSize: 16,
    color: '#555',
    lineHeight: 22,
  },
});

export default ServicesScreen;