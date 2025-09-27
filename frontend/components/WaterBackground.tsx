import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Dimensions, Animated } from 'react-native';

const { width, height } = Dimensions.get('window');

const WaterBackground = () => {
  const wave1 = useRef(new Animated.Value(0)).current;
  const wave2 = useRef(new Animated.Value(0)).current;
  const wave3 = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const createWaveAnimation = (animatedValue: any, duration: number) => {
      return Animated.loop(
        Animated.sequence([
          Animated.timing(animatedValue, {
            toValue: 1,
            duration: duration,
            useNativeDriver: true,
          }),
          Animated.timing(animatedValue, {
            toValue: 0,
            duration: duration,
            useNativeDriver: true,
          }),
        ])
      );
    };

    createWaveAnimation(wave1, 3000).start();
    createWaveAnimation(wave2, 4000).start();
    createWaveAnimation(wave3, 5000).start();
  }, []);

  const WaveCircle = ({ animatedValue, color, size, delay }: any) => (
    <Animated.View
      style={[
        styles.waveCircle,
        {
          backgroundColor: color,
          width: size,
          height: size,
          borderRadius: size / 2,
          transform: [
            {
              scale: animatedValue.interpolate({
                inputRange: [0, 1],
                outputRange: [0.5, 1.5],
              }),
            },
          ],
          opacity: animatedValue.interpolate({
            inputRange: [0, 1],
            outputRange: [0.3, 0],
          }),
        },
      ]}
    />
  );

  return (
    <View style={styles.container}>
      {/* Gradient Background */}
      <View style={styles.gradientBackground} />
      
      {/* Animated Circles for Water Effect */}
      <WaveCircle animatedValue={wave1} color="#4FC3F7" size={300} delay={0} />
      <WaveCircle animatedValue={wave2} color="#29B6F6" size={250} delay={1000} />
      <WaveCircle animatedValue={wave3} color="#0288D1" size={200} delay={2000} />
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