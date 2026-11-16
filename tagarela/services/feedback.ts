import { Platform } from 'react-native';
import * as Haptics from 'expo-haptics';
import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';

export type SoundName = 'correct' | 'wrong' | 'tap' | 'micStart' | 'micStop' | 'complete' | 'unlock';

const SOURCES: Record<SoundName, number> = {
  correct: require('../assets/sounds/correct.wav'),
  wrong: require('../assets/sounds/wrong.wav'),
  tap: require('../assets/sounds/tap.wav'),
  micStart: require('../assets/sounds/mic-start.wav'),
  micStop: require('../assets/sounds/mic-stop.wav'),
  complete: require('../assets/sounds/complete.wav'),
  unlock: require('../assets/sounds/unlock.wav'),
};

const VOLUME: Partial<Record<SoundName, number>> = { tap: 0.35 };

let prefs = { sound: true, haptics: true };
const players = new Map<SoundName, AudioPlayer>();
let audioModeReady = false;

/** Chamado pelo store sempre que as configurações mudam. */
export function configureFeedback(next: { sound: boolean; haptics: boolean }) {
  prefs = next;
}

async function ensureAudioMode() {
  if (audioModeReady) return;
  audioModeReady = true;
  try {
    await setAudioModeAsync({ playsInSilentMode: true, interruptionMode: 'mixWithOthers' });
  } catch (error) {
    console.warn('[feedback] não foi possível configurar o modo de áudio', error);
  }
}

function player(name: SoundName): AudioPlayer | null {
  try {
    let p = players.get(name);
    if (!p) {
      p = createAudioPlayer(SOURCES[name]);
      p.volume = VOLUME[name] ?? 0.8;
      players.set(name, p);
    }
    return p;
  } catch (error) {
    console.warn('[feedback] falha ao carregar som', name, error);
    return null;
  }
}

export function playSound(name: SoundName) {
  if (!prefs.sound) return;
  void ensureAudioMode();
  const p = player(name);
  if (!p) return;
  try {
    p.seekTo(0);
    p.play();
  } catch (error) {
    console.warn('[feedback] falha ao tocar som', name, error);
  }
}

type HapticKind = 'tap' | 'select' | 'success' | 'error' | 'heavy';

export function haptic(kind: HapticKind) {
  if (!prefs.haptics || Platform.OS === 'web') return;
  const run = () => {
    switch (kind) {
      case 'tap':
        return Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      case 'heavy':
        return Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      case 'select':
        return Haptics.selectionAsync();
      case 'success':
        return Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      case 'error':
        return Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    }
  };
  run().catch(() => undefined);
}

/** Atalhos semânticos usados pela UI. */
export const feedback = {
  tap: () => {
    haptic('tap');
  },
  select: () => {
    haptic('select');
    playSound('tap');
  },
  correct: () => {
    haptic('success');
    playSound('correct');
  },
  wrong: () => {
    haptic('error');
    playSound('wrong');
  },
  complete: () => {
    haptic('success');
    playSound('complete');
  },
  unlock: () => {
    haptic('heavy');
    playSound('unlock');
  },
};
