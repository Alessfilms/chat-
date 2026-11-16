import React from 'react';
import Svg, { Circle, ClipPath, Defs, Ellipse, G, Path, Rect } from 'react-native-svg';
import { colors } from '@/theme';

export interface IconProps {
  size?: number;
  color?: string;
  /** cor secundária (sombras/realces) */
  accent?: string;
  muted?: boolean;
}

/* ——— Ícones de navegação/ação (multi-tom, estilo ilustrado) ——— */

export function FlagUS({ size = 48 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 48 48">
      <Defs>
        <ClipPath id="flagUSClip">
          <Circle cx="24" cy="24" r="21" />
        </ClipPath>
      </Defs>
      <Circle cx="24" cy="24" r="23" fill="#FFFFFF" />
      <G clipPath="url(#flagUSClip)">
        <Rect x="0" y="0" width="48" height="48" fill="#FFFFFF" />
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <Rect key={i} x="0" y={3 + i * 6.4} width="48" height="3.4" fill="#F0485B" />
        ))}
        <Rect x="0" y="0" width="24" height="24" fill="#3F6FD8" />
        {[0, 1, 2].map((r) =>
          [0, 1, 2].map((c) => <Circle key={`${r}${c}`} cx={7 + c * 6 + (r % 2) * 2} cy={7 + r * 5.5} r="1.3" fill="#FFFFFF" />),
        )}
      </G>
    </Svg>
  );
}

export function FlagBR({ size = 48 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 48 48">
      <Circle cx="24" cy="24" r="23" fill="#FFFFFF" />
      <Circle cx="24" cy="24" r="21" fill="#2BB673" />
      <Path d="M24 8 L42 24 L24 40 L6 24 Z" fill="#FFD43B" />
      <Circle cx="24" cy="24" r="8" fill="#2C5BD3" />
      <Path d="M16.5 22.5 C21 21 27 21.5 31.5 25" stroke="#FFFFFF" strokeWidth="1.8" fill="none" />
    </Svg>
  );
}

export function FlagES({ size = 48 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 48 48">
      <Defs>
        <ClipPath id="flagESClip">
          <Circle cx="24" cy="24" r="21" />
        </ClipPath>
      </Defs>
      <Circle cx="24" cy="24" r="23" fill="#FFFFFF" />
      <G clipPath="url(#flagESClip)">
        <Rect x="0" y="0" width="48" height="48" fill="#E8414F" />
        <Rect x="0" y="14" width="48" height="20" fill="#FFC92B" />
      </G>
    </Svg>
  );
}

export function FlagFR({ size = 48 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 48 48">
      <Defs>
        <ClipPath id="flagFRClip">
          <Circle cx="24" cy="24" r="21" />
        </ClipPath>
      </Defs>
      <Circle cx="24" cy="24" r="23" fill="#FFFFFF" />
      <G clipPath="url(#flagFRClip)">
        <Rect x="0" y="0" width="16" height="48" fill="#3E63D6" />
        <Rect x="16" y="0" width="16" height="48" fill="#FFFFFF" />
        <Rect x="32" y="0" width="16" height="48" fill="#EE4352" />
      </G>
    </Svg>
  );
}

export function FlameIcon({ size = 40, muted }: IconProps) {
  const outer = muted ? '#C9CDD2' : colors.orange;
  const inner = muted ? '#9EA3A9' : colors.yellow;
  return (
    <Svg width={size} height={size} viewBox="0 0 40 40">
      <Path
        d="M20 3 C22 9 30 12 31.5 21 C33 30 27 37 20 37 C12.5 37 7 31 8 23.5 C8.8 17.5 13 15 13.5 9.5 C16.5 12 17 15 17.5 17 C19.5 13 19.5 8 20 3 Z"
        fill={outer}
      />
      <Path d="M20 21 C22.5 24 25.5 26 25 30 C24.6 33.5 22.5 35 20 35 C17 35 15 32.8 15.2 30 C15.5 26.5 18.5 25 20 21 Z" fill={inner} />
      {muted ? null : <Ellipse cx="14.5" cy="22" rx="1.6" ry="3.2" fill="#FFFFFF" opacity={0.45} />}
    </Svg>
  );
}

