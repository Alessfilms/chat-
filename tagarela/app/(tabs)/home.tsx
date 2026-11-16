import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import { router } from 'expo-router';
import Animated, { FadeIn } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '@/theme';
import { useAppStore } from '@/stores/appStore';
import { useLayout } from '@/hooks/useLayout';
import { useToday } from '@/hooks/useToday';
import { useReduceMotion } from '@/hooks/useMotion';
import { activeChapter, chapterProgress, nextLesson } from '@/features/gamification/progression';
import { visibleStreak } from '@/features/gamification/streak';
import { dueCount } from '@/features/review/scheduler';
import { CharacterAvatar, type Expression } from '@/components/characters';
import { ChapterScene } from '@/components/scenes/ChapterScene';
import { BookIcon, FlagUS, GearIcon, LiveMicIcon } from '@/components/icons/Icons';
import { AppText, ChapterHeader, IconButton, PrimaryButton, SecondaryButton, StreakCounter } from '@/components/ui';
import { feedback } from '@/services/feedback';
import { speak } from '@/services/tts';

export default function Home() {
  const { gutter, vs, s } = useLayout();
  const today = useToday();
  const reduce = useReduceMotion();
  const completed = useAppStore((st) => st.completedLessons);
  const streak = useAppStore((st) => st.streak);
  const learned = useAppStore((st) => st.learnedWords);

  const chapter = activeChapter(completed);
  const progress = chapterProgress(chapter, completed);
  const next = nextLesson(completed);
  const { count, activeToday } = visibleStreak(streak, today);
  const reviewDue = dueCount(learned, today);

  // Área da ilustração é flexível: os personagens se ajustam à altura disponível.
  const [stage, setStage] = useState({ w: 0, h: 0 });
  const onStage = (e: LayoutChangeEvent) => setStage({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height });
  const heroW = Math.max(64, Math.min((stage.h - 8) / 1.5, stage.w * 0.4));
  const mascotW = heroW * 0.62;

  // Microinteração: tocar nos personagens faz eles reagirem.
  const [heroMood, setHeroMood] = useState<Expression>('neutral');
  const [mascotMood, setMascotMood] = useState<Expression>('neutral');
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const poke = useCallback((who: 'hero' | 'mascot') => {
    feedback.select();
    if (who === 'hero') {
      setHeroMood('happy');
      void speak(chapter.number === 2 ? 'Hungry? Let’s order!' : 'Hi there!');
      timers.current.push(setTimeout(() => setHeroMood('neutral'), 1800));
    } else {
      setMascotMood('celebrate');
      timers.current.push(setTimeout(() => setMascotMood('neutral'), 1400));
    }
  }, [chapter.number]);

  const startNext = () => {
    if (next) router.push({ pathname: '/lesson/[id]', params: { id: next.id } });
    else router.push({ pathname: '/lesson/[id]', params: { id: 'review' } });
  };

  const tile = Math.min(s(66), vs(66));

  return (
    <SafeAreaView edges={['top']} style={styles.root}>
      <View style={[styles.content, { paddingHorizontal: gutter }]}>
        {/* Topo: idioma · sequência · configurações */}
        <View style={[styles.topRow, { marginTop: vs(10) }]}>
          <IconButton size={tile} icon={<FlagUS size={tile * 0.62} />} onPress={() => router.push({ pathname: '/language', params: { mode: 'settings' } })} accessibilityLabel="Idioma: inglês" />
          <IconButton
            size={tile}
            icon={<StreakCounter count={count} active={activeToday} size={tile * 0.5} showCount={count > 0} />}
            onPress={() => router.push('/profile')}
            accessibilityLabel={`Sequência: ${count} dias`}
          />
          <IconButton size={tile} icon={<GearIcon size={tile * 0.56} />} onPress={() => router.push('/settings')} accessibilityLabel="Configurações" />
        </View>

        {/* Ilustração */}
        <View style={styles.stage} onLayout={onStage}>
          {stage.h > 0 ? (
            <Animated.View entering={reduce ? undefined : FadeIn.duration(500)} style={StyleSheet.absoluteFill}>
              <View style={[StyleSheet.absoluteFill, { marginHorizontal: -gutter }]}>
                <ChapterScene key={chapter.scene} scene={chapter.scene} />
              </View>
              <View style={styles.cast}>
                <Pressable onPress={() => poke('hero')} accessibilityLabel={`Personagem do capítulo. Toque para dizer oi`}>
                  <CharacterAvatar key={chapter.character} id={chapter.character} size={heroW} expression={heroMood} talking={heroMood === 'happy'} enterDelay={120} />
                </Pressable>
                <Pressable onPress={() => poke('mascot')} style={{ marginLeft: -heroW * 0.12, marginBottom: 2 }} accessibilityLabel="Piu, o mascote">
                  <CharacterAvatar id="piu" size={mascotW} expression={mascotMood} enterDelay={320} />
                </Pressable>
              </View>
              <View style={[styles.floor, { width: heroW + mascotW + 40 }]} />
            </Animated.View>
          ) : null}
        </View>

        <ChapterHeader key={chapter.id} chapter={chapter} done={progress.done} total={progress.total} />

        <View style={[styles.actions, { marginTop: vs(22), marginBottom: vs(14) }]}>
          <PrimaryButton title={next ? 'Próxima lição' : 'Revisar vocabulário'} onPress={startNext} tone="green" testID="next-lesson" />
          <View style={styles.row}>
            <SecondaryButton
              title={'Minhas\nPalavras'}
              icon={
                <View>
                  <BookIcon size={s(46)} />
                  {reviewDue > 0 ? (
                    <View style={styles.dot}>
                      <AppText variant="caption" fixed style={styles.dotText}>
                        {reviewDue > 9 ? '9+' : reviewDue}
                      </AppText>
                    </View>
                  ) : null}
                </View>
              }
              onPress={() => router.push('/words')}
              style={styles.flex}
            />
            <SecondaryButton title={'Prática\nao Vivo'} icon={<LiveMicIcon size={s(46)} />} onPress={() => router.push('/live')} style={styles.flex} />
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  content: { flex: 1, width: '100%', maxWidth: 520, alignSelf: 'center' },
  topRow: { flexDirection: 'row', justifyContent: 'space-between' },
  stage: { flex: 1, minHeight: 100, marginTop: 8, marginBottom: 14 },
  cast: { position: 'absolute', left: 0, right: 0, bottom: 6, flexDirection: 'row', justifyContent: 'center', alignItems: 'flex-end' },
  floor: { position: 'absolute', bottom: 2, alignSelf: 'center', height: 6, borderRadius: 3, backgroundColor: '#1D242B' },
  actions: { gap: 14 },
  row: { flexDirection: 'row', gap: 14 },
  flex: { flex: 1 },
  dot: { position: 'absolute', top: -6, right: -8, minWidth: 22, height: 22, borderRadius: 11, backgroundColor: colors.red, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 5 },
  dotText: { fontFamily: 'Fredoka_700Bold', color: '#FFFFFF', fontSize: 12, lineHeight: 14 },
});
