import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, withSpring } from 'react-native-reanimated';
import type { BottomTabBarProps } from 'expo-router/tabs';
import { colors } from '@/theme';
import { BookIcon, HomeIcon, PathIcon, UserIcon } from '@/components/icons/Icons';
import { feedback } from '@/services/feedback';
import { AppText } from './AppText';

const ITEMS: Record<string, { label: string; icon: (active: boolean) => React.ReactNode; color: string }> = {
  home: { label: 'Início', icon: (a) => <HomeIcon size={26} color={a ? colors.green : '#5D646C'} />, color: colors.green },
  map: { label: 'Trilha', icon: (a) => <PathIcon size={26} color={a ? colors.blue : '#5D646C'} />, color: colors.blue },
  words: { label: 'Palavras', icon: (a) => <View style={{ opacity: a ? 1 : 0.45 }}><BookIcon size={30} /></View>, color: colors.orange },
  profile: { label: 'Perfil', icon: (a) => <UserIcon size={26} color={a ? colors.yellow : '#5D646C'} />, color: colors.yellow },
};

function Tab({ routeKey, name, focused, onPress }: { routeKey: string; name: string; focused: boolean; onPress: (key: string) => void }) {
  const item = ITEMS[name];
  const pill = useAnimatedStyle(() => ({
    opacity: withSpring(focused ? 1 : 0),
    transform: [{ scale: withSpring(focused ? 1 : 0.6, { damping: 14 }) }],
  }));
  const icon = useAnimatedStyle(() => ({ transform: [{ translateY: withSpring(focused ? -1 : 0) }, { scale: withSpring(focused ? 1.08 : 1) }] }));
  if (!item) return null;
  return (
    <Pressable
      onPress={() => onPress(routeKey)}
      style={styles.tab}
      accessibilityRole="tab"
      accessibilityState={{ selected: focused }}
      accessibilityLabel={item.label}
    >
      <Animated.View style={[styles.pill, pill]} />
      <Animated.View style={icon}>{item.icon(focused)}</Animated.View>
      <AppText variant="caption" fixed color={focused ? item.color : '#5D646C'} style={styles.label}>
        {item.label}
      </AppText>
    </Pressable>
  );
}

/** Barra de navegação inferior customizada (usada pelo layout de abas). */
export function BottomNavigation({ state, emitter, navigateToTab, insets }: BottomTabBarProps) {
  return (
    <View style={[styles.bar, { paddingBottom: Math.max(insets.bottom, 10) }]}>
      {state.routes.map((route, index) => {
        const focused = index === state.index;
        return (
          <Tab
            key={route.key}
            routeKey={route.key}
            name={route.name}
            focused={focused}
            onPress={(key) => {
              const event = emitter.emit({ type: 'tabPress', target: key, canPreventDefault: true });
              if (!focused && !event.defaultPrevented) {
                feedback.select();
                navigateToTab(key);
              }
            }}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    backgroundColor: colors.bg,
    borderTopWidth: 2,
    borderTopColor: colors.border,
    paddingTop: 6,
    paddingHorizontal: 8,
  },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 5, gap: 1 },
  pill: { position: 'absolute', top: 0, bottom: 0, left: 10, right: 10, borderRadius: 16, backgroundColor: '#1E252C' },
  label: { fontFamily: 'Fredoka_600SemiBold' },
});
