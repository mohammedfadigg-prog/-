import React from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';

const { width, height } = Dimensions.get('window');

const WaterBackground = () => {
  return (
    <View style={styles.container}>
      {/* Main gradient background */}
      <View style={styles.gradient1} />
      <View style={styles.gradient2} />
      <View style={styles.gradient3} />
      
      {/* Water bubbles effect */}
      <View style={styles.bubble1} />
      <View style={styles.bubble2} />
      <View style={styles.bubble3} />
      <View style={styles.bubble4} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'white',
  },
  gradient1: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: height * 0.6,
    backgroundColor: '#E3F2FD',
    opacity: 0.6,
  },
  gradient2: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: height * 0.4,
    backgroundColor: '#BBDEFB',
    opacity: 0.5,
  },
  gradient3: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: height * 0.2,
    backgroundColor: '#90CAF9',
    opacity: 0.4,
  },
  bubble1: {
    position: 'absolute',
    bottom: height * 0.3,
    left: width * 0.1,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#81D4FA',
    opacity: 0.3,
  },
  bubble2: {
    position: 'absolute',
    bottom: height * 0.5,
    right: width * 0.15,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#4FC3F7',
    opacity: 0.4,
  },
  bubble3: {
    position: 'absolute',
    bottom: height * 0.2,
    left: width * 0.6,
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#29B6F6',
    opacity: 0.2,
  },
  bubble4: {
    position: 'absolute',
    bottom: height * 0.7,
    left: width * 0.3,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#0288D1',
    opacity: 0.5,
  },
});

export default WaterBackground;