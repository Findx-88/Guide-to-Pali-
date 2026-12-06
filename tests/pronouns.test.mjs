// Pronouns (Lessons 31–32), cell by cell as the Pāli Primer prints them: Nom., Acc., Ins., Abl., Dat., Gen., Loc.
// Bracketed (older) forms are marked with `*`.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const { declensions, decline, buildIndex, search, describeAll } = await import('../js/engine/morph.js');
const lexicon = JSON.parse(readFileSync(new URL('../content/lexicon.json', import.meta.url), 'utf8'));
const index = buildIndex(lexicon);
const entry = (id) => lexicon.find((e) => e.id === id);
const ORDER = ['nom', 'acc', 'ins', 'abl', 'dat', 'gen', 'loc'];

function golden(title, id, gender, book) {
  test(`${title}: ${id}${gender ? ` (${gender})` : ''}`, () => {
    const d = declensions(entry(id)).find((x) => x.gender === gender);
    const t = decline(d.lemma, d.classId);
    const cell = (forms) => forms.map((f) => f.form + (f.archaic ? '*' : '')).join(', ');
    assert.deepEqual(ORDER.map((c) => [cell(t[c].sg), cell(t[c].pl)]), book);
    assert.deepEqual([t.voc.sg, t.voc.pl], [[], []], 'pronouns have no vocative');
  });
}

golden('Lesson 31, first person', 'ahaṃ', null, [
  ['ahaṃ', 'mayaṃ, amhe'], ['maṃ, mamaṃ', 'amhe, amhākaṃ, no'], ['mayā, me', 'amhehi, no'], ['mayā', 'amhehi'],
  ['mama, mayhaṃ, mamaṃ, me', 'amhaṃ, amhākaṃ, no'], ['mama, mayhaṃ, mamaṃ, me', 'amhaṃ, amhākaṃ, no'], ['mayi', 'amhesu']]);
golden('Lesson 31, second person', 'tvaṃ', null, [
  ['tvaṃ, tuvaṃ', 'tumhe'], ['taṃ, tavaṃ, tuvaṃ', 'tumhe, tumhākaṃ, vo'], ['tvayā, tayā, te', 'tumhehi, vo'], ['tvayā, tayā', 'tumhehi, vo'],
  ['tava, tuyhaṃ, te', 'tumhaṃ, tumhākaṃ, vo'], ['tava, tuyhaṃ, te', 'tumhaṃ, tumhākaṃ, vo'], ['tvayi, tayi', 'tumhesu']]);

golden('Lesson 32, relative, masculine', 'yo', 'm', [
  ['yo', 'ye'], ['yaṃ', 'ye'], ['yena', 'yehi'], ['yamhā, yasmā', 'yehi'], ['yassa', 'yesaṃ, yesānaṃ*'], ['yassa', 'yesaṃ, yesānaṃ*'], ['yamhi, yasmiṃ', 'yesu']]);
golden('Lesson 32, demonstrative, masculine', 'so', 'm', [
  ['so', 'te'], ['taṃ', 'te'], ['tena', 'tehi'], ['tamhā, tasmā', 'tehi'], ['tassa', 'tesaṃ, tesānaṃ*'], ['tassa', 'tesaṃ, tesānaṃ*'], ['tamhi, tasmiṃ', 'tesu']]);
golden('Lesson 32, interrogative, masculine', 'ko', 'm', [
  ['ko', 'ke'], ['kaṃ', 'ke'], ['kena', 'kehi'], ['kasmā, kismā', 'kehi'], ['kassa, kissa', 'kesaṃ, kesānaṃ*'], ['kassa, kissa', 'kesaṃ, kesānaṃ*'],
  ['kamhi, kasmiṃ, kimhi, kismiṃ', 'kesu']]);

golden('Lesson 32, relative, feminine', 'yo', 'f', [
  ['yā', 'yā, yāyo'], ['yaṃ', 'yā, yāyo'], ['yāya', 'yāhi'], ['yāya', 'yāhi'], ['yassā, yāya', 'yāsaṃ, yāsānaṃ*'], ['yassā, yāya', 'yāsaṃ, yāsānaṃ*'], ['yassaṃ, yāyaṃ', 'yāsu']]);
