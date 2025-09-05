import React from 'react';
import { View, Text, StyleSheet, ScrollView, SafeAreaView, TouchableOpacity, Image } from 'react-native';

const blogPosts = [
  {
    title: 'Top 5 Tips for First-Time Home Buyers',
    excerpt: 'Navigating the real estate market can be challenging. Here are our top tips to help you get started on your home-buying journey...',
     
  },
  {
    title: 'Sustainable Living: Eco-Friendly Home Construction',
    excerpt: 'Learn how to build an environmentally friendly home that not only reduces your carbon footprint but also saves you money on utility bills...',
     
  },
  {
    title: 'Maximizing Small Spaces: Interior Design Hacks',
    excerpt: 'Got a small apartment or home? Our expert designers share their secrets to making any space feel bigger and more functional...',
     
  },
];

const BlogScreen = () => {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#f0f4f7' }}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>Our Blog</Text>
        {blogPosts.map((post, index) => (
          <TouchableOpacity key={index} style={styles.postCard}>
             
            <View style={styles.postContent}>
              <Text style={styles.postTitle}>{post.title}</Text>
              <Text style={styles.postExcerpt}>{post.excerpt}</Text>
              <Text style={styles.readMore}>Read More</Text>
            </View>
          </TouchableOpacity>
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
  postCard: {
    flexDirection: 'row',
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
   
  postContent: {
    flex: 1,
    padding: 15,
    justifyContent: 'center',
  },
  postTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#3498db',
    marginBottom: 5,
  },
  postExcerpt: {
    fontSize: 14,
    color: '#555',
  },
  readMore: {
    marginTop: 10,
    color: '#3498db',
    fontWeight: 'bold',
    textDecorationLine: 'underline',
  },
});

export default BlogScreen;