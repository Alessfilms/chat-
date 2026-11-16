import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import Animated, { Easing, FadeInUp, ZoomIn, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { colors } from '@/theme';
import { CHAPTERS, getChapter } from '@/data/chapters';
import { useLayout } from '@/hooks/useLayout';
import { useReduceMotion } from '@/hooks/useMotion';
import { feedback } from '@/services/feedback';
import { CharacterAvatar } from '@/components/characters';
import { TrophyIcon } from '@/components/icons/Icons';
import { AppText, Confetti, PrimaryButton } from '@/components/ui';

/** Celebração de capítulo concluído: troféu com raios girando + elenco comemorando. */
export default function ChapterComplete() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const chapter = getChapter(String(id)) ?? CHAPTERS[0];
  const next = CHAPTERS[CHAPTERS.findIndex((c) => c.id === chapter.id) + 1];
  const { vs, gutter } = useLayout();
  const reduce = useReduceMotion();
  const spin = useSharedValue(0);

  useEffect(() => {
    feedback.unlock();
    if (!reduce) spin.set(withRepeat(withTiming(360, { duration: 14000, easing: Easing.linear }), -1));
  }, [reduce, spin]);
  const rays = useAnimatedStyle(() => ({ transform: [{ rotate: `${spin.value}deg` }] }));

  return (
    <SafeAreaView style={styles.root}>
      <View style={[styles.content, { paddingHorizontal: gutter }]}>
        <View style={styles.trophyWrap}>
          <Animated.View style={[styles.rays, rays]}>
            <Svg width={300} height={300} viewBox="0 0 300 300">
              {Array.from({ length: 12 }, (_, i) => (
                <Path key={i} d="M150 150 L140 0 L160 0 Z" fill={colors.yellow} opacity={0.12} rotation={i * 30} origin="150, 150" />
              ))}
            </Svg>
          </Animated.View>
          <Animated.View entering={reduce ? undefined : ZoomIn.springify().damping(8)}>
            <TrophyIcon size={140} />
          </Animated.View>
        </View>
        <Animated.View entering={reduce ? undefined : FadeInUp.delay(300).springify()}>
          <AppText variant="overline" color={colors.yellow} align="center">
            CAPÍTULO {chapter.number} CONCLUÍDO
          </AppText>
          <AppText variant="display" align="center" style={{ marginTop: vs(8) }}>
            {chapter.titleLines[0]}
            {'\n'}
            {chapter.titleLines[1]}
          </AppText>
          <AppText variant="body" color={colors.textMuted} align="center" style={{ marginTop: vs(10) }}>
            {next ? `Próximo: ${next.title}. ${next.description}` : 'Você completou todos os capítulos disponíveis!'}
          </AppText>
        </Animated.View>
        <View style={styles.cast}>
          <CharacterAvatar id={chapter.character} size={vs(96)} expression="celebrate" enterDelay={400} />
          <CharacterAvatar id="piu" size={vs(80)} expression="celebrate" enterDelay={550} />
          {next ? <CharacterAvatar id={next.character} size={vs(96)} expression="happy" enterDelay={700} /> : null}
        </View>
        <PrimaryButton title={next ? 'Começar próximo capítulo' : 'Voltar ao início'} onPress={() => router.replace('/home')} style={styles.cta} />
      </View>
      <Confetti count={70} seed={chapter.number} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  content: { flex: 1, justifyContent: 'center', width: '100%', maxWidth: 520, alignSelf: 'center' },
  trophyWrap: { alignItems: 'center', justifyContent: 'center', height: 220 },
  rays: { position: 'absolute' },
  cast: { flexDirection: 'row', justifyContent: 'center', alignItems: 'flex-end', marginTop: 24 },
  cta: { marginTop: 28 },
});
