import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Platform } from 'react-native';
import { useRouter } from 'expo-router'; // For navigation

const VastuDwellingScreen = () => {
  const router = useRouter();

  const handleGoBack = () => {
    // You can customize where this button goes.
    // For example, if accessed from useraccount, it might go back there.
    // For simplicity, let's go back one step in the history or to a default.
    if (router.canGoBack()) {
      router.back();
    } else {
      router.push('/useraccount'); // Fallback if no history to go back to
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollViewContent}>
        <Text style={styles.title}>Vastu Science in Sri Lanka</Text>
        <Text style={styles.subtitle}>Harmonizing Homes with Ancient Wisdom</Text>

        {/* Section 1: What is Vastu Science? */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>What is Vastu Science?</Text>
          <Text style={styles.paragraph}>
            Vastu Shastra, an ancient Indian science of architecture and dwelling, translates to "science of architecture." It's a traditional Hindu system of design based on directional alignments. Vastu aims to integrate architecture with nature, ancient beliefs, and the cosmic energies of the universe. It considers the five elements – Earth, Water, Fire, Air, and Space – and their influence on human well-being.
          </Text>
          <Text style={styles.paragraph}>
            The principles of Vastu dictate the layout of a building, the placement of rooms, doors, and windows, and even the selection of materials, all to ensure a harmonious flow of positive energy within the space.
          </Text>
        </View>

        {/* Section 2: Vastu in the Sri Lankan Context */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Vastu's Importance in Sri Lanka</Text>
          <Text style={styles.paragraph}>
            In Sri Lanka, Vastu science, often referred to locally as "Vasthu Vidya" or "Gedara Vasthu," holds significant cultural and spiritual importance, particularly within Buddhist and Hindu communities. While its origins are Indian, Vastu principles have been adapted and integrated into traditional Sri Lankan architecture and daily life over centuries.
          </Text>
          <Text style={styles.paragraph}>
            Many Sri Lankans believe that adhering to Vastu principles when building or renovating a house can bring prosperity, good health, peace, and positive energy to the inhabitants. It's not uncommon for families to consult Vastu experts before purchasing land, designing blueprints, or even placing furniture.
          </Text>
          <Text style={styles.paragraph}>
            The emphasis is often placed on ensuring the main entrance faces an auspicious direction, proper placement of the kitchen, bedrooms, and bathrooms, and considering the natural elements and local climate.
          </Text>
        </View>

        {/* Section 3: Importance for Building a House */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Why is Vastu Important for Building a House?</Text>
          <Text style={styles.paragraph}>
            Building a house according to Vastu principles is believed to create a living space that is in tune with cosmic energies and natural forces. This alignment is thought to:
          </Text>
          <View style={styles.bulletPointContainer}>
            <Text style={styles.bulletPoint}>• Promote Positive Energy:</Text>
            <Text style={styles.bulletText}> Ensures a continuous flow of positive cosmic energy, leading to a vibrant and uplifting atmosphere.</Text>
          </View>
          <View style={styles.bulletPointContainer}>
            <Text style={styles.bulletPoint}>• Enhance Health & Well-being:</Text>
            <Text style={styles.bulletText}> Proper ventilation, natural light, and energy flow are believed to contribute to the physical and mental health of residents.</Text>
          </View>
          <View style={styles.bulletPointContainer}>
            <Text style={styles.bulletPoint}>• Foster Prosperity & Success:</Text>
            <Text style={styles.bulletText}> Auspicious directions and layouts are thought to attract wealth, opportunities, and overall success.</Text>
          </View>
          <View style={styles.bulletPointContainer}>
            <Text style={styles.bulletPoint}>• Bring Peace & Harmony:</Text>
            <Text style={styles.bulletText}> A balanced environment reduces stress and conflicts, promoting tranquility and strong family bonds.</Text>
          </View>
          <View style={styles.bulletPointContainer}>
            <Text style={styles.bulletPoint}>• Optimize Space Utilization:</Text>
            <Text style={styles.bulletText}> Vastu provides practical guidelines for efficient and functional use of space.</Text>
          </View>
          <Text style={styles.paragraph}>
            Ultimately, for many, Vastu is not just about architectural design; it's about creating a sanctuary that supports a holistic and fulfilling life.
          </Text>
        </View>

        {/* Back Button */}
        <TouchableOpacity style={styles.backButton} onPress={handleGoBack}>
          <Text style={styles.backButtonText}>Back</Text>
        </TouchableOpacity>

      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F8F8', // Light grey/off-white background
    paddingTop: Platform.OS === 'android' ? 40 : 20, // Adjust for status bar
  },
  scrollViewContent: {
    padding: 20,
    paddingBottom: 40, // Extra padding at the bottom for scroll comfort
  },
  title: {
    fontSize: 30,
    fontWeight: 'bold',
    color: '#2C3E50', // Dark Navy/Charcoal
    marginBottom: 10,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 18,
    color: '#7F8C8D', // Medium Grey
    marginBottom: 30,
    textAlign: 'center',
    fontStyle: 'italic',
  },
  section: {
    marginBottom: 25,
    backgroundColor: '#FFFFFF', // White card background
    borderRadius: 10,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: '600',
    color: '#3498DB', // Professional Blue
    marginBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
    paddingBottom: 5,
  },
  paragraph: {
    fontSize: 16,
    lineHeight: 24,
    color: '#333333', // Dark text for readability
    marginBottom: 15,
  },
  bulletPointContainer: {
    flexDirection: 'row',
    marginBottom: 8,
    alignItems: 'flex-start',
  },
  bulletPoint: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#27AE60', // Green accent for bullet points
    marginRight: 5,
  },
  bulletText: {
    flex: 1,
    fontSize: 16,
    lineHeight: 24,
    color: '#333333',
  },
  backButton: {
    backgroundColor: '#6C7A89', // Muted blue-grey
    paddingVertical: 12,
    paddingHorizontal: 25,
    borderRadius: 8,
    alignSelf: 'center',
    marginTop: 30,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 5,
  },
  backButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
});

export default VastuDwellingScreen;
