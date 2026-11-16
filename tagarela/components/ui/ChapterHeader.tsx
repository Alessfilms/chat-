import React from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import type { Chapter } from '@/types/content';
import { useReduceMotion } from '@/hooks/useMotion';
import { useLayout } from '@/hooks/useLayout';
import { AppText } from './AppText';
import { ProgressBar } from './ProgressBar';

export interface ChapterHeaderProps {
  chapter: Chapter;
  done: number;
  total: number;
}

/** "CAPÍTULO N" + título em duas linhas + progresso, como na referência. */
export function ChapterHeader({ chapter, done, total }: ChapterHeaderProps) {
  const reduce = useReduceMotion();
  const { fs, vs } = useLayout();
  const remaining = total - done;
  const enter = (delay: number) => (reduce ? undefined : FadeInDown.delay(delay).springify().damping(16));
  return (
    <View style={styles.wrap}>
      <Animated.View entering={enter(60)}>
        <AppText variant="overline" color="#D9DCDF" align="center">
          CAPÍTULO {chapter.number}
        </AppText>
      </Animated.View>
      <Animated.View entering={enter(120)}>
        <AppText variant="display" align="center" style={{ fontSize: fs(42), lineHeight: fs(46), marginTop: vs(6) }} accessibilityRole="header">
          {chapter.titleLines[0]}
          {'\n'}
          {chapter.titleLines[1]}
        </AppText>
      </Animated.View>
      <Animated.View entering={enter(180)}>
        <AppText variant="body" color="#E4E6E8" align="center" style={{ marginTop: vs(10) }}>
          {remaining === 0 ? (
            <AppText variant="bodyBold">Capítulo concluído!</AppText>
          ) : (
            <>
              <AppText variant="bodyBold">
                {remaining} {remaining === 1 ? 'lição' : 'lições'}
              </AppText>{' '}
              para o próximo capítulo
            </>
          )}
        </AppText>
      </Animated.View>
      <Animated.View entering={enter(240)} style={{ marginTop: vs(14), alignSelf: 'stretch', paddingHorizontal: '6%' }}>
        <ProgressBar progress={done / total} height={vs(26)} trackColor="#232A24" accessibilityLabel={`${done} de ${total} lições concluídas`} />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({ wrap: { alignItems: 'center' } });
