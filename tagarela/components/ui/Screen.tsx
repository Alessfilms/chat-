import React from 'react';
import { ScrollView, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';
import { colors } from '@/theme';
import { useLayout } from '@/hooks/useLayout';

export interface ScreenProps {
  children: React.ReactNode;
  scroll?: boolean;
  edges?: Edge[];
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
  /** Remove o padding lateral padrão. */
  bleed?: boolean;
}

/** Contêiner padrão: fundo escuro, safe area e largura máxima em telas grandes. */
export function Screen({ children, scroll, edges = ['top', 'bottom'], style, contentStyle, bleed }: ScreenProps) {
  const { gutter } = useLayout();
  const pad = bleed ? 0 : gutter;
  return (
    <SafeAreaView edges={edges} style={[styles.root, style]}>
      {scroll ? (
        <ScrollView
          contentContainerStyle={[styles.scroll, { paddingHorizontal: pad }, contentStyle]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.max}>{children}</View>
        </ScrollView>
      ) : (
        <View style={[styles.fill, { paddingHorizontal: pad }, contentStyle]}>
          <View style={[styles.max, styles.fill]}>{children}</View>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  fill: { flex: 1 },
  scroll: { paddingBottom: 32, flexGrow: 1 },
  max: { width: '100%', maxWidth: 520, alignSelf: 'center' },
});
