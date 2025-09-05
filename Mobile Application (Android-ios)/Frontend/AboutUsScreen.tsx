import React from 'react';
import { View, Text, StyleSheet, ScrollView, SafeAreaView } from 'react-native';

const AboutUsScreen = () => {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#f0f4f7' }}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>About Perch Plan.lk</Text>
        <Text style={styles.paragraph}>
          Founded with a vision to revolutionize the real estate and construction industry, Perch Plan.lk is your trusted partner in building your dream home. We believe in providing transparent, high-quality, and comprehensive solutions, from initial land acquisition to final interior design.
        </Text>
        <Text style={styles.subtitle}>Our Mission</Text>
        <Text style={styles.paragraph}>
          Our mission is to empower individuals and families by providing them with the tools, resources, and expertise needed to navigate the complex process of home building. We strive to be the one-stop platform for all your real estate and construction needs, making your journey seamless and enjoyable.
        </Text>
        <Text style={styles.subtitle}>Our Values</Text>
        <View style={styles.valueList}>
          <Text style={styles.valueItem}>- **Integrity**: We operate with honesty and transparency in all our dealings.</Text>
          <Text style={styles.valueItem}>- **Excellence**: We are committed to delivering the highest quality in every service we offer.</Text>
          <Text style={styles.valueItem}>- **Customer Focus**: Your satisfaction is our top priority. We listen and tailor our services to your needs.</Text>
          <Text style={styles.valueItem}>- **Innovation**: We continuously seek new ways to improve our platform and services to better serve you.</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: '#fff',
    minHeight: '100%',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#2c3e50',
    marginBottom: 15,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#3498db',
    marginTop: 20,
    marginBottom: 10,
  },
  paragraph: {
    fontSize: 16,
    color: '#555',
    lineHeight: 24,
    marginBottom: 15,
  },
  valueList: {
    marginTop: 10,
  },
  valueItem: {
    fontSize: 16,
    color: '#555',
    marginBottom: 8,
  },
});

export default AboutUsScreen;