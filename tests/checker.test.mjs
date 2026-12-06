// The answer checker (word order, other endings, synonyms, dropped pronouns) and the engine-drawn lesson tables.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const { buildIndex } = await import('../js/engine/morph.js');
const { checkAnswer, formAnalyser, forgivenNote } = await import('../js/engine/checker.js');
const { paradigmTable, conjugationTable } = await import('../js/engine/tables.js');
const lexicon = JSON.parse(readFileSync(new URL('../content/lexicon.json', import.meta.url), 'utf8'));
const analyse = formAnalyser(buildIndex(lexicon));

const pali = (typed, accepted, opts = {}) => checkAnswer(typed, [].concat(accepted), 'pali', { analyse, ...opts });

test('the book’s answer, word for word', () => {
  assert.deepEqual(pali('Naro gāmaṃ gacchati.', 'naro gāmaṃ gacchati'), { correct: true, exact: true, expected: 'naro gāmaṃ gacchati', notes: [] });
  assert.equal(pali('naro gamam gacchati', 'naro gāmaṃ gacchati').notes.join(), 'marks');
  assert.equal(pali('naro gamam gacchati', 'naro gāmaṃ gacchati', { strict: true }).correct, false);
});

test('another word order is right, with a note', () => {
  const r = pali('gāmaṃ naro gacchati', 'naro gāmaṃ gacchati');
  assert.equal(r.correct, true);
  assert.deepEqual(r.notes, ['order']);
  assert.match(forgivenNote(r.notes), /word order is free/);
});

test('another ending of the same case or person is right', () => {
  assert.deepEqual(pali('naro rukkhamhā patati', 'naro rukkhasmā patati').notes, ['form']);   // ablative -mhā / -smā
  assert.deepEqual(pali('mayaṃ pacimha', 'mayaṃ apacimha').notes, ['form']);                   // the a- augment is optional
  assert.deepEqual(pali('mayaṃ pacimha', 'mayaṃ apacimha', { strict: true }).notes, ['form']);
  assert.equal(pali('naro rukkhamhi patati', 'naro rukkhasmā patati').correct, false, 'the locative is another case');
  assert.equal(pali('so pacati', 'te pacanti').correct, false, 'the singular is another number');
});

test('a synonym the lesson lists, in the same case', () => {
  const same = [['kaññā', 'kumārī']];
  assert.deepEqual(pali('kumāriṃ passati', 'kaññaṃ passati', { same }).notes, ['synonym']);
  assert.equal(pali('kumāriṃ passati', 'kaññaṃ passati').correct, false, 'not without the lesson’s list');
  assert.equal(pali('kumārī passati', 'kaññaṃ passati', { same }).correct, false, 'the nominative is another case');
});

test('ahaṃ, mayaṃ, tvaṃ, tumhe may be left out; other words may not', () => {
  assert.deepEqual(pali('gacchāmi', 'ahaṃ gacchāmi').notes, ['pronoun']);
  assert.equal(pali('naro gacchati', 'naro gāmaṃ gacchati').correct, false);
  assert.equal(pali('naro gāmaṃ gacchati ca', 'naro gāmaṃ gacchati').correct, false, 'an extra word is wrong');
});

test('without the engine, only the words themselves are compared', () => {
  const r = checkAnswer('mayaṃ pacimha', ['mayaṃ apacimha'], 'pali');
  assert.equal(r.correct, false);
  assert.deepEqual(checkAnswer('gāmaṃ naro gacchati', ['naro gāmaṃ gacchati'], 'pali').notes, ['order']);
});

test('English answers: articles and punctuation do not count', () => {
  assert.equal(checkAnswer('The man goes to the village.', ['man goes to village'], 'english').correct, true);
  assert.equal(checkAnswer('man went to village', ['man goes to village'], 'english').correct, false);
});

const text = (t) => t.rows.map((r) => r.map((c) => c.replace(/<[^>]+>/g, '')));

test('lesson tables: a declension drawn by the engine', () => {
  const t = paradigmTable(lexicon, { word: 'vanitā' });
  assert.match(t.caption, /feminine in -ā/);
  assert.deepEqual(text(t)[0], ['Nominative', 'vanitā', 'vanitā, vanitāyo']);
  assert.equal(t.rows.length, 8);
  assert.deepEqual(text(t).at(-1)[0], 'Vocative', 'the vocative comes last, as in the book');
  assert.equal(paradigmTable(lexicon, { word: 'nara', cases: ['nom', 'acc'] }).rows.length, 2);
  assert.deepEqual(text(paradigmTable(lexicon, { word: 'so', gender: 'f', cases: ['nom'] }))[0], ['Nominative', 'sā', 'tā, tāyo']);
  assert.deepEqual(text(paradigmTable(lexicon, { word: 'pacanta', participle: true, gender: 'f', cases: ['nom'] }))[0], ['Nominative', 'pacantī', 'pacantī, pacantiyo']);
  assert.equal(paradigmTable(lexicon, { word: 'gacchati' }), null, 'a verb has no declension');
});

test('lesson tables: a conjugation drawn by the engine, irregular forms included', () => {
  assert.deepEqual(text(conjugationTable(lexicon, { word: 'gacchati', tense: 'fut' })),
    [['3rd person', 'so gamissati', 'te gamissanti'], ['2nd person', 'tvaṃ gamissasi', 'tumhe gamissatha'], ['1st person', 'ahaṃ gamissāmi', 'mayaṃ gamissāma']]);
  assert.deepEqual(text(conjugationTable(lexicon, { word: 'pacati', tense: 'aor', pronouns: false }))[0], ['3rd person', 'apaci / paci', 'apaciṃsu / paciṃsu']);
  assert.equal(conjugationTable(lexicon, { word: 'nara', tense: 'pres' }), null);
});
