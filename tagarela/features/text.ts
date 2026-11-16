/** Utilitários de texto compartilhados por validação e pronúncia. */

const CONTRACTIONS: Record<string, string> = {
  "i'm": 'i am',
  "you're": 'you are',
  "it's": 'it is',
  "that's": 'that is',
  "what's": 'what is',
  "i'd": 'i would',
  "let's": 'let us',
  "don't": 'do not',
  "can't": 'cannot',
  "where's": 'where is',
  "how's": 'how is',
};

const NUMBER_WORDS: Record<string, string> = {
  '1': 'one', '2': 'two', '3': 'three', '4': 'four', '5': 'five',
};

/** minúsculas, sem pontuação (exceto apóstrofo), espaços normalizados. */
export function normalizeText(input: string): string {
  return input
    .toLowerCase()
    .replace(/[’‘`´]/g, "'")
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9'\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Normaliza e expande contrações, para que "I'm" == "I am". */
export function canonicalWords(input: string): string[] {
  const words = normalizeText(input)
    .split(' ')
    .filter(Boolean)
    .flatMap((word) => (CONTRACTIONS[word] ?? NUMBER_WORDS[word] ?? word).split(' '));
  return words.map((word) => word.replace(/'/g, ''));
}

export function sameMeaningText(a: string, b: string): boolean {
  return canonicalWords(a).join(' ') === canonicalWords(b).join(' ');
}

export function levenshtein<T>(a: readonly T[], b: readonly T[], eq: (x: T, y: T) => boolean = (x, y) => x === y): number {
  const dp: number[] = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    let prev = dp[0];
    dp[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const tmp = dp[j];
      dp[j] = Math.min(dp[j] + 1, dp[j - 1] + 1, prev + (eq(a[i - 1], b[j - 1]) ? 0 : 1));
      prev = tmp;
    }
  }
  return dp[b.length];
}

/** Similaridade 0–1 entre duas palavras com base na distância de edição. */
export function wordSimilarity(a: string, b: string): number {
  if (a === b) return 1;
  const max = Math.max(a.length, b.length);
  if (max === 0) return 1;
  return 1 - levenshtein(a.split(''), b.split('')) / max;
}

/** Divide uma frase em blocos para o exercício de montagem (sem pontuação final). */
export function tokenize(sentence: string): string[] {
  return sentence
    .replace(/[’]/g, "'")
    .split(/\s+/)
    .map((t) => t.replace(/^[^A-Za-z0-9']+|[^A-Za-z0-9']+$/g, ''))
    .filter(Boolean);
}
