import React from 'react';
import { View, Text, Button, StyleSheet, ScrollView, TouchableOpacity, SafeAreaView } from 'react-native';
import { useRouter } from 'expo-router';
import { Card } from 'react-native-paper';
import { createDrawerNavigator } from '@react-navigation/drawer';
import ContractorsScreen from '../contractors';
import HouseModelsScreen from '../housemodels';
import AppointmentsScreen from '../appointments';
import LandListingsScreen from '../landlistings';
import InquiriesScreen from '../inquiries';
import MaterialsScreen from '../materials';
import VastuDwellingScreen from '../vastudwelling';
import LogoutScreen from '../logout';
import AboutUsScreen from '../AboutUsScreen';
import ServicesScreen from '../ServicesScreen';
import BlogScreen from '../BlogScreen';
 

// Custom header component
const Header = () => (
  <View style={styles.header}>
    <Text style={styles.headerText}>Perch Plan.lk</Text>
  </View>
);

// Custom footer component (now used within the ScrollView)
const Footer = () => (
  <View style={styles.footer}>
    <View style={styles.footerSection}>
      <Text style={styles.footerTitle}>Follow Us:</Text>
      <View style={styles.socialLinks}>
        <TouchableOpacity onPress={() => alert('Redirecting to Facebook')}>
          <Text style={styles.socialLink}>Facebook</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => alert('Redirecting to Twitter')}>
          <Text style={styles.socialLink}>Twitter</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => alert('Redirecting to Instagram')}>
          <Text style={styles.socialLink}>Instagram</Text>
        </TouchableOpacity>
      </View>
    </View>
  </View>
);

