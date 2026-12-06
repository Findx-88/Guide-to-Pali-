// Golden tables: every verb conjugation printed in the Pāli Primer (Lessons 12–17), person by person
// in the book's order (3rd, 2nd, 1st singular; 3rd, 2nd, 1st plural), and the irregular forms it lists.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const { verbForms, buildIndex, search, describe: say, PERSONS } = await import('../js/engine/morph.js');
const lexicon = JSON.parse(readFileSync(new URL('../content/lexicon.json', import.meta.url), 'utf8'));
const index = buildIndex(lexicon);
const entry = (id) => lexicon.find((e) => e.id === id);
const forms = (id) => { const e = entry(id); return verbForms(e.lemma, e.irregular || {}, { root: e.root }); };

/** book: six cells "a, b" in the book's person order */
function golden(title, lemma, root, tense, book) {
  test(`${title}: ${lemma}`, () => {
    const t = verbForms(lemma, {}, { root }).finite[tense];
    PERSONS.forEach((p, i) => assert.equal(t[p].join(', '), book[i], `${lemma} ${tense} ${p}`));
  });
}

golden('Lesson 12, present', 'pacati', 'pac', 'pres', ['pacati', 'pacasi', 'pacāmi', 'pacanti', 'pacatha', 'pacāma']);
golden('Lesson 13, present, base in -e and -aya', 'coreti', 'cur', 'pres',
  ['coreti, corayati', 'coresi, corayasi', 'coremi, corayāmi', 'corenti, corayanti', 'coretha, corayatha', 'corema, corayāma']);
golden('Lesson 13, present, base in -nā', 'kiṇāti', 'krī', 'pres', ['kiṇāti', 'kiṇāsi', 'kiṇāmi', 'kiṇanti', 'kiṇātha', 'kiṇāma']);
golden('Lesson 13, present, karoti', 'karoti', 'kṛ', 'pres', ['karoti', 'karosi', 'karomi', 'karonti', 'karotha', 'karoma']);
golden('Lesson 14, future', 'pacati', 'pac', 'fut', ['pacissati', 'pacissasi', 'pacissāmi', 'pacissanti', 'pacissatha', 'pacissāma']);
golden('Lesson 14, future, base in -nā', 'kiṇāti', 'krī', 'fut', ['kiṇissati', 'kiṇissasi', 'kiṇissāmi', 'kiṇissanti', 'kiṇissatha', 'kiṇissāma']);
golden('Lesson 14, future, base in -e', 'coreti', 'cur', 'fut', ['coressati', 'coressasi', 'coressāmi', 'coressanti', 'coressatha', 'coressāma']);
golden('Lesson 15, optative', 'pacati', 'pac', 'opt', ['paceyya', 'paceyyāsi', 'paceyyāmi', 'paceyyuṃ', 'paceyyātha', 'paceyyāma']);
golden('Lesson 16, imperative', 'pacati', 'pac', 'imp', ['pacatu', 'paca, pacāhi', 'pacāmi', 'pacantu', 'pacatha', 'pacāma']);
golden('Lesson 17, past, with the optional a- augment', 'pacati', 'pac', 'aor',
  ['apaci, paci', 'apaci, paci', 'apaciṃ, paciṃ', 'apaciṃsu, paciṃsu', 'apacittha, pacittha', 'apacimha, pacimha']);
// The book prints "corayitha" for the 2nd plural; its own examples use pūjayittha, which the engine follows.
golden('Lesson 17, past, base in -e', 'coreti', 'cur', 'aor',
  ['coresi, corayi', 'coresi', 'coresiṃ, corayiṃ', 'coresuṃ, corayiṃsu', 'corayittha', 'corayimha']);

test('Lesson 13: atthi and karoti', () => {
  const a = forms('atthi').finite.pres;
  assert.deepEqual(PERSONS.map((p) => a[p].join(', ')), ['atthi', 'asi', 'asmi, amhi', 'santi', 'attha', 'asma, amha']);
  assert.deepEqual(forms('karoti').gerund, ['katvā', 'karitvā']);
  assert.deepEqual(forms('karoti').infinitive, ['kātuṃ']);
  assert.deepEqual(forms('hoti').gerund, ['hutvā']);
});

