import React, { useEffect } from 'react';
import { ActivityIndicator, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, {
  Easing,
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSpring,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import { colors } from '@/theme';
import { MicIcon, StopIcon } from '@/components/icons/Icons';
import { useLayout } from '@/hooks/useLayout';
import { useReduceMotion } from '@/hooks/useMotion';
import { AppText } from './AppText';
import { Pressable3D } from './Pressable3D';

export type MicState = 'idle' | 'listening' | 'processing' | 'disabled';

export interface MicrophoneButtonProps {
  state: MicState;
  onPress: () => void;
  /** volume 0–1 para as barras de onda */
  volume?: number;
  label?: string;
  style?: StyleProp<ViewStyle>;
}

const BARS = 5;

function Bar({ index, level, active }: { index: number; level: SharedValue<number>; active: boolean }) {
  const reduce = useReduceMotion();
  const jitter = useSharedValue(0);
  useEffect(() => {
    if (!active || reduce) {
      cancelAnimation(jitter);
      jitter.set(0);
      return;
    }
    jitter.set(withRepeat(withTiming(1, { duration: 260 + index * 70, easing: Easing.inOut(Easing.sin) }), -1, true));
  }, [active, index, jitter, reduce]);
  const shape = [0.55, 0.85, 1, 0.85, 0.55][index];
  const style = useAnimatedStyle(() => ({
    height: 6 + (active ? (0.25 + level.value * 0.75) * shape * 26 * (0.6 + jitter.value * 0.4) : 0),
  }));
  return <Animated.View style={[styles.bar, style]} />;
}

/**
 * Botão principal azul com microfone (largura total, efeito 3D).
 * Ao ouvir: pulsa, mostra barras de volume e vira um "parar".
 */
export function MicrophoneButton({ state, onPress, volume = 0, label, style }: MicrophoneButtonProps) {
  const { vs } = useLayout();
  const reduce = useReduceMotion();
  const level = useSharedValue(0);
  const ring = useSharedValue(0);
  const listening = state === 'listening';

  useEffect(() => {
    level.set(withSpring(volume, { damping: 14, stiffness: 220 }));
  }, [level, volume]);

  useEffect(() => {
    if (listening && !reduce) {
      ring.set(0);
      ring.set(withRepeat(withTiming(1, { duration: 1100, easing: Easing.out(Easing.quad) }), -1));
    } else {
      cancelAnimation(ring);
      ring.set(withTiming(0, { duration: 150 }));
    }
  }, [listening, reduce, ring]);

  const ringStyle = useAnimatedStyle(() => ({
    opacity: listening ? (1 - ring.value) * 0.55 : 0,
    transform: [{ scaleX: 1 + ring.value * 0.06 + level.value * 0.03 }, { scaleY: 1 + ring.value * 0.35 + level.value * 0.1 }],
  }));

  const height = Math.max(62, vs(84));
  const disabled = state === 'disabled';

  return (
    <View style={style}>
      <Animated.View pointerEvents="none" style={[styles.ring, { height, borderRadius: 30 }, ringStyle]} />
      <Pressable3D
        onPress={onPress}
        disabled={disabled || state === 'processing'}
        face={disabled ? colors.disabledFace : listening ? '#6FD0FA' : colors.blue}
        base={disabled ? '#1B2127' : colors.blueDark}
        depth={7}
        radius={30}
        silent
        accessibilityLabel={listening ? 'Parar gravação' : 'Falar'}
        accessibilityState={{ selected: listening }}
      >
        <View style={[styles.face, { height }]}>
          <View style={styles.shine} />
          {state === 'processing' ? (
            <ActivityIndicator color="#FFFFFF" size="large" />
          ) : listening ? (
            <View style={styles.listening}>
              <View style={styles.bars}>
                {Array.from({ length: BARS }, (_, i) => (
                  <Bar key={i} index={i} level={level} active />
                ))}
              </View>
              <StopIcon size={30} />
              <View style={styles.bars}>
                {Array.from({ length: BARS }, (_, i) => (
                  <Bar key={i} index={BARS - 1 - i} level={level} active />
                ))}
              </View>
            </View>
          ) : (
            <MicIcon size={44} color={disabled ? colors.disabledText : '#FFFFFF'} />
          )}
          {label ? (
            <AppText variant="caption" color="#FFFFFF" style={styles.label}>
              {label}
            </AppText>
          ) : null}
        </View>
      </Pressable3D>
    </View>
  );
}

const styles = StyleSheet.create({
  ring: { position: 'absolute', left: 0, right: 0, top: 0, borderWidth: 3, borderColor: colors.blue },
  face: { alignItems: 'center', justifyContent: 'center' },
  shine: { position: 'absolute', top: 8, left: 24, right: 24, height: 7, borderRadius: 4, backgroundColor: '#FFFFFF', opacity: 0.16 },
  listening: { flexDirection: 'row', alignItems: 'center', gap: 18 },
  bars: { flexDirection: 'row', alignItems: 'center', gap: 5, height: 36 },
  bar: { width: 6, borderRadius: 3, backgroundColor: '#FFFFFF' },
  label: { position: 'absolute', bottom: 6, opacity: 0.9 },
});
