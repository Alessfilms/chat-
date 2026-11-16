import React from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeIn, SlideInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '@/theme';
import { CheckIcon, CloseIcon, SkipIcon } from '@/components/icons/Icons';
import { useReduceMotion } from '@/hooks/useMotion';
import { AppText, PrimaryButton } from '@/components/ui';

const PRAISE = ['Muito bem!', 'Mandou bem!', 'Perfeito!', 'Isso aí!', 'Excelente!'];

export function FeedbackSheet({ correct, skipped, correctText, onContinue, seed = 0 }: { correct: boolean; skipped: boolean; correctText?: string; onContinue: () => void; seed?: number }) {
  const insets = useSafeAreaInsets();
  const reduce = useReduceMotion();
  const tone = correct ? 'green' : skipped ? 'blue' : 'red';
  const color = correct ? colors.green : skipped ? colors.blue : colors.red;
  const bg = correct ? '#1C2614' : skipped ? '#14232E' : '#2A1719';
  const title = correct ? PRAISE[seed % PRAISE.length] : skipped ? 'Exercício pulado' : 'Resposta correta:';
  return (
    <Animated.View
      entering={reduce ? FadeIn : SlideInDown.springify().damping(17)}
      style={[styles.sheet, { backgroundColor: bg, paddingBottom: Math.max(insets.bottom, 16) + 8 }]}
      accessibilityLiveRegion="polite"
    >
      <View style={styles.head}>
        <View style={[styles.icon, { backgroundColor: color }]}>
          {correct ? <CheckIcon size={26} /> : skipped ? <SkipIcon size={26} color="#FFFFFF" accent="#D6F2FF" /> : <CloseIcon size={22} color="#FFFFFF" />}
        </View>
        <View style={styles.text}>
          <AppText variant="h2" color={color}>
            {title}
          </AppText>
          {!correct && correctText ? (
            <AppText variant="bodyBold" color={color} style={styles.answer}>
              {correctText}
            </AppText>
          ) : null}
        </View>
      </View>
      <PrimaryButton title="Continuar" tone={tone} onPress={onContinue} testID="feedback-continue" />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  sheet: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 24, paddingTop: 22, gap: 18, borderTopLeftRadius: 28, borderTopRightRadius: 28 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  icon: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  text: { flex: 1 },
  answer: { marginTop: 2 },
});
