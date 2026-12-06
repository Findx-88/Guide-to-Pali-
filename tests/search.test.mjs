// Searching: grammar words in the query, English word forms, and the lesson that teaches each form.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const { buildIndex, startIndex, search, parseQuery, describeAll, lessonOf } = await import('../js/engine/morph.js');
const { englishBases } = await import('../js/engine/english.js');
const lexicon = JSON.parse(readFileSync(new URL('../content/lexicon.json', import.meta.url), 'utf8'));
const index = buildIndex(lexicon);

const top = (q) => search(index, q)[0];
const formsOf = (r) => [...new Set(r.matches.filter((m) => m.via === 'form').map((m) => m.row.form))];

test('grammar words are read out of the query', () => {
  assert.deepEqual(
    (({ text, tense, person, number }) => ({ text, tense, person, number }))(parseQuery('gacchati future 3rd person plural')),
    { text: 'gacchati', tense: 'fut', person: '3', number: 'pl' });
  assert.equal(parseQuery('pacati past participle').ptc, 'pp');
  assert.equal(parseQuery('pacati past participle').tense, null);
  assert.equal(parseQuery('karoti future passive participle').ptc, 'fpp');
  assert.equal(parseQuery('sabba feminine').gender, 'f');
  assert.equal(parseQuery('past').text, 'past', 'a lone word is searched, not read as grammar');
  assert.equal(parseQuery('future plural').text, 'future plural', 'grammar words alone are searched as English');
});

test('the dictionary word with grammar words gives the form asked for', () => {
  const r = top('gacchati future 3rd plural');
  assert.equal(r.entry.id, 'gacchati');
  assert.deepEqual(formsOf(r), ['gamissanti']);
  assert.deepEqual(formsOf(top('hoti past 3rd singular')), ['ahosi']);
  assert.deepEqual(formsOf(top('pacati past participle')), ['pacita', 'pakka']);
  assert.deepEqual(formsOf(top('karoti causative')), ['kāreti', 'kārāpeti']);
  assert.deepEqual(formsOf(top('dadāti gerund')), ['datvā', 'daditvā']);
  // a whole tense is shown as a table instead: the card opens on it
  const fut = top('gacchati future');
  assert.equal(fut.entry.id, 'gacchati');
  assert.equal(fut.focus.tense, 'fut');
  assert.deepEqual(formsOf(fut), []);
});

test('a participle with grammar words gives its declined forms', () => {
  const r = top('gata genitive feminine');
  assert.equal(r.entry.id, 'gacchati');
  assert.deepEqual(formsOf(r), ['gatāya', 'gatānaṃ']);
});

test('grammar words narrow the readings of a form, and drop words that do not fit', () => {
  const te = search(index, 'te plural').filter((r) => r.matches.some((m) => m.via === 'form')).map((r) => r.entry.id);
  assert.deepEqual(te, ['so'], 'te as “you” is singular only');
  assert.ok(!search(index, 'nara future').some((r) => r.entry.id === 'nara'), 'a noun has no future');
  const pacama = search(index, 'pacāma imperative').find((r) => r.entry.id === 'pacati');
  assert.deepEqual(describeAll(pacama.matches.filter((m) => m.via === 'form').map((m) => m.row)), ['Imperative, 1st person plural']);
});

test('English: went, gone, going and goes all lead to go', () => {
  for (const w of ['went', 'gone', 'going', 'goes', 'go']) assert.ok(englishBases(w).has('go'), w);
  for (const [w, base] of [['cooked', 'cook'], ['cooking', 'cook'], ['bought', 'buy'], ['taught', 'teach'], ['carried', 'carry'],
    ['cries', 'cry'], ['making', 'make'], ['running', 'run'], ['stopped', 'stop'], ['washes', 'wash'], ['sees', 'see']]) {
    assert.ok(englishBases(w).has(base), `${w} → ${base}`);
  }
  assert.ok(!englishBases('sing').has('s') && !englishBases('sees').has('se'), 'no stubs shorter than three letters');
});

