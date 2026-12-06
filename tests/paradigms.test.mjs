// Golden tables: every noun / adjective declension table printed in the Pāli Primer (Lessons 18–30),
// copied cell by cell. The engine must reproduce each one exactly. "(x)" = the book's bracketed older form.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const { decline, declensions, buildIndex, search, describe: say } = await import('../js/engine/morph.js');
const lexicon = JSON.parse(readFileSync(new URL('../content/lexicon.json', import.meta.url), 'utf8'));
const index = buildIndex(lexicon);

const CASES = ['nom', 'voc', 'acc', 'ins', 'abl', 'dat', 'gen', 'loc'];
/** Render a generated table in the book's notation: "vanitāhi (vanitābhi)". */
const cell = (forms) => forms.map((f) => (f.archaic ? `(${f.form})` : f.form)).join(', ');
const norm = (s) => s.split(/\s*[,/]\s*|\s+(?=\()/).map((x) => x.trim()).filter(Boolean).join(', ');

function golden(name, lemma, classId, book) {
  test(`${name}: ${lemma} declines exactly as the book's table`, () => {
    const t = decline(lemma, classId);
    for (const c of CASES) {
      if (!book[c]) continue;
      const [sg, pl] = book[c];
      if (sg) assert.equal(cell(t[c].sg), norm(sg), `${lemma} ${c} singular`);
      if (pl) assert.equal(cell(t[c].pl), norm(pl), `${lemma} ${c} plural`);
    }
  });
}

golden('Lesson 18, feminine in -ā', 'vanitā', 'ā-f', {
  nom: ['vanitā', 'vanitā, vanitāyo'], voc: ['vanite', 'vanitā, vanitāyo'], acc: ['vanitaṃ', 'vanitā, vanitāyo'],
  ins: ['vanitāya', 'vanitāhi (vanitābhi)'], abl: ['vanitāya', 'vanitāhi (vanitābhi)'],
  dat: ['vanitāya', 'vanitānaṃ'], gen: ['vanitāya', 'vanitānaṃ'], loc: ['vanitāya, vanitāyaṃ', 'vanitāsu'],
});
golden('Lesson 20, feminine in -i', 'bhūmi', 'i-f', {
  nom: ['bhūmi', 'bhūmī, bhūmiyo'], voc: ['bhūmi', 'bhūmī, bhūmiyo'], acc: ['bhūmiṃ', 'bhūmī, bhūmiyo'],
  ins: ['bhūmiyā', 'bhūmīhi, (bhūmībhi)'], abl: ['bhūmiyā', 'bhūmīhi, (bhūmībhi)'],
  dat: ['bhūmiyā', 'bhūmīnaṃ'], gen: ['bhūmiyā', 'bhūmīnaṃ'], loc: ['bhūmiyā, bhūmiyaṃ', 'bhūmīsu'],
});
golden('Lesson 20, feminine in -ī (like bhūmi, Nom./Voc. sg. in -ī)', 'nadī', 'ī-f', {
  nom: ['nadī', 'nadī, nadiyo'], voc: ['nadī'], acc: ['nadiṃ'], ins: ['nadiyā', 'nadīhi (nadībhi)'], loc: ['nadiyā, nadiyaṃ', 'nadīsu'],
});
golden('Lesson 24, feminine in -u', 'dhenu', 'u-f', {
  nom: ['dhenu', 'dhenū, dhenuyo'], voc: ['dhenu', 'dhenū, dhenuyo'], acc: ['dhenuṃ', 'dhenū, dhenuyo'],
  ins: ['dhenuyā', 'dhenūhi, (dhenūbhi)'], abl: ['dhenuyā', 'dhenūhi, (dhenūbhi)'],
  dat: ['dhenuyā', 'dhenūnaṃ'], gen: ['dhenuyā', 'dhenūnaṃ'], loc: ['dhenuyā, dhenuyaṃ', 'dhenūsu'],
});
golden('Lesson 25, masculine in -i', 'aggi', 'i-m', {
  nom: ['aggi', 'aggī / aggayo'], voc: ['aggi', 'aggī / aggayo'], acc: ['aggiṃ', 'aggī / aggayo'],
  ins: ['agginā', 'aggīhi (aggībhi)'], abl: ['agginā / aggimhā / aggismā', 'aggīhi (aggībhi)'],
  dat: ['aggino / aggissa', 'aggīnaṃ'], gen: ['aggino / aggissa', 'aggīnaṃ'], loc: ['aggimhi / aggismiṃ', 'aggīsu'],
});
golden('Lesson 26, masculine in -ī', 'pakkhī', 'ī-m', {
  nom: ['pakkhī', 'pakkhī / pakkhino'], voc: ['pakkhī', 'pakkhī / pakkhino'], acc: ['pakkhinaṃ / pakkhiṃ', 'pakkhī / pakkhino'],
  ins: ['pakkhinā', 'pakkhīhi (pakkhībhi)'], abl: ['pakkhinā / pakkhimhā / pakkhismā', 'pakkhīhi (pakkhībhi)'],
  dat: ['pakkhino / pakkhissa', 'pakkhīnaṃ'], gen: ['pakkhino / pakkhissa', 'pakkhīnaṃ'], loc: ['pakkhini / pakkhimhi / pakkhismiṃ', 'pakkhīsu'],
});
golden('Lesson 27, masculine in -u', 'garu', 'u-m', {
  nom: ['garu', 'garū, garavo'], voc: ['garu', 'garū, garavo'], acc: ['garuṃ', 'garū, garavo'],
  ins: ['garunā', 'garūhi (garūbhi)'], abl: ['garunā', 'garūhi (garūbhi)'],
  dat: ['garuno, garussa', 'garūnaṃ'], gen: ['garuno, garussa', 'garūnaṃ'], loc: ['garumhi, garusmiṃ', 'garūsu'],
});
golden('Lesson 27, masculine in -ū (rest like garu)', 'vidū', 'ū-m', {
  nom: ['vidū', 'vidū, viduno'], voc: ['vidū', 'vidū, viduno'], acc: ['viduṃ', 'vidū, viduno'],
  ins: ['vidunā', 'vidūhi (vidūbhi)'], gen: ['viduno, vidussa', 'vidūnaṃ'], loc: ['vidumhi, vidusmiṃ', 'vidūsu'],
});
golden('Lesson 28, agent noun', 'satthu', 'agent', {
  nom: ['satthā', 'satthāro'], voc: ['satthā, sattha', 'satthāro'], acc: ['satthāraṃ', 'satthāro'],
  ins: ['satthārā', 'satthārehi, satthūhi'], abl: ['satthārā', 'satthārehi, satthūhi'],
  dat: ['satthu, satthuno, satthussa', 'satthārānaṃ, satthūnaṃ'], gen: ['satthu, satthuno, satthussa', 'satthārānaṃ, satthūnaṃ'],
  loc: ['satthari', 'satthāresu, satthūsu'],
});
golden('Lesson 28, relationship noun (masculine)', 'pitu', 'rel-m', {
  nom: ['pitā', 'pitaro'], voc: ['pitā, pita', 'pitaro'], acc: ['pitaraṃ', 'pitaro'],
  ins: ['pitarā', 'pitarehi, pitūhi'], abl: ['pitarā', 'pitarehi, pitūhi'],
  dat: ['pitu, pituno, pitussa', 'pitarānaṃ, pitūnaṃ'], gen: ['pitu, pituno, pitussa', 'pitarānaṃ, pitūnaṃ'],
  loc: ['pitari', 'pitaresu, pitūsu'],
});
golden('Lesson 28, relationship noun (masculine)', 'bhātu', 'rel-m', {
  nom: ['bhātā', 'bhātaro'], voc: ['bhātā, bhāta'], acc: ['bhātaraṃ'], ins: ['bhātarā', 'bhātarehi, bhātūhi'], loc: ['bhātari', 'bhātaresu, bhātūsu'],
});
golden('Lesson 28, relationship noun (feminine)', 'mātu', 'rel-f', {
  nom: ['mātā', 'mātaro'], voc: ['mātā, māta, māte', 'mātaro'], acc: ['mātaraṃ', 'mātaro'],
  ins: ['mātarā, mātuyā', 'mātarehi, mātūhi'], abl: ['mātarā, mātuyā', 'mātarehi, mātūhi'],
  dat: ['mātu, mātuyā, mātāya', 'mātarānaṃ, mātūnaṃ, mātānaṃ'], gen: ['mātu, mātuyā, mātāya', 'mātarānaṃ, mātūnaṃ, mātānaṃ'],
  loc: ['mātari, mātuyā, mātuyaṃ', 'mātaresu, mātūsu'],
});
golden('Lesson 29, neuter in -i', 'aṭṭhi', 'i-n', {
  nom: ['aṭṭhi', 'aṭṭhī, aṭṭhīni'], voc: ['aṭṭhi', 'aṭṭhī, aṭṭhīni'], acc: ['aṭṭhiṃ', 'aṭṭhī, aṭṭhīni'],
  ins: ['aṭṭhinā', 'aṭṭhīhi, (aṭṭhībhi)'], abl: ['aṭṭhinā', 'aṭṭhīhi, (aṭṭhībhi)'],
  dat: ['aṭṭhino, aṭṭhissa', 'aṭṭhīnaṃ'], gen: ['aṭṭhino, aṭṭhissa', 'aṭṭhīnaṃ'], loc: ['aṭṭhini, aṭṭhimhi, aṭṭhismiṃ', 'aṭṭhīsu'],
});
golden('Lesson 29, neuter in -u (rest like garu)', 'cakkhu', 'u-n', {
  nom: ['cakkhu', 'cakkhū, cakkhūni'], voc: ['cakkhu', 'cakkhū, cakkhūni'], acc: ['cakkhuṃ', 'cakkhū, cakkhūni'],
  ins: ['cakkhunā', 'cakkhūhi (cakkhūbhi)'], dat: ['cakkhuno, cakkhussa', 'cakkhūnaṃ'], loc: ['cakkhumhi, cakkhusmiṃ', 'cakkhūsu'],
});
golden('Lesson 30, -vantu adjective, masculine', 'guṇavantu', 'vantu-m', {
  nom: ['guṇavā, guṇavanto', 'guṇavanto, guṇavantā'], voc: ['guṇavā, guṇava, guṇavanta', 'guṇavanto, guṇavantā'],
  acc: ['guṇavantaṃ', 'guṇavanto, guṇavante'], ins: ['guṇavatā, guṇavantena', 'guṇavantehi (guṇavantebhi)'],
  abl: ['guṇavatā, guṇavantamhā, guṇavantasmā', 'guṇavantehi (guṇavantebhi)'],
  dat: ['guṇavato, guṇavantassa', 'guṇavataṃ, guṇavantānaṃ'], gen: ['guṇavato, guṇavantassa', 'guṇavataṃ, guṇavantānaṃ'],
  loc: ['guṇavati, guṇavante, guṇavantamhi, guṇavantasmiṃ', 'guṇavantesu'],
});
golden('Lesson 30, -mantu adjective ("declined as cakkhumā, cakkhumanto")', 'cakkhumantu', 'vantu-m', { nom: ['cakkhumā, cakkhumanto'] });
golden('Lesson 30, -vantu adjective, neuter', 'ojavantu', 'vantu-n', { nom: ['ojavantaṃ', 'ojavantāni'], acc: ['ojavantaṃ', 'ojavantāni'], ins: ['ojavatā, ojavantena'] });

// ───────── which pattern each word gets ─────────
const entry = (id) => lexicon.find((e) => e.id === id);
const classes = (id) => declensions(entry(id)).map((d) => `${d.gender}:${d.classId}:${d.lemma}`);

test('every word in the book lists of Lessons 18–30 follows the pattern the book groups it under', () => {
  const groups = {
    'ā-f': ['kaññā', 'dārikā', 'gaṅgā', 'nāvā', 'ammā', 'paññā', 'sālā', 'bhariyā', 'sabhā', 'kathā', 'latā', 'guhā', 'chāyā', 'vālukā', 'mañjūsā', 'mālā', 'surā', 'sākhā', 'devatā', 'parisā', 'saddhā', 'gīvā', 'jivhā', 'pipāsā', 'khudā'],
    'i-f': ['aṅguli', 'aṭavi', 'ratti', 'doṇi', 'yuvati', 'yaṭṭhi', 'asani', 'nāḷi', 'rasmi', 'iddhi'],
    'ī-f': ['nadī', 'nārī', 'itthī', 'taruṇī', 'bhaginī', 'vāpī', 'pokkharaṇī', 'kadalī', 'brāhmaṇī', 'gāvī', 'rājinī', 'devī', 'kumārī', 'sammajjanī'],
    'u-f': ['yāgu', 'kāsu', 'vijju', 'rajju', 'daddu', 'kaṇeru', 'dhātu', 'sassu', 'vadhu'],
    'i-m': ['muni', 'isi', 'kavi', 'ari', 'bhūpati', 'pati', 'gahapati', 'adhipati', 'atithi', 'vyādhi', 'udadhi', 'nidhi', 'vīhi', 'kapi', 'ahi', 'dīpi', 'ravi', 'giri', 'maṇi', 'asi', 'rāsi', 'pāṇi', 'kucchi', 'muṭṭhi'],
    'ī-m': ['hatthī', 'karī', 'sāmī', 'seṭṭhī', 'sukhī', 'mantī', 'sikhī', 'pāṇī', 'dāṭhī', 'dīghajīvī', 'balī', 'vaḍḍhakī', 'sārathī', 'kuṭṭhī', 'pāpakārī', 'pakkhī'],
    'u-m': ['bhikkhu', 'bandhu', 'taru', 'sindhu', 'pharasu', 'pasu', 'ākhu', 'ucchu', 'veḷu', 'kaṭacchu', 'sattu', 'setu', 'ketu', 'susu'],
    'ū-m': ['pabhū', 'sabbaññū', 'viññū', 'vadaññū', 'atthaññū', 'mattaññū', 'vidū'],
    agent: ['satthu', 'kattu', 'gantu', 'sotu', 'dātu', 'netu', 'vattu', 'jetu', 'vinetu', 'viññātu', 'bhattu', 'nattu'],
    'rel-m': ['pitu', 'bhātu'],
    'rel-f': ['mātu', 'dhītu', 'duhitu'],
    'i-n': ['vāri', 'akkhi', 'sappi', 'dadhi', 'acci', 'satthi', 'aṭṭhi'],
    'u-n': ['dhanu', 'madhu', 'assu', 'jāṇu', 'dāru', 'ambu', 'vasu', 'vatthu', 'cakkhu'],
  };
  const wrong = [];
  for (const [cls, words] of Object.entries(groups)) for (const w of words) {
    const e = entry(w);
    if (!e) { wrong.push(`${w}: not in lexicon`); continue; }
    const got = declensions(e).map((d) => d.classId);
    if (!got.includes(cls)) wrong.push(`${w}: ${got.join(',') || 'none'} (book: ${cls})`);
  }
  assert.deepEqual(wrong, []);
});

test('adjectives get all three genders', () => {
  assert.deepEqual(classes('guṇavantu'), ['m:vantu-m:guṇavantu', 'f:ī-f:guṇavatī', 'f:ī-f:guṇavantī', 'n:vantu-n:guṇavantu']);
  assert.deepEqual(classes('kusala'), ['m:a-m:kusala', 'f:ā-f:kusalā', 'n:a-n:kusala']);
  assert.deepEqual(classes('bhagavā'), ['m:vantu-m:Bhagavantu']);
});

// ───────── searching inflected forms ─────────
const analyses = (q, id) => {
  const r = search(index, q).find((x) => x.entry.id === id);
  return r ? r.matches.filter((m) => m.via === 'form').map((m) => say(m.row)).sort() : null;
};

test('search: an inflected form names its word and its case', () => {
  assert.deepEqual(analyses('kaññāyo', 'kaññā'), ['Accusative plural', 'Nominative plural', 'Vocative plural']);
  assert.deepEqual(analyses('agginā', 'aggi'), ['Ablative singular', 'Instrumental singular']);
  assert.deepEqual(analyses('bhikkhūnaṃ', 'bhikkhu'), ['Dative plural', 'Genitive plural']);
  assert.deepEqual(analyses('pitaraṃ', 'pitu'), ['Accusative singular']);
  assert.deepEqual(analyses('satthari', 'satthu'), ['Locative singular']);
  assert.deepEqual(analyses('nadiyaṃ', 'nadī'), ['Locative singular']);
  assert.deepEqual(analyses('hatthino', 'hatthī').slice(0, 2), ['Accusative plural', 'Dative singular']);
});

test('search: adjective forms say their gender', () => {
  assert.ok(analyses('guṇavatiyā', 'guṇavantu').includes('Instrumental singular feminine'));
  assert.ok(analyses('kusalā', 'kusala').includes('Nominative singular feminine'));
  assert.ok(analyses('Bhagavato', 'bhagavā').includes('Genitive singular'));
});

test('search: sentences from the book exercises (Lessons 18–30) are understood', () => {
  // Lesson 25: "Bhūpati asinā ariṃ paharitvā māresi."  Lesson 28 / 24: "Vadhū sassuyā dhenuṃ rajjuyā bandhitvā …"
  for (const [form, id] of [['asinā', 'asi'], ['ariṃ', 'ari'], ['sassuyā', 'sassu'], ['dhenuṃ', 'dhenu'], ['rajjuyā', 'rajju'],
    ['munayo', 'muni'], ['girimhi', 'giri'], ['guhāsu', 'guhā'], ['gahapatayo', 'gahapati'], ['atithīnaṃ', 'atithi'], ['nāriyo', 'nārī'], ['rattiyā', 'ratti']]) {
    assert.ok(analyses(form, id)?.length, `${form} → ${id}`);
  }
});
