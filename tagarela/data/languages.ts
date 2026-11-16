import type { LanguageCode } from '@/types/content';

export interface LanguageOption {
  code: LanguageCode;
  name: string;
  native: string;
  locale: string;
  available: boolean;
}

export const LANGUAGES: LanguageOption[] = [
  { code: 'en', name: 'Inglês', native: 'English', locale: 'en-US', available: true },
  { code: 'es', name: 'Espanhol', native: 'Español', locale: 'es-ES', available: false },
  { code: 'fr', name: 'Francês', native: 'Français', locale: 'fr-FR', available: false },
];

export const DAILY_GOALS = [
  { xp: 10, label: 'Leve', detail: '≈ 1 lição por dia' },
  { xp: 30, label: 'Regular', detail: '≈ 2 lições por dia' },
  { xp: 50, label: 'Intenso', detail: '≈ 3 lições por dia' },
] as const;
