import React from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { colors } from '@/theme';
import { useReduceMotion } from '@/hooks/useMotion';
import { AppText, Pressable3D } from '@/components/ui';

export type OptionState = 'idle' | 'selected' | 'correct' | 'wrong' | 'dimmed';

const STYLE: Record<OptionState, { face: string; border: string; text: string }> = {
  idle: { face: colors.bg2, border: colors.border, text: colors.text },
  selected: { face: colors.blueSoft, border: colors.blue, text: colors.blue },
  correct: { face: colors.greenSoft, border: colors.green, text: colors.green },
  wrong: { face: colors.redSoft, border: colors.red, text: colors.red },
  dimmed: { face: colors.bg2, border: colors.border, text: colors.textFaint },
};

export function OptionTile({ label, index, state, onPress, disabled }: { label: string; index: number; state: OptionState; onPress: () => void; disabled?: boolean }) {
  const reduce = useReduceMotion();
  const s = STYLE[state];
  return (
    <Animated.View entering={reduce ? undefined : FadeInDown.delay(80 + index * 60).springify().damping(16)}>
      <Pressable3D
        onPress={onPress}
        disabled={disabled}
        face={s.face}
        base={state === 'selected' ? colors.blueDark : colors.tileBase}
        borderColor={s.border}
        borderWidth={2}
        radius={18}
        depth={4}
        silent
        accessibilityRole="radio"
        accessibilityState={{ selected: state === 'selected' }}
        accessibilityLabel={label}
      >
        <View style={styles.row}>
          <View style={[styles.key, { borderColor: s.border }]}>
            <AppText variant="caption" fixed color={state === 'idle' ? colors.textMuted : s.text}>
              {index + 1}
            </AppText>
          </View>
          <AppText variant="title" color={s.text} style={styles.label}>
            {label}
          </AppText>
        </View>
      </Pressable3D>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 16, paddingVertical: 14, minHeight: 60 },
  key: { width: 28, height: 28, borderRadius: 9, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  label: { flex: 1 },
});
