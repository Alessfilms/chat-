import { useEffect } from 'react';
import {
  Easing,
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import { useReduceMotion } from '@/hooks/useMotion';
import type { Expression } from './types';

/** Poses dos braços/asas por expressão (graus; positivo = sentido horário). */
const ARM_POSE: Record<Expression, [number, number]> = {
  neutral: [8, -8],
  happy: [10, -150],
  sad: [42, -42],
  surprised: [70, -70],
  celebrate: [155, -155],
};

/**
 * Concentra todas as animações compartilhadas pelos personagens:
 * entrada, respiração, piscar, fala, gestos por expressão.
 */
export function useCharacterMotion(expression: Expression, talking: boolean, enterDelay = 0) {
  const reduce = useReduceMotion();
  const enter = useSharedValue(reduce ? 1 : 0);
  const breathe = useSharedValue(0);
  const blink = useSharedValue(1);
  const mouth = useSharedValue(0);
  const leftArm = useSharedValue(ARM_POSE.neutral[0]);
  const rightArm = useSharedValue(ARM_POSE.neutral[1]);
  const wave = useSharedValue(0);
  const hop = useSharedValue(0);
  const tilt = useSharedValue(0);

  // Entrada com mola
  useEffect(() => {
    if (reduce) {
      enter.set(1);
      return;
    }
    enter.set(withDelay(enterDelay, withSpring(1, { damping: 11, stiffness: 120 })));
  }, [enter, enterDelay, reduce]);

  // Respiração + piscar
  useEffect(() => {
    if (reduce) {
      breathe.set(0);
      blink.set(1);
      return;
    }
    breathe.set(withRepeat(withTiming(1, { duration: 1800, easing: Easing.inOut(Easing.sin) }), -1, true));
    blink.set(withRepeat(
      withSequence(
        withDelay(2600, withTiming(0.05, { duration: 70 })),
        withTiming(1, { duration: 110 }),
        withDelay(1800, withTiming(0.05, { duration: 70 })),
        withTiming(1, { duration: 110 }),
        withDelay(160, withTiming(0.05, { duration: 60 })),
        withTiming(1, { duration: 100 }),
      ),
      -1,
    ));
    return () => {
      cancelAnimation(breathe);
      cancelAnimation(blink);
    };
  }, [blink, breathe, reduce]);

  // Boca falando
  useEffect(() => {
    if (talking && !reduce) {
      mouth.set(withRepeat(
        withSequence(withTiming(1, { duration: 110 }), withTiming(0.35, { duration: 90 }), withTiming(0.8, { duration: 120 }), withTiming(0.1, { duration: 110 })),
        -1,
      ));
    } else {
      cancelAnimation(mouth);
      mouth.set(withTiming(talking ? 0.6 : 0, { duration: 120 }));
    }
  }, [mouth, reduce, talking]);

  // Gestos por expressão
  useEffect(() => {
    const [l, r] = ARM_POSE[expression];
    const spring = { damping: 12, stiffness: 140 };
    leftArm.set(withSpring(l, spring));
    rightArm.set(withSpring(r, spring));
    tilt.set(withSpring(expression === 'sad' ? 5 : expression === 'surprised' ? -3 : 0, spring));
    cancelAnimation(wave);
    cancelAnimation(hop);
    wave.set(0);
    hop.set(0);
    if (reduce) return;
    if (expression === 'celebrate') {
      hop.set(withRepeat(withSequence(withTiming(1, { duration: 260, easing: Easing.out(Easing.quad) }), withTiming(0, { duration: 260, easing: Easing.in(Easing.quad) })), -1));
      wave.set(withRepeat(withTiming(1, { duration: 260 }), -1, true));
    } else if (expression === 'happy') {
      wave.set(withRepeat(withTiming(1, { duration: 320, easing: Easing.inOut(Easing.sin) }), 6, true));
      hop.set(withSequence(withTiming(0.6, { duration: 180 }), withSpring(0)));
    } else if (expression === 'surprised') {
      hop.set(withSequence(withTiming(0.8, { duration: 140 }), withSpring(0, { damping: 8 })));
    } else if (expression === 'sad') {
      wave.set(withRepeat(withTiming(1, { duration: 1400, easing: Easing.inOut(Easing.sin) }), -1, true));
    }
  }, [expression, hop, leftArm, reduce, rightArm, tilt, wave]);

  return { enter, breathe, blink, mouth, leftArm, rightArm, wave, hop, tilt, reduce };
}

export type CharacterMotion = ReturnType<typeof useCharacterMotion>;

/** Estilo do contêiner: entrada (escala/subida) + pulo. */
export function useRootStyle(m: CharacterMotion, jump: number) {
  return useAnimatedStyle(() => ({
    opacity: Math.min(1, m.enter.value * 1.4),
    transform: [{ translateY: (1 - m.enter.value) * 40 - m.hop.value * jump }, { scale: 0.85 + m.enter.value * 0.15 }],
  }));
}

export function useLimbStyle(angle: SharedValue<number>, wave: SharedValue<number>, waveAmp: number) {
  return useAnimatedStyle(() => ({
    transform: [{ rotate: `${angle.value + wave.value * waveAmp}deg` }],
  }));
}
