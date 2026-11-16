import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import Animated, { FadeInDown, cancelAnimation, useAnimatedStyle, useSharedValue, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { colors, tones } from '@/theme';
import { CHAPTERS } from '@/data/chapters';
import { useAppStore } from '@/stores/appStore';
import { useLayout } from '@/hooks/useLayout';
import { useReduceMotion } from '@/hooks/useMotion';
import { chapterProgress, isChapterUnlocked, lessonStatus, type LessonStatus } from '@/features/gamification/progression';
import { feedback } from '@/services/feedback';
import type { Chapter, Lesson } from '@/types/content';
import { CharacterAvatar, Mascot } from '@/components/characters';
import { CheckIcon, LockIcon, StarIcon } from '@/components/icons/Icons';
import { AppText, LessonCard, PrimaryButton, ProgressBar, Pressable3D, Segmented, Sheet } from '@/components/ui';

const OFFSETS = [0, 0.55, 0.8, 0.55, 0, -0.55, -0.8, -0.55];

function LessonNode({ lesson, status, stars, tone, index, onPress }: { lesson: Lesson; status: LessonStatus; stars: number; tone: Chapter['accent']; index: number; onPress: () => void }) {
  const reduce = useReduceMotion();
  const t = tones[tone];
  const pulse = useSharedValue(0);
  useEffect(() => {
    if (status !== 'current' || reduce) return;
    pulse.set(withRepeat(withTiming(1, { duration: 1300 }), -1));
    return () => cancelAnimation(pulse);
  }, [pulse, reduce, status]);
  const ring = useAnimatedStyle(() => ({ opacity: (1 - pulse.value) * 0.6, transform: [{ scale: 1 + pulse.value * 0.45 }] }));
  const size = 76;
  const face = status === 'locked' ? colors.surface : t.face;
  const base = status === 'locked' ? colors.tileBase : t.base;
  return (
    <View style={styles.nodeWrap}>
      {status === 'current' ? <Animated.View pointerEvents="none" style={[styles.ring, { width: size, height: size, borderRadius: size / 2, borderColor: t.face }, ring]} /> : null}
      <Pressable3D onPress={onPress} face={face} base={base} radius={size / 2} depth={7} accessibilityLabel={`Lição ${index + 1}, ${lesson.title}`}>
        <View style={[styles.node, { width: size, height: size }]}>
          {status === 'locked' ? <LockIcon size={28} color="#4A525A" /> : status === 'completed' ? <CheckIcon size={34} /> : <StarIcon size={36} color="#FFFFFF" />}
        </View>
      </Pressable3D>
      {status === 'completed' ? (
        <View style={styles.nodeStars}>
          {[1, 2, 3].map((n) => (
            <StarIcon key={n} size={14} muted={n > stars} />
          ))}
        </View>
      ) : null}
    </View>
  );
}

export default function MapScreen() {
  const { gutter, contentW } = useLayout();
  const reduce = useReduceMotion();
  const completed = useAppStore((s) => s.completedLessons);
  const [view, setView] = useState<'path' | 'list'>('path');
  const [selected, setSelected] = useState<Lesson | null>(null);
  const shake = useSharedValue(0);
  const shakeStyle = useAnimatedStyle(() => ({ transform: [{ translateX: shake.value }] }));
  const amp = Math.min(90, (contentW - gutter * 2) * 0.22);

  const openLesson = (lesson: Lesson) => {
    const status = lessonStatus(lesson, completed);
    if (status === 'locked') {
      feedback.wrong();
      if (!reduce) shake.set(withSequence(withTiming(-8, { duration: 50 }), withTiming(8, { duration: 60 }), withTiming(0, { duration: 60 })));
    } else {
      feedback.select();
    }
    setSelected(lesson);
  };

  const selectedStatus = selected ? lessonStatus(selected, completed) : null;
  const selectedChapter = selected ? CHAPTERS.find((c) => c.id === selected.chapterId) : null;

  return (
    <SafeAreaView edges={['top']} style={styles.root}>
      <View style={[styles.header, { paddingHorizontal: gutter }]}>
        <AppText variant="h1" accessibilityRole="header">
          Sua trilha
        </AppText>
        <View style={styles.segment}>
          <Segmented value={view} onChange={setView} options={[{ value: 'path', label: 'Trilha' }, { value: 'list', label: 'Lista' }]} />
        </View>
      </View>
      <ScrollView contentContainerStyle={[styles.scroll, { paddingHorizontal: gutter }]} showsVerticalScrollIndicator={false}>
        {CHAPTERS.map((chapter, ci) => {
          const unlocked = isChapterUnlocked(chapter, completed);
          const prog = chapterProgress(chapter, completed);
          const t = tones[chapter.accent];
          return (
            <Animated.View key={chapter.id} entering={reduce ? undefined : FadeInDown.delay(ci * 100).springify()} style={styles.chapter}>
              <View style={[styles.chapterCard, { backgroundColor: unlocked ? t.soft : colors.bg2, borderColor: unlocked ? t.base : colors.border }]}>
                <View style={styles.flex}>
                  <AppText variant="overline" color={unlocked ? t.face : colors.textFaint}>
                    CAPÍTULO {chapter.number}
                  </AppText>
                  <AppText variant="h2" color={unlocked ? colors.text : colors.textMuted}>
                    {chapter.title}
                  </AppText>
                  <AppText variant="caption" color={colors.textMuted}>
                    {unlocked ? `${prog.done}/${prog.total} lições · ${chapter.description}` : 'Complete o capítulo anterior para desbloquear.'}
                  </AppText>
                  {unlocked ? <ProgressBar progress={prog.ratio} height={10} color={t.face} style={styles.chapterBar} /> : null}
                </View>
                <View style={{ opacity: unlocked ? 1 : 0.35 }}>
                  <CharacterAvatar id={chapter.character} size={52} expression={prog.remaining === 0 ? 'happy' : 'neutral'} />
                </View>
              </View>

              {view === 'path' ? (
                <View style={styles.path}>
                  {chapter.lessons.map((lesson, i) => {
                    const status = lessonStatus(lesson, completed);
                    const offset = OFFSETS[i % OFFSETS.length] * amp;
                    const nextOffset = OFFSETS[(i + 1) % OFFSETS.length] * amp;
                    return (
                      <View key={lesson.id} style={styles.step}>
                        {i < chapter.lessons.length - 1 ? (
                          <Svg width={amp * 2 + 80} height={150} style={[styles.connector, { marginLeft: -(amp + 40) }]} pointerEvents="none">
                            <Path
                              d={`M${amp + 40 + offset} 44 C${amp + 40 + offset} 96 ${amp + 40 + nextOffset} 96 ${amp + 40 + nextOffset} 148`}
                              stroke={status === 'completed' ? t.base : colors.border}
                              strokeWidth={8}
                              strokeDasharray="2 14"
                              strokeLinecap="round"
                              fill="none"
                            />
                          </Svg>
                        ) : null}
                        <Animated.View style={[{ transform: [{ translateX: offset }] }, selected?.id === lesson.id ? shakeStyle : undefined]}>
                          <LessonNode lesson={lesson} status={status} stars={completed[lesson.id]?.stars ?? 0} tone={chapter.accent} index={i} onPress={() => openLesson(lesson)} />
                        </Animated.View>
                      </View>
                    );
                  })}
                </View>
              ) : (
                <View style={styles.list}>
                  {chapter.lessons.map((lesson, i) => (
                    <LessonCard
                      key={lesson.id}
                      lesson={lesson}
                      index={i}
                      status={lessonStatus(lesson, completed)}
                      stars={completed[lesson.id]?.stars}
                      tone={chapter.accent}
                      onPress={() => openLesson(lesson)}
                    />
                  ))}
                </View>
              )}
            </Animated.View>
          );
        })}
        <View style={styles.end}>
          <Mascot size={90} expression="happy" />
          <AppText variant="caption" color={colors.textMuted} align="center">
            Novos capítulos chegam em breve!
          </AppText>
        </View>
      </ScrollView>

      <Sheet visible={!!selected} onClose={() => setSelected(null)}>
        {selected && selectedChapter ? (
          <>
            <AppText variant="overline" color={tones[selectedChapter.accent].face}>
              CAPÍTULO {selectedChapter.number} · LIÇÃO {selectedChapter.lessons.indexOf(selected) + 1}
            </AppText>
            <AppText variant="h1">{selected.title}</AppText>
            <AppText variant="body" color={colors.textMuted}>
              {selected.subtitle} · {selected.items.length} itens novos
            </AppText>
            {selectedStatus === 'locked' ? (
              <View style={styles.lockedNote}>
                <LockIcon size={22} />
                <AppText variant="body" color={colors.textMuted} style={styles.flex}>
                  Conclua as lições anteriores para desbloquear esta.
                </AppText>
              </View>
            ) : (
              <PrimaryButton
                title={selectedStatus === 'completed' ? 'Praticar de novo (+XP)' : 'Começar lição'}
                tone={selectedStatus === 'completed' ? 'blue' : 'green'}
                onPress={() => {
                  const id = selected.id;
                  setSelected(null);
                  router.push({ pathname: '/lesson/[id]', params: { id } });
                }}
              />
            )}
          </>
        ) : null}
      </Sheet>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  header: { paddingTop: 12, gap: 12, width: '100%', maxWidth: 520, alignSelf: 'center' },
  segment: { width: 220 },
  scroll: { paddingTop: 16, paddingBottom: 40, width: '100%', maxWidth: 520, alignSelf: 'center' },
  chapter: { marginBottom: 28 },
  chapterCard: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16, borderRadius: 24, borderWidth: 2 },
  chapterBar: { marginTop: 10 },
  flex: { flex: 1 },
  path: { alignItems: 'center', paddingTop: 24 },
  step: { height: 110, alignItems: 'center', alignSelf: 'stretch' },
  connector: { position: 'absolute', top: 0, left: '50%' },
  nodeWrap: { alignItems: 'center' },
  node: { alignItems: 'center', justifyContent: 'center' },
  ring: { position: 'absolute', top: 0, borderWidth: 4 },
  nodeStars: { flexDirection: 'row', position: 'absolute', bottom: -18 },
  list: { gap: 12, marginTop: 16 },
  end: { alignItems: 'center', gap: 8, marginTop: 8 },
  lockedNote: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 18, backgroundColor: colors.bg },
});
