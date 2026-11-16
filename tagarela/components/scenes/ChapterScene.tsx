import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { Easing, cancelAnimation, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import Svg, { Circle, G, Path, Rect, Text as SvgText } from 'react-native-svg';
import type { Chapter } from '@/types/content';
import { useReduceMotion } from '@/hooks/useMotion';

const PANEL = '#1B2228';
const PANEL_EDGE = '#242D35';
const STREAK = '#2A343D';
const DIM = '#323D47';

/** Painéis laterais com reflexos diagonais, como janelas (cortados pela borda da tela). */
function Window({ x, y, w, h }: { x: number; y: number; w: number; h: number }) {
  return (
    <G>
      <Rect x={x} y={y} width={w} height={h} rx={18} fill={PANEL} stroke={PANEL_EDGE} strokeWidth={5} />
      <Path d={`M${x + w * 0.18} ${y + 4} L${x + w * 0.42} ${y + h - 4}`} stroke={STREAK} strokeWidth={10} strokeLinecap="round" />
      <Path d={`M${x + w * 0.5} ${y + 4} L${x + w * 0.66} ${y + h - 4}`} stroke={STREAK} strokeWidth={4} strokeLinecap="round" />
      <Path d={`M${x + w * 0.62} ${y + 4} L${x + w * 0.86} ${y + h - 4}`} stroke={STREAK} strokeWidth={16} strokeLinecap="round" />
    </G>
  );
}

function HelloScene() {
  return (
    <G>
      <Window x={-60} y={40} w={150} h={150} />
      <Window x={310} y={40} w={150} h={150} />
      <G opacity={0.9}>
        <Rect x={10} y={64} width={74} height={44} rx={16} fill={DIM} />
        <Path d="M30 106 L26 122 L44 106 Z" fill={DIM} />
        <SvgText x={47} y={94} fontSize={22} fontFamily="Fredoka_700Bold" fontWeight="bold" fill="#5C6A76" textAnchor="middle">
          Hi!
        </SvgText>
        <Rect x={318} y={110} width={74} height={44} rx={16} fill={DIM} />
        <Path d="M372 152 L378 168 L360 152 Z" fill={DIM} />
        <SvgText x={355} y={140} fontSize={20} fontFamily="Fredoka_700Bold" fontWeight="bold" fill="#5C6A76" textAnchor="middle">
          Olá!
        </SvgText>
      </G>
    </G>
  );
}

function CafeScene() {
  return (
    <G>
      <Window x={-70} y={36} w={160} h={160} />
      {/* Quadro de menu */}
      <Rect x={308} y={36} width={150} height={160} rx={18} fill={PANEL} stroke={PANEL_EDGE} strokeWidth={5} />
      <SvgText x={352} y={74} fontSize={18} fontFamily="Fredoka_700Bold" fontWeight="bold" fill="#5C6A76" textAnchor="middle">
        MENU
      </SvgText>
      {[96, 120, 144, 168].map((y, i) => (
        <G key={y}>
          <Rect x={326} y={y - 6} width={[44, 56, 36, 50][i]} height={8} rx={4} fill={DIM} />
          <Circle cx={386} cy={y - 2} r={4} fill={DIM} />
        </G>
      ))}
      {/* Luminária */}
      <Path d="M200 0 V30" stroke={PANEL_EDGE} strokeWidth={3} />
      <Path d="M182 42 Q200 22 218 42 Z" fill={DIM} />
      <Circle cx={200} cy={44} r={5} fill="#FFC400" opacity={0.5} />
    </G>
  );
}

function CityScene() {
  const buildings = [
    [-20, 90, 46, 110], [30, 60, 40, 140], [74, 110, 34, 90],
    [300, 100, 36, 100], [340, 54, 44, 146], [388, 96, 40, 104],
  ];
  return (
    <G>
      {buildings.map(([x, y, w, h], i) => (
        <G key={i}>
          <Rect x={x} y={y} width={w} height={h} rx={8} fill={PANEL} stroke={PANEL_EDGE} strokeWidth={4} />
          {Array.from({ length: Math.floor(h / 26) }, (_, r) =>
            [0, 1].map((c) => (
              <Rect key={`${r}${c}`} x={x + 8 + c * (w / 2 - 4)} y={y + 12 + r * 26} width={w / 2 - 14} height={12} rx={3} fill={(r + c + i) % 3 === 0 ? '#3D4A2A' : DIM} />
            )),
          )}
        </G>
      ))}
      <Circle cx={330} cy={30} r={14} fill={DIM} />
    </G>
  );
}

/** Cenário decorativo atrás dos personagens da Home (varia por capítulo). */
export function ChapterScene({ scene }: { scene: Chapter['scene'] }) {
  const reduce = useReduceMotion();
  const drift = useSharedValue(0);
  useEffect(() => {
    if (reduce) return;
    drift.set(withRepeat(withTiming(1, { duration: 6000, easing: Easing.inOut(Easing.sin) }), -1, true));
    return () => cancelAnimation(drift);
  }, [drift, reduce]);
  const style = useAnimatedStyle(() => ({ transform: [{ translateX: (drift.value - 0.5) * 8 }] }));
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Animated.View style={[StyleSheet.absoluteFill, style]}>
        <Svg width="100%" height="100%" viewBox="0 0 400 240" preserveAspectRatio="xMidYMid slice">
          {scene === 'hello' ? <HelloScene /> : scene === 'cafe' ? <CafeScene /> : <CityScene />}
        </Svg>
      </Animated.View>
    </View>
  );
}
