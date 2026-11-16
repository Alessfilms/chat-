import React, { useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { BackHandler, StyleSheet, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import Animated, { FadeIn, SlideInRight, SlideOutLeft } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '@/theme';
import { getChapter, getLesson } from '@/data/chapters';
import { useAppStore } from '@/stores/appStore';
import { useLayout } from '@/hooks/useLayout';
import { useReduceMotion } from '@/hooks/useMotion';
import { useToday } from '@/hooks/useToday';
import { buildLessonExercises, buildReviewExercises } from '@/features/lessons/builder';
import { createSession, sessionProgress, sessionReducer, sessionStats } from '@/features/lessons/session';
import { pickReviewWords } from '@/features/review/scheduler';
import { stopSpeaking } from '@/services/tts';
import type { CharacterId } from '@/types/content';
import { Mascot } from '@/components/characters';
import { ExerciseHeader } from '@/components/lessons/ExerciseHeader';
import { ExerciseRenderer } from '@/components/lessons/ExerciseRenderer';
import { FeedbackSheet } from '@/components/lessons/FeedbackSheet';
import { AppText, PrimaryButton, SecondaryButton, Sheet, ToggleRow } from '@/components/ui';

export default function LessonPlayer() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const today = useToday();
  const learned = useAppStore((s) => s.learnedWords);
  const soundEffects = useAppStore((s) => s.settings.soundEffects);
  const updateSettings = useAppStore((s) => s.updateSettings);
  const recordOutcome = useAppStore((s) => s.recordOutcome);
  const { gutter } = useLayout();
  const reduce = useReduceMotion();

  const isReview = id === 'review';
  const lesson = isReview ? undefined : getLesson(String(id));
  const chapter = lesson ? getChapter(lesson.chapterId) : undefined;
  const character: CharacterId = chapter?.character ?? 'piu';

  // Exercícios são gerados uma vez por sessão (revisão usa as palavras do momento).
  const exercises = useMemo(() => {
    if (isReview) return buildReviewExercises(pickReviewWords(learned, today), `${today}-${Object.keys(learned).length}`);
    return lesson ? buildLessonExercises(lesson) : [];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const [state, dispatch] = useReducer(sessionReducer, exercises, (ex) => createSession(ex, Date.now()));
  const [paused, setPaused] = useState(false);
  const finished = useRef(false);

  // Botão voltar do Android abre a pausa em vez de sair sem aviso.
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      setPaused(true);
      return true;
    });
    return () => sub.remove();
  }, []);

  // Fim da sessão → registra resultado e vai para a tela de resultado.
  useEffect(() => {
    if (state.phase !== 'finished' || finished.current || exercises.length === 0) return;
    finished.current = true;
    void stopSpeaking();
    const stats = sessionStats(state, Date.now());
    recordOutcome({ lessonId: isReview ? 'review' : lesson!.id, kind: isReview ? 'review' : 'lesson', ...stats });
    router.replace('/lesson/result');
  }, [exercises.length, isReview, lesson, recordOutcome, state]);

  const exit = () => {
    setPaused(false);
    void stopSpeaking();
    router.back();
  };

  if (!isReview && !lesson) {
    return (
      <EmptyState title="Lição não encontrada" body="Essa lição não existe ou foi removida." action="Voltar ao início" onAction={() => router.replace('/home')} />
    );
  }
  if (exercises.length === 0) {
    return (
      <EmptyState
        title="Nada para revisar ainda"
        body="Complete sua primeira lição para começar a montar seu vocabulário."
        action="Começar uma lição"
        onAction={() => router.replace({ pathname: '/lesson/[id]', params: { id: 'c1-l1' } })}
      />
    );
  }

  const current = state.queue[Math.min(state.index, state.queue.length - 1)];
  const showFeedback = state.phase === 'feedback' && state.lastFeedback;

  return (
    <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      <View style={[styles.body, { paddingHorizontal: gutter }]}>
        <View style={styles.header}>
          <ExerciseHeader progress={sessionProgress(state)} onPause={() => setPaused(true)} />
        </View>
        <Animated.View
          key={current.id}
          entering={reduce ? FadeIn : SlideInRight.springify().damping(20).stiffness(140)}
          exiting={reduce ? undefined : SlideOutLeft.duration(180)}
          style={styles.exercise}
        >
          <ExerciseRenderer exercise={current} character={character} locked={state.phase !== 'answering'} onResolve={(r) => dispatch({ type: 'resolve', ...r })} />
        </Animated.View>
      </View>

      {showFeedback ? (
        <FeedbackSheet
          key={`fb-${state.index}`}
          correct={state.lastFeedback!.correct}
          skipped={state.lastFeedback!.skipped}
          correctText={state.lastFeedback!.correctText}
          seed={state.index}
          onContinue={() => dispatch({ type: 'continue' })}
        />
      ) : null}

      <Sheet visible={paused} onClose={() => setPaused(false)}>
        <View style={styles.pauseHead}>
          <Mascot size={72} expression="surprised" />
          <View style={styles.flex}>
            <AppText variant="h2">Lição pausada</AppText>
            <AppText variant="caption" color={colors.textMuted}>
              {lesson ? lesson.title : 'Revisão de vocabulário'} · {Math.round(sessionProgress(state) * 100)}% concluído
            </AppText>
          </View>
        </View>
        <ToggleRow label="Efeitos sonoros" value={soundEffects} onChange={(v) => updateSettings({ soundEffects: v })} />
        <PrimaryButton title="Continuar" onPress={() => setPaused(false)} />
        <SecondaryButton
          variant="outline"
          title="Recomeçar lição"
          onPress={() => {
            setPaused(false);
            dispatch({ type: 'restart', exercises, now: Date.now() });
          }}
        />
        <SecondaryButton variant="outline" title="Sair da lição" textColor={colors.red} onPress={exit} />
      </Sheet>
    </SafeAreaView>
  );
}

function EmptyState({ title, body, action, onAction }: { title: string; body: string; action: string; onAction: () => void }) {
  return (
    <SafeAreaView style={[styles.root, styles.empty]}>
      <Mascot size={150} expression="sad" />
      <AppText variant="h2" align="center">
        {title}
      </AppText>
      <AppText variant="body" color={colors.textMuted} align="center">
        {body}
      </AppText>
      <PrimaryButton title={action} onPress={onAction} style={styles.emptyBtn} />
      <SecondaryButton variant="outline" title="Voltar" onPress={() => (router.canGoBack() ? router.back() : router.replace('/home'))} style={styles.emptyBtn} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  body: { flex: 1, width: '100%', maxWidth: 560, alignSelf: 'center' },
  header: { paddingTop: 12 },
  exercise: { flex: 1 },
  pauseHead: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  flex: { flex: 1 },
  empty: { alignItems: 'center', justifyContent: 'center', padding: 32, gap: 14 },
  emptyBtn: { alignSelf: 'stretch' },
});
