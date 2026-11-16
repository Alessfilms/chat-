import React, { useEffect } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { getWord } from '@/data/words';
import { useLayout } from '@/hooks/useLayout';
import { useTts } from '@/hooks/useTts';
import { sameMeaningText } from '@/features/text';
import { AppText, AudioButton, PrimaryButton } from '@/components/ui';
import { colors } from '@/theme';
import { ExercisePrompt } from './ExercisePrompt';
import { OptionTile } from './OptionTile';
import { useChoice } from './useChoice';
import type { ExerciseProps } from './types';

/** Escuta: o app fala e o usuário escolhe o que ouviu. */
export function ListeningExercise({ exercise, locked, onResolve }: ExerciseProps<'listening'>) {
  const word = getWord(exercise.wordId);
  const { s, vs } = useLayout();
  const tts = useTts();
  const choice = useChoice(exercise.answer, (v) => sameMeaningText(v, exercise.answer));

  // Na escuta o áudio sempre toca ao entrar — é o próprio enunciado.
  useEffect(() => {
    const id = setTimeout(() => tts.say(word.en), 450);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [exercise.id]);

  const onCheck = () => {
    const ok = choice.check();
    if (ok === null) return;
    onResolve({ correct: ok, correctText: `${exercise.answer} — “${word.pt}”` });
  };

  return (
    <View style={styles.root}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <ExercisePrompt title="O que você ouviu?" hint="Toque na tartaruga para ouvir devagar." />
        <View style={[styles.audio, { marginVertical: vs(28) }]}>
          <AudioButton size={s(112)} tone="blue" playing={tts.speaking === 'normal'} onPress={() => tts.say(word.en)} accessibilityLabel="Ouvir de novo" />
          <AudioButton size={s(72)} slow playing={tts.speaking === 'slow'} onPress={() => tts.say(word.en, true)} />
        </View>
        {choice.checked !== null ? (
          <AppText variant="caption" color={colors.textMuted} align="center" style={{ marginBottom: 12 }}>
            Tradução: “{word.pt}”
          </AppText>
        ) : null}
        <View style={styles.options}>
          {exercise.options.map((option, i) => (
            <OptionTile key={option} label={option} index={i} state={choice.stateOf(option)} disabled={locked || choice.checked !== null} onPress={() => choice.select(option)} />
          ))}
        </View>
      </ScrollView>
      <PrimaryButton title="Verificar" disabled={!choice.selected || locked || choice.checked !== null} onPress={onCheck} style={{ marginBottom: vs(18) }} silent testID="check" />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { paddingTop: 20, paddingBottom: 20 },
  audio: { flexDirection: 'row', justifyContent: 'center', alignItems: 'flex-end', gap: 20 },
  options: { gap: 12 },
});
