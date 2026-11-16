/** Snapshot do progresso enviado ao backend. Versão serve para migrações futuras. */
export interface ProgressSnapshot {
  version: 1;
  deviceId: string;
  displayName: string;
  language: string;
  xp: number;
  streak: number;
  bestStreak: number;
  completedLessons: Record<string, unknown>;
  learnedWords: Record<string, unknown>;
  achievements: Record<string, string>;
  updatedAt: string;
}

export type SyncResult = { ok: true; at: string } | { ok: false; error: string };

export interface ProgressRepository {
  readonly name: string;
  readonly enabled: boolean;
  push(snapshot: ProgressSnapshot): Promise<SyncResult>;
  pull(deviceId: string): Promise<ProgressSnapshot | null>;
}
