import React, { useEffect, useRef } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import Animated, { FadeInUp, ZoomIn } from 'react-native-reanimated';
import { colors } from '@/theme';
import { useAppStore } from '@/stores/appStore';
import { useReduceMotion } from '@/hooks/useMotion';
import { Mascot } from '@/components/characters/Mascot';
import { AppText } from '@/components/ui/AppText';

const LETTERS = 'tagarela'.split('');
const LETTER_COLORS = [colors.green, colors.blue, colors.orange, colors.yellow, colors.green, colors.blue, colors.orange, colors.yellow];

/** Splash animada: mascote + logotipo letra a letra. Toque para pular. */
export default function Splash() {
  const onboarded = useAppStore((s) => s.onboarded);
  const reduce = useReduceMotion();
  const done = useRef(false);

  const go = () => {
    if (done.current) return;
    done.current = true;
    router.replace(onboarded ? '/home' : '/onboarding');
  };

  useEffect(() => {
    const id = setTimeout(go, reduce ? 500 : 1900);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <Pressable style={styles.root} onPress={go} accessibilityLabel="Tagarela. Toque para continuar">
      <Mascot expression="happy" size={168} enterDelay={100} />
      <View style={styles.logo}>
        {LETTERS.map((l, i) => (
          <Animated.View key={i} entering={reduce ? undefined : FadeInUp.delay(350 + i * 60).springify().damping(9)}>
            <AppText variant="display" color={LETTER_COLORS[i]} style={styles.letter}>
              {l}
            </AppText>
          </Animated.View>
        ))}
      </View>
      <Animated.View entering={reduce ? undefined : ZoomIn.delay(1000)}>
        <AppText variant="body" color={colors.textMuted}>
          Fale inglês sem medo.
        </AppText>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg, alignItems: 'center', justifyContent: 'center', gap: 12 },
  logo: { flexDirection: 'row', marginTop: 8 },
  letter: { fontSize: 52, lineHeight: 60 },
});
