import React, { useEffect, useMemo } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';
import { colors } from '@/theme';
import { useReduceMotion } from '@/hooks/useMotion';
import { seededRandom } from '@/features/random';

const PALETTE = [colors.green, colors.blue, colors.orange, colors.yellow, colors.pink, colors.purple, colors.navy];

interface PieceSpec {
  x: number;
  drift: number;
  delay: number;
  duration: number;
  spin: number;
  color: string;
  w: number;
  h: number;
  round: boolean;
}

function Piece({ spec, height }: { spec: PieceSpec; height: number }) {
  const t = useSharedValue(0);
  useEffect(() => {
    t.set(withDelay(spec.delay, withTiming(1, { duration: spec.duration, easing: Easing.out(Easing.quad) })));
  }, [spec, t]);
  const style = useAnimatedStyle(() => {
    const p = t.value;
    // sobe rápido e cai com gravidade + oscilação lateral
    const y = -40 + p * (height + 80) - Math.sin(p * Math.PI) * 120;
    return {
      opacity: p === 0 ? 0 : 1 - Math.max(0, (p - 0.85) / 0.15),
      transform: [
        { translateX: spec.x + Math.sin(p * 8 + spec.drift) * 22 + spec.drift * p * 40 },
        { translateY: y },
        { rotate: `${p * spec.spin}deg` },
        { rotateX: `${p * spec.spin * 1.5}deg` },
      ],
    };
  });
  return (
    <Animated.View
      style={[
        styles.piece,
        { width: spec.w, height: spec.h, backgroundColor: spec.color, borderRadius: spec.round ? spec.w / 2 : 2 },
        style,
      ]}
    />
  );
}

/** Chuva de confetes para conquistas. Desligada com redução de movimento. */
export function Confetti({ count = 46, seed = 1 }: { count?: number; seed?: number }) {
  const { width, height } = useWindowDimensions();
  const reduce = useReduceMotion();
  const pieces = useMemo<PieceSpec[]>(() => {
    const rand = seededRandom(`confetti-${seed}`);
    return Array.from({ length: count }, () => ({
      x: rand() * width,
      drift: rand() * 2 - 1,
      delay: rand() * 450,
      duration: 1800 + rand() * 1400,
      spin: 360 + rand() * 720,
      color: PALETTE[Math.floor(rand() * PALETTE.length)],
      w: 7 + rand() * 7,
      h: 10 + rand() * 10,
      round: rand() > 0.7,
    }));
  }, [count, seed, width]);

  if (reduce) return null;
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {pieces.map((p, i) => (
        <Piece key={i} spec={p} height={height} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({ piece: { position: 'absolute', top: 0, left: 0 } });
