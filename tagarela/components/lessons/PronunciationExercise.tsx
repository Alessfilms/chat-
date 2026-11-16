import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import Animated, { FadeIn, FadeInDown, FadeInUp, useAnimatedStyle, useSharedValue, withSequence, withTiming } from 'react-native-reanimated';
import { colors } from '@/theme';
import { getWord } from '@/data/words';
import { useAppStore } from '@/stores/appStore';
import { useLayout } from '@/hooks/useLayout';
import { useReduceMotion } from '@/hooks/useMotion';
import { useTts } from '@/hooks/useTts';
import { useSpeechRecognition } from '@/hooks/useSpeechRecognition';
import { scorePronunciation, type PronunciationResult } from '@/features/pronunciation/compare';
import { feedback } from '@/services/feedback';
import { CharacterAvatar, Mascot, type Expression } from '@/components/characters';
import { NewWordBadge, SkipIcon, SpeakerIcon } from '@/components/icons/Icons';
import { AppText, IconButton, MicrophoneButton, PrimaryButton, SecondaryButton, SpeechBubble, type MicState } from '@/components/ui';
import type { ExerciseProps } from './types';

const MAX_ATTEMPTS = 3;
const WORD_COLOR = { ok: colors.green, close: colors.yellow, missed: colors.red } as const;

/**
 * Exercício de pronúncia (referência 1): personagem + balão, frase em
 * destaque, botões Repetir/Gramática/Pular e microfone.
 */
