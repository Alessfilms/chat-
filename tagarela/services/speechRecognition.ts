import { Platform } from 'react-native';
import type { ExpoSpeechRecognitionModule as ModuleType } from 'expo-speech-recognition';

/**
 * Carregamento seguro do módulo nativo. No Expo Go o módulo não existe e
 * `requireNativeModule` lança erro — nesse caso informamos "indisponível"
 * em vez de simular qualquer reconhecimento.
 */
type SpeechModule = typeof ModuleType;

let cached: SpeechModule | null | undefined;
let loadError: string | null = null;

export function getSpeechModule(): SpeechModule | null {
  if (cached !== undefined) return cached;
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const mod = require('expo-speech-recognition') as { ExpoSpeechRecognitionModule: SpeechModule };
    cached = mod.ExpoSpeechRecognitionModule ?? null;
  } catch (error) {
    loadError = error instanceof Error ? error.message : String(error);
    cached = null;
  }
  return cached;
}

export type Availability =
  | { available: true }
  | { available: false; reason: 'no-module' | 'no-service'; message: string };

export function checkAvailability(): Availability {
  const mod = getSpeechModule();
  if (!mod) {
    return {
      available: false,
      reason: 'no-module',
      message:
        'O reconhecimento de voz precisa de um development build do app (não funciona no Expo Go).' +
        (loadError && __DEV__ ? `\n(${loadError})` : ''),
    };
  }
  try {
    if (!mod.isRecognitionAvailable()) {
      return {
        available: false,
        reason: 'no-service',
        message:
          Platform.OS === 'web'
            ? 'Este navegador não oferece reconhecimento de voz. Tente no Chrome ou no app.'
            : 'Nenhum serviço de reconhecimento de voz está disponível neste aparelho.',
      };
    }
  } catch {
    return { available: false, reason: 'no-service', message: 'Não foi possível verificar o reconhecimento de voz neste aparelho.' };
  }
  return { available: true };
}

/** Mensagens amigáveis para os códigos de erro do reconhecedor. */
export function describeRecognitionError(code: string): string {
  switch (code) {
    case 'not-allowed':
      return 'Permissão de microfone ou de reconhecimento de voz negada.';
    case 'no-speech':
    case 'speech-timeout':
      return 'Não ouvimos nada. Fale um pouco mais alto e perto do microfone.';
    case 'audio-capture':
      return 'Não conseguimos acessar o microfone. Ele está sendo usado por outro app?';
    case 'network':
      return 'O reconhecimento de voz precisa de internet neste aparelho. Verifique sua conexão.';
    case 'language-not-supported':
      return 'O reconhecimento de inglês não está instalado neste aparelho.';
    case 'service-not-allowed':
      return 'O serviço de reconhecimento de voz está desativado nas configurações do aparelho.';
    case 'busy':
      return 'O reconhecedor está ocupado. Tente novamente em instantes.';
    case 'aborted':
      return 'Gravação cancelada.';
    default:
      return 'Algo deu errado ao ouvir sua voz. Tente novamente.';
  }
}
