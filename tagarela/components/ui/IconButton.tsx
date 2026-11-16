import React from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { colors } from '@/theme';
import { AppText } from './AppText';
import { Pressable3D } from './Pressable3D';

export interface IconButtonProps {
  icon: React.ReactNode;
  onPress?: () => void;
  label?: string;
  size?: number;
  disabled?: boolean;
  active?: boolean;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
  /** Tile sem borda (botões de topo da Home têm uma borda leve). */
  testID?: string;
}

/** Botão quadrado ilustrado, como "Repetir", "Gramática" e "Pular". */
export function IconButton({ icon, onPress, label, size = 64, disabled, active, style, accessibilityLabel, testID }: IconButtonProps) {
  return (
    <View style={[styles.wrap, style]}>
      <Pressable3D
        testID={testID}
        onPress={onPress}
        disabled={disabled}
        face={active ? colors.blueSoft : colors.bg2}
        base={colors.tileBase}
        borderColor={active ? colors.blue : colors.border}
        borderWidth={2}
        depth={5}
        radius={Math.round(size * 0.3)}
        accessibilityLabel={accessibilityLabel ?? label}
      >
        <View style={[styles.face, { width: size, height: size, opacity: disabled ? 0.4 : 1 }]}>{icon}</View>
      </Pressable3D>
      {label ? (
        <AppText
          variant="bodyBold"
          color={disabled ? colors.disabledText : '#A3A7AC'}
          align="center"
          style={styles.label}
          onPress={disabled ? undefined : onPress}
          accessible={false}
          suppressHighlighting
        >
          {label}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center' },
  face: { alignItems: 'center', justifyContent: 'center' },
  label: { marginTop: 10 },
});
