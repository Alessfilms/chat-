export type AchievementIcon = 'medal' | 'flame' | 'book' | 'star' | 'mic' | 'trophy' | 'bolt' | 'chat';

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  icon: AchievementIcon;
  tone: 'green' | 'blue' | 'orange' | 'yellow' | 'navy' | 'red';
  /** Métrica comparada com `goal`. */
  metric: 'lessons' | 'streak' | 'words' | 'perfect' | 'xp' | 'pronunciations' | 'chapters' | 'live';
  goal: number;
}

export const ACHIEVEMENTS: AchievementDef[] = [
  { id: 'first_lesson', title: 'Primeiro passo', description: 'Conclua sua primeira lição.', icon: 'medal', tone: 'green', metric: 'lessons', goal: 1 },
  { id: 'lessons_10', title: 'Embalado', description: 'Conclua 10 lições.', icon: 'trophy', tone: 'yellow', metric: 'lessons', goal: 10 },
  { id: 'streak_3', title: 'Pegando fogo', description: 'Mantenha 3 dias de sequência.', icon: 'flame', tone: 'orange', metric: 'streak', goal: 3 },
  { id: 'streak_7', title: 'Semana perfeita', description: 'Mantenha 7 dias de sequência.', icon: 'flame', tone: 'red', metric: 'streak', goal: 7 },
  { id: 'words_10', title: 'Colecionador', description: 'Aprenda 10 palavras ou frases.', icon: 'book', tone: 'blue', metric: 'words', goal: 10 },
  { id: 'words_30', title: 'Dicionário vivo', description: 'Aprenda 30 palavras ou frases.', icon: 'book', tone: 'navy', metric: 'words', goal: 30 },
  { id: 'perfect', title: 'Sem errar', description: 'Termine uma lição sem nenhum erro.', icon: 'star', tone: 'yellow', metric: 'perfect', goal: 1 },
  { id: 'speaker_10', title: 'Boa de papo', description: 'Acerte 10 exercícios de pronúncia.', icon: 'mic', tone: 'blue', metric: 'pronunciations', goal: 10 },
  { id: 'xp_200', title: 'Energia total', description: 'Acumule 200 XP.', icon: 'bolt', tone: 'yellow', metric: 'xp', goal: 200 },
  { id: 'chapter_1', title: 'Capítulo fechado', description: 'Complete um capítulo inteiro.', icon: 'trophy', tone: 'green', metric: 'chapters', goal: 1 },
  { id: 'live_1', title: 'Ao vivo!', description: 'Termine uma prática ao vivo.', icon: 'chat', tone: 'orange', metric: 'live', goal: 1 },
];
