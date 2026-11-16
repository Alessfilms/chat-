import React from 'react';
import { Tabs } from 'expo-router/tabs';
import { colors } from '@/theme';
import { BottomNavigation } from '@/components/ui/BottomNavigation';

export default function TabsLayout() {
  return (
    <Tabs
      tabBar={(props) => <BottomNavigation {...props} />}
      screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: colors.bg }, animation: 'fade' }}
    >
      <Tabs.Screen name="home" options={{ title: 'Início' }} />
      <Tabs.Screen name="map" options={{ title: 'Trilha' }} />
      <Tabs.Screen name="words" options={{ title: 'Palavras' }} />
      <Tabs.Screen name="profile" options={{ title: 'Perfil' }} />
    </Tabs>
  );
}
