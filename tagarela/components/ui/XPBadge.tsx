import React, { useEffect, useState } from 'react';
import { StyleSheet } from 'react-native';
import Animated, { ZoomIn } from 'react-native-reanimated';
import { colors } from '@/theme';
import { BoltIcon } from '@/components/icons/Icons';
import { useReduceMotion } from '@/hooks/useMotion';
import { AppText } from './AppText';

export interface XPBadgeProps {
  value: number;
  /** Conta de 0 até `value` ao montar. */
  countUp?: boolean;
  prefix?: string;
  size?: 'sm' | 'lg';
}

export function XPBadge({ value, countUp, prefix = '', size = 'sm' }: XPBadgeProps) {
  const reduce = useReduceMotion();
  const animate = !!countUp && !reduce;
  const [counted, setShown] = useState(0);
  const shown = animate ? counted : value;

  useEffect(() => {
    if (!animate) return;
    const start = Date.now();
    const duration = 900;
    const id = setInterval(() => {
      const t = Math.min(1, (Date.now() - start) / duration);
      setShown(Math.round(value * (1 - Math.pow(1 - t, 3))));
      if (t >= 1) clearInterval(id);
    }, 30);
    return () => clearInterval(id);
  }, [animate, value]);

  const lg = size === 'lg';
  return (
    <Animated.View entering={reduce ? undefined : ZoomIn.springify().damping(12)} style={[styles.badge, lg && styles.lg]} accessibilityLabel={`${value} pontos de experiência`}>
      <BoltIcon size={lg ? 26 : 18} />
      <AppText variant={lg ? 'h2' : 'bodyBold'} color={colors.yellow} fixed={!lg}>
        {prefix}
        {shown} XP
      </AppText>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: '#2B2610',
    borderWidth: 2,
    borderColor: '#4A3F12',
    alignSelf: 'flex-start',
  },
  lg: { paddingHorizontal: 18, paddingVertical: 10 },
});

