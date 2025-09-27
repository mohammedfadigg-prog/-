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
    alignItems: 'center',
    justifyContent: 'center',
  },
  gradientBackground: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'white',
    opacity: 0.9,
  },
  waveCircle: {
    position: 'absolute',
  },
});

export default WaterBackground;