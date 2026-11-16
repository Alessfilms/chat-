import React from 'react';
import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { colors } from '@/theme';
import { ChevronIcon } from '@/components/icons/Icons';
import { AppText } from './AppText';
import { Pressable3D } from './Pressable3D';

/** Cabeçalho simples com botão voltar para telas secundárias. */
export function TopBar({ title, right, onBack }: { title?: string; right?: React.ReactNode; onBack?: () => void }) {
  return (
    <View style={styles.row}>
      <Pressable3D
        onPress={onBack ?? (() => (router.canGoBack() ? router.back() : router.replace('/')))}
        face={colors.bg2}
        base={colors.tileBase}
        borderColor={colors.border}
        borderWidth={2}
        radius={16}
        depth={4}
        accessibilityLabel="Voltar"
      >
        <View style={styles.back}>
          <ChevronIcon direction="left" color="#C9CDD2" />
        </View>
      </Pressable3D>
      <AppText variant="h2" style={styles.title} numberOfLines={1} accessibilityRole="header">
        {title}
      </AppText>
      <View style={styles.right}>{right}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 8 },
  back: { width: 46, height: 46, alignItems: 'center', justifyContent: 'center' },
  title: { flex: 1 },
  right: { minWidth: 46, alignItems: 'flex-end' },
});