test('Lesson 13: gerunds and infinitives of -e verbs keep the -e; -nā verbs as listed', () => {
  assert.deepEqual([forms('deseti').gerund, forms('deseti').infinitive], [['desetvā'], ['desetuṃ']]);
  assert.deepEqual([forms('jānāti').gerund, forms('jānāti').infinitive[0]], [['ñatvā', 'jānitvā'], 'ñātuṃ']);
  assert.deepEqual([forms('suṇāti').gerund, forms('suṇāti').infinitive], [['sutvā', 'suṇitvā'], ['sotuṃ', 'suṇituṃ']]);
  assert.deepEqual([forms('gaṇhāti').gerund, forms('gaṇhāti').infinitive], [['gahetvā', 'gaṇhitvā'], ['gahetuṃ', 'gaṇhituṃ']]);
});

test('Lesson 14: the futures the book asks to note', () => {
  assert.deepEqual(forms('gacchati').finite.fut['3sg'], ['gamissati']);
  assert.deepEqual(forms('āgacchati').finite.fut['3sg'], ['āgamissati']);
  assert.deepEqual(forms('dadāti').finite.fut['3sg'], ['dadissati', 'dassati']);
  assert.deepEqual(forms('tiṭṭhati').finite.fut['3sg'], ['ṭhassati']);
  assert.deepEqual(forms('karoti').finite.fut['3sg'], ['karissati']);
});

test('Lesson 17 and the exercises: irregular past forms', () => {
  assert.deepEqual(forms('hoti').finite.aor['3sg'], ['ahosi']);
  assert.deepEqual(forms('hoti').finite.aor['3pl'], ['ahesuṃ']);
  assert.ok(forms('dadāti').finite.aor['3sg'].includes('adāsi') && forms('dadāti').finite.aor['3sg'].includes('adadi'));
  assert.ok(forms('tiṭṭhati').finite.aor['3sg'].includes('aṭṭhāsi'));
  assert.ok(forms('karoti').finite.aor['3sg'].includes('akāsi'));
  assert.ok(forms('pavisati').finite.aor['3sg'].includes('pāvisi'));
});

test('the a- augment is only for verbs without a prefix', () => {
  assert.deepEqual(forms('āharati').finite.aor['3sg'], ['āhari']);
  assert.deepEqual(forms('pajahati').finite.aor['3sg'], ['pajahi']);
  assert.deepEqual(forms('bhavati').finite.aor['3pl'], ['abhaviṃsu', 'bhaviṃsu']);
  assert.deepEqual(forms('uggaṇhāti').finite.aor['3sg'], ['uggaṇhi']);
});

const analyses = (q, id) => {
  const r = search(index, q).find((x) => x.entry.id === id);
  return r ? r.matches.filter((m) => m.via === 'form').map((m) => say(m.row)).sort() : null;
};

test('search: a verb form names its tense and person', () => {
  assert.deepEqual(analyses('pacissāmi', 'pacati'), ['Future, 1st person singular']);
  assert.deepEqual(analyses('gamissati', 'gacchati'), ['Future, 3rd person singular']);
  assert.deepEqual(analyses('paceyyuṃ', 'pacati'), ['Optative, 3rd person plural']);
  assert.deepEqual(analyses('ahesuṃ', 'hoti'), ['Past, 3rd person plural']);
  assert.deepEqual(analyses('pacāma', 'pacati'), ['Imperative, 1st person plural', 'Present, 1st person plural']);
  assert.deepEqual(analyses('apaci', 'pacati'), ['Past, 2nd person singular', 'Past, 3rd person singular']);
  assert.deepEqual(analyses('desesi', 'deseti'), ['Past, 2nd person singular', 'Past, 3rd person singular', 'Present, 2nd person singular']);
});

test('search: words from the book’s Lesson 12–17 exercises are understood', () => {
  for (const [form, id] of [['kathessāmi', 'katheti'], ['bhuñjeyyāmi', 'bhuñjati'], ['acariṃsu', 'carati'], ['vikkiṇittha', 'vikkiṇāti'],
    ['pūjayittha', 'pūjeti'], ['jālayimha', 'jāleti'], ['āruhimha', 'āruhati'], ['ocinantu', 'ocināti'], ['passituṃ', 'passati'], ['ādāya', 'ādadāti']]) {
    assert.ok(analyses(form, id)?.length, `${form} → ${id}`);
  }
});