test('English: searching an inflected English verb finds the Pāli verb', () => {
  for (const [q, id] of [['went', 'gacchati'], ['gone', 'gacchati'], ['going', 'gacchati'], ['cooked', 'pacati'], ['bought', 'kiṇāti'],
    ['ate', 'khādati'], ['slept', 'sayati'], ['wept', 'rodati'], ['spoke', 'bhāsati'], ['stood', 'tiṭṭhati']]) {
    const r = search(index, q).find((x) => x.entry.id === id);
    assert.ok(r, `${q} → ${id}`);
  }
  const went = search(index, 'went').find((x) => x.entry.id === 'gacchati').matches.find((m) => m.via === 'english');
  assert.deepEqual([went.word, went.base], ['goes', 'go']);
});

test('each form names the lesson that teaches it', () => {
  const lessons = (q, id) => {
    const r = search(index, q).find((x) => x.entry.id === id);
    return [...new Set(r.matches.filter((m) => m.via === 'form').map((m) => lessonOf(m.row)))].sort((a, b) => a - b);
  };
  assert.deepEqual(lessons('narānaṃ', 'nara'), [5, 6]);           // the dative (5) and the genitive (6)
  assert.deepEqual(lessons('aggīnaṃ', 'aggi'), [25]);             // nouns in -i are taught in Lesson 25
  assert.deepEqual(lessons('gamissati', 'gacchati'), [14]);
  assert.deepEqual(lessons('gantvā', 'gacchati'), [9]);
  assert.deepEqual(lessons('pacantiyo', 'pacati'), [21]);         // the feminine present participle
  assert.deepEqual(lessons('bhojāpesi', 'bhuñjati'), [23]);
  assert.deepEqual(lessons('mayhaṃ', 'ahaṃ'), [31]);
});

const split = (q, id) => {
  const r = search(index, q).find((x) => x.entry.id === id);
  return r?.matches.filter((m) => m.prefix).map((m) => `${m.prefix.text} + ${m.row.form}`);
};

test('a- “not” before a participle, gerund or noun form', () => {
  assert.deepEqual([...new Set(split('asakkonto', 'sakkoti'))], ['a- + sakkonto']);
  assert.deepEqual(split('ajānitvā', 'jānāti'), ['a- + jānitvā']);
  assert.ok(split('akathetabbaṃ', 'katheti').length);
  assert.ok(!search(index, 'apaci').some((r) => r.matches.some((m) => m.prefix)), 'a word found as it stands is not split');
});

test('compounds: a stem + a declined word', () => {
  assert.deepEqual(split('manussalokamhā', 'loka'), ['manussa + lokamhā']);
  assert.deepEqual(split('rathācariyo', 'ācariya'), ['ratha + ācariyo']);      // ratha + ācariyo, the vowels merge
  assert.deepEqual([...new Set(split('nānākammāni', 'kamma'))], ['nānā + kammāni']);
  assert.ok(split('bhinnapattassa', 'patta').includes('bhinna + pattassa'));     // a past participle as the first word
  assert.equal(search(index, 'bhinnapattassa')[0].entry.id, 'patta', 'the noun reading (bowl) comes first');
});

test('another spelling of a word is declined and conjugated too', () => {
  assert.ok(search(index, 'jaṇṇūhi').some((r) => r.entry.id === 'jāṇu'));
  assert.ok(search(index, 'pibāmi').some((r) => r.entry.id === 'pivati'));
  assert.ok(!index.rowsById.get('dadāti').some((r) => r.form === 'detvā'), 'deti is not conjugated as a regular -e verb');
  assert.deepEqual(index.rowsById.get('dadāti').filter((r) => r.verbForm === 'pres' && r.person === '3pl' && !r.causative).map((r) => r.form), ['dadanti', 'denti']);
});

test('the index built in slices ends up the same as the one built at once', async () => {
  const sliced = startIndex(lexicon, { sliceMs: 2 });
  assert.equal(sliced.ready, false);
  await sliced.done;
  assert.equal(sliced.ready, true);
  assert.equal(sliced.byForm.size, index.byForm.size);
  assert.equal(sliced.heads.size, index.heads.size);
});
