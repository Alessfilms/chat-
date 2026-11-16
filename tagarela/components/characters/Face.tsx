import React from 'react';
import Animated, { useAnimatedProps, type SharedValue } from 'react-native-reanimated';
import { Ellipse, G, Path } from 'react-native-svg';
import type { Expression } from './types';

const AnimatedEllipse = Animated.createAnimatedComponent(Ellipse);

interface FaceProps {
  expression: Expression;
  blink: SharedValue<number>;
  mouth: SharedValue<number>;
  talking: boolean;
  /** Centros dos olhos e da boca no sistema de coordenadas do SVG. */
  eyes: [number, number][];
  mouthAt: [number, number];
  scale?: number;
  pupil?: string;
  mouthColor?: string;
  hideMouth?: boolean;
}

const INK = '#1E1A26';
const TEAR = '#7FD8F7';

/** Olho "aberto" com piscar animado (sclera + pupila + brilho). */
function OpenEye({ cx, cy, s, blink, big, low, pupil }: { cx: number; cy: number; s: number; blink: SharedValue<number>; big?: boolean; low?: boolean; pupil: string }) {
  const rx = (big ? 10.5 : 9.5) * s;
  const ry = (big ? 13 : 11.5) * s;
  const pr = (big ? 4.6 : 6.2) * s;
  const py = cy + (low ? 2.5 : 1) * s;
  const sclera = useAnimatedProps(() => ({ ry: Math.max(0.6, ry * blink.value) }));
  const pupilProps = useAnimatedProps(() => ({ ry: Math.max(0.4, pr * blink.value) }));
  const shine = useAnimatedProps(() => ({ opacity: blink.value > 0.5 ? 1 : 0 }));
  return (
    <G>
      <AnimatedEllipse cx={cx} cy={cy} rx={rx} animatedProps={sclera} fill="#FFFFFF" />
      <AnimatedEllipse cx={cx + 1.2 * s} cy={py} rx={pr} animatedProps={pupilProps} fill={pupil} />
      <AnimatedEllipse cx={cx - 1 * s} cy={py - 2.6 * s} rx={2.1 * s} ry={2.1 * s} animatedProps={shine} fill="#FFFFFF" />
    </G>
  );
}

export function Face({ expression, blink, mouth, talking, eyes, mouthAt, scale = 1, pupil = INK, mouthColor = '#7A2C3A', hideMouth = false }: FaceProps) {
  const s = scale;
  const [mx, my] = mouthAt;
  const mouthProps = useAnimatedProps(() => ({ ry: (1.5 + mouth.value * 6.5) * s }));
  const happyEyes = expression === 'happy' || expression === 'celebrate';

  return (
    <G>
      {/* Olhos */}
      {eyes.map(([cx, cy], i) =>
        happyEyes ? (
          <Path key={i} d={`M${cx - 8 * s} ${cy + 2 * s} Q${cx} ${cy - 9 * s} ${cx + 8 * s} ${cy + 2 * s}`} stroke={pupil} strokeWidth={4 * s} strokeLinecap="round" fill="none" />
        ) : (
          <OpenEye key={i} cx={cx} cy={cy} s={s} blink={blink} big={expression === 'surprised'} low={expression === 'sad'} pupil={pupil} />
        ),
      )}

      {/* Sobrancelhas */}
      {eyes.map(([cx, cy], i) => {
        const dir = i === 0 ? 1 : -1; // 1 = olho esquerdo (lado de dentro à direita)
        const y = cy - 16 * s;
        if (expression === 'sad') {
          return <Path key={`b${i}`} d={`M${cx - 7 * s * dir} ${y + 2 * s} L${cx + 7 * s * dir} ${y - 3 * s}`} stroke={pupil} strokeWidth={3 * s} strokeLinecap="round" />;
        }
        if (expression === 'surprised') {
          return <Path key={`b${i}`} d={`M${cx - 7 * s} ${y - 3 * s} Q${cx} ${y - 8 * s} ${cx + 7 * s} ${y - 3 * s}`} stroke={pupil} strokeWidth={3 * s} strokeLinecap="round" fill="none" />;
        }
        return <Path key={`b${i}`} d={`M${cx - 6.5 * s} ${y} Q${cx} ${y - 3 * s} ${cx + 6.5 * s} ${y}`} stroke={pupil} strokeWidth={3 * s} strokeLinecap="round" fill="none" opacity={0.9} />;
      })}

      {/* Lágrimas */}
      {expression === 'sad'
        ? eyes.map(([cx, cy], i) => (
            <Path
              key={`t${i}`}
              d={`M${cx + (i === 0 ? -9 : 9) * s} ${cy + 6 * s} q${-3 * s} ${5 * s} 0 ${7 * s} q${3 * s} ${-2 * s} 0 ${-7 * s} Z`}
              fill={TEAR}
            />
          ))
        : null}

      {/* Boca */}
      {hideMouth ? null : talking ? (
        <G>
          <AnimatedEllipse cx={mx} cy={my} rx={6.5 * s} animatedProps={mouthProps} fill={mouthColor} />
        </G>
      ) : expression === 'happy' || expression === 'celebrate' ? (
        <G>
          <Path d={`M${mx - 10 * s} ${my - 3 * s} Q${mx} ${my + 14 * s} ${mx + 10 * s} ${my - 3 * s} Z`} fill={mouthColor} />
          <Path d={`M${mx - 5 * s} ${my + 4 * s} Q${mx} ${my + 1 * s} ${mx + 5 * s} ${my + 4 * s} Q${mx} ${my + 8 * s} ${mx - 5 * s} ${my + 4 * s} Z`} fill="#F07A8E" />
        </G>
      ) : expression === 'sad' ? (
        <G>
          <Path d={`M${mx - 7 * s} ${my + 4 * s} Q${mx} ${my - 4 * s} ${mx + 7 * s} ${my + 4 * s} Q${mx} ${my + 1 * s} ${mx - 7 * s} ${my + 4 * s} Z`} fill={mouthColor} />
          <Path d={`M${mx - 4 * s} ${my + 2.5 * s} Q${mx} ${my} ${mx + 4 * s} ${my + 2.5 * s}`} stroke="#F07A8E" strokeWidth={1.6 * s} fill="none" />
        </G>
      ) : expression === 'surprised' ? (
        <Ellipse cx={mx} cy={my + 2 * s} rx={5.5 * s} ry={7 * s} fill={mouthColor} />
      ) : (
        <Path d={`M${mx - 7 * s} ${my} Q${mx} ${my + 7 * s} ${mx + 7 * s} ${my}`} stroke={pupil} strokeWidth={3 * s} strokeLinecap="round" fill="none" />
      )}
    </G>
  );
}