export function GearIcon({ size = 40, color = '#D5D8DC' }: IconProps) {
  const teeth = Array.from({ length: 8 }, (_, i) => i * 45);
  return (
    <Svg width={size} height={size} viewBox="0 0 40 40">
      <G origin="20, 20">
        {teeth.map((deg) => (
          <Rect key={deg} x="16.5" y="2.5" width="7" height="9" rx="2" fill={color} rotation={deg} origin="20, 20" />
        ))}
      </G>
      <Circle cx="20" cy="20" r="12.5" fill={color} />
      <Circle cx="20" cy="20" r="5.5" fill={colors.bg2} />
    </Svg>
  );
}

export function SpeakerIcon({ size = 40, color = colors.blue, accent = '#8AD8FA', muted }: IconProps & { wave?: number }) {
  const c = muted ? colors.textFaint : color;
  return (
    <Svg width={size} height={size} viewBox="0 0 40 40">
      <Path d="M5 15 C5 13.9 5.9 13 7 13 H12 L20 6.5 C21.3 5.4 23 6.3 23 8 V32 C23 33.7 21.3 34.6 20 33.5 L12 27 H7 C5.9 27 5 26.1 5 25 Z" fill={c} />
      <Path d="M7 15 H11 V25 H7 Z" fill={muted ? colors.textFaint : accent} opacity={0.5} />
      <Path d="M27.5 14 C29.5 16.5 29.5 23.5 27.5 26" stroke={c} strokeWidth="3" strokeLinecap="round" fill="none" />
      <Path d="M31.5 10 C35.5 15 35.5 25 31.5 30" stroke={c} strokeWidth="3" strokeLinecap="round" fill="none" />
    </Svg>
  );
}

export function TurtleIcon({ size = 32, color = colors.green }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 40 40">
      <Ellipse cx="32" cy="23" rx="5" ry="4.2" fill={color} opacity={0.85} />
      <Rect x="9" y="25" width="5" height="7" rx="2.5" fill={color} opacity={0.85} />
      <Rect x="22" y="25" width="5" height="7" rx="2.5" fill={color} opacity={0.85} />
      <Path d="M5 27 C5 17 11 11 18 11 C25 11 31 17 31 27 Z" fill={color} />
      <Path d="M11 22 L14 17 H22 L25 22 L22 26 H14 Z" fill="#FFFFFF" opacity={0.25} />
      <Circle cx="33.5" cy="22" r="1.1" fill="#14191E" />
    </Svg>
  );
}

export function MicIcon({ size = 40, color = '#FFFFFF' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 40 40">
      <Rect x="13" y="3" width="14" height="22" rx="7" fill={color} />
      <Path d="M8 19 C8 26 13.5 30.5 20 30.5 C26.5 30.5 32 26 32 19" stroke={color} strokeWidth="3.2" strokeLinecap="round" fill="none" />
      <Path d="M20 30.5 V36" stroke={color} strokeWidth="3.2" strokeLinecap="round" />
      <Path d="M13 36.5 H27" stroke={color} strokeWidth="3.2" strokeLinecap="round" />
    </Svg>
  );
}

export function StopIcon({ size = 32, color = '#FFFFFF' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32">
      <Rect x="7" y="7" width="18" height="18" rx="5" fill={color} />
    </Svg>
  );
}

export function SkipIcon({ size = 40, color = colors.blue, accent = '#2E6F8E' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 40 40">
      <Path d="M5 9 H12 L21 20 L12 31 H5 L14 20 Z" fill={accent} />
      <Path d="M17 9 H24 L33 20 L24 31 H17 L26 20 Z" fill={color} />
    </Svg>
  );
}

export function PauseIcon({ size = 28, color = '#6F767E' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 28 28">
      <Rect x="6" y="4" width="5.5" height="20" rx="2.75" fill={color} />
      <Rect x="16.5" y="4" width="5.5" height="20" rx="2.75" fill={color} />
    </Svg>
  );
}

export function CloseIcon({ size = 24, color = '#6F767E' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M5 5 L19 19 M19 5 L5 19" stroke={color} strokeWidth="3.2" strokeLinecap="round" />
    </Svg>
  );
}

export function CheckIcon({ size = 24, color = '#FFFFFF' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M4.5 12.5 L9.5 17.5 L19.5 6.5" stroke={color} strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </Svg>
  );
}

export function LockIcon({ size = 24, color = '#5D646C' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M7.5 10 V7.5 C7.5 5 9.5 3 12 3 C14.5 3 16.5 5 16.5 7.5 V10" stroke={color} strokeWidth="2.6" fill="none" />
      <Rect x="4.5" y="10" width="15" height="11" rx="3" fill={color} />
      <Circle cx="12" cy="15.5" r="1.8" fill={colors.bg} />
    </Svg>
  );
}

