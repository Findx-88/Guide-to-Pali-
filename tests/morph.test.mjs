import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const { nounForms, verbForms, buildIndex, search, parseQuery, describe: say, CASES } = await import('../js/engine/morph.js');
const lexicon = JSON.parse(readFileSync(new URL('../content/lexicon.json', import.meta.url), 'utf8'));
const index = buildIndex(lexicon);
const forms = (t, c, n) => t[c][n].map((f) => f.form);

test('nara declines exactly as the Primer teaches (all eight cases)', () => {
  const t = nounForms('nara', 'm');
  assert.deepEqual(forms(t, 'nom', 'sg'), ['naro']);
  assert.deepEqual(forms(t, 'nom', 'pl'), ['narā']);
  assert.deepEqual(forms(t, 'voc', 'sg'), ['nara']);
  assert.deepEqual(forms(t, 'acc', 'sg'), ['naraṃ']);
  assert.deepEqual(forms(t, 'acc', 'pl'), ['nare']);
  assert.deepEqual(forms(t, 'ins', 'sg'), ['narena']);
  assert.deepEqual(forms(t, 'ins', 'pl'), ['narehi', 'narebhi']);
  assert.deepEqual(forms(t, 'abl', 'sg'), ['narā', 'naramhā', 'narasmā']);
  assert.deepEqual(forms(t, 'dat', 'sg'), ['narāya', 'narassa']);
  assert.deepEqual(forms(t, 'dat', 'pl'), ['narānaṃ']);
  assert.deepEqual(forms(t, 'gen', 'sg'), ['narassa']);
  assert.deepEqual(forms(t, 'loc', 'sg'), ['nare', 'naramhi', 'narasmiṃ']);
  assert.deepEqual(forms(t, 'loc', 'pl'), ['naresu']);
  assert.ok(t.ins.pl[1].archaic, 'narebhi is flagged archaic');
});

test('neuter nouns differ only in Nom / Voc / Acc', () => {
  const t = nounForms('phala', 'n');
  assert.deepEqual(forms(t, 'nom', 'sg'), ['phalaṃ']);
  assert.deepEqual(forms(t, 'acc', 'pl'), ['phalāni']);
  assert.deepEqual(forms(t, 'ins', 'sg'), ['phalena']);
  assert.deepEqual(forms(t, 'loc', 'pl'), ['phalesu']);
});

test('verb forms: regular pattern and irregular overrides', () => {
  const p = verbForms('pacati');
  assert.deepEqual([p.present.pl[0], p.gerund[0], p.infinitive[0], p.participle[0], p.participle[1]], ['pacanti', 'pacitvā', 'pacituṃ', 'pacanta', 'pacamāna']);
  const g = verbForms('gacchati', { gerund: ['gantvā'], infinitive: ['gantuṃ'] });
  assert.deepEqual([g.present.pl[0], g.gerund[0], g.infinitive[0], g.participle[0]], ['gacchanti', 'gantvā', 'gantuṃ', 'gacchanta']);
  const d = verbForms('dadāti', { pres3pl: 'dadanti', gerund: ['datvā'], infinitive: ['dātuṃ'], participle: 'dadanta' });
  assert.equal(d.present.pl[0], 'dadanti');
  assert.deepEqual(verbForms('sakkoti', { pres3pl: 'sakkonti', gerund: [], infinitive: [], participle: null }).participle, []);
});

test('searching an inflected form identifies word, meaning and case', () => {
  const r = search(index, 'narasmiṃ');
  assert.equal(r[0].entry.id, 'nara');
  assert.deepEqual(r[0].matches.filter((m) => m.via === 'form').map((m) => say(m.row)), ['Locative singular']);
  assert.deepEqual(r[0].entry.meaning, ['man', 'person']);
});

test('diacritics are optional in the search box', () => {
  assert.equal(search(index, 'narasmim')[0].entry.id, 'nara');
  assert.equal(search(index, 'kumaro')[0].entry.id, 'kumāra');
  assert.equal(search(index, 'bhikkhu')[0].entry.introduced, 27, 'bhikkhu now comes from the book list (Lesson 27)');
  assert.equal(search(index, 'kanna')[0].entry.id, 'kaññā');
});

