import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { Redirect, router } from 'expo-router';
import Animated, { FadeInDown, FadeInUp, ZoomIn } from 'react-native-reanimated';
import { colors } from '@/theme';
import { ACHIEVEMENTS } from '@/data/achievements';
import { getLesson } from '@/data/chapters';
import { getScenario } from '@/data/live';
import { useAppStore } from '@/stores/appStore';
import { useLayout } from '@/hooks/useLayout';
import { useReduceMotion } from '@/hooks/useMotion';
import { feedback } from '@/services/feedback';
import { CharacterAvatar } from '@/components/characters';
import { BoltIcon, ClockIcon, FlameIcon, StarIcon, TargetIcon } from '@/components/icons/Icons';
import { AchievementCard, AppText, Confetti, PrimaryButton, Screen } from '@/components/ui';

function StatCard({ icon, label, value, color, delay }: { icon: React.ReactNode; label: string; value: string; color: string; delay: number }) {
  const reduce = useReduceMotion();
  return (
    <Animated.View entering={reduce ? undefined : ZoomIn.delay(delay).springify().damping(12)} style={[styles.stat, { borderColor: color }]}>
      <View style={[styles.statHead, { backgroundColor: color }]}>
        <AppText variant="caption" fixed style={styles.statLabel}>
          {label}
        </AppText>
      </View>
      <View style={styles.statBody}>
        {icon}
        <AppText variant="h2" color={color}>
          {value}
        </AppText>
      </View>
    </Animated.View>
  );
}

function formatDuration(ms: number) {
  const total = Math.round(ms / 1000);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export default function ResultScreen() {
  const result = useAppStore((s) => s.lastResult);
  const achievements = useAppStore((s) => s.achievements);
  const { vs } = useLayout();
  const reduce = useReduceMotion();

  useEffect(() => {
    if (!result) return;
    feedback.complete();
    if (result.summary.newAchievements.length) setTimeout(() => feedback.unlock(), 900);
  }, [result]);

  if (!result) return <Redirect href="/home" />;
  const { outcome, summary } = result;
  const title = outcome.kind === 'live' ? 'Conversa concluída!' : outcome.kind === 'review' ? 'Revisão concluída!' : 'Lição concluída!';
  const subtitle = outcome.kind === 'lesson' ? getLesson(outcome.lessonId)?.title : outcome.kind === 'live' ? getScenario(outcome.lessonId)?.title : 'Vocabulário em dia';
  const lesson = outcome.kind === 'lesson' ? getLesson(outcome.lessonId) : undefined;
  const character = outcome.kind === 'live' ? getScenario(outcome.lessonId)?.character ?? 'lia' : lesson?.chapterId === 'c2' ? 'davi' : lesson?.chapterId === 'c3' ? 'noa' : 'lia';

  const onContinue = () => {
    if (summary.chapterCompleted) router.replace({ pathname: '/chapter-complete', params: { id: summary.chapterCompleted } });
    else router.replace('/home');
  };

  return (
    <View style={styles.root}>
      <Screen scroll>
        <View style={[styles.hero, { marginTop: vs(24) }]}>
          <CharacterAvatar id={character} size={vs(110)} expression="celebrate" />
          <CharacterAvatar id="piu" size={vs(92)} expression="celebrate" enterDelay={200} />
        </View>
        <Animated.View entering={reduce ? undefined : FadeInUp.delay(250).springify()}>
          <AppText variant="h1" color={colors.yellow} align="center" style={{ marginTop: vs(18) }}>
            {title}
          </AppText>
          <AppText variant="body" color={colors.textMuted} align="center">
            {subtitle}
          </AppText>
        </Animated.View>

        <View style={styles.stars}>
          {[1, 2, 3].map((n, i) => (
            <Animated.View key={n} entering={reduce ? undefined : ZoomIn.delay(450 + i * 180).springify().damping(8)} style={{ transform: [{ translateY: i === 1 ? -10 : 0 }] }}>
              <StarIcon size={i === 1 ? 56 : 44} muted={n > summary.stars} />
            </Animated.View>
          ))}
        </View>

        <View style={styles.stats}>
          <StatCard delay={600} label="XP GANHO" value={`+${summary.xpEarned}`} color={colors.yellow} icon={<BoltIcon size={22} />} />
          <StatCard delay={720} label="PRECISÃO" value={`${Math.round(summary.accuracy * 100)}%`} color={colors.green} icon={<TargetIcon size={22} color={colors.green} />} />
          <StatCard delay={840} label="TEMPO" value={formatDuration(outcome.durationMs)} color={colors.blue} icon={<ClockIcon size={22} />} />
        </View>

        {summary.streakIncreased ? (
          <Animated.View entering={reduce ? undefined : FadeInDown.delay(950).springify()} style={styles.banner}>
            <FlameIcon size={36} />
            <View style={styles.flex}>
              <AppText variant="title" color={colors.orange}>
                {summary.streak} {summary.streak === 1 ? 'dia' : 'dias'} de sequência!
              </AppText>
              <AppText variant="caption" color={colors.textMuted}>
                Volte amanhã para manter a chama acesa.
              </AppText>
            </View>
          </Animated.View>
        ) : null}

        {summary.dailyGoalReached ? (
          <Animated.View entering={reduce ? undefined : FadeInDown.delay(1050).springify()} style={[styles.banner, { borderColor: colors.greenDark }]}>
            <TargetIcon size={32} color={colors.green} />
            <AppText variant="title" color={colors.green} style={styles.flex}>
              Meta diária alcançada!
            </AppText>
          </Animated.View>
        ) : null}

        {summary.newAchievements.length ? (
          <View style={styles.achievements}>
            <AppText variant="h2">Nova conquista!</AppText>
            {summary.newAchievements.map((id, i) => {
              const def = ACHIEVEMENTS.find((a) => a.id === id);
              if (!def) return null;
              return (
                <Animated.View key={id} entering={reduce ? undefined : ZoomIn.delay(1100 + i * 150).springify()}>
                  <AchievementCard def={def} unlocked={!!achievements[id]} progress={1} current={def.goal} compact />
                </Animated.View>
              );
            })}
          </View>
        ) : null}

        <PrimaryButton title="Continuar" onPress={onContinue} style={styles.cta} testID="result-continue" />
        {outcome.kind === 'lesson' && summary.stars < 3 ? (
          <PrimaryButton title="Refazer para ganhar 3 estrelas" tone="navy" onPress={() => router.replace({ pathname: '/lesson/[id]', params: { id: outcome.lessonId } })} style={styles.retry} height={50} />
        ) : null}
      </Screen>
      <Confetti seed={outcome.durationMs % 97} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  hero: { flexDirection: 'row', justifyContent: 'center', alignItems: 'flex-end', gap: 4 },
  stars: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 10, marginTop: 18 },
  stats: { flexDirection: 'row', gap: 10, marginTop: 22 },
  stat: { flex: 1, borderRadius: 18, borderWidth: 2, overflow: 'hidden' },
  statHead: { paddingVertical: 4, alignItems: 'center' },
  statLabel: { fontFamily: 'Fredoka_700Bold', color: colors.bg, letterSpacing: 1 },
  statBody: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 12 },
  banner: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, marginTop: 14, borderRadius: 20, backgroundColor: colors.bg2, borderWidth: 2, borderColor: colors.orangeDark },
  flex: { flex: 1 },
  achievements: { marginTop: 22, gap: 10 },
  cta: { marginTop: 26 },
  retry: { marginTop: 12 },
});