export function StarIcon({ size = 24, color = colors.yellow, muted }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        d="M12 2.5 L14.8 8.4 L21.2 9.1 L16.4 13.4 L17.8 19.8 L12 16.5 L6.2 19.8 L7.6 13.4 L2.8 9.1 L9.2 8.4 Z"
        fill={muted ? '#2E363E' : color}
        stroke={muted ? '#2E363E' : color}
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      {muted ? null : <Path d="M9.4 9.8 L10.8 7.2" stroke="#FFFFFF" strokeWidth="1.6" strokeLinecap="round" opacity={0.6} />}
    </Svg>
  );
}

export function BoltIcon({ size = 24, color = colors.yellow }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M13.5 2 L4.5 13.5 H11 L9.5 22 L19.5 9.5 H13 Z" fill={color} stroke={color} strokeWidth="1.2" strokeLinejoin="round" />
    </Svg>
  );
}

export function TrophyIcon({ size = 24, color = colors.yellow }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M6 3.5 H18 V9 C18 12.5 15.5 15 12 15 C8.5 15 6 12.5 6 9 Z" fill={color} />
      <Path d="M6 5.5 H3.5 V7.5 C3.5 9.5 5 11 7 11" stroke={color} strokeWidth="2" fill="none" />
      <Path d="M18 5.5 H20.5 V7.5 C20.5 9.5 19 11 17 11" stroke={color} strokeWidth="2" fill="none" />
      <Rect x="10.5" y="14.5" width="3" height="4" fill={color} />
      <Rect x="7" y="18.5" width="10" height="3" rx="1.2" fill={color} />
      <Path d="M9 6 V9" stroke="#FFFFFF" strokeWidth="1.6" strokeLinecap="round" opacity={0.55} />
    </Svg>
  );
}

export function HomeIcon({ size = 28, color = '#FFFFFF' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 28 28">
      <Path d="M4 13 L14 4.5 L24 13 V23 C24 24.1 23.1 25 22 25 H17 V18 H11 V25 H6 C4.9 25 4 24.1 4 23 Z" fill={color} />
    </Svg>
  );
}

export function PathIcon({ size = 28, color = '#FFFFFF' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 28 28">
      <Circle cx="8" cy="6.5" r="3.5" fill={color} />
      <Circle cx="20" cy="14" r="3.5" fill={color} />
      <Circle cx="9" cy="22" r="3.5" fill={color} />
      <Path d="M10.5 8.5 L17.5 12 M17.5 16 L11.5 20" stroke={color} strokeWidth="2.4" strokeLinecap="round" strokeDasharray="1 4" />
    </Svg>
  );
}

export function BookIcon({ size = 44 }: IconProps) {
  // bloco "AB" em 3D, versão própria
  return (
    <Svg width={size} height={size} viewBox="0 0 44 44">
      <Path d="M6 12 L30 6 L38 10 L38 34 L14 40 L6 36 Z" fill="#E86A3A" />
      <Path d="M6 12 L30 6 L38 10 L14 16 Z" fill="#FFB25B" />
      <Path d="M14 16 L38 10 L38 34 L14 40 Z" fill="#FF8F3F" />
      <Path d="M17 19.5 L34 15.5 L34 31 L17 35 Z" fill="#8FD14F" />
      <Path d="M20 30 L22.2 21.5 L24.4 29 M20.8 26.6 L23.7 26" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <Path d="M27 19.5 V28 M27 19.5 C30 18.8 31 21.6 27.6 23.4 C31.4 22.8 31.8 26.6 27 27.8" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </Svg>
  );
}

export function LiveMicIcon({ size = 44 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 44 44">
      <Ellipse cx="22" cy="40" rx="9" ry="2.5" fill="#0E1216" />
      <Path d="M12 20 C12 27 16.5 31 22 31 C27.5 31 32 27 32 20" stroke="#8FA6B2" strokeWidth="3" strokeLinecap="round" fill="none" />
      <Rect x="20.5" y="30" width="3" height="7" fill="#8FA6B2" />
      <Rect x="15" y="36" width="14" height="3.5" rx="1.75" fill="#8FA6B2" />
      <Rect x="15" y="4" width="14" height="23" rx="7" fill="#1E8C88" />
      <Path d="M15 13 H29 M15 17 H29" stroke="#27B3AE" strokeWidth="1.6" />
      <Rect x="17.5" y="6" width="3" height="6" rx="1.5" fill="#FFFFFF" opacity={0.35} />
    </Svg>
  );
}

