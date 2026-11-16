import type { Exercise, Lesson, Word } from '../../types/content';
import { WORDS } from '../../data/words';
import { CHAPTERS } from '../../data/chapters';
import { pickDistinct, seededRandom, shuffle } from '../random';
import { tokenize } from '../text';

const EXTRA_TOKENS = ['the', 'is', 'my', 'please', 'you', 'a', 'to', 'can', 'are', 'here', 'it', 'me', 'have', 'from'];

function chapterPool(chapterId: string): Word[] {
  const chapter = CHAPTERS.find((c) => c.id === chapterId);
  const ids = chapter ? chapter.lessons.flatMap((l) => [...l.items, ...(l.review ?? [])]) : [];
  return [...new Set(ids)].map((id) => WORDS[id]).filter(Boolean);
}

function distractorPool(word: Word, chapterId: string | null): Word[] {
  const local = chapterId ? chapterPool(chapterId) : [];
  const global = Object.values(WORDS);
  const sameKind = (list: Word[]) => list.filter((w) => w.kind === word.kind && w.id !== word.id);
  const pool = sameKind(local);
  const merged = pool.length >= 3 ? pool : [...pool, ...sameKind(global)];
  // Remove textos repetidos (en ou pt) para nunca gerar alternativas iguais.
  const seen = new Set<string>();
  return merged.filter((w) => {
    const key = `${w.en.toLowerCase()}|${w.pt.toLowerCase()}`;
    if (seen.has(key) || seen.has(w.id)) return false;
    seen.add(key);
    seen.add(w.id);
    return true;
  });
}

/** Escolhe `count` textos distintos entre si e diferentes da resposta. */
function uniqueValues(pool: Word[], field: 'en' | 'pt', answer: string, count: number, rand: () => number): string[] {
  const out: string[] = [];
  for (const w of shuffle(pool, rand)) {
    const v = w[field];
    if (v.toLowerCase() === answer.toLowerCase() || out.some((o) => o.toLowerCase() === v.toLowerCase())) continue;
    out.push(v);
    if (out.length === count) break;
  }
  return out;
}

export function buildTranslation(word: Word, direction: 'en-pt' | 'pt-en', rand: () => number, chapterId: string | null): Exercise {
  const field = direction === 'en-pt' ? 'pt' : 'en';
  const distractors = uniqueValues(distractorPool(word, chapterId), field, word[field], 3, rand);
  return {
    id: `tr-${direction}-${word.id}`,
    type: 'translation',
    wordId: word.id,
    direction,
    answer: word[field],
    options: shuffle([word[field], ...distractors], rand),
  };
}

export function buildListening(word: Word, rand: () => number, chapterId: string | null): Exercise {
  const distractors = uniqueValues(distractorPool(word, chapterId), 'en', word.en, 2, rand);
  return {
    id: `ls-${word.id}`,
    type: 'listening',
    wordId: word.id,
    answer: word.en,
    options: shuffle([word.en, ...distractors], rand),
  };
}

export function buildSentence(word: Word, rand: () => number): Exercise {
  const tokens = tokenize(word.en);
  const lower = new Set(tokens.map((t) => t.toLowerCase()));
  const extras = pickDistinct(EXTRA_TOKENS, tokens.length > 4 ? 3 : 2, rand, (t) => lower.has(t));
  return {
    id: `st-${word.id}`,
    type: 'sentence',
    wordId: word.id,
    tokens,
    bank: shuffle([...tokens, ...extras], rand),
  };
}

/**
 * Gera a sequência de exercícios de uma lição:
 * 1. apresentação de cada item novo (cartão ilustrado + pronúncia);
 * 2. bloco de prática misturando tradução, escuta e montagem;
 * 3. itens de revisão de lições anteriores.
 */
export function buildLessonExercises(lesson: Lesson): Exercise[] {
  const rand = seededRandom(lesson.id);
  const items = lesson.items.map((id) => WORDS[id]).filter(Boolean);
  const review = (lesson.review ?? []).map((id) => WORDS[id]).filter(Boolean);

  const intro: Exercise[] = [];
  for (const word of items) {
    if (word.kind === 'word') {
      intro.push({ id: `vc-${word.id}`, type: 'vocabulary', wordId: word.id });
      intro.push({ id: `pr-${word.id}`, type: 'pronunciation', wordId: word.id, tag: 'NOVA PALAVRA' });
    } else {
      intro.push({ id: `pr-${word.id}`, type: 'pronunciation', wordId: word.id, tag: 'NOVA FRASE' });
    }
  }

  const practice: Exercise[] = [];
  items.forEach((word, index) => {
    if (word.kind === 'word') {
      practice.push(index % 2 === 0 ? buildTranslation(word, 'en-pt', rand, lesson.chapterId) : buildListening(word, rand, lesson.chapterId));
    } else {
      practice.push(buildSentence(word, rand));
      if (index % 2 === 1) practice.push(buildListening(word, rand, lesson.chapterId));
    }
  });

  const reviewEx: Exercise[] = review.map((word, index) => {
    if (word.kind === 'phrase') return index % 2 === 0 ? buildSentence(word, rand) : { id: `pr-rv-${word.id}`, type: 'pronunciation', wordId: word.id, tag: 'REVISÃO' };
    return buildTranslation(word, 'pt-en', rand, lesson.chapterId);
  });

  // Intercala revisão no meio da prática para variar o ritmo.
  const mixed = shuffle([...practice, ...reviewEx], rand);
  return [...intro, ...mixed].map((ex, i) => ({ ...ex, id: `${ex.id}-${i}` }));
}

/** Sessão de revisão a partir de palavras já aprendidas. */
export function buildReviewExercises(wordIds: string[], seed: string): Exercise[] {
  const rand = seededRandom(seed);
  const words = wordIds.map((id) => WORDS[id]).filter(Boolean);
  const out: Exercise[] = [];
  words.forEach((word, index) => {
    const mode = index % 3;
    if (word.kind === 'phrase') {
      out.push(mode === 0 ? buildSentence(word, rand) : mode === 1 ? buildListening(word, rand, null) : { id: `pr-${word.id}`, type: 'pronunciation', wordId: word.id, tag: 'REVISÃO' });
    } else {
      out.push(mode === 0 ? buildTranslation(word, 'pt-en', rand, null) : mode === 1 ? buildListening(word, rand, null) : { id: `pr-${word.id}`, type: 'pronunciation', wordId: word.id, tag: 'REVISÃO' });
    }
  });
  return shuffle(out, rand).map((ex, i) => ({ ...ex, id: `${ex.id}-rv${i}` }));
}

/** Palavras introduzidas (novas) em uma lição: viram "aprendidas" ao concluir. */
export function lessonWordIds(lesson: Lesson): string[] {
  return [...lesson.items];
}
