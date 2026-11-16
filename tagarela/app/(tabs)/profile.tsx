import React, { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import Animated, { FadeInDown, useAnimatedStyle, useSharedValue, withDelay, withSpring } from 'react-native-reanimated';
import { colors } from '@/theme';
import { ACHIEVEMENTS } from '@/data/achievements';
import { useAppStore, metricsOf } from '@/stores/appStore';
import { useReduceMotion } from '@/hooks/useMotion';
import { useToday } from '@/hooks/useToday';
import { lastNDays, weekdayInitial } from '@/features/dates';
import { levelFromXp } from '@/features/gamification/xp';
import { visibleStreak } from '@/features/gamification/streak';
import { BoltIcon, BookIcon, FlameIcon, GearIcon, MedalIcon, TargetIcon, TrophyIcon } from '@/components/icons/Icons';
import { AchievementMedal, AppText, IconButton, PrimaryButton, ProgressBar, Screen, SecondaryButton, Sheet } from '@/components/ui';

function Stat({ icon, value, label, index }: { icon: React.ReactNode; value: string | number; label: string; index: number }) {
  const reduce = useReduceMotion();
  return (
    <Animated.View entering={reduce ? undefined : FadeInDown.delay(80 + index * 60).springify()} style={styles.stat}>
      <View style={styles.statIcon}>{icon}</View>
      <View style={styles.flex}>
        <AppText variant="h2">{value}</AppText>
        <AppText variant="caption" color={colors.textMuted}>
          {label}
        </AppText>
      </View>
    </Animated.View>
  );
}

function WeekBar({ value, max, goal, label, today, index }: { value: number; max: number; goal: number; label: string; today: boolean; index: number }) {
  const reduce = useReduceMotion();
  const h = useSharedValue(0);
  React.useEffect(() => {
    h.set(reduce ? value / max : withDelay(index * 60, withSpring(value / max, { damping: 14 })));
  }, [h, index, max, reduce, value]);
  const style = useAnimatedStyle(() => ({ height: `${Math.max(4, h.value * 100)}%` }));
  return (
    <View style={styles.weekCol}>
      <View style={styles.weekTrack}>
        <Animated.View style={[styles.weekFill, { backgroundColor: value >= goal ? colors.green : value > 0 ? colors.blue : colors.surfaceHigh }, style]} />
      </View>
      <AppText variant="caption" fixed color={today ? colors.text : colors.textMuted}>
        {label}
      </AppText>
    </View>
  );
}

export default function ProfileScreen() {
  const state = useAppStore();
  const today = useToday();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(state.name);
  const level = levelFromXp(state.xp);
  const metrics = metricsOf(state);
  const { count, activeToday } = visibleStreak(state.streak, today);
  const days = lastNDays(7);
  const week = days.map((d) => state.xpByDay[d] ?? 0);
  const max = Math.max(state.dailyGoal, ...week);
  const unlocked = ACHIEVEMENTS.filter((a) => state.achievements[a.id]);
  const todayXp = state.xpByDay[today] ?? 0;

  return (
    <Screen scroll edges={['top']}>
      <View style={styles.head}>
        <View style={styles.avatar}>
          <AppText variant="display" color={colors.bg}>
            {(state.name || '?').charAt(0).toUpperCase()}
          </AppText>
          <View style={styles.level}>
            <AppText variant="caption" fixed style={styles.levelText}>
              Nv {level.level}
            </AppText>
          </View>
        </View>
        <View style={styles.flex}>
          <AppText variant="h1" numberOfLines={1}>
            {state.name || 'Você'}
          </AppText>
          <AppText variant="caption" color={colors.textMuted}>
            Aprendendo inglês · meta de {state.dailyGoal} XP/dia
          </AppText>
          <SecondaryButton variant="outline" title="Editar nome" onPress={() => { setDraft(state.name); setEditing(true); }} style={styles.edit} />
        </View>
        <IconButton size={52} icon={<GearIcon size={30} />} onPress={() => router.push('/settings')} accessibilityLabel="Configurações" />
      </View>

      <View style={styles.levelCard}>
        <View style={styles.levelRow}>
          <AppText variant="title">Nível {level.level}</AppText>
          <AppText variant="caption" color={colors.textMuted}>
            {level.current}/{level.needed} XP
          </AppText>
        </View>
        <ProgressBar progress={level.current / level.needed} height={16} color={colors.yellow} />
      </View>

      <View style={styles.grid}>
        <Stat index={0} icon={<FlameIcon size={34} muted={!activeToday} />} value={count} label="dias seguidos" />
        <Stat index={1} icon={<BoltIcon size={32} />} value={state.xp} label="XP total" />
        <Stat index={2} icon={<BookIcon size={34} />} value={metrics.words} label="palavras" />
        <Stat index={3} icon={<MedalIcon size={32} />} value={metrics.lessons} label="lições" />
        <Stat index={4} icon={<TrophyIcon size={32} />} value={state.streak.best} label="melhor sequência" />
        <Stat index={5} icon={<TargetIcon size={32} />} value={`${Math.min(100, Math.round((todayXp / state.dailyGoal) * 100))}%`} label="meta de hoje" />
      </View>

      <AppText variant="h2" style={styles.section}>
        Esta semana
      </AppText>
      <View style={styles.week}>
        {days.map((d, i) => (
          <WeekBar key={d} index={i} value={week[i]} max={max} goal={state.dailyGoal} label={weekdayInitial(d)} today={d === today} />
        ))}
      </View>

      <View style={styles.sectionRow}>
        <AppText variant="h2">Conquistas</AppText>
        <AppText variant="bodyBold" color={colors.blue} onPress={() => router.push('/achievements')} accessibilityRole="link">
          Ver todas
        </AppText>
      </View>
      <View style={styles.medals}>
        {ACHIEVEMENTS.slice(0, 4).map((a) => (
          <View key={a.id} style={styles.medal}>
            <AchievementMedal def={a} unlocked={!!state.achievements[a.id]} size={64} />
            <AppText variant="caption" fixed color={state.achievements[a.id] ? colors.text : colors.textFaint} align="center" numberOfLines={2}>
              {a.title}
            </AppText>
          </View>
        ))}
      </View>
      <AppText variant="caption" color={colors.textMuted}>
        {unlocked.length} de {ACHIEVEMENTS.length} conquistadas
      </AppText>

      <Sheet visible={editing} onClose={() => setEditing(false)}>
        <AppText variant="h2">Seu nome</AppText>
        <TextInput value={draft} onChangeText={setDraft} style={styles.input} maxLength={24} autoFocus placeholder="Seu nome" placeholderTextColor={colors.textFaint} accessibilityLabel="Seu nome" />
        <PrimaryButton
          title="Salvar"
          disabled={draft.trim().length < 2}
          onPress={() => {
            state.setName(draft);
            setEditing(false);
          }}
        />
      </Sheet>
    </Screen>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', gap: 16, paddingTop: 16 },
  avatar: { width: 86, height: 86, borderRadius: 43, backgroundColor: colors.yellow, alignItems: 'center', justifyContent: 'center', borderWidth: 4, borderColor: colors.yellowDark },
  level: { position: 'absolute', bottom: -10, backgroundColor: colors.navy, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 10, borderWidth: 2, borderColor: colors.bg },
  levelText: { fontFamily: 'Fredoka_700Bold', color: '#FFFFFF' },
  flex: { flex: 1 },
  edit: { marginTop: 8, alignSelf: 'flex-start' },
  levelCard: { marginTop: 24, padding: 16, gap: 10, borderRadius: 22, backgroundColor: colors.bg2, borderWidth: 2, borderColor: colors.border },
  levelRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginTop: 16 },
  statIcon: { width: 36, alignItems: 'center', flexShrink: 0 },
  stat: { flexBasis: '47%', flexGrow: 1, flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 20, backgroundColor: colors.bg2, borderWidth: 2, borderColor: colors.border },
  section: { marginTop: 26, marginBottom: 12 },
  sectionRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 26, marginBottom: 12 },
  week: { flexDirection: 'row', gap: 8, height: 150, padding: 14, borderRadius: 22, backgroundColor: colors.bg2, borderWidth: 2, borderColor: colors.border },
  weekCol: { flex: 1, alignItems: 'center', gap: 6 },
  weekTrack: { flex: 1, width: '70%', justifyContent: 'flex-end', borderRadius: 8, backgroundColor: colors.bg, overflow: 'hidden' },
  weekFill: { width: '100%', borderRadius: 8 },
  medals: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  medal: { width: '24%', alignItems: 'center', gap: 6 },
  input: { backgroundColor: colors.bg, borderColor: colors.border, borderWidth: 2, borderRadius: 18, padding: 16, color: colors.text, fontFamily: 'Fredoka_600SemiBold', fontSize: 20 },
});