export function UserIcon({ size = 28, color = '#FFFFFF' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 28 28">
      <Circle cx="14" cy="9.5" r="5.5" fill={color} />
      <Path d="M4 24.5 C4 18.5 8.5 16 14 16 C19.5 16 24 18.5 24 24.5 Z" fill={color} />
    </Svg>
  );
}

export function ChevronIcon({ size = 24, color = '#FFFFFF', direction = 'right' }: IconProps & { direction?: 'left' | 'right' | 'down' }) {
  const d = direction === 'left' ? 'M15 5 L8 12 L15 19' : direction === 'down' ? 'M5 9 L12 16 L19 9' : 'M9 5 L16 12 L9 19';
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d={d} stroke={color} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </Svg>
  );
}

export function RefreshIcon({ size = 24, color = '#FFFFFF' }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M19 12 A7 7 0 1 1 16.5 6.6" stroke={color} strokeWidth="2.8" strokeLinecap="round" fill="none" />
      <Path d="M14 3.5 L18.5 6 L16 10.5" stroke={color} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </Svg>
  );
}

export function SearchIcon({ size = 22, color = colors.textMuted }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Circle cx="10.5" cy="10.5" r="6.5" stroke={color} strokeWidth="2.6" fill="none" />
      <Path d="M15.5 15.5 L20.5 20.5" stroke={color} strokeWidth="2.6" strokeLinecap="round" />
    </Svg>
  );
}

export function TargetIcon({ size = 24, color = colors.red }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Circle cx="12" cy="12" r="9.5" fill={color} />
      <Circle cx="12" cy="12" r="6.5" fill="#FFFFFF" />
      <Circle cx="12" cy="12" r="3.5" fill={color} />
    </Svg>
  );
}

export function ClockIcon({ size = 24, color = colors.blue }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Circle cx="12" cy="12" r="9.5" fill={color} />
      <Path d="M12 7 V12 L15.5 14" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </Svg>
  );
}

export function MedalIcon({ size = 24, color = colors.green }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M7 2 H11 L13 8 H9 Z" fill="#F0485B" />
      <Path d="M17 2 H13 L11 8 H15 Z" fill="#3F6FD8" />
      <Circle cx="12" cy="15" r="7" fill={color} />
      <Circle cx="12" cy="15" r="4.5" fill="#FFFFFF" opacity={0.3} />
      <Path d="M12 12 L12.9 14 L15 14.2 L13.4 15.6 L13.9 17.7 L12 16.6 L10.1 17.7 L10.6 15.6 L9 14.2 L11.1 14 Z" fill="#FFFFFF" />
    </Svg>
  );
}

export function ChatIcon({ size = 24, color = colors.orange }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M4 5.5 C4 4.1 5.1 3 6.5 3 H17.5 C18.9 3 20 4.1 20 5.5 V13.5 C20 14.9 18.9 16 17.5 16 H11 L6.5 20 V16 C5.1 16 4 14.9 4 13.5 Z" fill={color} />
      <Circle cx="8.5" cy="9.5" r="1.4" fill="#FFFFFF" />
      <Circle cx="12" cy="9.5" r="1.4" fill="#FFFFFF" />
      <Circle cx="15.5" cy="9.5" r="1.4" fill="#FFFFFF" />
    </Svg>
  );
}

/** Ícone "dado" da tag NOVA PALAVRA (círculo laranja com pontos). */
export function NewWordBadge({ size = 30, color = colors.orange }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 30 30">
      <Circle cx="15" cy="15" r="14" fill={color} />
      <Rect x="8.5" y="8.5" width="13" height="13" rx="3.5" fill="#FFFFFF" rotation={45} origin="15, 15" />
      <Circle cx="15" cy="11.5" r="1.7" fill={color} />
      <Circle cx="11.5" cy="15" r="1.7" fill={color} />
      <Circle cx="18.5" cy="15" r="1.7" fill={color} />
      <Circle cx="15" cy="18.5" r="1.7" fill={color} />
    </Svg>
  );
}

export function SparkleIcon({ size = 24, color = colors.yellow }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M12 2 C12.8 7.5 16.5 11.2 22 12 C16.5 12.8 12.8 16.5 12 22 C11.2 16.5 7.5 12.8 2 12 C7.5 11.2 11.2 7.5 12 2 Z" fill={color} />
    </Svg>
  );
}
