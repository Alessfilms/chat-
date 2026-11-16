import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, ZoomIn, interpolate, useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { colors } from '@/theme';
import { getWord } from '@/data/words';
import { useAppStore } from '@/stores/appStore';
import { useLayout } from '@/hooks/useLayout';
import { useReduceMotion } from '@/hooks/useMotion';
import { useTts } from '@/hooks/useTts';
import { feedback } from '@/services/feedback';
import { Mascot } from '@/components/characters';
import { NewWordBadge } from '@/components/icons/Icons';
import { AppText, AudioButton, PrimaryButton, SpeechBubble } from '@/components/ui';
import { WordIllustration } from './WordIllustration';
import type { ExerciseProps } from './types';

/** Cartão ilustrado de vocabulário. Toque para virar e ver um exemplo. */
export function VocabularyExercise({ exercise, locked, onResolve }: ExerciseProps<'vocabulary'>) {
  const word = getWord(exercise.wordId);
  const { s, vs, compact } = useLayout();
  const reduce = useReduceMotion();
  const tts = useTts();
  const autoPlay = useAppStore((st) => st.settings.autoPlayAudio);
  const [flipped, setFlipped] = useState(false);
  const flip = useSharedValue(0);

  useEffect(() => {
    if (!autoPlay) return;
    const id = setTimeout(() => tts.say(word.en), 500);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [word.id]);

  const toggle = () => {
    feedback.select();
    const next = !flipped;
    setFlipped(next);
    flip.set(reduce ? (next ? 1 : 0) : withSpring(next ? 1 : 0, { damping: 15, stiffness: 120 }));
    if (next && word.example) tts.say(word.example.en);
  };

  const front = useAnimatedStyle(() => ({
    opacity: flip.value < 0.5 ? 1 : 0,
    transform: [{ perspective: 900 }, { rotateY: `${interpolate(flip.value, [0, 1], [0, 180])}deg` }],
  }));
  const back = useAnimatedStyle(() => ({
    opacity: flip.value >= 0.5 ? 1 : 0,
    transform: [{ perspective: 900 }, { rotateY: `${interpolate(flip.value, [0, 1], [180, 360])}deg` }],
  }));

  const cardH = vs(compact ? 300 : 380);

  return (
    <View style={styles.root}>
      <View style={[styles.head, { marginTop: vs(18) }]}>
        <Mascot size={s(64)} expression="happy" talking={tts.speaking !== false} />
        <SpeechBubble tag="NOVA PALAVRA" tagIcon={<NewWordBadge size={26} />} text="Conheça esta palavra" style={styles.flex} float={false} />
      </View>

      <Pressable onPress={toggle} style={[styles.cardWrap, { height: cardH, marginTop: vs(22) }]} accessibilityRole="button" accessibilityLabel={`${word.en}, ${word.pt}. Toque para ${flipped ? 'voltar' : 'ver um exemplo'}`}>
        <Animated.View entering={reduce ? undefined : ZoomIn.springify().damping(13)} style={StyleSheet.absoluteFill}>
          <Animated.View style={[styles.card, front]}>
            <View style={styles.illustration}>
              <WordIllustration id={word.illustration} size={Math.min(cardH * 0.45, s(170))} />
            </View>
            <AppText variant="display" color={colors.orange} align="center">
              {word.en}
            </AppText>
            <AppText variant="title" color={colors.textMuted} align="center">
              {word.pt}
            </AppText>
            <AppText variant="caption" color={colors.textFaint} align="center" style={styles.flipHint}>
              Toque para ver um exemplo ↻
            </AppText>
          </Animated.View>
          <Animated.View style={[styles.card, styles.cardBack, back]}>
            <AppText variant="overline" color={colors.blue} align="center">
              EXEMPLO
            </AppText>
            <AppText variant="h1" align="center">
              {word.example?.en ?? word.en}
            </AppText>
            <AppText variant="title" color={colors.textMuted} align="center">
              {word.example?.pt ?? word.pt}
            </AppText>
          </Animated.View>
        </Animated.View>
      </Pressable>

      <Animated.View entering={reduce ? undefined : FadeIn.delay(300)} style={[styles.footer, { marginBottom: vs(18) }]}>
        <AudioButton size={s(60)} playing={tts.speaking === 'normal'} onPress={() => tts.say(flipped && word.example ? word.example.en : word.en)} />
        <AudioButton size={s(60)} slow playing={tts.speaking === 'slow'} onPress={() => tts.say(word.en, true)} />
        <PrimaryButton title="Entendi!" onPress={() => onResolve({ correct: true, silent: true })} disabled={locked} style={styles.flex} />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  flex: { flex: 1 },
  cardWrap: { alignSelf: 'stretch' },
  card: {
    ...StyleSheet.absoluteFill,
    backgroundColor: colors.bg2,
    borderRadius: 30,
    borderWidth: 2,
    borderColor: colors.border,
    borderBottomWidth: 7,
    borderBottomColor: colors.tileBase,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 8,
    backfaceVisibility: 'hidden',
  },
  cardBack: { gap: 16, borderColor: colors.blueSoft },
  illustration: { marginBottom: 8 },
  flipHint: { position: 'absolute', bottom: 16 },
  footer: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 'auto' },
});
