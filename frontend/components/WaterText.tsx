import React, { useEffect } from 'react';
import { View, StyleSheet, Text } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  interpolate,
  withSequence,
  Easing
} from 'react-native-reanimated';
import Svg, { Path, Defs, LinearGradient, Stop, Text as SvgText, TSpan } from 'react-native-svg';

interface WaterTextProps {
  text: string;
  fontSize?: number;
  style?: any;
}

const WaterText: React.FC<WaterTextProps> = ({ text, fontSize = 32, style }) => {
  const wave = useSharedValue(0);
  const droplet = useSharedValue(0);
  const shimmer = useSharedValue(0);

  useEffect(() => {
    // Wave animation
    wave.value = withRepeat(
      withTiming(1, { duration: 2000, easing: Easing.inOut(Easing.sin) }),
      -1,
      true
    );

    // Droplet animation
    droplet.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 1500, easing: Easing.out(Easing.quad) }),
        withTiming(0, { duration: 500, easing: Easing.in(Easing.quad) })
      ),
      -1,
      false
    );

    // Shimmer animation
    shimmer.value = withRepeat(
      withTiming(1, { duration: 3000, easing: Easing.linear }),
      -1,
      false
    );
  }, []);

  const textStyle = useAnimatedStyle(() => ({
    transform: [
      {
        translateY: interpolate(wave.value, [0, 1], [0, -3])
      }
    ],
  }));

  const dropletStyle = useAnimatedStyle(() => ({
    opacity: interpolate(droplet.value, [0, 0.5, 1], [0, 1, 0]),
    transform: [
      {
        translateY: interpolate(droplet.value, [0, 1], [-10, 20])
      },
      {
        scale: interpolate(droplet.value, [0, 0.5, 1], [0, 1, 0.3])
      }
    ],
  }));

  const shimmerStyle = useAnimatedStyle(() => ({
    transform: [
      {
        translateX: interpolate(shimmer.value, [0, 1], [-200, 200])
      }
    ],
  }));

  return (
    <View style={[styles.container, style]}>
      {/* Main Text with Water Effect */}
      <Animated.View style={textStyle}>
        <Svg width={200} height={fontSize + 20} viewBox="0 0 200 60">
          <Defs>
            <LinearGradient id="waterGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <Stop offset="0%" stopColor="#4FC3F7" stopOpacity="1" />
              <Stop offset="30%" stopColor="#29B6F6" stopOpacity="1" />
              <Stop offset="60%" stopColor="#0288D1" stopOpacity="1" />
              <Stop offset="100%" stopColor="#0277BD" stopOpacity="1" />
            </LinearGradient>
            <LinearGradient id="shimmerGradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <Stop offset="0%" stopColor="rgba(255,255,255,0)" stopOpacity="0" />
              <Stop offset="50%" stopColor="rgba(255,255,255,0.8)" stopOpacity="1" />
              <Stop offset="100%" stopColor="rgba(255,255,255,0)" stopOpacity="0" />
            </LinearGradient>
          </Defs>
          
          <SvgText
            x="100"
            y={fontSize}
            textAnchor="middle"
            fontSize={fontSize}
            fontFamily="Arial"
            fontWeight="bold"
            fill="url(#waterGradient)"
            stroke="#0277BD"
            strokeWidth="1"
          >
            {text}
          </SvgText>
        </Svg>
      </Animated.View>

      {/* Shimmer Effect */}
      <Animated.View style={[styles.shimmer, shimmerStyle]}>
        <View style={styles.shimmerGradient} />
      </Animated.View>

      {/* Water Drops */}
      <Animated.View style={[styles.droplet, dropletStyle]}>
        <Svg width={20} height={20} viewBox="0 0 20 20">
          <Defs>
            <LinearGradient id="dropGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <Stop offset="0%" stopColor="#81D4FA" stopOpacity="0.9" />
              <Stop offset="100%" stopColor="#0288D1" stopOpacity="0.9" />
            </LinearGradient>
          </Defs>
          <Path
            d="M10 2 C6 8, 6 12, 10 16 C14 12, 14 8, 10 2 Z"
            fill="url(#dropGradient)"
            stroke="#0277BD"
            strokeWidth="0.5"
          />
        </Svg>
      </Animated.View>

      {/* Additional water drops */}
      <Animated.View style={[styles.droplet2, dropletStyle]}>
        <Svg width={15} height={15} viewBox="0 0 15 15">
          <Path
            d="M7.5 1.5 C4.5 6, 4.5 9, 7.5 12 C10.5 9, 10.5 6, 7.5 1.5 Z"
            fill="#81D4FA"
            opacity="0.7"
          />
        </Svg>
      </Animated.View>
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