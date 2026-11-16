import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ScrollView, StyleSheet, View, type ScrollViewInstance } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import Animated, { FadeInDown, FadeInUp, LinearTransition } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '@/theme';
import { getScenario } from '@/data/live';
import { useAppStore } from '@/stores/appStore';
import { useLayout } from '@/hooks/useLayout';
import { useReduceMotion } from '@/hooks/useMotion';
import { useSpeechRecognition } from '@/hooks/useSpeechRecognition';
import { speak, stopSpeaking } from '@/services/tts';
import { feedback } from '@/services/feedback';
import { bestReplyMatch } from '@/features/pronunciation/compare';
import { CharacterAvatar, type Expression } from '@/components/characters';
import { CloseIcon, SparkleIcon, SpeakerIcon } from '@/components/icons/Icons';
import { AppText, MicrophoneButton, PrimaryButton, Pressable3D, ProgressBar, SecondaryButton, type MicState } from '@/components/ui';

interface Message {
  from: 'bot' | 'me';
  text: string;
  pt?: string;
  score?: number;
  typed?: boolean;
}

/** Conversa roteirizada: o personagem fala (TTS) e o usuário responde pela voz. */
export default function LiveConversation() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const scenario = getScenario(String(id));
  const name = useAppStore((s) => s.name) || 'Alex';
  const strictness = useAppStore((s) => s.settings.strictness);
  const recordOutcome = useAppStore((s) => s.recordOutcome);
  const { gutter, vs } = useLayout();
  const reduce = useReduceMotion();
  const scroll = useRef<ScrollViewInstance>(null);
  const [startedAt] = useState(() => Date.now());
  const [turn, setTurn] = useState(0);
  const [messages, setMessages] = useState<Message[]>(() => {
    const first = scenario?.turns[0];
    return first ? [{ from: 'bot', text: first.line, pt: first.linePt }] : [];
  });
  const [hint, setHint] = useState(false);
  const [talking, setTalking] = useState(false);
  const [mood, setMood] = useState<Expression>('happy');
  const [missFeedback, setMissFeedback] = useState<string | null>(null);
  const [tapMode, setTapMode] = useState(false);
  const [firstTry, setFirstTry] = useState(0);
  const missedThisTurn = useRef(false);
  const [done, setDone] = useState(false);

  const current = scenario?.turns[turn];
  const replies = useMemo(() => (current ? current.replies.map((r) => r.replace('{name}', name)) : []), [current, name]);

  const say = (text: string, onDone?: () => void) => {
    setTalking(true);
    void speak(text, {
      onDone: () => {
        setTalking(false);
        onDone?.();
      },
    });
  };

  // Personagem fala a cada novo turno (o TTS é um sistema externo).
  useEffect(() => {
    if (!current) return;
    const t = setTimeout(() => say(current.line), 350);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [turn]);

  const goToTurn = (next: number) => {
    const t = scenario?.turns[next];
    if (!t) return;
    setMessages((m) => [...m, { from: 'bot', text: t.line, pt: t.linePt }]);
    setHint(false);
    setMissFeedback(null);
    missedThisTurn.current = false;
    setTurn(next);
  };

  useEffect(() => () => void stopSpeaking(), []);

  useEffect(() => {
    const t = setTimeout(() => scroll.current?.scrollToEnd({ animated: !reduce }), 80);
    return () => clearTimeout(t);
  }, [messages, reduce]);

  const accept = (text: string, score?: number, typed?: boolean) => {
    setMessages((m) => [...m, { from: 'me', text, score, typed }]);
    feedback.correct();
    setMood('happy');
    if (!missedThisTurn.current) setFirstTry((n) => n + 1);
    if (!scenario) return;
    if (turn + 1 < scenario.turns.length) {
      setTimeout(() => goToTurn(turn + 1), 700);
    } else {
      setTimeout(() => {
        setMessages((m) => [...m, { from: 'bot', text: scenario.farewell }]);
        setMood('celebrate');
        say(scenario.farewell, () => setDone(true));
      }, 700);
    }
  };

  // Avalia a fala do usuário contra as respostas aceitas do turno.
  const evaluate = (alternatives: string[]) => {
    if (!current) return;
    const best = bestReplyMatch(replies, alternatives, strictness);
    if (best.result.passed) {
      accept(alternatives[0] ?? best.reply, best.result.score);
    } else {
      missedThisTurn.current = true;
      feedback.wrong();
      setMood('surprised');
      setMissFeedback(`Ouvimos “${best.result.heard}”. Tente algo como: “${best.reply}”`);
      setHint(true);
    }
  };
  const rec = useSpeechRecognition({ onFinal: evaluate });

  if (!scenario) {
    return (
      <SafeAreaView style={[styles.root, styles.center]}>
        <AppText variant="h2">Conversa não encontrada</AppText>
        <PrimaryButton title="Voltar" onPress={() => router.back()} />
      </SafeAreaView>
    );
  }

  const finish = () => {
    recordOutcome({
      lessonId: scenario.id,
      kind: 'live',
      correctFirstTry: firstTry,
      total: scenario.turns.length,
      mistakes: scenario.turns.length - firstTry,
      durationMs: Date.now() - startedAt,
      pronunciationsPassed: tapMode ? 0 : scenario.turns.length,
      itemResults: [],
    });
    router.replace('/lesson/result');
  };

  const micState: MicState = done || talking ? 'disabled' : rec.phase === 'listening' ? 'listening' : rec.phase === 'requesting' || rec.phase === 'processing' ? 'processing' : 'idle';
  const unavailable = rec.phase === 'unavailable';

  return (
    <SafeAreaView style={styles.root}>
      <View style={[styles.body, { paddingHorizontal: gutter }]}>
        <View style={styles.header}>
          <Pressable3D onPress={() => router.back()} face={colors.bg2} base={colors.tileBase} radius={16} depth={3} accessibilityLabel="Sair da conversa">
            <View style={styles.close}>
              <CloseIcon size={20} />
            </View>
          </Pressable3D>
          <ProgressBar progress={(turn + (done ? 1 : 0)) / scenario.turns.length} height={16} color={colors.orange} style={styles.flex} />
        </View>

        <View style={[styles.stage, { height: vs(170) }]}>
          <CharacterAvatar id={scenario.character} size={vs(108)} expression={talking ? 'neutral' : mood} talking={talking} />
          <View style={styles.nameTag}>
            <AppText variant="bodyBold">{scenario.characterName}</AppText>
          </View>
        </View>

        <ScrollView ref={scroll} style={styles.chat} contentContainerStyle={styles.chatContent} showsVerticalScrollIndicator={false}>
          {messages.map((m, i) => (
            <Animated.View key={i} entering={reduce ? undefined : FadeInUp.springify().damping(16)} layout={reduce ? undefined : LinearTransition} style={[styles.msg, m.from === 'me' ? styles.me : styles.bot]}>
              <AppText variant="title" color={m.from === 'me' ? colors.bg : colors.text}>
                {m.text}
              </AppText>
              {m.from === 'bot' && m.pt ? (
                <AppText variant="caption" color={colors.textMuted}>
                  {m.pt}
                </AppText>
              ) : null}
              {m.from === 'me' ? (
                <AppText variant="caption" color="#2A4A0A">
                  {m.typed ? 'resposta tocada' : `pronúncia ${Math.round((m.score ?? 0) * 100)}%`}
                </AppText>
              ) : (
                <SpeakerHint onPress={() => say(m.text)} />
              )}
            </Animated.View>
          ))}
        </ScrollView>

        {!done && current ? (
          <View style={styles.bottom}>
            {missFeedback ? (
              <Animated.View entering={reduce ? undefined : FadeInDown} style={styles.miss}>
                <AppText variant="caption" color={colors.yellow}>
                  {missFeedback}
                </AppText>
              </Animated.View>
            ) : null}
            {hint || tapMode ? (
              <Animated.View entering={reduce ? undefined : FadeInDown} style={styles.hints}>
                <AppText variant="caption" color={colors.textMuted}>
                  {current.hintPt} {tapMode ? 'Toque numa resposta:' : 'Você pode dizer:'}
                </AppText>
                {replies.map((r) =>
                  tapMode ? (
                    <SecondaryButton key={r} variant="outline" title={r} onPress={() => accept(r, undefined, true)} disabled={talking} />
                  ) : (
                    <View key={r} style={styles.hintRow}>
                      <SparkleIcon size={14} />
                      <AppText variant="bodyBold" color={colors.orange}>
                        {r}
                      </AppText>
                    </View>
                  ),
                )}
              </Animated.View>
            ) : null}

            {unavailable ? (
              <View style={styles.unavailable}>
                <AppText variant="caption" color={colors.textMuted}>
                  {rec.message}
                </AppText>
                {!tapMode ? <PrimaryButton title="Responder tocando nas opções" tone="orange" onPress={() => setTapMode(true)} /> : null}
              </View>
            ) : (
              <View style={styles.controls}>
                {!hint ? <SecondaryButton variant="outline" title="Dica" onPress={() => setHint(true)} style={styles.hintBtn} /> : null}
                <MicrophoneButton state={micState} volume={rec.volume} onPress={() => (rec.phase === 'listening' ? rec.stop() : void rec.start())} style={styles.flex} />
              </View>
            )}
            {rec.phase === 'denied' || rec.phase === 'error' ? (
              <AppText variant="caption" color={colors.red} align="center">
                {rec.message}
              </AppText>
            ) : null}
          </View>
        ) : null}

        {done ? <PrimaryButton title="Ver resultado" onPress={finish} style={styles.finish} testID="live-finish" /> : null}
      </View>
    </SafeAreaView>
  );
}

