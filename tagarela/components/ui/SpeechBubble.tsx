import React, { useEffect } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { Easing, cancelAnimation, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import { colors } from '@/theme';
import { useReduceMotion } from '@/hooks/useMotion';
import { AppText } from './AppText';

export interface SpeechBubbleProps {
  tag?: string;
  tagIcon?: React.ReactNode;
  tagColor?: string;
  text?: string;
  children?: React.ReactNode;
  /** Lado de onde sai o "rabinho" do balão. */
  tail?: 'left' | 'bottom' | 'none';
  style?: StyleProp<ViewStyle>;
  float?: boolean;
}

const BG = '#15191D';
const BORDER = '#2C343C';

/** Balão de diálogo com borda, rabinho e flutuação suave. */
export function SpeechBubble({ tag, tagIcon, tagColor = colors.orange, text, children, tail = 'left', style, float = true }: SpeechBubbleProps) {
  const reduce = useReduceMotion();
  const y = useSharedValue(0);
  useEffect(() => {
    if (reduce || !float) {
      y.set(0);
      return;
    }
    y.set(withRepeat(withTiming(1, { duration: 2200, easing: Easing.inOut(Easing.sin) }), -1, true));
    return () => cancelAnimation(y);
  }, [float, reduce, y]);
  const anim = useAnimatedStyle(() => ({ transform: [{ translateY: -3 + y.value * 6 }] }));

  return (
    <Animated.View style={[anim, style]}>
      <View style={styles.bubble}>
        {tag ? (
          <View style={styles.tagRow}>
            {tagIcon}
            <AppText variant="tag" color={tagColor} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7} style={styles.tag}>
              {tag}
            </AppText>
          </View>
        ) : null}
        {text ? (
          <AppText variant="title" style={styles.text}>
            {text}
          </AppText>
        ) : null}
        {children}
      </View>
      {tail === 'left' ? (
        <Svg width={14} height={22} viewBox="0 0 14 22" style={styles.tailLeft}>
          <Path d="M14 1 L2 11 L14 21" fill={BG} stroke={BORDER} strokeWidth="2.4" strokeLinejoin="round" />
        </Svg>
      ) : tail === 'bottom' ? (
        <Svg width={24} height={14} viewBox="0 0 24 14" style={styles.tailBottom}>
          <Path d="M1 0 L12 12 L23 0" fill={BG} stroke={BORDER} strokeWidth="2.4" strokeLinejoin="round" />
        </Svg>
      ) : null}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  bubble: {
    backgroundColor: BG,
    borderColor: BORDER,
    borderWidth: 2.4,
    borderRadius: 22,
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 8,
  },
  tagRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  tag: { flexShrink: 1 },
  text: { fontFamily: 'Fredoka_700Bold' },
  tailLeft: { position: 'absolute', left: -11, top: '50%', marginTop: -11 },
  tailBottom: { position: 'absolute', bottom: -11, left: 28 },
});
