export type LanguageCode = 'en' | 'es' | 'fr';

export type IllustrationId =
  | 'burger' | 'fries' | 'soda' | 'water' | 'coffee' | 'tea' | 'juice' | 'bill' | 'card' | 'togo'
  | 'wave' | 'sun' | 'moon' | 'heart' | 'globe' | 'city' | 'name' | 'friend' | 'star'
  | 'bus' | 'taxi' | 'ticket' | 'map' | 'hotel' | 'station' | 'left' | 'right' | 'straight' | 'help' | 'chat';

export type CharacterId = 'lia' | 'davi' | 'noa' | 'piu';

export interface Word {
  id: string;
  en: string;
  pt: string;
  /** Exemplo de uso em inglês + tradução. */
  example?: { en: string; pt: string };
  illustration?: IllustrationId;
  kind: 'word' | 'phrase';
  grammarId?: string;
}

export interface Lesson {
  id: string;
  chapterId: string;
  title: string;
  subtitle: string;
  /** Itens apresentados como novos nesta lição (palavras e frases). */
  items: string[];
  /** Itens de lições anteriores que reaparecem como revisão. */
  review?: string[];
  grammarId?: string;
}

export interface Chapter {
  id: string;
  number: number;
  title: string;
  /** Título quebrado em duas linhas, como na referência. */
  titleLines: [string, string];
  description: string;
  character: CharacterId;
  scene: 'hello' | 'cafe' | 'city';
  accent: 'green' | 'orange' | 'blue';
  lessons: Lesson[];
}

export interface GrammarTopic {
  id: string;
  title: string;
  summary: string;
  points: string[];
  examples: { en: string; pt: string }[];
  tip?: string;
}

export type ExerciseTag = 'NOVA PALAVRA' | 'NOVA FRASE' | 'REVISÃO' | 'DESAFIO';

export type Exercise =
  | { id: string; type: 'vocabulary'; wordId: string }
  | { id: string; type: 'pronunciation'; wordId: string; tag: ExerciseTag }
  | {
      id: string;
      type: 'translation';
      wordId: string;
      direction: 'en-pt' | 'pt-en';
      options: string[];
      answer: string;
    }
  | { id: string; type: 'listening'; wordId: string; options: string[]; answer: string }
  | { id: string; type: 'sentence'; wordId: string; tokens: string[]; bank: string[] };

export type ExerciseType = Exercise['type'];

export interface LiveTurn {
  /** Fala do personagem. */
  line: string;
  linePt: string;
  /** Respostas aceitas do usuário (em inglês). `{name}` é trocado pelo nome do usuário. */
  replies: string[];
  hintPt: string;
}

export interface LiveScenario {
  id: string;
  chapterId: string;
  title: string;
  description: string;
  character: CharacterId;
  characterName: string;
  turns: LiveTurn[];
  farewell: string;
}
