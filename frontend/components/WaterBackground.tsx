import React, { useEffect } from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  interpolate,
  Easing
} from 'react-native-reanimated';
import Svg, { Path, Defs, LinearGradient, Stop } from 'react-native-svg';

const { width, height } = Dimensions.get('window');

const WaterBackground = () => {
  const wave1 = useSharedValue(0);
  const wave2 = useSharedValue(0);
  const wave3 = useSharedValue(0);

  useEffect(() => {
    wave1.value = withRepeat(
      withTiming(1, { duration: 3000, easing: Easing.inOut(Easing.sin) }),
      -1,
      true
    );
    wave2.value = withRepeat(
      withTiming(1, { duration: 4000, easing: Easing.inOut(Easing.sin) }),
      -1,
      true
    );
    wave3.value = withRepeat(
      withTiming(1, { duration: 5000, easing: Easing.inOut(Easing.sin) }),
      -1,
      true
    );
  }, []);

  const wave1Style = useAnimatedStyle(() => ({
    transform: [
      { translateX: interpolate(wave1.value, [0, 1], [0, -width]) },
    ],
    opacity: 0.3,
  }));

  const wave2Style = useAnimatedStyle(() => ({
    transform: [
      { translateX: interpolate(wave2.value, [0, 1], [0, width]) },
    ],
    opacity: 0.2,
  }));

  const wave3Style = useAnimatedStyle(() => ({
    transform: [
      { translateX: interpolate(wave3.value, [0, 1], [0, -width * 0.5]) },
    ],
    opacity: 0.1,
  }));

  const WaveShape = ({ animatedStyle, color }: any) => (
    <Animated.View style={[styles.wave, animatedStyle]}>
      <Svg width={width * 2} height={height} viewBox={`0 0 ${width * 2} ${height}`}>
        <Defs>
          <LinearGradient id={`gradient-${color}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <Stop offset="0%" stopColor={color} stopOpacity="0.8" />
            <Stop offset="50%" stopColor={color} stopOpacity="0.4" />
            <Stop offset="100%" stopColor={color} stopOpacity="0.1" />
          </LinearGradient>
        </Defs>
        <Path
          d={`M 0 ${height * 0.7} Q ${width * 0.25} ${height * 0.6} ${width * 0.5} ${height * 0.7} T ${width} ${height * 0.7} T ${width * 1.5} ${height * 0.7} T ${width * 2} ${height * 0.7} L ${width * 2} ${height} L 0 ${height} Z`}
          fill={`url(#gradient-${color})`}
        />
      </Svg>
    </Animated.View>
  );

  return (
    <View style={styles.container}>
      <WaveShape animatedStyle={wave1Style} color="#4FC3F7" />
      <WaveShape animatedStyle={wave2Style} color="#29B6F6" />
      <WaveShape animatedStyle={wave3Style} color="#0288D1" />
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
  wave: {
    position: 'absolute',
    bottom: 0,
  },
});

export default WaterBackground;