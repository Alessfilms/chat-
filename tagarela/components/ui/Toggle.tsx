import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, withSpring, withTiming } from 'react-native-reanimated';
import { colors } from '@/theme';
import { feedback } from '@/services/feedback';
import { AppText } from './AppText';

export interface ToggleRowProps {
  label: string;
  description?: string;
  value: boolean;
  onChange: (value: boolean) => void;
  icon?: React.ReactNode;
}

/** Linha de configuração com interruptor animado. */
export function ToggleRow({ label, description, value, onChange, icon }: ToggleRowProps) {
  const knob = useAnimatedStyle(() => ({ transform: [{ translateX: withSpring(value ? 22 : 0, { damping: 15, stiffness: 220 }) }] }));
  const track = useAnimatedStyle(() => ({ backgroundColor: withTiming(value ? colors.green : colors.surfaceHigh, { duration: 160 }) }));
  return (
    <Pressable
      onPress={() => {
        feedback.select();
        onChange(!value);
      }}
      style={styles.row}
      accessibilityRole="switch"
      accessibilityState={{ checked: value }}
      accessibilityLabel={label}
    >
      {icon}
      <View style={styles.text}>
        <AppText variant="title">{label}</AppText>
        {description ? (
          <AppText variant="caption" color={colors.textMuted}>
            {description}
          </AppText>
        ) : null}
      </View>
      <Animated.View style={[styles.track, track]}>
        <Animated.View style={[styles.knob, knob]} />
      </Animated.View>
    </Pressable>
  );
}

export interface SegmentedProps<T extends string> {
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}

export function Segmented<T extends string>({ options, value, onChange }: SegmentedProps<T>) {
  return (
    <View style={styles.segmented} accessibilityRole="radiogroup">
      {options.map((o) => {
        const active = o.value === value;
        return (
          <Pressable
            key={o.value}
            onPress={() => {
              feedback.select();
              onChange(o.value);
            }}
            style={[styles.segment, active && styles.segmentActive]}
            accessibilityRole="radio"
            accessibilityState={{ selected: active }}
          >
            <AppText variant="bodyBold" fixed color={active ? colors.text : colors.textMuted}>
              {o.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 12 },
  text: { flex: 1, gap: 2 },
  track: { width: 54, height: 32, borderRadius: 16, padding: 4 },
  knob: { width: 24, height: 24, borderRadius: 12, backgroundColor: '#FFFFFF' },
  segmented: { flexDirection: 'row', backgroundColor: colors.bg, borderRadius: 16, padding: 4, gap: 4, borderWidth: 2, borderColor: colors.border },
  segment: { flex: 1, alignItems: 'center', paddingVertical: 10, borderRadius: 12 },
  segmentActive: { backgroundColor: colors.surfaceHigh },
});
