import React from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeOut, SlideInDown, SlideOutDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '@/theme';
import { useReduceMotion } from '@/hooks/useMotion';

export interface SheetProps {
  visible: boolean;
  onClose: () => void;
  children: React.ReactNode;
  /** Fecha ao tocar no fundo. */
  dismissable?: boolean;
}

/** Folha inferior modal (pausa, confirmações) com animação de entrada. */
export function Sheet({ visible, onClose, children, dismissable = true }: SheetProps) {
  const insets = useSafeAreaInsets();
  const reduce = useReduceMotion();
  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={onClose} statusBarTranslucent>
      {visible ? (
        <View style={styles.root}>
          <Animated.View entering={FadeIn.duration(180)} exiting={FadeOut.duration(150)} style={StyleSheet.absoluteFill}>
            <Pressable style={styles.backdrop} onPress={dismissable ? onClose : undefined} accessibilityLabel="Fechar" />
          </Animated.View>
          <Animated.View
            entering={reduce ? FadeIn : SlideInDown.springify().damping(18)}
            exiting={reduce ? FadeOut : SlideOutDown.duration(200)}
            style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, 20) + 8 }]}
          >
            <View style={styles.grabber} />
            {children}
          </Animated.View>
        </View>
      ) : null}
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, justifyContent: 'flex-end' },
  backdrop: { flex: 1, backgroundColor: colors.overlay },
  sheet: {
    backgroundColor: colors.bg2,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    borderWidth: 2,
    borderBottomWidth: 0,
    borderColor: colors.border,
    paddingHorizontal: 24,
    paddingTop: 12,
    gap: 14,
    width: '100%',
    maxWidth: 560,
    alignSelf: 'center',
  },
  grabber: { alignSelf: 'center', width: 44, height: 5, borderRadius: 3, backgroundColor: colors.borderStrong, marginBottom: 6 },
});
