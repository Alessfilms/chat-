import React from 'react';
import { StyleSheet } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';
import { Face } from './Face';
import { useCharacterMotion, useLimbStyle, useRootStyle } from './useCharacterMotion';
import type { CharacterProps, HumanLook } from './types';

const VB_W = 200;
const VB_H = 300;
const L_SHOULDER = [68, 142] as const;
const R_SHOULDER = [132, 142] as const;
const NECK = [100, 124] as const;
const pct = (x: number, total: number) => `${(x / total) * 100}%`;

function HairBack({ look }: { look: HumanLook }) {
  switch (look.hairStyle) {
    case 'bob':
      return <Path d="M50 82 C50 40 72 26 100 26 C128 26 150 40 150 82 L150 114 Q150 124 140 124 L60 124 Q50 124 50 114 Z" fill={look.hair} />;
    case 'long':
      return <Path d="M48 84 C48 38 72 24 100 24 C128 24 152 38 152 84 L157 164 Q157 174 147 172 L53 172 Q43 174 43 164 Z" fill={look.hair} />;
    case 'quiff':
      return <Ellipse cx="100" cy="68" rx="44" ry="38" fill={look.hair} />;
  }
}

function HairFront({ look }: { look: HumanLook }) {
  switch (look.hairStyle) {
    case 'bob':
      return (
        <G>
          <Path d="M57 74 C58 44 78 32 100 32 C123 32 143 44 143 74 C131 62 117 57 104 59 C92 61 80 57 73 50 C69 59 64 66 57 74 Z" fill={look.hair} />
          <Path d="M84 40 C92 36 104 35 112 38" stroke="#FFFFFF" strokeOpacity={0.15} strokeWidth="4" strokeLinecap="round" fill="none" />
        </G>
      );
    case 'quiff':
      return (
        <G>
          <Path d="M59 76 C55 46 74 30 100 30 C121 30 135 36 141 52 C146 60 144 70 141 78 C134 63 122 55 106 57 C96 49 84 47 76 53 C70 59 64 65 59 76 Z" fill={look.hair} />
          <Path d="M94 34 C98 14 126 12 132 28 C121 22 109 24 104 34 Z" fill={look.hair} />
        </G>
      );
    case 'long':
      return <Path d="M58 74 C58 45 78 31 100 31 C124 31 142 45 142 74 C133 59 117 51 101 51 C86 51 70 59 58 74 Z" fill={look.hair} />;
  }
}

function Accessory({ look, layer }: { look: HumanLook; layer: 'head' | 'body' }) {
  const acc = look.accessory;
  if (!acc) return null;
  if (layer === 'head' && acc.kind === 'headband') {
    return <Path d="M60 60 C72 36 128 36 140 60" stroke={acc.color} strokeWidth="8" strokeLinecap="round" fill="none" />;
  }
  if (layer === 'head' && acc.kind === 'beanie') {
    return (
      <G>
        <Path d="M55 64 C55 30 76 17 100 17 C124 17 145 30 145 64 Z" fill={acc.color} />
        <Path d="M78 26 V60 M100 18 V60 M122 26 V60" stroke="#000000" strokeOpacity={0.12} strokeWidth="4" />
        <Rect x="52" y="56" width="96" height="14" rx="7" fill={acc.color} />
        <Rect x="52" y="56" width="96" height="14" rx="7" fill="#000000" opacity={0.15} />
        <Circle cx="100" cy="15" r="9" fill="#FFFFFF" />
      </G>
    );
  }
  if (layer === 'body' && acc.kind === 'apron') {
    return (
      <G>
        <Path d="M78 160 H122 V216 Q122 222 116 222 H84 Q78 222 78 216 Z" fill={acc.color} />
        <Path d="M78 160 L70 134 M122 160 L130 134" stroke={acc.color} strokeWidth="4" />
        <Rect x="88" y="176" width="24" height="14" rx="4" fill="#000000" opacity={0.12} />
      </G>
    );
  }
  return null;
}

function Arm({ look, side }: { look: HumanLook; side: 'left' | 'right' }) {
  const [sx, sy] = side === 'left' ? L_SHOULDER : R_SHOULDER;
  const dir = side === 'left' ? -1 : 1;
  const elbow = [sx + 4 * dir, sy + 33];
  const wrist = [sx + 8 * dir, sy + 62];
  return (
    <Svg width="100%" height="100%" viewBox={`0 0 ${VB_W} ${VB_H}`} style={StyleSheet.absoluteFill}>
      <Path d={`M${elbow[0]} ${elbow[1]} L${wrist[0]} ${wrist[1]}`} stroke={look.skin} strokeWidth="13" strokeLinecap="round" />
      <Path d={`M${sx} ${sy} L${elbow[0]} ${elbow[1] + 4}`} stroke={look.top} strokeWidth="18" strokeLinecap="round" />
      <Circle cx={wrist[0]} cy={wrist[1] + 4} r="9.5" fill={look.skin} />
    </Svg>
  );
}