test('ambiguous forms list every analysis', () => {
  const r = search(index, 'narā').find((x) => x.entry.id === 'nara');
  const names = r.matches.filter((m) => m.via === 'form').map((m) => say(m.row)).sort();
  assert.deepEqual(names, ['Ablative singular', 'Nominative plural', 'Vocative plural']);
  const g = search(index, 'narassa')[0].matches.map((m) => say(m.row)).sort();
  assert.deepEqual(g, ['Dative singular', 'Genitive singular']);
});

test('typing the dictionary word is not mislabelled as a grammatical form', () => {
  const r = search(index, 'nara')[0];
  assert.equal(r.entry.id, 'nara');
  assert.ok(r.matches.every((m) => m.via !== 'form'));
});

test('English search and verb forms', () => {
  assert.ok(search(index, 'man').some((r) => r.entry.id === 'nara' && r.matches.some((m) => m.via === 'meaning')));
  const g = search(index, 'gantvā')[0];
  assert.equal(g.entry.id, 'gacchati');
  assert.equal(say(g.matches[0].row), 'Gerund');
  assert.equal(search(index, 'disvā')[0].entry.id, 'passati');
  assert.equal(search(index, 'daṭṭhuṃ')[0].entry.id, 'passati');
});

test('grammar words narrow the search: "nara locative"', () => {
  const p = parseQuery('nara locative');
  assert.deepEqual([p.text, p.case], ['nara', 'loc']);
  const r = search(index, 'nara locative');
  assert.equal(r[0].entry.id, 'nara');
  assert.equal(r[0].focus.case, 'loc');
  assert.equal(parseQuery('man').case, null);
});

test('every lexicon word produces at least one form and no empty strings', () => {
  for (const e of lexicon) {
    const rows = index.rowsById.get(e.id);
    assert.ok(rows.length > 0, e.id);
    for (const r of rows) assert.ok(r.form && !/undefined/.test(r.form), `${e.id}: ${r.form}`);
  }
  assert.equal(CASES.length, 8);
});

// ───────── The Primer's full word lists (content/vocabulary → lexicon) ─────────
const top = (q) => search(index, q)[0]?.entry;

test('every word of the book lists is in the lexicon (Lessons 1–32)', () => {
  const book = [
    ...JSON.parse(readFileSync(new URL('../content/vocabulary/verbs.json', import.meta.url), 'utf8')).verbs,
    ...JSON.parse(readFileSync(new URL('../content/vocabulary/words.json', import.meta.url), 'utf8')).words,
  ];
  assert.ok(book.length > 580, `book lists hold ${book.length} words`);
  const known = new Set(lexicon.flatMap((e) => [e.lemma, ...(e.variants || [])].map((w) => w.toLowerCase())));
  const missing = book.filter((b) => ![b.lemma, ...b.variants].some((w) => known.has(w.toLowerCase()))).map((b) => b.lemma);
  assert.deepEqual(missing, []);
});

test('book-only words: found by lemma and English, tagged with the lesson that teaches them', () => {
  assert.equal(top('kaññā').id, 'kaññā');
  assert.equal(top('kaññā').introduced, 18);
  assert.deepEqual(top('kaññā').lessons, [], 'not in an app lesson yet, so kept out of flashcards');
  assert.equal(top('aggi').introduced, 25);
  assert.ok(search(index, 'elephant').some((r) => r.entry.id === 'hatthī'));
  assert.equal(top('satthu').gender, 'm');
});

test('variant spellings find the word', () => {
  assert.equal(top('pibati').id, 'pivati');
  assert.equal(top('dadāti').id, 'dadāti');
  assert.equal(top('deti').id, 'dadāti');
  assert.equal(top('itthi').id, 'itthī');
  assert.equal(top('khaṇati').id, 'khanati', 'saved progress id kept; book spelling shown');
  assert.equal(top('khaṇati').lemma, 'khaṇati');
});

test('nouns of other patterns are never given -a endings', () => {
  assert.ok(!index.byForm.has('aggio'));
  assert.ok(index.rowsById.get('aggi').every((r) => r.classId === 'i-m'));
  assert.ok(index.rowsById.get('kaññā').every((r) => r.classId === 'ā-f'));
  assert.deepEqual(index.rowsById.get('pabhāte').map((r) => r.form), ['pabhāte'], 'an adverb in form: no table');
});

test('atthi: they are = santi', () => {
  const e = lexicon.find((x) => x.id === 'atthi');
  assert.deepEqual(verbForms(e.lemma, e.irregular).present.pl, ['santi']);
});
