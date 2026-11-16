import React, { useEffect } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { colors } from '@/theme';
import { getWord } from '@/data/words';
import { useAppStore } from '@/stores/appStore';
import { useLayout } from '@/hooks/useLayout';
import { useTts } from '@/hooks/useTts';
import { sameMeaningText } from '@/features/text';
import { CharacterAvatar } from '@/components/characters';
import { AppText, AudioButton, PrimaryButton, SpeechBubble } from '@/components/ui';
import { ExercisePrompt } from './ExercisePrompt';
import { OptionTile } from './OptionTile';
import { useChoice } from './useChoice';
import type { ExerciseProps } from './types';

/** Tradução: escolha o significado correto entre as alternativas. */
export function TranslationExercise({ exercise, character, locked, onResolve }: ExerciseProps<'translation'>) {
  const word = getWord(exercise.wordId);
  const { s, vs } = useLayout();
  const tts = useTts();
  const autoPlay = useAppStore((st) => st.settings.autoPlayAudio);
  const enToPt = exercise.direction === 'en-pt';
  const prompt = enToPt ? word.en : word.pt;
  const choice = useChoice(exercise.answer, (v) => sameMeaningText(v, exercise.answer));

  useEffect(() => {
    if (enToPt && autoPlay) {
      const id = setTimeout(() => tts.say(word.en), 400);
      return () => clearTimeout(id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [exercise.id]);

  const onCheck = () => {
    const ok = choice.check();
    if (ok === null) return;
    if (ok && !enToPt) tts.say(word.en);
    onResolve({ correct: ok, correctText: exercise.answer });
  };

  return (
    <View style={styles.root}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <ExercisePrompt title={enToPt ? 'O que significa?' : 'Como se diz em inglês?'} />
        <View style={[styles.promptRow, { marginVertical: vs(20) }]}>
          <CharacterAvatar id={character} size={s(84)} talking={tts.speaking !== false} />
          <SpeechBubble style={styles.flex} float={false}>
            <View style={styles.bubbleRow}>
              {enToPt ? <AudioButton size={s(44)} tone="blue" playing={tts.speaking !== false} onPress={() => tts.say(word.en)} /> : null}
              <AppText variant="h2" color={enToPt ? colors.orange : colors.text} style={styles.flex}>
                {prompt}
              </AppText>
            </View>
          </SpeechBubble>
        </View>
        <View style={styles.options} accessibilityRole="radiogroup">
          {exercise.options.map((option, i) => (
            <OptionTile
              key={option}
              label={option}
              index={i}
              state={choice.stateOf(option)}
              disabled={locked || choice.checked !== null}
              onPress={() => {
                choice.select(option);
                if (!enToPt) tts.say(option);
              }}
            />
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
  promptRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 14 },
  bubbleRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  flex: { flex: 1 },
  options: { gap: 12 },
});
