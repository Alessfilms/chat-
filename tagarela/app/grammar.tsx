import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { colors } from '@/theme';
import { GRAMMAR } from '@/data/grammar';
import { useReduceMotion } from '@/hooks/useMotion';
import { useTts } from '@/hooks/useTts';
import { Mascot } from '@/components/characters';
import { SparkleIcon } from '@/components/icons/Icons';
import { AppText, AudioButton, PrimaryButton, Screen, SpeechBubble, TopBar } from '@/components/ui';

/** Explicação gramatical curta, aberta pelo botão "Gramática" dos exercícios. */
export default function GrammarScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const topic = GRAMMAR[id ?? ''] ?? GRAMMAR.greetings;
  const reduce = useReduceMotion();
  const tts = useTts();
  const [playing, setPlaying] = useState<number | null>(null);
  const enter = (i: number) => (reduce ? undefined : FadeInDown.delay(i * 70).springify());

  return (
    <Screen scroll>
      <TopBar title="Dica do Piu" />
      <View style={styles.hero}>
        <Mascot size={96} expression="happy" talking={tts.speaking !== false} />
        <SpeechBubble style={styles.flex} tag="GRAMÁTICA" tagColor={colors.blue}>
          <AppText variant="title">{topic.title}</AppText>
          <AppText variant="body" color="#D5D8DC">
            {topic.summary}
          </AppText>
        </SpeechBubble>
      </View>

      <View style={styles.points}>
        {topic.points.map((p, i) => (
          <Animated.View key={p} entering={enter(i)} style={styles.point}>
            <View style={styles.bullet} />
            <AppText variant="body" style={styles.flex}>
              {p}
            </AppText>
          </Animated.View>
        ))}
      </View>

      <AppText variant="h2" style={styles.section}>
        Exemplos
      </AppText>
      <View style={styles.examples}>
        {topic.examples.map((ex, i) => (
          <Animated.View key={ex.en} entering={enter(i + 2)} style={styles.example}>
            <AudioButton
              size={48}
              playing={playing === i && tts.speaking !== false}
              onPress={() => {
                setPlaying(i);
                tts.say(ex.en);
              }}
            />
            <View style={styles.flex}>
              <AppText variant="title" color={colors.orange}>
                {ex.en}
              </AppText>
              <AppText variant="caption" color={colors.textMuted}>
                {ex.pt}
              </AppText>
            </View>
          </Animated.View>
        ))}
      </View>

      {topic.tip ? (
        <View style={styles.tip}>
          <SparkleIcon size={22} />
          <AppText variant="body" style={styles.flex}>
            {topic.tip}
          </AppText>
        </View>
      ) : null}

      <PrimaryButton title="Entendi!" onPress={() => router.back()} style={styles.cta} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { flexDirection: 'row', alignItems: 'center', gap: 14, marginTop: 8 },
  flex: { flex: 1 },
  points: { marginTop: 20, gap: 10 },
  point: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  bullet: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.green },
  section: { marginTop: 24, marginBottom: 12 },
  examples: { gap: 10 },
  example: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: 20, backgroundColor: colors.bg2, borderWidth: 2, borderColor: colors.border },
  tip: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 20, backgroundColor: '#2B2610', marginTop: 18 },
  cta: { marginTop: 24 },
});
