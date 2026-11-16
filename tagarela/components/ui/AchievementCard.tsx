import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { colors, tones } from '@/theme';
import type { AchievementDef } from '@/data/achievements';
import { BoltIcon, BookIcon, ChatIcon, FlameIcon, LockIcon, MedalIcon, MicIcon, StarIcon, TrophyIcon } from '@/components/icons/Icons';
import { AppText } from './AppText';
import { ProgressBar } from './ProgressBar';

function AchievementGlyph({ def, size }: { def: AchievementDef; size: number }) {
  const color = '#FFFFFF';
  const s = size * 0.5;
  switch (def.icon) {
    case 'flame':
      return <FlameIcon size={s} />;
    case 'book':
      return <BookIcon size={s * 1.1} />;
    case 'star':
      return <StarIcon size={s} color="#FFFFFF" />;
    case 'mic':
      return <MicIcon size={s} color={color} />;
    case 'trophy':
      return <TrophyIcon size={s} color="#FFFFFF" />;
    case 'bolt':
      return <BoltIcon size={s} color="#FFFFFF" />;
    case 'chat':
      return <ChatIcon size={s} color="#FFFFFF" />;
    default:
      return <MedalIcon size={s} color="#FFFFFF" />;
  }
}

/** Medalha em formato de distintivo (hexágono arredondado). */
export function AchievementMedal({ def, unlocked, size = 72 }: { def: AchievementDef; unlocked: boolean; size?: number }) {
  const tone = tones[def.tone];
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} viewBox="0 0 72 72" style={StyleSheet.absoluteFill}>
        <Path d="M36 4 L64 20 V52 L36 68 L8 52 V20 Z" fill={unlocked ? tone.base : '#1C2228'} stroke={unlocked ? tone.base : '#1C2228'} strokeWidth="6" strokeLinejoin="round" />
        <Path d="M36 4 L64 20 V48 L36 64 L8 48 V20 Z" fill={unlocked ? tone.face : '#2A3138'} stroke={unlocked ? tone.face : '#2A3138'} strokeWidth="6" strokeLinejoin="round" />
        {unlocked ? <Circle cx="24" cy="20" r="4" fill="#FFFFFF" opacity={0.35} /> : null}
      </Svg>
      <View style={{ opacity: unlocked ? 1 : 0.35 }}>{unlocked ? <AchievementGlyph def={def} size={size} /> : <LockIcon size={size * 0.38} color="#5D646C" />}</View>
    </View>
  );
}

export interface AchievementCardProps {
  def: AchievementDef;
  unlocked: boolean;
  progress: number;
  current: number;
  compact?: boolean;
}

export function AchievementCard({ def, unlocked, progress, current, compact }: AchievementCardProps) {
  const tone = tones[def.tone];
  return (
    <View style={[styles.card, unlocked && { borderColor: tone.base }]} accessibilityLabel={`${def.title}. ${def.description}. ${unlocked ? 'Conquistada' : 'Bloqueada'}`}>
      <AchievementMedal def={def} unlocked={unlocked} size={compact ? 56 : 68} />
      <View style={styles.body}>
        <AppText variant="title" color={unlocked ? colors.text : colors.textMuted}>
          {def.title}
        </AppText>
        <AppText variant="caption" color={colors.textMuted}>
          {def.description}
        </AppText>
        {!compact ? (
          <View style={styles.progressRow}>
            <ProgressBar progress={progress} height={12} color={unlocked ? tone.face : colors.blue} style={styles.bar} />
            <AppText variant="caption" color={colors.textMuted} fixed>
              {Math.min(current, def.goal)}/{def.goal}
            </AppText>
          </View>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 14,
    borderRadius: 22,
    backgroundColor: colors.bg2,
    borderWidth: 2,
    borderColor: colors.border,
  },
  body: { flex: 1, gap: 2 },
  progressRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 8 },
  bar: { flex: 1 },
});