export function PronunciationExercise({ exercise, character, locked, onResolve }: ExerciseProps<'pronunciation'>) {
  const word = getWord(exercise.wordId);
  const { vs, s, fs, compact, usableH } = useLayout();
  const reduce = useReduceMotion();
  const autoPlay = useAppStore((st) => st.settings.autoPlayAudio);
  const strictness = useAppStore((st) => st.settings.strictness);
  const tts = useTts();
  const [attempts, setAttempts] = useState(0);
  const [result, setResult] = useState<PronunciationResult | null>(null);
  const [mood, setMood] = useState<Expression>('neutral');
  const resolved = useRef(false);
  const shake = useSharedValue(0);

  // Áudio automático ao entrar.
  useEffect(() => {
    if (!autoPlay) return;
    const id = setTimeout(() => tts.say(word.en), 450);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [word.en]);

  // Avaliação quando a transcrição final chega.
  const evaluate = (alternatives: string[]) => {
    if (resolved.current) return;
    const scored = scorePronunciation(word.en, alternatives, strictness);
    setResult(scored);
    const nextAttempts = attempts + 1;
    setAttempts(nextAttempts);
    if (scored.passed) {
      resolved.current = true;
      setMood('happy');
      feedback.correct();
      setTimeout(() => onResolve({ correct: true }), 650);
    } else {
      setMood('sad');
      feedback.wrong();
      if (!reduce) shake.set(withSequence(withTiming(-10, { duration: 50 }), withTiming(10, { duration: 70 }), withTiming(-6, { duration: 60 }), withTiming(0, { duration: 60 })));
      if (nextAttempts >= MAX_ATTEMPTS) {
        resolved.current = true;
        setTimeout(() => onResolve({ correct: false, correctText: word.en }), 900);
      }
    }
  };
  const rec = useSpeechRecognition({ contextualStrings: [word.en], onFinal: evaluate });
  // Reação do personagem ao estado do microfone (derivada, sem efeito).
  const shownMood: Expression = rec.phase === 'listening' ? 'surprised' : rec.phase === 'error' || rec.phase === 'denied' ? 'sad' : mood;

  const shakeStyle = useAnimatedStyle(() => ({ transform: [{ translateX: shake.value }] }));

  const micState: MicState = locked || rec.phase === 'unavailable' ? 'disabled' : rec.phase === 'listening' ? 'listening' : rec.phase === 'requesting' || rec.phase === 'processing' ? 'processing' : 'idle';

  const onMic = () => {
    if (rec.phase === 'listening') return rec.stop();
    tts.stop();
    setResult(null);
    setMood('neutral');
    void rec.start();
  };

  const skip = () => {
    if (resolved.current) return;
    resolved.current = true;
    tts.stop();
    rec.stop();
    onResolve({ correct: false, skipped: true, correctText: word.en });
  };

  const repeat = () => {
    setMood('neutral');
    tts.say(word.en);
  };

  // Personagem proporcional à altura útil (≈ 22% da tela, como na referência).
  const charW = Math.max(72, Math.min(s(124), (usableH * 0.2) / 1.5));
  const tileSize = Math.min(s(72), vs(72));
  const bigText = word.en.length > 18 ? fs(34) : fs(44);
  const words = result?.words ?? null;
  const talking = tts.speaking !== false;

  return (
    <View style={styles.root}>
      {/* Personagem + balão */}
      <View style={[styles.top, { marginTop: vs(compact ? 8 : 24) }]}>
        <CharacterAvatar id={character} size={charW} expression={talking ? 'neutral' : shownMood} talking={talking} />
        <SpeechBubble
          tag={exercise.tag}
          tagIcon={<NewWordBadge size={s(30)} />}
          tagColor={exercise.tag === 'REVISÃO' ? colors.blue : colors.orange}
          text="Fale esta frase:"
          style={[styles.bubble, { marginBottom: charW * 0.5 }]}
        />
      </View>

      {/* Frase */}
      <View style={styles.center}>
        <Animated.View entering={reduce ? undefined : FadeInDown.delay(150).springify()}>
        <Animated.View style={shakeStyle}>
          {words ? (
            <AppText variant="display" align="center" style={{ fontSize: bigText, lineHeight: bigText * 1.15 }}>
              {words.map((w, i) => (
                <AppText key={i} variant="display" color={WORD_COLOR[w.status]} style={{ fontSize: bigText, lineHeight: bigText * 1.15 }}>
                  {w.text}
                  {i < words.length - 1 ? ' ' : ''}
                </AppText>
              ))}
            </AppText>
          ) : (
            <AppText variant="display" color={colors.orange} align="center" style={{ fontSize: bigText, lineHeight: bigText * 1.15 }} accessibilityLabel={`Frase: ${word.en}`}>
              {word.en}
            </AppText>
          )}
        </Animated.View>
        </Animated.View>
        <Animated.View entering={reduce ? undefined : FadeIn.delay(300)}>
          <AppText variant="title" color={colors.textMuted} align="center" style={{ marginTop: vs(14), fontFamily: 'Fredoka_600SemiBold' }}>
            “{word.pt}”
          </AppText>
        </Animated.View>

        {/* Estado ao vivo do reconhecimento */}
        <View style={[styles.status, { minHeight: vs(56) }]}>
          {rec.phase === 'listening' ? (
            <Animated.View entering={FadeIn} style={styles.statusInner}>
              <AppText variant="caption" color={colors.blue} align="center">
                Ouvindo… toque no botão quando terminar
              </AppText>
              {rec.interim ? (
                <AppText variant="title" color={colors.text} align="center">
                  “{rec.interim}”
                </AppText>
              ) : null}
            </Animated.View>
          ) : result && !result.passed ? (
            <Animated.View entering={reduce ? undefined : FadeInUp.springify()} style={styles.statusInner}>
              <AppText variant="bodyBold" color={colors.yellow} align="center">
                {attempts >= MAX_ATTEMPTS ? 'Vamos seguir — você pratica de novo na revisão.' : `Quase! Ouvimos: “${result.heard}”`}
              </AppText>
              {attempts < MAX_ATTEMPTS ? (
                <AppText variant="caption" color={colors.textMuted} align="center">
                  Tentativa {attempts} de {MAX_ATTEMPTS} · {Math.round(result.score * 100)}% de precisão
                </AppText>
              ) : null}
            </Animated.View>
          ) : result?.passed ? (
            <Animated.View entering={reduce ? undefined : FadeInUp.springify()} style={styles.statusInner}>
              <AppText variant="bodyBold" color={colors.green} align="center">
                {Math.round(result.score * 100)}% de precisão
              </AppText>
            </Animated.View>
          ) : null}
        </View>
      </View>

      {/* Indisponível / erros: mensagem clara, sem simular reconhecimento */}
      {(rec.phase === 'unavailable' || rec.phase === 'denied' || rec.phase === 'error') && !locked ? (
        <Animated.View entering={reduce ? undefined : FadeInUp.springify()} style={styles.notice}>
          <Mascot expression="sad" size={56} />
          <View style={styles.noticeText}>
            <AppText variant="bodyBold">
              {rec.phase === 'unavailable' ? 'Reconhecimento de voz indisponível' : rec.phase === 'denied' ? 'Microfone bloqueado' : 'Não deu para ouvir'}
            </AppText>
            <AppText variant="caption" color={colors.textMuted}>
              {rec.message}
            </AppText>
          </View>
        </Animated.View>
      ) : null}

      {/* Controles */}
      <View style={[styles.controls, { marginBottom: vs(14), gap: vs(compact ? 14 : 26) }]}>
        <View style={styles.tiles}>
          <IconButton size={tileSize} icon={<SpeakerIcon size={tileSize * 0.55} />} label="Repetir" onPress={repeat} disabled={locked} />
          <IconButton size={tileSize} icon={<Mascot size={tileSize * 0.7} />} label="Gramática" onPress={() => router.push({ pathname: '/grammar', params: { id: word.grammarId ?? 'greetings' } })} disabled={locked} />
          <IconButton size={tileSize} icon={<SkipIcon size={tileSize * 0.55} />} label="Pular" onPress={skip} disabled={locked} />
        </View>
        {rec.phase === 'denied' && !locked ? (
          <View style={styles.row}>
            <SecondaryButton variant="outline" title="Abrir ajustes" onPress={rec.openSettings} style={styles.flex} />
            <PrimaryButton title="Tentar de novo" tone="blue" onPress={onMic} style={styles.flex} />
          </View>
        ) : rec.phase === 'unavailable' && !locked ? (
          <PrimaryButton title="Pular este exercício" tone="blue" onPress={skip} />
        ) : (
          <MicrophoneButton state={micState} onPress={onMic} volume={rec.volume} />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  top: { flexDirection: 'row', alignItems: 'flex-end', gap: 12 },
  bubble: { flex: 1 },
  center: { flex: 1, minHeight: 120, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 8 },
  status: { marginTop: 10, alignSelf: 'stretch', alignItems: 'center', justifyContent: 'center' },
  statusInner: { alignItems: 'center', gap: 4 },
  notice: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: colors.bg2, borderRadius: 20, borderWidth: 2, borderColor: colors.border, padding: 12, marginTop: 8 },
  noticeText: { flex: 1, gap: 2 },
  controls: { marginTop: 8 },
  tiles: { flexDirection: 'row', justifyContent: 'space-around' },
  row: { flexDirection: 'row', gap: 12 },
  flex: { flex: 1 },
});
