import type { ProgressRepository, ProgressSnapshot, SyncResult } from './types';

/**
 * Repositório Supabase via REST (PostgREST), sem SDK — evita dependências
 * nativas extras. Tabela esperada em `supabase/schema.sql`.
 */
export function createSupabaseRepository(url: string, anonKey: string): ProgressRepository {
  const endpoint = `${url.replace(/\/$/, '')}/rest/v1/progress`;
  const headers = {
    apikey: anonKey,
    Authorization: `Bearer ${anonKey}`,
    'Content-Type': 'application/json',
  };

  return {
    name: 'Supabase',
    enabled: true,
    async push(snapshot: ProgressSnapshot): Promise<SyncResult> {
      try {
        const response = await fetch(`${endpoint}?on_conflict=device_id`, {
          method: 'POST',
          headers: { ...headers, Prefer: 'resolution=merge-duplicates,return=minimal' },
          body: JSON.stringify({ device_id: snapshot.deviceId, payload: snapshot, updated_at: snapshot.updatedAt }),
        });
        if (!response.ok) return { ok: false, error: `HTTP ${response.status}` };
        return { ok: true, at: new Date().toISOString() };
      } catch (error) {
        return { ok: false, error: error instanceof Error ? error.message : 'Falha de rede' };
      }
    },
    async pull(deviceId: string) {
      const response = await fetch(`${endpoint}?device_id=eq.${encodeURIComponent(deviceId)}&select=payload`, { headers });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const rows = (await response.json()) as { payload: ProgressSnapshot }[];
      return rows[0]?.payload ?? null;
    },
  };
}
