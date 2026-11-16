import React from 'react';
import { StyleSheet } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { colors } from '@/theme';
import { useReduceMotion } from '@/hooks/useMotion';
import { AppText } from '@/components/ui';

/** Título curto de cada exercício (ex.: "Traduza esta frase"). */
export function ExercisePrompt({ title, hint }: { title: string; hint?: string }) {
  const reduce = useReduceMotion();
  return (
    <Animated.View entering={reduce ? undefined : FadeInDown.springify().damping(16)} style={styles.wrap}>
      <AppText variant="h2" accessibilityRole="header">
        {title}
      </AppText>
      {hint ? (
        <AppText variant="caption" color={colors.textMuted}>
          {hint}
        </AppText>
      ) : null}
    </Animated.View>
  );
}

const styles = StyleSheet.create({ wrap: { gap: 4 } });
