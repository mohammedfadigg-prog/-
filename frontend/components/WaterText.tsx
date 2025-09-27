import React from 'react';
import { View, StyleSheet, Text } from 'react-native';

interface WaterTextProps {
  text: string;
  fontSize?: number;
  style?: any;
}

const WaterText: React.FC<WaterTextProps> = ({ text, fontSize = 32, style }) => {
  return (
    <View style={[styles.container, style]}>
      {/* Water-themed background */}
      <View style={styles.waterBg} />
      
      {/* Main Text with Water Styling */}
      <Text style={[styles.waterText, { fontSize }]}>
        {text}
      </Text>
      
      {/* Water drops decoration */}
      <View style={styles.droplet1} />
      <View style={styles.droplet2} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    paddingVertical: 10,
  },
  waterBg: {
    position: 'absolute',
    left: -20,
    right: -20,
    top: -5,
    bottom: -5,
    backgroundColor: 'rgba(129, 212, 250, 0.1)',
    borderRadius: 20,
  },
  waterText: {
    fontWeight: 'bold',
    color: '#0288D1',
    textAlign: 'center',
    textShadowColor: 'rgba(2, 136, 209, 0.3)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 2,
    letterSpacing: 1,
  },
  droplet1: {
    position: 'absolute',
    top: -5,
    right: 10,
    width: 8,
    height: 12,
    backgroundColor: '#4FC3F7',
    borderRadius: 6,
    opacity: 0.6,
  },
  droplet2: {
    position: 'absolute',
    top: -3,
    left: 15,
    width: 6,
    height: 9,
    backgroundColor: '#29B6F6',
    borderRadius: 4,
    opacity: 0.5,
  },
});

export default WaterText;