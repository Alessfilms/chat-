import React, { useMemo, useState } from 'react';
import { FlatList, StyleSheet, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '@/theme';
import { WORDS } from '@/data/words';
import { useAppStore } from '@/stores/appStore';
import { useLayout } from '@/hooks/useLayout';
import { useReduceMotion } from '@/hooks/useMotion';
import { useToday } from '@/hooks/useToday';
import { useTts } from '@/hooks/useTts';
import { isDue } from '@/features/review/scheduler';
import { normalizeText } from '@/features/text';
import { Mascot } from '@/components/characters';
import { SearchIcon } from '@/components/icons/Icons';
import { WordIllustration } from '@/components/lessons/WordIllustration';
import { AppText, AudioButton, PrimaryButton, Segmented } from '@/components/ui';

type Filter = 'all' | 'word' | 'phrase' | 'due';

function Strength({ value }: { value: number }) {
  return (
    <View style={styles.strength} accessibilityLabel={`Memória ${value} de 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <View key={n} style={[styles.bar, { height: 4 + n * 2, backgroundColor: n <= value ? (value >= 4 ? colors.green : value >= 2 ? colors.yellow : colors.orange) : colors.surfaceHigh }]} />
      ))}
    </View>
  );
}

export default function WordsScreen() {
  const { gutter } = useLayout();
  const reduce = useReduceMotion();
  const today = useToday();
  const learned = useAppStore((s) => s.learnedWords);
  const tts = useTts();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [playing, setPlaying] = useState<string | null>(null);

  const entries = useMemo(() => {
    const q = normalizeText(query);
    return Object.entries(learned)
      .map(([id, record]) => ({ id, record, word: WORDS[id] }))
      .filter((e) => !!e.word)
      .filter((e) => (filter === 'all' ? true : filter === 'due' ? isDue(e.record, today) : e.word.kind === filter))
      .filter((e) => !q || normalizeText(e.word.en).includes(q) || normalizeText(e.word.pt).includes(q))
      .sort((a, b) => b.record.learnedAt.localeCompare(a.record.learnedAt));
  }, [filter, learned, query, today]);

  const total = Object.keys(learned).length;
  const due = Object.values(learned).filter((r) => isDue(r, today)).length;

  if (total === 0) {
    return (
      <SafeAreaView edges={['top']} style={[styles.root, styles.empty, { paddingHorizontal: gutter }]}>
        <Mascot size={150} expression="surprised" />
        <AppText variant="h2" align="center">
          Seu caderno está vazio
        </AppText>
        <AppText variant="body" color={colors.textMuted} align="center">
          As palavras e frases das lições aparecem aqui para você revisar quando quiser.
        </AppText>
        <PrimaryButton title="Fazer a primeira lição" onPress={() => router.push({ pathname: '/lesson/[id]', params: { id: 'c1-l1' } })} style={styles.stretch} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView edges={['top']} style={styles.root}>
      <FlatList
        data={entries}
        keyExtractor={(e) => e.id}
        contentContainerStyle={[styles.list, { paddingHorizontal: gutter }]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View style={styles.header}>
            <AppText variant="h1" accessibilityRole="header">
              Minhas palavras
            </AppText>
            <AppText variant="body" color={colors.textMuted}>
              {total} {total === 1 ? 'item aprendido' : 'itens aprendidos'} · {due} para revisar
            </AppText>
            <PrimaryButton
              title={due > 0 ? `Revisar ${Math.min(due, 8)} agora` : 'Praticar vocabulário'}
              tone="orange"
              onPress={() => router.push({ pathname: '/lesson/[id]', params: { id: 'review' } })}
              style={styles.review}
            />
            <View style={styles.search}>
              <SearchIcon />
              <TextInput
                value={query}
                onChangeText={setQuery}
                placeholder="Buscar em inglês ou português"
                placeholderTextColor={colors.textFaint}
                style={styles.input}
                accessibilityLabel="Buscar palavras"
              />
            </View>
            <Segmented<Filter>
              value={filter}
              onChange={setFilter}
              options={[
                { value: 'all', label: 'Todas' },
                { value: 'word', label: 'Palavras' },
                { value: 'phrase', label: 'Frases' },
                { value: 'due', label: 'Revisar' },
              ]}
            />
          </View>
        }
        ListEmptyComponent={
          <AppText variant="body" color={colors.textMuted} align="center" style={styles.noResults}>
            Nada encontrado com esse filtro.
          </AppText>
        }
        renderItem={({ item, index }) => (
          <Animated.View entering={reduce ? undefined : FadeInDown.delay(Math.min(index, 10) * 40)} style={styles.row}>
            <View style={styles.thumb}>
              <WordIllustration id={item.word.illustration} size={44} />
            </View>
            <View style={styles.flex}>
              <AppText variant="title">{item.word.en}</AppText>
              <AppText variant="caption" color={colors.textMuted}>
                {item.word.pt}
              </AppText>
            </View>
            <Strength value={item.record.strength} />
            <AudioButton
              size={46}
              playing={playing === item.id && tts.speaking !== false}
              onPress={() => {
                setPlaying(item.id);
                tts.say(item.word.en);
              }}
              accessibilityLabel={`Ouvir ${item.word.en}`}
            />
          </Animated.View>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  empty: { alignItems: 'center', justifyContent: 'center', gap: 14 },
  stretch: { alignSelf: 'stretch', marginTop: 8 },
  list: { paddingBottom: 40, width: '100%', maxWidth: 560, alignSelf: 'center' },
  header: { paddingTop: 12, gap: 8, marginBottom: 14 },
  review: { marginVertical: 8 },
  search: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: colors.bg2, borderRadius: 16, borderWidth: 2, borderColor: colors.border, paddingHorizontal: 14, marginBottom: 6 },
  input: { flex: 1, color: colors.text, fontFamily: 'Fredoka_500Medium', fontSize: 16, paddingVertical: 12 },
  noResults: { marginTop: 24 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, marginBottom: 10, borderRadius: 20, backgroundColor: colors.bg2, borderWidth: 2, borderColor: colors.border },
  thumb: { width: 56, height: 56, borderRadius: 16, backgroundColor: colors.bg, alignItems: 'center', justifyContent: 'center' },
  flex: { flex: 1 },
  strength: { flexDirection: 'row', alignItems: 'flex-end', gap: 2, marginRight: 4 },
  bar: { width: 5, borderRadius: 2 },
});
