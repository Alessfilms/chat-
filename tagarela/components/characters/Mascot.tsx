import React from 'react';
import { StyleSheet } from 'react-native';
import Animated, { useAnimatedProps, useAnimatedStyle, useDerivedValue } from 'react-native-reanimated';
import Svg, { Ellipse, G, Path } from 'react-native-svg';
import { Face } from './Face';
import { useCharacterMotion, useRootStyle } from './useCharacterMotion';
import type { CharacterProps } from './types';

const AnimatedEllipse = Animated.createAnimatedComponent(Ellipse);

const BODY = '#4FB8F0';
const BODY_SHADE = '#3497D3';
const BELLY = '#D4F1FF';
const BEAK = '#FFA32B';
const BEAK_SHADE = '#D97A08';

/**
 * Piu, a ararinha-azul mascote do Tagarela. Personagem 100% original.
 * Proporção 1:1.
 */
export function Mascot({ expression = 'neutral', talking = false, size = 120, enterDelay = 0 }: CharacterProps) {
  const m = useCharacterMotion(expression, talking, enterDelay);
  const unit = size / 200;
  const root = useRootStyle(m, 16 * unit);
  // Asas: usam metade do ângulo dos braços humanos.
  const leftAngle = useDerivedValue(() => m.leftArm.value * 0.55 + m.wave.value * (expression === 'celebrate' ? 30 : 0));
  const rightAngle = useDerivedValue(() => m.rightArm.value * 0.55 - m.wave.value * (expression === 'celebrate' ? 30 : expression === 'happy' ? 22 : 0));
  const leftWing = useAnimatedStyle(() => ({ transform: [{ rotate: `${leftAngle.value}deg` }] }));
  const rightWing = useAnimatedStyle(() => ({ transform: [{ rotate: `${rightAngle.value}deg` }] }));
  const body = useAnimatedStyle(() => ({
    transform: [{ scaleY: 1 - m.breathe.value * 0.025 }, { scaleX: 1 + m.breathe.value * 0.015 }, { rotate: `${m.tilt.value}deg` }],
  }));
  const open = expression === 'happy' || expression === 'celebrate' || expression === 'surprised';
  const restOpen = open && !talking ? 5 : 0;
  const lowerBeak = useAnimatedProps(() => ({ ry: 3 + m.mouth.value * 7 + restOpen }));

  return (
    <Animated.View style={[{ width: size, height: size }, root]} pointerEvents="none">
      <Animated.View style={[StyleSheet.absoluteFill, leftWing, { transformOrigin: '29% 56%' }]}>
        <Svg width="100%" height="100%" viewBox="0 0 200 200">
          <Ellipse cx="50" cy="136" rx="15" ry="30" fill={BODY_SHADE} />
          <Path d="M42 150 Q50 168 58 152" stroke={BODY} strokeWidth="4" fill="none" strokeLinecap="round" />
        </Svg>
      </Animated.View>
      <Animated.View style={[StyleSheet.absoluteFill, rightWing, { transformOrigin: '71% 56%' }]}>
        <Svg width="100%" height="100%" viewBox="0 0 200 200">
          <Ellipse cx="150" cy="136" rx="15" ry="30" fill={BODY_SHADE} />
          <Path d="M142 152 Q150 168 158 150" stroke={BODY} strokeWidth="4" fill="none" strokeLinecap="round" />
        </Svg>
      </Animated.View>
      <Animated.View style={[StyleSheet.absoluteFill, body, { transformOrigin: '50% 92%' }]}>
        <Svg width="100%" height="100%" viewBox="0 0 200 200">
          <Ellipse cx="100" cy="190" rx="46" ry="6" fill="#0A0D10" opacity={0.6} />
          {/* Cauda */}
          <Path d="M100 168 L84 192 Q100 186 116 192 Z" fill={BODY_SHADE} />
          {/* Pés */}
          <Ellipse cx="84" cy="178" rx="11" ry="6" fill={BEAK} />
          <Ellipse cx="116" cy="178" rx="11" ry="6" fill={BEAK} />
          {/* Topete */}
          <Path d="M92 52 C84 34 88 22 96 18 C98 30 100 40 100 52 Z" fill="#FFC400" />
          <Path d="M100 52 C100 30 108 20 118 20 C114 32 110 42 108 54 Z" fill={BEAK} />
          <Path d="M84 58 C74 46 72 36 76 30 C82 38 88 46 92 56 Z" fill="#7ED3FF" />
          {/* Corpo */}
          <Ellipse cx="100" cy="114" rx="62" ry="64" fill={BODY} />
          <Path d="M146 76 C160 96 162 130 150 152 C156 124 154 98 146 76 Z" fill={BODY_SHADE} opacity={0.6} />
          <Ellipse cx="100" cy="138" rx="40" ry="36" fill={BELLY} />
          <Path d="M86 146 Q92 150 98 146 M102 158 Q108 162 114 158" stroke="#AEE0F7" strokeWidth="3" strokeLinecap="round" fill="none" />
          {/* Máscara clara ao redor dos olhos (ararinha) */}
          <Ellipse cx="78" cy="98" rx="21" ry="22" fill="#9ADCFF" />
          <Ellipse cx="122" cy="98" rx="21" ry="22" fill="#9ADCFF" />
          <Ellipse cx="62" cy="120" rx="9" ry="5.5" fill="#FF8FB1" opacity={0.6} />
          <Ellipse cx="138" cy="120" rx="9" ry="5.5" fill="#FF8FB1" opacity={0.6} />
          <Face
            expression={expression}
            talking={false}
            blink={m.blink}
            mouth={m.mouth}
            eyes={[[78, 98], [122, 98]]}
            mouthAt={[100, 124]}
            hideMouth
            scale={1.35}
          />
          {/* Bico: a parte de baixo abre ao falar */}
          <G>
            {talking || open ? (
              <AnimatedEllipse cx="100" cy="124" rx="9" animatedProps={lowerBeak} fill={BEAK_SHADE} />
            ) : null}
            <Path d="M86 112 Q100 104 114 112 Q108 126 100 128 Q92 126 86 112 Z" fill={BEAK} />
            <Path d="M92 112 Q100 108 106 111" stroke="#FFFFFF" strokeOpacity={0.5} strokeWidth="2.4" strokeLinecap="round" fill="none" />
          </G>
        </Svg>
      </Animated.View>
    </Animated.View>
  );
}
