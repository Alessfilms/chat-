import React from 'react';
import { StyleSheet, View } from 'react-native';
import { PauseIcon } from '@/components/icons/Icons';
import { Pressable3D, ProgressBar } from '@/components/ui';
import { useLayout } from '@/hooks/useLayout';

/** Barra de progresso + botão de pausa (topo da referência de pronúncia). */
export function ExerciseHeader({ progress, onPause }: { progress: number; onPause: () => void }) {
  const { s } = useLayout();
  const btn = s(54);
  return (
    <View style={styles.row}>
      <ProgressBar progress={progress} height={s(16)} trackColor="#20262C" style={styles.bar} accessibilityLabel="Progresso da lição" />
      <Pressable3D onPress={onPause} face="#20262C" base="#161B20" radius={btn / 2} depth={3} accessibilityLabel="Pausar lição">
        <View style={[styles.pause, { width: btn, height: btn }]}>
          <PauseIcon size={btn * 0.46} />
        </View>
      </Pressable3D>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 18 },
  bar: { flex: 1 },
  pause: { alignItems: 'center', justifyContent: 'center' },
});
