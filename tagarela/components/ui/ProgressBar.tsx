import React, { useEffect } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import { colors } from '@/theme';
import { useReduceMotion } from '@/hooks/useMotion';

export interface ProgressBarProps {
  /** 0 a 1 */
  progress: number;
  height?: number;
  color?: string;
  trackColor?: string;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
}

export function ProgressBar({ progress, height = 26, color = colors.green, trackColor = colors.surface, style, accessibilityLabel }: ProgressBarProps) {
  const reduce = useReduceMotion();
  const value = useSharedValue(0);
  const width = useSharedValue(0);
  const flash = useSharedValue(0);

  useEffect(() => {
    const clamped = Math.max(0, Math.min(1, progress));
    value.set(reduce ? withTiming(clamped, { duration: 0 }) : withSpring(clamped, { damping: 16, stiffness: 110 }));
    if (!reduce && clamped > 0) flash.set(withTiming(1, { duration: 0 }, () => flash.set(withTiming(0, { duration: 500 }))));
  }, [flash, progress, reduce, value]);

  const fill = useAnimatedStyle(() => ({ width: Math.max(value.value > 0 ? height : 0, value.value * width.value) }));
  const glow = useAnimatedStyle(() => ({ opacity: flash.value * 0.5 }));

  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel={accessibilityLabel}
      accessibilityValue={{ min: 0, max: 100, now: Math.round(progress * 100) }}
      onLayout={(e) => width.set(e.nativeEvent.layout.width)}
      style={[{ height, borderRadius: height / 2, backgroundColor: trackColor, overflow: 'hidden' }, style]}
    >
      <Animated.View style={[styles.fill, { borderRadius: height / 2, backgroundColor: color }, fill]}>
        <View style={[styles.shine, { height: Math.max(3, height * 0.22), borderRadius: height, top: height * 0.2, left: height * 0.4, right: height * 0.4 }]} />
        <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: '#FFFFFF' }, glow]} />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { position: 'absolute', left: 0, top: 0, bottom: 0, overflow: 'hidden' },
  shine: { position: 'absolute', backgroundColor: '#FFFFFF', opacity: 0.28 },
});
