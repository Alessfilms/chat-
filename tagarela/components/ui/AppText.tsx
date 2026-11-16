import React from 'react';
import { Text, type TextProps, type TextStyle } from 'react-native';
import { colors, typeScale, type TextVariant } from '@/theme';
import { useLayout } from '@/hooks/useLayout';

export interface AppTextProps extends TextProps {
  variant?: TextVariant;
  color?: string;
  align?: TextStyle['textAlign'];
  /** Desliga a escala responsiva (útil em badges de tamanho fixo). */
  fixed?: boolean;
}

export function AppText({ variant = 'body', color = colors.text, align, fixed, style, ...rest }: AppTextProps) {
  const { fs } = useLayout();
  const base = typeScale[variant];
  const size = fixed ? base.fontSize! : fs(base.fontSize!);
  const ratio = (base.lineHeight ?? base.fontSize! * 1.25) / base.fontSize!;
  return (
    <Text
      maxFontSizeMultiplier={1.35}
      {...rest}
      style={[base, { color, textAlign: align, fontSize: size, lineHeight: Math.round(size * ratio) }, style]}
    />
  );
}
