import React from 'react';
import { StyleSheet, View } from 'react-native';
import { colors, tones, type Tone } from '@/theme';
import type { Lesson } from '@/types/content';
import type { LessonStatus } from '@/features/gamification/progression';
import { CheckIcon, LockIcon, StarIcon } from '@/components/icons/Icons';
import { AppText } from './AppText';
import { Pressable3D } from './Pressable3D';

export interface LessonCardProps {
  lesson: Lesson;
  index: number;
  status: LessonStatus;
  stars?: number;
  tone?: Tone;
  onPress: () => void;
}

/** Cartão de lição usado em listas (mapa e detalhes do capítulo). */
export function LessonCard({ lesson, index, status, stars = 0, tone = 'green', onPress }: LessonCardProps) {
  const t = tones[tone];
  const locked = status === 'locked';
  const current = status === 'current';
  return (
    <Pressable3D
      onPress={onPress}
      face={current ? t.soft : colors.bg2}
      base={colors.tileBase}
      borderColor={current ? t.face : colors.border}
      borderWidth={2}
      radius={22}
      depth={5}
      accessibilityLabel={`Lição ${index + 1}: ${lesson.title}. ${locked ? 'Bloqueada' : status === 'completed' ? 'Concluída' : 'Disponível'}`}
    >
      <View style={styles.row}>
        <View style={[styles.badge, { backgroundColor: locked ? colors.surface : status === 'completed' ? t.face : t.base }]}>
          {locked ? <LockIcon size={20} /> : status === 'completed' ? <CheckIcon size={22} /> : <AppText variant="title" fixed>{index + 1}</AppText>}
        </View>
        <View style={styles.body}>
          <AppText variant="title" color={locked ? colors.textFaint : colors.text}>
            {lesson.title}
          </AppText>
          <AppText variant="caption" color={locked ? colors.textFaint : colors.textMuted}>
            {lesson.subtitle}
          </AppText>
        </View>
        {status === 'completed' ? (
          <View style={styles.stars}>
            {[1, 2, 3].map((n) => (
              <StarIcon key={n} size={16} muted={n > stars} />
            ))}
          </View>
        ) : null}
      </View>
    </Pressable3D>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 14 },
  badge: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  body: { flex: 1 },
  stars: { flexDirection: 'row', gap: 2 },
});
