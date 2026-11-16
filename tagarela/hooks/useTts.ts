import { useCallback, useEffect, useRef, useState } from 'react';
import { speak, stopSpeaking } from '@/services/tts';

/** Fala um texto e expõe `speaking` para animar personagens e botões. */
export function useTts() {
  const [speaking, setSpeaking] = useState<false | 'normal' | 'slow'>(false);
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      void stopSpeaking();
    };
  }, []);

  const say = useCallback((text: string, slow = false) => {
    setSpeaking(slow ? 'slow' : 'normal');
    void speak(text, {
      slow,
      onDone: () => {
        if (mounted.current) setSpeaking(false);
      },
    });
  }, []);

  const stop = useCallback(() => {
    void stopSpeaking();
    setSpeaking(false);
  }, []);

  return { say, stop, speaking };
}
