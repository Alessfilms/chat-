import * as Speech from 'expo-speech';

export interface SpeakOptions {
  slow?: boolean;
  onStart?: () => void;
  onDone?: () => void;
}

let preferredVoice: string | undefined;
let voiceLookup: Promise<void> | null = null;
let rateMultiplier = 1;
let currentToken = 0;

export function configureTts(opts: { rate: number }) {
  rateMultiplier = opts.rate;
}

/** Escolhe a voz en-US de melhor qualidade disponível no aparelho (uma vez). */
function loadVoice(locale: string) {
  if (!voiceLookup) {
    voiceLookup = Speech.getAvailableVoicesAsync()
      .then((voices) => {
        const candidates = voices.filter((v) => v.language?.toLowerCase().startsWith(locale.toLowerCase()));
        const enhanced = candidates.find((v) => String(v.quality).toLowerCase() === 'enhanced');
        preferredVoice = (enhanced ?? candidates[0])?.identifier;
      })
      .catch(() => undefined);
  }
  return voiceLookup;
}

export async function speak(text: string, options: SpeakOptions = {}, locale = 'en-US') {
  const token = ++currentToken;
  await loadVoice(locale);
  await Speech.stop().catch(() => undefined);
  if (token !== currentToken) return; // outra fala começou nesse meio-tempo
  const finish = () => {
    if (token === currentToken) options.onDone?.();
  };
  Speech.speak(text, {
    language: locale,
    voice: preferredVoice,
    rate: (options.slow ? 0.55 : 0.92) * rateMultiplier,
    pitch: 1.05,
    onStart: options.onStart,
    onDone: finish,
    onStopped: finish,
    onError: finish,
  });
}

export function stopSpeaking() {
  currentToken++;
  return Speech.stop().catch(() => undefined);
}
