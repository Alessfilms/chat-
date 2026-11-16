import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { cancelAnimation, useAnimatedStyle, useSharedValue, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import { colors } from '@/theme';
import { SpeakerIcon, TurtleIcon } from '@/components/icons/Icons';
import { useReduceMotion } from '@/hooks/useMotion';
import { Pressable3D } from './Pressable3D';

export interface AudioButtonProps {
  onPress: () => void;
  playing?: boolean;
  slow?: boolean;
  size?: number;
  tone?: 'blue' | 'tile';
  accessibilityLabel?: string;
}

/** Botão de áudio com ondas pulsando enquanto o áudio toca. */
export function AudioButton({ onPress, playing, slow, size = 64, tone = 'tile', accessibilityLabel }: AudioButtonProps) {
  const reduce = useReduceMotion();
  const pulse = useSharedValue(1);
  useEffect(() => {
    if (playing && !reduce) {
      pulse.set(withRepeat(withSequence(withTiming(1.12, { duration: 220 }), withTiming(0.96, { duration: 220 })), -1));
    } else {
      cancelAnimation(pulse);
      pulse.set(withTiming(1, { duration: 120 }));
    }
  }, [playing, pulse, reduce]);
  const anim = useAnimatedStyle(() => ({ transform: [{ scale: pulse.value }] }));
  const isBlue = tone === 'blue';
  return (
    <Pressable3D
      onPress={onPress}
      face={isBlue ? colors.blue : colors.bg2}
      base={isBlue ? colors.blueDark : colors.tileBase}
      borderColor={isBlue ? undefined : playing ? colors.blue : colors.border}
      borderWidth={isBlue ? 0 : 2}
      radius={Math.round(size * 0.3)}
      depth={5}
      accessibilityLabel={accessibilityLabel ?? (slow ? 'Ouvir devagar' : 'Ouvir')}
    >
      <View style={[styles.face, { width: size, height: size }]}>
        <Animated.View style={anim}>
          {slow ? (
            <TurtleIcon size={size * 0.55} color={isBlue ? '#FFFFFF' : colors.green} />
          ) : (
            <SpeakerIcon size={size * 0.58} color={isBlue ? '#FFFFFF' : colors.blue} accent={isBlue ? '#D6F2FF' : '#8AD8FA'} />
          )}
        </Animated.View>
      </View>
    </Pressable3D>
  );
}

const styles = StyleSheet.create({ face: { alignItems: 'center', justifyContent: 'center' } });
