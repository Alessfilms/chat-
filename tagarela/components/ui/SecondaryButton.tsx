import React from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { colors } from '@/theme';
import { useLayout } from '@/hooks/useLayout';
import { AppText } from './AppText';
import { Pressable3D } from './Pressable3D';

export interface SecondaryButtonProps {
  title: string;
  onPress?: () => void;
  icon?: React.ReactNode;
  /** 'tile' = cartão escuro com ícone (Home); 'outline' = botão escuro de linha única. */
  variant?: 'tile' | 'outline';
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  textColor?: string;
  testID?: string;
}

export function SecondaryButton({ title, onPress, icon, variant = 'tile', disabled, style, textColor, testID }: SecondaryButtonProps) {
  const { vs } = useLayout();
  const isTile = variant === 'tile';
  return (
    <Pressable3D
      testID={testID}
      onPress={onPress}
      disabled={disabled}
      face={colors.bg2}
      base={colors.tileBase}
      borderColor={colors.border}
      borderWidth={2}
      depth={5}
      radius={isTile ? 24 : 20}
      style={style}
      accessibilityLabel={title.replace('\n', ' ')}
    >
      <View style={[styles.row, { height: isTile ? Math.max(64, vs(78)) : Math.max(50, vs(56)) }, !isTile && styles.center]}>
        {icon}
        <AppText variant={isTile ? 'title' : 'button'} color={disabled ? colors.disabledText : textColor ?? colors.text} style={isTile ? styles.tileText : undefined} numberOfLines={2}>
          {title}
        </AppText>
      </View>
    </Pressable3D>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 18 },
  center: { justifyContent: 'center' },
  tileText: { flexShrink: 1, lineHeight: 24 },
});
