import React, { useEffect } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Stack, SplashScreen, ThemeProvider, DarkTheme, type ErrorBoundaryProps } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useFonts, Fredoka_400Regular, Fredoka_500Medium, Fredoka_600SemiBold, Fredoka_700Bold } from '@expo-google-fonts/fredoka';
import { colors } from '@/theme';
import { useAppStore } from '@/stores/appStore';
import { configureFeedback } from '@/services/feedback';
import { configureTts } from '@/services/tts';
import { AppText } from '@/components/ui/AppText';
import { Mascot } from '@/components/characters/Mascot';

void SplashScreen.preventAutoHideAsync().catch(() => undefined);

const navTheme = {
  ...DarkTheme,
  colors: { ...DarkTheme.colors, background: colors.bg, card: colors.bg, border: colors.border, primary: colors.green, text: colors.text },
};

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({ Fredoka_400Regular, Fredoka_500Medium, Fredoka_600SemiBold, Fredoka_700Bold });
  const hydrated = useAppStore((s) => s.hydrated);
  const settings = useAppStore((s) => s.settings);
  const ready = (fontsLoaded || !!fontError) && hydrated;

  useEffect(() => {
    configureFeedback({ sound: settings.soundEffects, haptics: settings.haptics });
    configureTts({ rate: settings.speechRate === 'slow' ? 0.8 : 1 });
  }, [settings]);

  useEffect(() => {
    if (fontError) console.warn('[fonts] usando fonte do sistema', fontError);
  }, [fontError]);

  useEffect(() => {
    if (ready) void SplashScreen.hideAsync().catch(() => undefined);
  }, [ready]);

  if (!ready) return <View style={styles.root} />;

  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <ThemeProvider value={navTheme}>
          <StatusBar style="light" />
          <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg }, animation: 'fade' }}>
            <Stack.Screen name="index" options={{ animation: 'none' }} />
            <Stack.Screen name="onboarding" />
            <Stack.Screen name="(tabs)" options={{ animation: 'fade' }} />
            <Stack.Screen name="lesson/[id]" options={{ animation: 'slide_from_bottom', gestureEnabled: false }} />
            <Stack.Screen name="lesson/result" options={{ animation: 'fade', gestureEnabled: false }} />
            <Stack.Screen name="chapter-complete" options={{ animation: 'fade', gestureEnabled: false }} />
            <Stack.Screen name="grammar" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
            <Stack.Screen name="language" options={{ animation: 'slide_from_right' }} />
            <Stack.Screen name="settings" options={{ animation: 'slide_from_right' }} />
            <Stack.Screen name="achievements" options={{ animation: 'slide_from_right' }} />
            <Stack.Screen name="live/index" options={{ animation: 'slide_from_right' }} />
            <Stack.Screen name="live/[id]" options={{ animation: 'slide_from_bottom', gestureEnabled: false }} />
          </Stack>
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

/** Tela amigável para erros inesperados de renderização. */
export function ErrorBoundary({ error, retry }: ErrorBoundaryProps) {
  return (
    <View style={[styles.root, styles.error]}>
      <Mascot expression="sad" size={140} />
      <AppText variant="h2" align="center">
        Ops! Algo deu errado.
      </AppText>
      <AppText variant="body" color={colors.textMuted} align="center">
        {error.message}
      </AppText>
      <Pressable onPress={retry} style={styles.retry} accessibilityRole="button">
        <AppText variant="button">Tentar de novo</AppText>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  error: { alignItems: 'center', justifyContent: 'center', gap: 16, padding: 32 },
  retry: { backgroundColor: colors.green, paddingHorizontal: 28, paddingVertical: 14, borderRadius: 20 },
});