const HomeScreen = ({ navigation }: any) => {
  const router = useRouter();

  const navigateToRegister = () => {
    router.push('/register');
  };

  const navigateToLogin = () => {
    router.push('/login');
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#f0f4f7' }}>
      <Header />
      <ScrollView contentContainerStyle={styles.contentContainer}>
        {/* Call to Action Section */}
        <View style={styles.ctaContainer}>
          <Text style={styles.title}>Welcome to Our Home and Land Models</Text>
          <View style={styles.authButtons}>
            <TouchableOpacity style={[styles.button, styles.primaryButton]} onPress={navigateToLogin}>
              <Text style={styles.buttonText}>Log In</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.button, styles.secondaryButton]} onPress={navigateToRegister}>
              <Text style={[styles.buttonText, { color: '#3498db' }]}>Register</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Vision & Mission Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Vision & Mission</Text>
          <Text style={styles.sectionDescription}>
            Our vision is to provide the best home and land solutions, with a mission to empower people to build their dream homes. We are dedicated to offering high-quality listings and services to make your real estate journey seamless.
          </Text>
        </View>

        {/* Featured Homes Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Featured Homes</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.cardScrollContainer}>
            <Card style={styles.card}>
              <Card.Cover source={require('../assets/samplehouse3.jpg')} />
              <Card.Content style={styles.cardContent}>
                <Text style={styles.cardTitle}>Modern Luxury Home</Text>
                <Text style={styles.cardDescription}>A beautiful 3-bedroom home with a garden and pool.</Text>
              </Card.Content>
              <Card.Actions>
                <TouchableOpacity style={styles.actionButton}>
                  <Text style={styles.actionButtonText}>View Details</Text>
                </TouchableOpacity>
              </Card.Actions>
            </Card>
            <Card style={styles.card}>
              <Card.Cover source={require('../assets/samplehouse6.webp')} />
              <Card.Content style={styles.cardContent}>
                <Text style={styles.cardTitle}>Cozy Family House</Text>
                <Text style={styles.cardDescription}>A cozy 2-bedroom family home in a peaceful neighborhood.</Text>
              </Card.Content>
              <Card.Actions>
                <TouchableOpacity style={styles.actionButton}>
                  <Text style={styles.actionButtonText}>View Details</Text>
                </TouchableOpacity>
              </Card.Actions>
            </Card>
          </ScrollView>
        </View>

        {/* Land Listings Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Land Listings</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.cardScrollContainer}>
            <Card style={styles.card}>
              <Card.Cover source={require('../assets/land1.jpeg')} />
              <Card.Content style={styles.cardContent}>
                <Text style={styles.cardTitle}>Spacious Land</Text>
                <Text style={styles.cardDescription}>Ideal for building your dream home with ample space.</Text>
              </Card.Content>
              <Card.Actions>
                <TouchableOpacity style={styles.actionButton}>
                  <Text style={styles.actionButtonText}>View Details</Text>
                </TouchableOpacity>
              </Card.Actions>
            </Card>
            <Card style={styles.card}>
              <Card.Cover source={require('../assets/sampleland8.jpeg')} />
              <Card.Content style={styles.cardContent}>
                <Text style={styles.cardTitle}>Countryside Land</Text>
                <Text style={styles.cardDescription}>Perfect for farming or a weekend getaway retreat.</Text>
              </Card.Content>
              <Card.Actions>
                <TouchableOpacity style={styles.actionButton}>
                  <Text style={styles.actionButtonText}>View Details</Text>
                </TouchableOpacity>
              </Card.Actions>
            </Card>
          </ScrollView>
        </View>
        
        {/* Testimonials Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>What Our Clients Say</Text>
          <View style={styles.testimonialContainer}>
            <Text style={styles.testimonialText}>"Perch Plan.lk made finding our dream home a breeze. The listings were accurate and the team was incredibly helpful throughout the entire process. Highly recommended!"</Text>
            <Text style={styles.testimonialAuthor}>- John Doe</Text>
          </View>
          <View style={styles.testimonialContainer}>
            <Text style={styles.testimonialText}>"The land listings were exactly what we were looking for. The detailed information and easy navigation saved us so much time. Thank you for making our project a reality!"</Text>
            <Text style={styles.testimonialAuthor}>- Jane Smith</Text>
          </View>
        </View>

        <Footer />
      </ScrollView>
    </SafeAreaView>
  );
};

// Drawer setup (unchanged)
const Drawer = createDrawerNavigator();

const App = () => {
  return (
    <Drawer.Navigator initialRouteName="Home">
      <Drawer.Screen name="Home" component={HomeScreen} />
      <Drawer.Screen name="Contractors" component={ContractorsScreen} />
      <Drawer.Screen name="House Models" component={HouseModelsScreen} />
      <Drawer.Screen name="Land Listings" component={LandListingsScreen} />
      <Drawer.Screen name="Appointments" component={AppointmentsScreen} />
      <Drawer.Screen name="Inquiries" component={InquiriesScreen} />
      <Drawer.Screen name="Materials" component={MaterialsScreen} />
      <Drawer.Screen name="Vastu Dwelling" component={VastuDwellingScreen} />
      <Drawer.Screen name="About Us" component={AboutUsScreen} />
      <Drawer.Screen name="Services" component={ServicesScreen} />
      <Drawer.Screen name="Blog" component={BlogScreen} />
      <Drawer.Screen name="Logout" component={LogoutScreen} />
    </Drawer.Navigator>
  );
};

export default App;

// Updated Styles
const styles = StyleSheet.create({
  contentContainer: {
    padding: 20,
    backgroundColor: '#f0f4f7',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#2c3e50',
    marginBottom: 20,
    textAlign: 'center',
  },
  header: {
    backgroundColor: '#3498db',
    paddingVertical: 15,
    paddingHorizontal: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 5,
  },
  headerText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
  },
  footer: {
    padding: 20,
    backgroundColor: '#ecf0f1',
    marginTop: 30,
    borderTopWidth: 1,
    borderTopColor: '#bdc3c7',
  },
  footerSection: {
    marginBottom: 15,
    alignItems: 'center',
  },
  footerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2c3e50',
    marginBottom: 10,
  },
  socialLinks: {
    flexDirection: 'row',
    justifyContent: 'center',
    width: '100%',
  },
  socialLink: {
    fontSize: 16,
    color: '#3498db',
    textDecorationLine: 'underline',
    marginHorizontal: 15,
  },
  authButtons: {
    marginBottom: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
  },
  button: {
    flex: 1,
    paddingVertical: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginHorizontal: 5,
  },
  primaryButton: {
    backgroundColor: '#3498db',
  },
  secondaryButton: {
    backgroundColor: '#ecf0f1',
    borderWidth: 1,
    borderColor: '#3498db',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  section: {
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#2c3e50',
    marginBottom: 15,
    borderLeftWidth: 4,
    borderLeftColor: '#3498db',
    paddingLeft: 10,
  },
  sectionDescription: {
    fontSize: 16,
    color: '#7f8c8d',
    lineHeight: 24,
  },
  cardScrollContainer: {
    paddingRight: 20,
  },
  card: {
    marginRight: 15,
    borderRadius: 12,
    backgroundColor: '#fff',
    width: 250,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 8,
  },
  cardContent: {
    padding: 15,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2c3e50',
  },
  cardDescription: {
    fontSize: 14,
    color: '#7f8c8d',
    marginTop: 5,
  },
  actionButton: {
    backgroundColor: '#3498db',
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 8,
    margin: 10,
  },
  actionButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 14,
  },
  testimonialContainer: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 12,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  testimonialText: {
    fontSize: 16,
    fontStyle: 'italic',
    color: '#555',
    lineHeight: 22,
  },
  testimonialAuthor: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#3498db',
    marginTop: 10,
    textAlign: 'right',
  },
  ctaContainer: {
    marginBottom: 40,
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 30,
    backgroundColor: '#fff',
    borderRadius: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 5,
  },
});