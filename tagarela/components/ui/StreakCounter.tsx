import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { cancelAnimation, useAnimatedStyle, useSharedValue, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import { colors } from '@/theme';
import { FlameIcon } from '@/components/icons/Icons';
import { useReduceMotion } from '@/hooks/useMotion';
import { AppText } from './AppText';

export interface StreakCounterProps {
  count: number;
  active: boolean;
  size?: number;
  showCount?: boolean;
}

/** Chama da sequência: cinza quando o dia ainda não foi cumprido, viva quando foi. */
export function StreakCounter({ count, active, size = 40, showCount = true }: StreakCounterProps) {
  const reduce = useReduceMotion();
  const flicker = useSharedValue(1);
  useEffect(() => {
    if (!active || reduce) {
      cancelAnimation(flicker);
      flicker.set(1);
      return;
    }
    flicker.set(withRepeat(withSequence(withTiming(1.08, { duration: 380 }), withTiming(0.97, { duration: 420 })), -1, true));
  }, [active, flicker, reduce]);
  const anim = useAnimatedStyle(() => ({ transform: [{ scaleY: flicker.value }, { scaleX: 2 - flicker.value }] }));

  return (
    <View style={styles.row} accessibilityLabel={`Sequência de ${count} ${count === 1 ? 'dia' : 'dias'}`}>
      <Animated.View style={[anim, { transformOrigin: '50% 90%' }]}>
        <FlameIcon size={size} muted={!active} />
      </Animated.View>
      {showCount && count > 0 ? (
        <AppText variant="title" color={active ? colors.orange : colors.textMuted} fixed style={styles.count}>
          {count}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  count: { fontFamily: 'Fredoka_700Bold' },
});