function SpeakerHint({ onPress }: { onPress: () => void }) {
  return (
    <AppText variant="caption" color={colors.blue} onPress={onPress} accessibilityRole="button" style={{ marginTop: 4 }}>
      <SpeakerIcon size={14} /> ouvir de novo
    </AppText>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  center: { alignItems: 'center', justifyContent: 'center', gap: 16 },
  body: { flex: 1, width: '100%', maxWidth: 560, alignSelf: 'center' },
  header: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingTop: 12 },
  close: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  flex: { flex: 1 },
  stage: { alignItems: 'center', justifyContent: 'flex-end' },
  nameTag: { position: 'absolute', bottom: 0, right: '22%', backgroundColor: colors.surface, paddingHorizontal: 12, paddingVertical: 4, borderRadius: 12 },
  chat: { flex: 1, marginTop: 10 },
  chatContent: { gap: 10, paddingBottom: 12 },
  msg: { maxWidth: '86%', padding: 14, borderRadius: 20, gap: 2 },
  bot: { alignSelf: 'flex-start', backgroundColor: colors.bg2, borderWidth: 2, borderColor: colors.border, borderTopLeftRadius: 6 },
  me: { alignSelf: 'flex-end', backgroundColor: colors.green, borderTopRightRadius: 6 },
  bottom: { gap: 10, paddingBottom: 12 },
  miss: { padding: 12, borderRadius: 16, backgroundColor: '#2B2610' },
  hints: { gap: 8, padding: 14, borderRadius: 18, backgroundColor: colors.bg2, borderWidth: 2, borderColor: colors.border },
  hintRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  unavailable: { gap: 10 },
  controls: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  hintBtn: { width: 96 },
  finish: { marginBottom: 12 },
});
