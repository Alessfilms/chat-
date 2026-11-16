import React from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { colors } from '@/theme';
import { ACHIEVEMENTS } from '@/data/achievements';
import { metricsOf, useAppStore } from '@/stores/appStore';
import { achievementProgress } from '@/features/gamification/achievements';
import { useReduceMotion } from '@/hooks/useMotion';
import { AchievementCard, AppText, Screen, TopBar } from '@/components/ui';

export default function AchievementsScreen() {
  const state = useAppStore();
  const reduce = useReduceMotion();
  const metrics = metricsOf(state);
  const sorted = [...ACHIEVEMENTS].sort((a, b) => Number(!!state.achievements[b.id]) - Number(!!state.achievements[a.id]));
  const done = ACHIEVEMENTS.filter((a) => state.achievements[a.id]).length;
  return (
    <Screen scroll>
      <TopBar title="Conquistas" />
      <AppText variant="body" color={colors.textMuted} style={styles.sub}>
        {done} de {ACHIEVEMENTS.length} medalhas conquistadas
      </AppText>
      <View style={styles.list}>
        {sorted.map((def, i) => (
          <Animated.View key={def.id} entering={reduce ? undefined : FadeInDown.delay(i * 50).springify()}>
            <AchievementCard def={def} unlocked={!!state.achievements[def.id]} progress={achievementProgress(def, metrics)} current={metrics[def.metric]} />
          </Animated.View>
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({ sub: { marginBottom: 16 }, list: { gap: 12 } });
