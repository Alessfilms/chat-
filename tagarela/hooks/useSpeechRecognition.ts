import { useCallback, useEffect, useRef, useState } from 'react';
import { Linking } from 'react-native';
import { checkAvailability, describeRecognitionError, getSpeechModule } from '@/services/speechRecognition';
import { stopSpeaking } from '@/services/tts';
import { playSound } from '@/services/feedback';

export type RecognitionPhase = 'idle' | 'requesting' | 'listening' | 'processing' | 'done' | 'error' | 'unavailable' | 'denied';

export interface RecognitionState {
  phase: RecognitionPhase;
  /** Transcrição parcial ao vivo. */
  interim: string;
  /** Alternativas finais devolvidas pelo reconhecedor. */
  alternatives: string[];
  /** Volume normalizado 0–1 para animar o microfone. */
  volume: number;
  message: string | null;
}

const INITIAL: RecognitionState = { phase: 'idle', interim: '', alternatives: [], volume: 0, message: null };

/**
 * Fluxo completo de reconhecimento: permissão → escuta → transcrição final.
 * Nunca inventa resultados: sem módulo/serviço, a fase vira `unavailable`.
 */
export interface RecognitionOptions {
  lang?: string;
  contextualStrings?: string[];
  /** Chamado (fora do render) quando a transcrição final chega. */
  onFinal?: (alternatives: string[]) => void;
}

export function useSpeechRecognition(options: RecognitionOptions = {}) {
  const [state, setState] = useState<RecognitionState>(() => {
    const availability = checkAvailability();
    return availability.available ? INITIAL : { ...INITIAL, phase: 'unavailable', message: availability.message };
  });
  // Estado "ao vivo" mantido fora do React para os listeners nativos.
  const live = useRef<'idle' | 'active' | 'failed'>('idle');
  const latest = useRef<string[]>([]);
  const optsRef = useRef(options);
  useEffect(() => {
    optsRef.current = options;
  });

  useEffect(() => {
    const mod = getSpeechModule();
    if (!mod) return;
    const subs = [
      mod.addListener('start', () => {
        live.current = 'active';
        setState((s) => ({ ...s, phase: 'listening', interim: '', alternatives: [], message: null }));
      }),
      mod.addListener('volumechange', (e: { value: number }) => {
        // -2..10 → 0..1
        const v = Math.max(0, Math.min(1, (e.value + 2) / 12));
        setState((s) => (s.phase === 'listening' ? { ...s, volume: v } : s));
      }),
      mod.addListener('result', (e: { isFinal: boolean; results: { transcript: string }[] }) => {
        const alts = e.results.map((r) => r.transcript).filter(Boolean);
        latest.current = alts;
        setState((s) => ({ ...s, interim: alts[0] ?? s.interim }));
        if (e.isFinal) setState((s) => ({ ...s, phase: 'processing' }));
      }),
      mod.addListener('nomatch', () => {
        latest.current = [];
      }),
      mod.addListener('error', (e: { error: string; message: string }) => {
        live.current = 'failed';
        if (e.error === 'aborted') {
          setState((s) => ({ ...s, phase: 'idle', volume: 0 }));
          return;
        }
        latest.current = [];
        setState((s) => ({
          ...s,
          phase: e.error === 'not-allowed' ? 'denied' : 'error',
          volume: 0,
          message: describeRecognitionError(e.error),
        }));
      }),
      mod.addListener('end', () => {
        playSound('micStop');
        const wasActive = live.current === 'active';
        live.current = 'idle';
        if (!wasActive) {
          setState((s) => ({ ...s, volume: 0 }));
          return;
        }
        const alternatives = latest.current;
        if (alternatives.length === 0) {
          setState((s) => ({ ...s, phase: 'error', volume: 0, message: describeRecognitionError('no-speech') }));
          return;
        }
        setState((s) => ({ ...s, phase: 'done', volume: 0, alternatives }));
        optsRef.current.onFinal?.(alternatives);
      }),
    ];
    return () => {
      subs.forEach((sub) => sub.remove());
      try {
        if (live.current === 'active') mod.abort();
      } catch {
        // módulo já finalizado
      }
    };
  }, []);

  const start = useCallback(async () => {
    const mod = getSpeechModule();
    const availability = checkAvailability();
    if (!mod || !availability.available) {
      setState({ ...INITIAL, phase: 'unavailable', message: availability.available ? null : availability.message });
      return;
    }
    setState((s) => ({ ...s, phase: 'requesting', message: null, interim: '', alternatives: [] }));
    try {
      const permission = await mod.requestPermissionsAsync();
      if (!permission.granted) {
        setState((s) => ({ ...s, phase: 'denied', message: 'Precisamos de acesso ao microfone e ao reconhecimento de voz para avaliar sua fala.' }));
        return;
      }
      await stopSpeaking();
      latest.current = [];
      live.current = 'active';
      playSound('micStart');
      mod.start({
        lang: optsRef.current.lang ?? 'en-US',
        interimResults: true,
        continuous: false,
        maxAlternatives: 5,
        addsPunctuation: false,
        contextualStrings: optsRef.current.contextualStrings,
        volumeChangeEventOptions: { enabled: true, intervalMillis: 100 },
        iosCategory: { category: 'playAndRecord', categoryOptions: ['defaultToSpeaker', 'allowBluetooth'], mode: 'measurement' },
      });
    } catch (error) {
      setState((s) => ({ ...s, phase: 'error', message: error instanceof Error ? error.message : describeRecognitionError('unknown') }));
    }
  }, []);

  const stop = useCallback(() => {
    const mod = getSpeechModule();
    if (!mod) return;
    try {
      mod.stop();
      setState((s) => (s.phase === 'listening' ? { ...s, phase: 'processing' } : s));
    } catch {
      setState((s) => ({ ...s, phase: 'idle' }));
    }
  }, []);

  const reset = useCallback(() => {
    setState((s) => (s.phase === 'unavailable' ? s : INITIAL));
  }, []);

  const openSettings = useCallback(() => {
    void Linking.openSettings().catch(() => undefined);
  }, []);

  return { ...state, start, stop, reset, openSettings };
}