golden('Lesson 32, demonstrative, feminine', 'so', 'f', [
  ['sā', 'tā, tāyo'], ['taṃ', 'tā, tāyo'], ['tāya', 'tāhi'], ['tāya', 'tāhi'], ['tassā, tāya', 'tāsaṃ, tāsānaṃ*'], ['tassā, tāya', 'tāsaṃ, tāsānaṃ*'], ['tassaṃ, tāyaṃ', 'tāsu']]);
golden('Lesson 32, interrogative, feminine', 'ko', 'f', [
  ['kā', 'kā, kāyo'], ['kaṃ', 'kā, kāyo'], ['kāya', 'kāhi'], ['kāya', 'kāhi'], ['kassā, kāya', 'kāsaṃ, kāsānaṃ*'], ['kassā, kāya', 'kāsaṃ, kāsānaṃ*'], ['kassaṃ, kāyaṃ', 'kāsu']]);

test('Lesson 32: the neuter differs from the masculine only in Nom. and Acc.', () => {
  const t = (id) => { const d = declensions(entry(id)).find((x) => x.gender === 'n'); return decline(d.lemma, d.classId); };
  const nomAcc = (id) => ['nom', 'acc'].map((c) => [t(id)[c].sg, t(id)[c].pl].map((f) => f.map((x) => x.form).join(', ')));
  assert.deepEqual(nomAcc('yo'), [['yaṃ', 'yāni, ye'], ['yaṃ', 'yāni, ye']]);
  assert.deepEqual(nomAcc('so'), [['taṃ', 'tāni, te'], ['taṃ', 'tāni, te']]);
  assert.deepEqual(nomAcc('ko'), [['kiṃ', 'kāni, ke'], ['kiṃ', 'kāni, ke']]);
  assert.deepEqual(t('so').ins.sg.map((f) => f.form), ['tena']);
});

test('Lesson 32: the indefinite particle -ci', () => {
  const forms = new Set(index.rowsById.get('koci').map((r) => r.form));
  for (const f of ['koci', 'kenaci', 'kiñci', 'kāci', 'kāyaci', 'kañci']) assert.ok(forms.has(f), f);
  assert.ok(![...forms].some((f) => f.includes('kesānaṃci')), 'older forms are not given -ci');
});

const analyses = (q, id) => {
  const r = search(index, q).find((x) => x.entry.id === id);
  return r ? describeAll(r.matches.filter((m) => m.via === 'form').map((m) => m.row)) : null;
};

test('search: a pronoun form names its case, and every pronoun it can belong to', () => {
  assert.deepEqual(analyses('mayaṃ', 'ahaṃ'), ['Nominative plural']);
  assert.deepEqual(analyses('mayhaṃ', 'ahaṃ'), ['Dative or genitive singular']);
  assert.deepEqual(analyses('tassā', 'so'), ['Dative or genitive singular feminine']);
  assert.deepEqual(analyses('tena', 'so'), ['Instrumental singular masculine or neuter']);
  // te: "you" (Ins./Dat./Gen. of tvaṃ) or "they" (so, plural)
  assert.deepEqual(analyses('te', 'tvaṃ'), ['Instrumental, dative or genitive singular']);
  assert.deepEqual(analyses('te', 'so'), ['Nominative or accusative plural masculine or neuter']);
});

test('search: pronouns in the book’s Lesson 31–32 sentences are understood', () => {
  for (const [form, id] of [['mama', 'ahaṃ'], ['amhe', 'ahaṃ'], ['amhākaṃ', 'ahaṃ'], ['amhehi', 'ahaṃ'], ['tayā', 'tvaṃ'], ['tumhākaṃ', 'tvaṃ'],
    ['tuyhaṃ', 'tvaṃ'], ['yassa', 'yo'], ['yāni', 'yo'], ['yāya', 'yo'], ['yassaṃ', 'yo'], ['yāsaṃ', 'yo'], ['yāsu', 'yo'], ['tāni', 'so'],
    ['tāyo', 'so'], ['kena', 'ko'], ['kassa', 'ko'], ['kehi', 'ko'], ['kesaṃ', 'ko'], ['kāya', 'ko'], ['kiñci', 'koci']]) {
    assert.ok(analyses(form, id)?.length, `${form} → ${id}`);
  }
});
