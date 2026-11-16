import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import Animated, { FadeInDown, useAnimatedStyle, useSharedValue, withSequence, withTiming } from 'react-native-reanimated';
import { colors } from '@/theme';
import { DAILY_GOALS, LANGUAGES } from '@/data/languages';
import { useAppStore } from '@/stores/appStore';
import { useReduceMotion } from '@/hooks/useMotion';
import { feedback } from '@/services/feedback';
import type { LanguageCode } from '@/types/content';
import { CheckIcon, FlagES, FlagFR, FlagUS, LockIcon, TargetIcon } from '@/components/icons/Icons';
import { AppText, PrimaryButton, Pressable3D, Screen, TopBar } from '@/components/ui';

const FLAGS: Record<LanguageCode, React.ReactNode> = { en: <FlagUS size={44} />, es: <FlagES size={44} />, fr: <FlagFR size={44} /> };

function LanguageRow({ code, selected, onSelect, index }: { code: LanguageCode; selected: boolean; onSelect: () => void; index: number }) {
  const lang = LANGUAGES.find((l) => l.code === code)!;
  const reduce = useReduceMotion();
  const shake = useSharedValue(0);
  const shakeStyle = useAnimatedStyle(() => ({ transform: [{ translateX: shake.value }] }));
  return (
    <Animated.View entering={reduce ? undefined : FadeInDown.delay(index * 70).springify()}>
      <Animated.View style={shakeStyle}>
        <Pressable3D
          onPress={() => {
            if (!lang.available) {
              feedback.wrong();
              if (!reduce) shake.set(withSequence(withTiming(-8, { duration: 50 }), withTiming(8, { duration: 60 }), withTiming(0, { duration: 60 })));
              return;
            }
            feedback.select();
            onSelect();
          }}
          face={selected ? colors.blueSoft : colors.bg2}
          base={selected ? colors.blueDark : colors.tileBase}
          borderColor={selected ? colors.blue : colors.border}
          borderWidth={2}
          radius={22}
          silent
          accessibilityRole="radio"
          accessibilityState={{ selected, disabled: !lang.available }}
          accessibilityLabel={`${lang.name}${lang.available ? '' : ', em breve'}`}
        >
          <View style={styles.row}>
            <View style={{ opacity: lang.available ? 1 : 0.4 }}>{FLAGS[code]}</View>
            <View style={styles.flex}>
              <AppText variant="title" color={lang.available ? colors.text : colors.textFaint}>
                {lang.name}
              </AppText>
              <AppText variant="caption" color={colors.textMuted}>
                {lang.available ? lang.native : 'Em breve'}
              </AppText>
            </View>
            {selected ? (
              <View style={styles.check}>
                <CheckIcon size={18} />
              </View>
            ) : !lang.available ? (
              <LockIcon size={20} />
            ) : null}
          </View>
        </Pressable3D>
      </Animated.View>
    </Animated.View>
  );
}

/** Seleção de idioma (onboarding e configurações) + meta diária no onboarding. */
export default function LanguageScreen() {
  const params = useLocalSearchParams<{ mode?: string; name?: string }>();
  const onboarding = params.mode === 'onboarding';
  const current = useAppStore((s) => s.language);
  const dailyGoal = useAppStore((s) => s.dailyGoal);
  const setLanguage = useAppStore((s) => s.setLanguage);
  const completeOnboarding = useAppStore((s) => s.completeOnboarding);
  const [language, setLang] = useState<LanguageCode>(current);
  const [goal, setGoal] = useState(dailyGoal);

  const finish = () => {
    if (onboarding) {
      completeOnboarding({ name: params.name || 'Você', language, dailyGoal: goal });
      feedback.unlock();
      router.dismissAll();
      router.replace('/home');
    } else {
      setLanguage(language);
      router.back();
    }
  };

  return (
    <Screen scroll>
      <TopBar title={onboarding ? 'Quase lá!' : 'Idioma'} />
      <AppText variant="h2" style={styles.section}>
        O que você quer aprender?
      </AppText>
      <View style={styles.list}>
        {LANGUAGES.map((l, i) => (
          <LanguageRow key={l.code} code={l.code} index={i} selected={language === l.code} onSelect={() => setLang(l.code)} />
        ))}
      </View>

      {onboarding ? (
        <>
          <AppText variant="h2" style={styles.section}>
            Qual a sua meta diária?
          </AppText>
          <View style={styles.list}>
            {DAILY_GOALS.map((g) => {
              const selected = goal === g.xp;
              return (
                <Pressable3D
                  key={g.xp}
                  onPress={() => {
                    feedback.select();
                    setGoal(g.xp);
                  }}
                  face={selected ? colors.greenSoft : colors.bg2}
                  base={selected ? colors.greenDark : colors.tileBase}
                  borderColor={selected ? colors.green : colors.border}
                  borderWidth={2}
                  radius={20}
                  silent
                  accessibilityRole="radio"
                  accessibilityState={{ selected }}
                  accessibilityLabel={`${g.label}, ${g.xp} XP por dia`}
                >
                  <View style={styles.row}>
                    <TargetIcon size={30} color={selected ? colors.green : colors.textFaint} />
                    <View style={styles.flex}>
                      <AppText variant="title">{g.label}</AppText>
                      <AppText variant="caption" color={colors.textMuted}>
                        {g.detail}
                      </AppText>
                    </View>
                    <AppText variant="bodyBold" color={selected ? colors.green : colors.textMuted}>
                      {g.xp} XP
                    </AppText>
                  </View>
                </Pressable3D>
              );
            })}
          </View>
        </>
      ) : null}

      <PrimaryButton title={onboarding ? 'Começar a aprender' : 'Salvar'} onPress={finish} style={styles.cta} testID="language-done" />
    </Screen>
  );
}

const styles = StyleSheet.create({
  section: { marginTop: 22, marginBottom: 12 },
  list: { gap: 12 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 14 },
  flex: { flex: 1 },
  check: { width: 30, height: 30, borderRadius: 15, backgroundColor: colors.blue, alignItems: 'center', justifyContent: 'center' },
  cta: { marginTop: 28 },
});
