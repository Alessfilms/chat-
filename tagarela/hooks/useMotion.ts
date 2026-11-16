import { useReducedMotion } from 'react-native-reanimated';
import { useAppStore } from '@/stores/appStore';

/** true quando animações decorativas/contínuas devem ser desligadas. */
export function useReduceMotion(): boolean {
  const system = useReducedMotion();
  const pref = useAppStore((s) => s.settings.motion);
  if (pref === 'reduced') return true;
  if (pref === 'full') return false;
  return system;
}
