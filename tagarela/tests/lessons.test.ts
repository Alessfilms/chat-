/// <reference types="node" />
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ALL_LESSONS, CHAPTERS } from '../data/chapters';
import { WORDS } from '../data/words';
import { GRAMMAR } from '../data/grammar';
import { buildLessonExercises, buildReviewExercises } from '../features/lessons/builder';
import { isAnswerCorrect } from '../features/lessons/validate';
import { createSession, sessionProgress, sessionReducer, sessionStats } from '../features/lessons/session';

test('todo conteúdo referenciado existe', () => {
  for (const lesson of ALL_LESSONS) {
    for (const id of [...lesson.items, ...(lesson.review ?? [])]) assert.ok(WORDS[id], `${lesson.id} → ${id}`);
    if (lesson.grammarId) assert.ok(GRAMMAR[lesson.grammarId], lesson.grammarId);
  }
  for (const w of Object.values(WORDS)) if (w.grammarId) assert.ok(GRAMMAR[w.grammarId], w.grammarId);
});

test('cada lição gera exercícios válidos e determinísticos', () => {
  for (const lesson of ALL_LESSONS) {
    const a = buildLessonExercises(lesson);
    const b = buildLessonExercises(lesson);
    assert.deepEqual(a, b);
    assert.ok(a.length >= 5, `${lesson.id} tem ${a.length} exercícios`);
    assert.equal(new Set(a.map((e) => e.id)).size, a.length, 'ids únicos');
    for (const ex of a) {
      if (ex.type === 'translation' || ex.type === 'listening') {
        assert.ok(ex.options.includes(ex.answer), `${ex.id} contém a resposta`);
        assert.equal(new Set(ex.options).size, ex.options.length, `${ex.id} sem opções repetidas`);
        assert.ok(isAnswerCorrect(ex, { kind: 'choice', value: ex.answer }));
      }
      if (ex.type === 'sentence') {
        for (const t of ex.tokens) assert.ok(ex.bank.includes(t));
        assert.ok(isAnswerCorrect(ex, { kind: 'tokens', value: ex.tokens }));
        assert.ok(!isAnswerCorrect(ex, { kind: 'tokens', value: [...ex.tokens].reverse() }) || ex.tokens.length === 1);
      }
    }
  }
});

test('os 5 tipos de exercício aparecem no conteúdo', () => {
  const types = new Set(ALL_LESSONS.flatMap((l) => buildLessonExercises(l).map((e) => e.type)));
  assert.deepEqual([...types].sort(), ['listening', 'pronunciation', 'sentence', 'translation', 'vocabulary']);
});

test('capítulo 1 está completo (pelo menos 5 lições)', () => {
  assert.ok(CHAPTERS[0].lessons.length >= 5);
});

test('sessão: erro volta para o fim da fila e conta como erro', () => {
  const exercises = buildLessonExercises(ALL_LESSONS[0]).filter((e) => e.type === 'translation' || e.type === 'listening').slice(0, 2);
  let s = createSession(exercises, 0);
  s = sessionReducer(s, { type: 'resolve', correct: false });
  assert.equal(s.phase, 'feedback');
  s = sessionReducer(s, { type: 'continue' });
  assert.equal(s.queue.length, 3, 'exercício errado reenfileirado');
  s = sessionReducer(s, { type: 'resolve', correct: true });
  s = sessionReducer(s, { type: 'continue' });
  s = sessionReducer(s, { type: 'resolve', correct: true });
  s = sessionReducer(s, { type: 'continue' });
  assert.equal(s.phase, 'finished');
  assert.equal(sessionProgress(s), 1);
  const stats = sessionStats(s, 1000);
  assert.equal(stats.total, 2);
  assert.equal(stats.correctFirstTry, 1);
  assert.equal(stats.mistakes, 1);
});

test('sessão: cartão de vocabulário avança sem feedback', () => {
  const ex = buildLessonExercises(ALL_LESSONS[0]).filter((e) => e.type === 'vocabulary').slice(0, 1);
  const s = sessionReducer(createSession(ex, 0), { type: 'resolve', correct: true, silent: true });
  assert.equal(s.phase, 'finished');
});

test('revisão monta exercícios a partir das palavras aprendidas', () => {
  const ex = buildReviewExercises(['hello', 'p_my_name', 'burger'], 'seed');
  assert.equal(ex.length, 3);
});
