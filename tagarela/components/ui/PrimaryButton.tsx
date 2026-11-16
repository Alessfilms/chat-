import React from 'react';
import { ActivityIndicator, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { colors, tones, type Tone } from '@/theme';
import { useLayout } from '@/hooks/useLayout';
import { AppText } from './AppText';
import { Pressable3D } from './Pressable3D';

export interface PrimaryButtonProps {
  title?: string;
  onPress?: () => void;
  tone?: Tone;
  disabled?: boolean;
  loading?: boolean;
  icon?: React.ReactNode;
  /** Altura base (pt) antes da escala responsiva. */
  height?: number;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
  testID?: string;
  silent?: boolean;
}

export function PrimaryButton({ title, onPress, tone = 'green', disabled, loading, icon, height = 58, style, accessibilityLabel, testID, silent }: PrimaryButtonProps) {
  const { vs } = useLayout();
  const t = tones[tone];
  const off = disabled || loading;
  return (
    <Pressable3D
      testID={testID}
      onPress={onPress}
      disabled={off}
      face={disabled ? colors.disabledFace : t.face}
      base={disabled ? '#1B2127' : t.base}
      depth={6}
      radius={22}
      style={style}
      silent={silent}
      accessibilityLabel={accessibilityLabel ?? title}
    >
      <View style={[styles.inner, { height: Math.max(50, vs(height)) }]}>
        {/* brilho superior sutil */}
        {!disabled ? <View style={styles.shine} /> : null}
        {loading ? (
          <ActivityIndicator color={t.text} />
        ) : (
          <>
            {icon}
            {title ? (
              <AppText variant="button" color={disabled ? colors.disabledText : t.text}>
                {title}
              </AppText>
            ) : null}
          </>
        )}
      </View>
    </Pressable3D>
  );
}

const styles = StyleSheet.create({
  inner: { alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 10, paddingHorizontal: 20 },
  shine: { position: 'absolute', top: 6, left: 16, right: 16, height: 6, borderRadius: 3, backgroundColor: '#FFFFFF', opacity: 0.18 },
});
