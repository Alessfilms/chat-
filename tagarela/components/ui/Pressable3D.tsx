import React, { useCallback } from 'react';
import { Pressable, StyleSheet, View, type AccessibilityRole, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import { feedback } from '@/services/feedback';

export interface Pressable3DProps {
  onPress?: () => void;
  onLongPress?: () => void;
  disabled?: boolean;
  /** Cor da face (camada superior). */
  face: string;
  /** Cor da camada inferior que cria a profundidade. */
  base: string;
  depth?: number;
  radius?: number;
  borderColor?: string;
  borderWidth?: number;
  style?: StyleProp<ViewStyle>;
  faceStyle?: StyleProp<ViewStyle>;
  children?: React.ReactNode;
  accessibilityLabel?: string;
  accessibilityRole?: AccessibilityRole;
  accessibilityState?: { selected?: boolean; disabled?: boolean; checked?: boolean };
  /** Sem feedback tátil automático (quando o pai já toca um som). */
  silent?: boolean;
  testID?: string;
}

/**
 * Base de todos os botões "físicos": a face desce até a camada inferior ao
 * pressionar e volta com mola ao soltar.
 */
export function Pressable3D({
  onPress,
  onLongPress,
  disabled,
  face,
  base,
  depth = 5,
  radius = 20,
  borderColor,
  borderWidth = 0,
  style,
  faceStyle,
  children,
  accessibilityLabel,
  accessibilityRole = 'button',
  accessibilityState,
  silent,
  testID,
}: Pressable3DProps) {
  const pressed = useSharedValue(0);
  const animated = useAnimatedStyle(() => ({ transform: [{ translateY: pressed.value * depth }] }));

  const handleIn = useCallback(() => {
    pressed.set(withTiming(1, { duration: 70 }));
  }, [pressed]);
  const handleOut = useCallback(() => {
    pressed.set(withSpring(0, { damping: 12, stiffness: 400 }));
  }, [pressed]);
  const handlePress = useCallback(() => {
    if (!silent) feedback.tap();
    onPress?.();
  }, [onPress, silent]);

  return (
    <Pressable
      testID={testID}
      onPress={disabled ? undefined : handlePress}
      onLongPress={disabled ? undefined : onLongPress}
      onPressIn={disabled ? undefined : handleIn}
      onPressOut={handleOut}
      disabled={disabled}
      accessibilityRole={accessibilityRole}
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled, ...accessibilityState }}
      style={[{ paddingBottom: depth }, style]}
      hitSlop={4}
    >
      <View style={[StyleSheet.absoluteFill, { top: depth, backgroundColor: base, borderRadius: radius }]} />
      <Animated.View
        style={[
          { backgroundColor: face, borderRadius: radius, borderColor, borderWidth, overflow: 'hidden' },
          faceStyle,
          animated,
        ]}
      >
        {children}
      </Animated.View>
    </Pressable>
  );
}
