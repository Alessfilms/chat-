import React, { useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, TextInput, View, useWindowDimensions, type ScrollViewInstance } from 'react-native';
import { router } from 'expo-router';
import Animated, { FadeIn, FadeInDown, useAnimatedStyle, withSpring } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '@/theme';
import { useLayout } from '@/hooks/useLayout';
import { useReduceMotion } from '@/hooks/useMotion';
import { CharacterAvatar, Mascot, type Expression } from '@/components/characters';
import { AppText, PrimaryButton, SecondaryButton, SpeechBubble } from '@/components/ui';
import { MicIcon, SparkleIcon } from '@/components/icons/Icons';
import type { CharacterId } from '@/types/content';

interface Slide {
  title: string;
  body: string;
  character: CharacterId;
  mood: Expression;
  bubble: string;
}

const SLIDES: Slide[] = [
  { title: 'Oi! Eu sou o Piu.', body: 'Vou te acompanhar enquanto você aprende inglês do jeito mais divertido.', character: 'piu', mood: 'happy', bubble: 'Hello!' },
  { title: 'Fale de verdade', body: 'Treine a pronúncia com o microfone: o app ouve você e mostra o que acertou.', character: 'lia', mood: 'neutral', bubble: 'A burger, please.' },
  { title: 'Um pouquinho por dia', body: 'Ganhe XP, mantenha sua sequência e desbloqueie capítulos e medalhas.', character: 'davi', mood: 'celebrate', bubble: 'Great job!' },
];

function Dot({ active }: { active: boolean }) {
  const style = useAnimatedStyle(() => ({ width: withSpring(active ? 26 : 10), backgroundColor: active ? colors.green : colors.surfaceHigh }));
  return <Animated.View style={[styles.dot, style]} />;
}

export default function Onboarding() {
  const { width } = useWindowDimensions();
  const { gutter, vs, usableH } = useLayout();
  const reduce = useReduceMotion();
  const [page, setPage] = useState(0);
  const [name, setName] = useState('');
  const scroller = useRef<ScrollViewInstance>(null);
  const total = SLIDES.length + 1;
  const isNameStep = page === SLIDES.length;
  const charW = Math.min(170, (usableH * 0.32) / 1.5);

  const goTo = (p: number) => {
    setPage(p);
    scroller.current?.scrollTo({ x: p * width, animated: !reduce });
  };

  const next = () => {
    if (!isNameStep) return goTo(page + 1);
    router.push({ pathname: '/language', params: { mode: 'onboarding', name: name.trim() } });
  };

  return (
    <SafeAreaView style={styles.root}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.root}>
        <ScrollView
          ref={scroller}
          horizontal
          pagingEnabled
          scrollEnabled={!isNameStep}
          showsHorizontalScrollIndicator={false}
          onMomentumScrollEnd={(e) => setPage(Math.round(e.nativeEvent.contentOffset.x / width))}
          keyboardShouldPersistTaps="handled"
        >
          {SLIDES.map((slide, i) => (
            <View key={slide.title} style={[styles.page, { width, paddingHorizontal: gutter }]}>
              <View style={styles.stage}>
                {page === i ? (
                  <>
                    <Animated.View entering={reduce ? undefined : FadeIn.delay(200)}>
                      <SpeechBubble tail="bottom" text={slide.bubble} style={{ marginBottom: 14 }} />
                    </Animated.View>
                    <CharacterAvatar id={slide.character} size={slide.character === 'piu' ? charW * 1.2 : charW} expression={slide.mood} talking={slide.mood === 'neutral'} />
                  </>
                ) : null}
              </View>
              <AppText variant="h1" align="center">
                {slide.title}
              </AppText>
              <AppText variant="body" color={colors.textMuted} align="center" style={{ marginTop: vs(10) }}>
                {slide.body}
              </AppText>
              {i === 1 ? (
                <View style={styles.pill}>
                  <MicIcon size={18} color={colors.blue} />
                  <AppText variant="caption" color={colors.blue}>
                    Reconhecimento de voz no aparelho
                  </AppText>
                </View>
              ) : null}
            </View>
          ))}
          <View style={[styles.page, { width, paddingHorizontal: gutter }]}>
            <View style={styles.stage}>
              {isNameStep ? <Mascot size={charW * 1.1} expression="surprised" /> : null}
            </View>
            <AppText variant="h1" align="center">
              Como posso te chamar?
            </AppText>
            <Animated.View entering={reduce ? undefined : FadeInDown} style={styles.inputWrap}>
              <TextInput
                value={name}
                onChangeText={setName}
                placeholder="Seu nome"
                placeholderTextColor={colors.textFaint}
                style={styles.input}
                maxLength={24}
                autoCapitalize="words"
                returnKeyType="done"
                onSubmitEditing={next}
                accessibilityLabel="Seu nome"
              />
            </Animated.View>
            <View style={styles.pill}>
              <SparkleIcon size={16} />
              <AppText variant="caption" color={colors.textMuted}>
                Usamos seu nome nas conversas da Prática ao Vivo.
              </AppText>
            </View>
          </View>
        </ScrollView>

        <View style={[styles.footer, { paddingHorizontal: gutter }]}>
          <View style={styles.dots}>
            {Array.from({ length: total }, (_, i) => (
              <Dot key={i} active={i === page} />
            ))}
          </View>
          <PrimaryButton title={isNameStep ? 'Continuar' : page === 0 ? 'Vamos lá!' : 'Próximo'} onPress={next} disabled={isNameStep && name.trim().length < 2} testID="onboarding-next" />
          {page > 0 ? (
            <SecondaryButton variant="outline" title="Voltar" onPress={() => goTo(page - 1)} />
          ) : null}
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  page: { flex: 1, justifyContent: 'center', paddingBottom: 20 },
  stage: { flex: 1, alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 26, minHeight: 200 },
  pill: { flexDirection: 'row', alignItems: 'center', gap: 8, alignSelf: 'center', marginTop: 18, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, backgroundColor: colors.bg2 },
  inputWrap: { marginTop: 20 },
  input: {
    backgroundColor: colors.bg2,
    borderColor: colors.border,
    borderWidth: 2,
    borderRadius: 20,
    paddingHorizontal: 20,
    paddingVertical: 16,
    color: colors.text,
    fontFamily: 'Fredoka_600SemiBold',
    fontSize: 22,
    textAlign: 'center',
  },
  footer: { gap: 12, paddingBottom: 12, width: '100%', maxWidth: 520, alignSelf: 'center' },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 8, marginBottom: 8 },
  dot: { height: 10, borderRadius: 5 },
});
