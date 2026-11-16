import React from 'react';
import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { colors } from '@/theme';
import { CHAPTERS } from '@/data/chapters';
import { LIVE_SCENARIOS } from '@/data/live';
import { useAppStore } from '@/stores/appStore';
import { useReduceMotion } from '@/hooks/useMotion';
import { isChapterUnlocked } from '@/features/gamification/progression';
import { CharacterAvatar } from '@/components/characters';
import { LiveMicIcon, LockIcon } from '@/components/icons/Icons';
import { AppText, Pressable3D, Screen, SpeechBubble, TopBar } from '@/components/ui';

export default function LivePracticeList() {
  const completed = useAppStore((s) => s.completedLessons);
  const reduce = useReduceMotion();
  return (
    <Screen scroll>
      <TopBar title="Prática ao vivo" right={<LiveMicIcon size={36} />} />
      <SpeechBubble tail="none" float={false} style={styles.intro}>
        <AppText variant="body" color={colors.textMuted}>
          Converse com os personagens usando sua voz. Responda em inglês — dá para pedir dicas a qualquer momento.
        </AppText>
      </SpeechBubble>
      <View style={styles.list}>
        {LIVE_SCENARIOS.map((sc, i) => {
          const chapter = CHAPTERS.find((c) => c.id === sc.chapterId)!;
          const unlocked = isChapterUnlocked(chapter, completed);
          return (
            <Animated.View key={sc.id} entering={reduce ? undefined : FadeInDown.delay(i * 90).springify()}>
              <Pressable3D
                onPress={() => (unlocked ? router.push({ pathname: '/live/[id]', params: { id: sc.id } }) : undefined)}
                disabled={!unlocked}
                face={colors.bg2}
                base={colors.tileBase}
                borderColor={colors.border}
                borderWidth={2}
                radius={24}
                accessibilityLabel={`${sc.title}${unlocked ? '' : ', bloqueado'}`}
              >
                <View style={styles.card}>
                  <View style={[styles.avatar, { opacity: unlocked ? 1 : 0.35 }]}>
                    <CharacterAvatar id={sc.character} size={64} expression="happy" enterDelay={i * 120} />
                  </View>
                  <View style={styles.flex}>
                    <AppText variant="overline" color={unlocked ? colors.orange : colors.textFaint}>
                      CAPÍTULO {chapter.number}
                    </AppText>
                    <AppText variant="h2" color={unlocked ? colors.text : colors.textMuted}>
                      {sc.title}
                    </AppText>
                    <AppText variant="caption" color={colors.textMuted}>
                      {unlocked ? `${sc.description} · ${sc.turns.length} falas` : `Desbloqueie o capítulo ${chapter.number} para conversar.`}
                    </AppText>
                  </View>
                  {!unlocked ? <LockIcon size={22} /> : null}
                </View>
              </Pressable3D>
            </Animated.View>
          );
        })}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  intro: { marginTop: 8, marginBottom: 18 },
  list: { gap: 14 },
  card: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 14 },
  avatar: { width: 72, height: 110, alignItems: 'center', justifyContent: 'flex-end', overflow: 'hidden' },
  flex: { flex: 1 },
});