export function HumanCharacter({ look, expression = 'neutral', talking = false, size = 160, enterDelay = 0 }: CharacterProps & { look: HumanLook }) {
  const m = useCharacterMotion(expression, talking, enterDelay);
  const unit = size / VB_W;
  const root = useRootStyle(m, 14 * unit);
  const waveRight = expression === 'happy' ? 28 : expression === 'celebrate' ? -22 : expression === 'sad' ? -8 : 0;
  const waveLeft = expression === 'celebrate' ? 22 : expression === 'sad' ? 8 : 0;
  const leftArm = useLimbStyle(m.leftArm, m.wave, waveLeft);
  const rightArm = useLimbStyle(m.rightArm, m.wave, waveRight);
  const head = useAnimatedStyle(() => ({
    transform: [{ translateY: -m.breathe.value * 2 * unit }, { rotate: `${m.tilt.value + (m.mouth.value - 0.4) * 2}deg` }],
  }));
  const torso = useAnimatedStyle(() => ({ transform: [{ scaleY: 1 + m.breathe.value * 0.012 }] }));

  return (
    <Animated.View style={[{ width: size, height: size * 1.5 }, root]} pointerEvents="none">
      {/* Corpo */}
      <Animated.View style={[StyleSheet.absoluteFill, torso, { transformOrigin: '50% 95%' }]}>
        <Svg width="100%" height="100%" viewBox={`0 0 ${VB_W} ${VB_H}`}>
          <Ellipse cx="100" cy="291" rx="54" ry="7" fill="#0A0D10" opacity={0.7} />
          <Path d="M74 212 H98 V277 Q98 283 92 283 H80 Q74 283 74 277 Z" fill={look.pants} />
          <Path d="M102 212 H126 V277 Q126 283 120 283 H108 Q102 283 102 277 Z" fill={look.pants} />
          <Rect x="72" y="206" width="56" height="18" rx="6" fill={look.pants} />
          <Ellipse cx="85" cy="285" rx="15" ry="7" fill={look.shoes} />
          <Ellipse cx="115" cy="285" rx="15" ry="7" fill={look.shoes} />
          <Rect x="92" y="116" width="16" height="18" rx="4" fill={look.skinShade} />
          <Path d="M64 152 C64 137 76 129 92 129 H108 C124 129 136 137 136 152 L134 214 Q134 222 126 222 H74 Q66 222 66 214 Z" fill={look.top} />
          <Path d="M124 132 C131 137 136 143 136 152 L134 214 Q134 222 126 222 H120 Z" fill={look.topShade} />
          <Path d="M91 129 L100 142 L109 129 Z" fill={look.skinShade} />
          <Accessory look={look} layer="body" />
        </Svg>
      </Animated.View>

      {/* Braços (giram a partir do ombro) */}
      <Animated.View style={[StyleSheet.absoluteFill, leftArm, { transformOrigin: `${pct(L_SHOULDER[0], VB_W)} ${pct(L_SHOULDER[1], VB_H)}` }]}>
        <Arm look={look} side="left" />
      </Animated.View>
      <Animated.View style={[StyleSheet.absoluteFill, rightArm, { transformOrigin: `${pct(R_SHOULDER[0], VB_W)} ${pct(R_SHOULDER[1], VB_H)}` }]}>
        <Arm look={look} side="right" />
      </Animated.View>

      {/* Cabeça */}
      <Animated.View style={[StyleSheet.absoluteFill, head, { transformOrigin: `${pct(NECK[0], VB_W)} ${pct(NECK[1], VB_H)}` }]}>
        <Svg width="100%" height="100%" viewBox={`0 0 ${VB_W} ${VB_H}`}>
          <HairBack look={look} />
          <Circle cx="60" cy="90" r="8.5" fill={look.skinShade} />
          <Circle cx="140" cy="90" r="8.5" fill={look.skinShade} />
          <Ellipse cx="100" cy="84" rx="40" ry="43" fill={look.skin} />
          <Ellipse cx="74" cy="103" rx="7" ry="4.5" fill="#FF7A8A" opacity={0.35} />
          <Ellipse cx="126" cy="103" rx="7" ry="4.5" fill="#FF7A8A" opacity={0.35} />
          <Ellipse cx="100" cy="97" rx="3.6" ry="2.6" fill={look.skinShade} />
          <Face expression={expression} talking={talking} blink={m.blink} mouth={m.mouth} eyes={[[83, 86], [117, 86]]} mouthAt={[100, 109]} />
          <HairFront look={look} />
          <Accessory look={look} layer="head" />
        </Svg>
      </Animated.View>
    </Animated.View>
  );
}

export const HUMAN_ASPECT = 1.5;
