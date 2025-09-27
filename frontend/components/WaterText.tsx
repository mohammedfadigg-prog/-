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
  },
  shimmer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    overflow: 'hidden',
  },
  shimmerGradient: {
    width: 30,
    height: '100%',
    backgroundColor: 'rgba(255,255,255,0.3)',
  },
  droplet: {
    position: 'absolute',
    top: -15,
    right: 20,
  },
  droplet2: {
    position: 'absolute',
    top: -10,
    left: 15,
  },
});

export default WaterText;