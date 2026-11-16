/// <reference types="node" />
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bestReplyMatch, scorePronunciation } from '../features/pronunciation/compare';
import { canonicalWords, sameMeaningText, tokenize } from '../features/text';

test('normaliza contrações e pontuação', () => {
  assert.deepEqual(canonicalWords("I'm fine, thank you."), ['i', 'am', 'fine', 'thank', 'you']);
  assert.ok(sameMeaningText("I’d like a coffee.", 'i would like a coffee'));
  assert.deepEqual(tokenize('Hello, how are you?'), ['Hello', 'how', 'are', 'you']);
});

test('pronúncia exata passa com 100%', () => {
  const r = scorePronunciation('A burger, please.', ['a burger please']);
  assert.equal(r.passed, true);
  assert.equal(r.score, 1);
  assert.ok(r.words.every((w) => w.status === 'ok'));
});

test('usa a melhor alternativa do reconhecedor', () => {
  const r = scorePronunciation('A burger', ['a booger', 'a burger']);
  assert.equal(r.passed, true);
  assert.equal(r.heard, 'a burger');
});

test('palavra parecida conta como "close" e palavra ausente como "missed"', () => {
  const r = scorePronunciation('Where is the station?', ['where is the stashun']);
  assert.equal(r.words[3].status, 'close');
  const missing = scorePronunciation('Turn left at the corner.', ['turn left']);
  assert.equal(missing.passed, false);
  assert.equal(missing.words[4].status, 'missed');
});

test('transcrição vazia nunca é aprovada', () => {
  const r = scorePronunciation('Hello', []);
  assert.equal(r.passed, false);
  assert.equal(r.score, 0);
});

test('exigência muda o limite de aprovação', () => {
  const heard = ['i like coffee'];
  const relaxed = scorePronunciation("I'd like a coffee.", heard, 'relaxed');
  const strict = scorePronunciation("I'd like a coffee.", heard, 'strict');
  assert.equal(relaxed.passed, true);
  assert.equal(strict.passed, false);
});

test('prática ao vivo escolhe a resposta aceita mais próxima', () => {
  const best = bestReplyMatch(['To go, please.', 'For here, please.'], ['for here please']);
  assert.equal(best.reply, 'For here, please.');
  assert.equal(best.result.passed, true);
});
