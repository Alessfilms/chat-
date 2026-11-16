import React, { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import Animated, { LinearTransition, ZoomIn, useAnimatedStyle, useSharedValue, withSequence, withTiming } from 'react-native-reanimated';
import { colors } from '@/theme';
import { getWord } from '@/data/words';
import { useLayout } from '@/hooks/useLayout';
import { useReduceMotion } from '@/hooks/useMotion';
import { useTts } from '@/hooks/useTts';
import { isAnswerCorrect } from '@/features/lessons/validate';
import { feedback } from '@/services/feedback';
import { CharacterAvatar } from '@/components/characters';
import { AppText, PrimaryButton, Pressable3D, SpeechBubble } from '@/components/ui';
import { ExercisePrompt } from './ExercisePrompt';
import type { ExerciseProps } from './types';

function Chip({ label, onPress, disabled, ghost, tone }: { label: string; onPress: () => void; disabled?: boolean; ghost?: boolean; tone?: 'correct' | 'wrong' }) {
  const border = tone === 'correct' ? colors.green : tone === 'wrong' ? colors.red : colors.border;
  if (ghost) return <View style={[styles.chipGhost]}><AppText variant="title" color="transparent">{label}</AppText></View>;
  return (
    <Pressable3D onPress={onPress} disabled={disabled} face={colors.bg2} base={colors.tileBase} borderColor={border} borderWidth={2} radius={14} depth={4} silent accessibilityLabel={label}>
      <View style={styles.chip}>
        <AppText variant="title">{label}</AppText>
      </View>
    </Pressable3D>
  );
}

/** Montagem de frases: toque nas palavras para formar a tradução. */
export function SentenceExercise({ exercise, character, locked, onResolve }: ExerciseProps<'sentence'>) {
  const word = getWord(exercise.wordId);
  const { s, vs } = useLayout();
  const reduce = useReduceMotion();
  const tts = useTts();
  const [placed, setPlaced] = useState<number[]>([]);
  const [result, setResult] = useState<boolean | null>(null);
  const shake = useSharedValue(0);
  const shakeStyle = useAnimatedStyle(() => ({ transform: [{ translateX: shake.value }] }));
  const layout = reduce ? undefined : LinearTransition.springify().damping(18);

  const add = (i: number) => {
    if (result !== null) return;
    feedback.select();
    setPlaced((p) => [...p, i]);
  };
  const remove = (i: number) => {
    if (result !== null) return;
    feedback.select();
    setPlaced((p) => p.filter((x) => x !== i));
  };

  const onCheck = () => {
    const answer = placed.map((i) => exercise.bank[i]);
    const ok = isAnswerCorrect(exercise, { kind: 'tokens', value: answer });
    setResult(ok);
    if (ok) {
      feedback.correct();
      tts.say(word.en);
    } else {
      feedback.wrong();
      if (!reduce) shake.set(withSequence(withTiming(-10, { duration: 50 }), withTiming(10, { duration: 70 }), withTiming(-6, { duration: 60 }), withTiming(0, { duration: 60 })));
    }
    onResolve({ correct: ok, correctText: word.en });
  };

  return (
    <View style={styles.root}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <ExercisePrompt title="Monte a frase em inglês" />
        <View style={[styles.promptRow, { marginVertical: vs(18) }]}>
          <CharacterAvatar id={character} size={s(84)} />
          <SpeechBubble style={styles.flex} float={false}>
            <AppText variant="h2">{word.pt}</AppText>
          </SpeechBubble>
        </View>

        {/* Linha de resposta */}
        <Animated.View style={[styles.answer, { minHeight: vs(124) }, shakeStyle]}>
          <View style={styles.lines} pointerEvents="none">
            <View style={styles.line} />
            <View style={styles.line} />
          </View>
          <View style={styles.wrap}>
            {placed.map((i) => (
              <Animated.View key={`a${i}`} layout={layout} entering={reduce ? undefined : ZoomIn.springify().damping(14)}>
                <Chip label={exercise.bank[i]} onPress={() => remove(i)} disabled={locked || result !== null} tone={result === null ? undefined : result ? 'correct' : 'wrong'} />
              </Animated.View>
            ))}
          </View>
        </Animated.View>

        {/* Banco de palavras */}
        <View style={[styles.wrap, styles.bank, { marginTop: vs(26) }]}>
          {exercise.bank.map((token, i) => {
            const used = placed.includes(i);
            return (
              <Animated.View key={`b${i}`} layout={layout}>
                <Chip label={token} ghost={used} onPress={() => add(i)} disabled={locked || result !== null} />
              </Animated.View>
            );
          })}
        </View>
      </ScrollView>
      <PrimaryButton title="Verificar" disabled={placed.length === 0 || locked || result !== null} onPress={onCheck} style={{ marginBottom: vs(18) }} silent testID="check" />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { paddingTop: 20, paddingBottom: 20 },
  promptRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 14 },
  flex: { flex: 1 },
  answer: { justifyContent: 'flex-start' },
  lines: { ...StyleSheet.absoluteFill, justifyContent: 'space-around', paddingVertical: 2 },
  line: { height: 2, backgroundColor: colors.border, marginTop: 52 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  bank: { justifyContent: 'center' },
  chip: { paddingHorizontal: 16, paddingVertical: 10 },
  chipGhost: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 14, backgroundColor: colors.surface, marginBottom: 4 },
});
