import { createSupabaseRepository } from './supabase';
import type { ProgressRepository } from './types';

export * from './types';

/** Modo padrão: tudo fica no aparelho (AsyncStorage). */
const localOnly: ProgressRepository = {
  name: 'Somente neste aparelho',
  enabled: false,
  async push() {
    return { ok: false, error: 'Sincronização na nuvem não configurada.' };
  },
  async pull() {
    return null;
  },
};

const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const key = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

/** Ative definindo EXPO_PUBLIC_SUPABASE_URL e EXPO_PUBLIC_SUPABASE_ANON_KEY (veja .env.example). */
export const progressRepository: ProgressRepository = url && key ? createSupabaseRepository(url, key) : localOnly;
