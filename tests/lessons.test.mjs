// Checks every lesson file (content/lessons) against the grammar engine, published and draft alike:
//   • its shape: ids, chapter, exercise kinds, items, practice sentences;
//   • every Pāli word in examples, practice sentences, exercise prompts and answers is understood by the engine
//     (a typo in an answer shows up here);
//   • every word of its vocabulary is in the lexicon, and nouns, adjectives and verbs can be declined or conjugated;
//   • the tables it asks the engine to draw (`paradigm`, `conjugation` blocks) can be drawn;
//   • an exercise with `grammar` (e.g. { "tense": "fut" }) has that form in every Pāli answer.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

const { buildIndex, splitWord, rowFits, declensions, verbForms } = await import('../js/engine/morph.js');
const { paradigmTable, conjugationTable, findEntry } = await import('../js/engine/tables.js');
const root = new URL('../', import.meta.url);
const read = (p) => JSON.parse(readFileSync(new URL(p, root), 'utf8'));
const lexicon = read('content/lexicon.json');
const index = buildIndex(lexicon);
const chapters = new Set(readdirSync(new URL('content/chapters', root)).map((f) => read(`content/chapters/${f}`).number));
const lessons = readdirSync(new URL('content/lessons', root)).filter((f) => f.endsWith('.json')).sort()
  .map((f) => ({ file: f, ...read(`content/lessons/${f}`) }));

/** The Pāli words of a text: HTML tags removed (they mark endings inside words), English glosses "(sick)" dropped. */
const words = (text) => text.replace(/<[^>]+>/g, '').replace(/\([^)]*\)/g, ' ').split(/[^\p{L}\p{M}]+/u).filter(Boolean);
const readings = (w) => {
  const k = index.strip(w.toLowerCase());
  return [...(index.byForm.get(k) || []), ...splitWord(index, k).map((s) => s.row)];
};
const paliTexts = (l) => [
  ...(l.examples || []).map((e) => e.pali),
  ...(l.sentences || []).flatMap((s) => s.pali),
  ...(l.exercises || []).flatMap((e) => (e.kind === 'to_english' ? e.items.map((i) => i.prompt) : e.items.flatMap((i) => [i.answer, ...(i.alts || [])]))),
].filter(Boolean);

test('there are lessons to check', () => assert.ok(lessons.length >= 11));

for (const l of lessons) {
  const label = `${l.id} (${l.published === false ? 'draft' : 'published'})`;

  test(`${label}: shape`, () => {
    assert.equal(l.file, `lesson-${String(l.number).padStart(2, '0')}.json`);
    assert.equal(l.id, `l${String(l.number).padStart(2, '0')}`);
    assert.ok(chapters.has(l.chapter), `chapter ${l.chapter} has a file in content/chapters`);
    assert.ok(l.title && l.teach?.length, 'a title and something to teach');
    const exIds = (l.exercises || []).map((e) => e.id);
    assert.equal(new Set(exIds).size, exIds.length, 'exercise ids are unique');
    for (const e of l.exercises || []) {
      assert.ok(['to_english', 'to_pali'].includes(e.kind), `${e.id}: kind ${e.kind}`);
      assert.ok(e.items.length, `${e.id}: has items`);
      assert.ok(e.optional === undefined || e.optional === true, `${e.id}: optional is true or left out`);
      for (const it of e.items) {
        assert.ok(it.prompt, `${e.id}: every item has a prompt`);
        assert.ok(Array.isArray(it.alts ?? []), `${e.id}: alts is a list`);
        if (l.published !== false) assert.ok(it.answer, `${e.id}: “${it.prompt}” has an answer`);
        assert.ok(!(it.alts || []).includes(it.answer), `${e.id}: “${it.answer}” is not repeated in alts`);
      }
    }
    for (const s of l.sentences || []) {
      assert.equal(s.type, 'sentence');
      assert.ok(['p2e', 'e2p'].includes(s.dir) && s.pali.length && s.english.length, `sentence ${s.pali[0]}`);
    }
    for (const t of l.teach) for (const b of t.blocks) assert.ok(b.type, `${t.id}: every block has a type`);
  });

  test(`${label}: every Pāli word is understood by the engine`, () => {
    const unknown = new Set();
    for (const text of paliTexts(l)) for (const w of words(text)) if (!readings(w).length) unknown.add(w);
    assert.deepEqual([...unknown], [], 'unknown words: a typo, or a word missing from the lexicon (content/vocabulary/corrections.json)');
  });

  test(`${label}: its vocabulary is in the lexicon and follows a pattern`, () => {
    for (const v of l.vocab || []) for (const p of v.pali) {
      const e = findEntry(lexicon, p);
      assert.ok(e, `${p} is in the lexicon`);
      if (e.pos === 'noun' || e.pos === 'adj') assert.ok(declensions(e).length || e.kind, `${p} can be declined`);
      if (e.pos === 'verb') assert.ok(verbForms(e.lemma, e.irregular || {}).finite.pres['3sg'].length, `${p} can be conjugated`);
    }
  });

  test(`${label}: the tables it asks for can be drawn`, () => {
    for (const t of l.teach) for (const b of t.blocks) {
      if (b.type === 'paradigm') assert.ok(paradigmTable(lexicon, b), `paradigm of ${b.word}`);
      if (b.type === 'conjugation') assert.ok(conjugationTable(lexicon, b), `${b.tense} of ${b.word}`);
    }
  });

  test(`${label}: Pāli answers use the grammar the exercise asks for`, () => {
    for (const e of (l.exercises || []).filter((x) => x.grammar && x.kind === 'to_pali')) {
      for (const it of e.items) for (const a of [it.answer, ...(it.alts || [])].filter(Boolean)) {
        assert.ok(words(a).some((w) => readings(w).some((r) => rowFits(r, e.grammar))), `${e.id}: “${a}” has a ${JSON.stringify(e.grammar)} form`);
      }
    }
  });
}
