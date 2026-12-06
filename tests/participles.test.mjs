// Participles (Lessons 11, 19, 21, 22) and causatives (Lesson 23), checked against the Pāli Primer.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const { verbForms, participleDeclensions, decline, buildIndex, search, describeAll, CASES } = await import('../js/engine/morph.js');
const lexicon = JSON.parse(readFileSync(new URL('../content/lexicon.json', import.meta.url), 'utf8'));
const index = buildIndex(lexicon);
const entry = (id) => lexicon.find((e) => e.id === id);
const forms = (id) => { const e = entry(id); return verbForms(e.lemma, e.irregular || {}, { root: e.root }); };
const table = (stem, gender) => {
  const d = participleDeclensions(stem).find((x) => x.gender === gender);
  const t = decline(d.lemma, d.classId);
  return CASES.map((c) => [t[c.id].sg, t[c.id].pl].map((cell) => cell.map((f) => f.form).join(', ')));
};

test('Lesson 11: present participles in -nta / -māna, declined like nara', () => {
  assert.deepEqual(forms('pacati').participle, ['pacanta', 'pacamāna']);
  assert.deepEqual(forms('tiṭṭhati').participle, ['tiṭṭhanta', 'tiṭṭhamāna']);
  const m = table('pacanta', 'm');
  assert.deepEqual([m[0][0], m[2][0], m[3][0]], ['pacanto', 'pacantaṃ', 'pacantena']);          // sentences 1–3, singular
  assert.deepEqual([m[0][1], m[2][1], m[3][1]], ['pacantā', 'pacante', 'pacantehi, pacantebhi']); // and plural
  assert.equal(table('pacamāna', 'm')[0][0], 'pacamāno');
});

test('Lesson 21: -e verbs take -nta on core-, -māna on coraya-; -nā shortens', () => {
  assert.deepEqual(forms('coreti').participle, ['corenta', 'corayamāna']);
  assert.deepEqual(forms('kiṇāti').participle, ['kiṇanta', 'kiṇamāna']);
  assert.deepEqual(forms('suṇāti').participle, ['suṇanta', 'suṇamāna']);
  assert.equal(participleDeclensions('corenta').find((d) => d.gender === 'f').lemma, 'corentī');
  assert.equal(participleDeclensions('corayamāna').find((d) => d.gender === 'f').lemma, 'corayamānā');
});

test('Lesson 21: the declension of pacantī, cell by cell', () => {
  assert.deepEqual(table('pacanta', 'f'), [
    ['pacantī', 'pacantī, pacantiyo'],
    ['pacantī', 'pacantī, pacantiyo'],
    ['pacantiṃ', 'pacantī, pacantiyo'],
    ['pacantiyā', 'pacantīhi, pacantībhi'],
    ['pacantiyā', 'pacantīhi, pacantībhi'],
    ['pacantiyā', 'pacantīnaṃ'],
    ['pacantiyā', 'pacantīnaṃ'],
    ['pacantiyā, pacantiyaṃ', 'pacantīsu'],
  ]);
});

test('Lesson 19: past participles in -ita, -ta and -na', () => {
  for (const [id, pp] of [['bhāsati', 'bhāsita'], ['yācati', 'yācita'], ['deseti', 'desita'], ['pūjeti', 'pūjita'], ['gacchati', 'gata'], ['hanati', 'hata'],
    ['neti', 'nīta'], ['chindati', 'chinna'], ['bhindati', 'bhinna'], ['nisīdati', 'nisinna'], ['tarati', 'tiṇṇa']]) {
    assert.ok(forms(id).pp.includes(pp), `${id} → ${pp}`);
  }
});

test('Lesson 19: the book’s list of past participles', () => {
  const list = {
    kasati: 'kasita, kaṭṭha', pucchati: 'pucchita, puṭṭha', pacati: 'pacita, pakka', ḍasati: 'daṭṭha', phusati: 'phuṭṭha', pavisati: 'paviṭṭha',
    āmasati: 'āmasita, āmaṭṭha', labhati: 'laddha, labhita', ārabhati: 'āraddha', bhavati: 'bhūta', bhuñjati: 'bhuñjita, bhutta', vapati: 'vutta',
    vasati: 'vuttha', āsiñcati: 'āsitta', khipati: 'khitta', dhovati: 'dhovita, dhota', pajahati: 'pahīna', vivarati: 'vivaṭa', pivati: 'pīta',
    cavati: 'cuta', hanati: 'hata', nikkhamati: 'nikkhanta', jānāti: 'ñāta', suṇāti: 'suta', mināti: 'mita', gaṇhāti: 'gahita', kiṇāti: 'kīta',
    pāpuṇāti: 'patta', karoti: 'kata', tiṭṭhati: 'ṭhita', harati: 'haṭa', kujjhati: 'kuddha', dadāti: 'dinna', pasīdati: 'pasanna',
    passati: 'diṭṭha', muñcati: 'mutta',
  };
  for (const [id, pp] of Object.entries(list)) assert.equal(forms(id).pp.join(', '), pp, id);
});

test('a prefixed verb takes the past participle of its simple verb', () => {
  assert.deepEqual(forms('āharati').pp, ['āhaṭa']);              // āhaṭāni (Lesson 19 examples)
  assert.deepEqual(forms('pakkhipati').pp, ['pakkhitta']);       // pakkhittaṃ
  assert.deepEqual(forms('āgacchati').pp, ['āgata']);
  assert.deepEqual(forms('otarati').pp, ['otiṇṇa']);
  assert.deepEqual(forms('āneti').pp, ['ānīta']);                // ānītā
  assert.deepEqual(forms('vikkiṇāti').pp, ['vikkīta']);
});

test('Lesson 22: future passive participles in -tabba / -anīya', () => {
  assert.deepEqual(forms('pacati').fpp, ['pacitabba', 'pacanīya']);
  assert.ok(forms('bhuñjati').fpp.includes('bhuñjitabba') && forms('bhuñjati').fpp.includes('bhojanīya'));
  assert.ok(forms('karoti').fpp.includes('kātabba') && forms('karoti').fpp.includes('karaṇīya'));
  for (const [id, f] of [['vandati', 'vanditabba'], ['katheti', 'kathetabba'], ['pūjeti', 'pūjanīya'], ['khādati', 'khādanīya'], ['uggaṇhāti', 'uggaṇhitabba'],
    ['vikkiṇāti', 'vikkiṇitabba'], ['dhovati', 'dhotabba'], ['dadāti', 'dātabba'], ['adhigacchati', 'adhigantabba'], ['vyākaroti', 'vyākātabba'],
    ['hanati', 'hantabba'], ['parivajjeti', 'parivajjetabba'], ['nikkhipati', 'nikkhipitabba']]) {
    assert.ok(forms(id).fpp.includes(f), `${id} → ${f}`);
  }
});

test('Lesson 23: causatives', () => {
  assert.deepEqual(forms('pacati').causative, ['pāceti', 'pacāpeti']);
  assert.deepEqual(forms('bhuñjati').causative, ['bhojeti', 'bhojāpeti']);
  assert.deepEqual(forms('coreti').causative, ['corāpeti']);
  assert.deepEqual(forms('kiṇāti').causative, ['kiṇāpeti']);
  assert.deepEqual(forms('karoti').causative, ['kāreti', 'kārāpeti']);
  assert.deepEqual(forms('dadāti').causative, ['dāpeti']);
  // a causative is conjugated like coreti, with -aya forms too: pācāpayati
  assert.ok(verbForms('pacāpeti').finite.pres['3sg'].includes('pacāpayati'));
});

const analyses = (q, id) => {
  const r = search(index, q).find((x) => x.entry.id === id);
  return r ? describeAll(r.matches.filter((m) => m.via === 'form').map((m) => m.row)) : null;
};

test('search: a participle form leads back to its verb, readings merged', () => {
  assert.deepEqual(analyses('gatassa', 'gacchati'), ['Dative or genitive singular masculine or neuter of gata, the past participle']);
  assert.deepEqual(analyses('gata', 'gacchati'), ['Past participle']);
  assert.deepEqual(analyses('nisinno', 'nisīdati'), ['Nominative singular masculine of nisinna, the past participle']);
  assert.deepEqual(analyses('pacantiyo', 'pacati'), ['Nominative, vocative or accusative plural feminine of pacanta, the present participle']);
  assert.deepEqual(analyses('dinnaṃ', 'dadāti'), ['Accusative singular masculine, feminine or neuter of dinna, the past participle',
    'Nominative or vocative singular neuter of dinna, the past participle']);
  assert.deepEqual(analyses('bhojāpesi', 'bhuñjati'), ['Present, 2nd person singular of bhojāpeti, the causative',
    'Past, 3rd person singular of bhojāpeti, the causative', 'Past, 2nd person singular of bhojāpeti, the causative']);
});

test('search: words from the book’s Lesson 19–23 exercises are understood', () => {
  for (const [form, id] of [['pakkhittaṃ', 'pakkhipati'], ['dhotāni', 'dhovati'], ['ropitesu', 'ropeti'], ['pūjitā', 'pūjeti'], ['āgatā', 'āgacchati'],
    ['pīḷitā', 'pīḷeti'], ['kuddhā', 'kujjhati'], ['jālitaṃ', 'jāleti'], ['nikkhantā', 'nikkhamati'], ['laddhena', 'labhati'], ['nisinno', 'nisīdati'],
    ['vanditabbā', 'vandati'], ['nikkhipitabbaṃ', 'nikkhipati'], ['pūjanīye', 'pūjeti'], ['uggaṇhitabbo', 'uggaṇhāti'], ['dātabbāni', 'dadāti'],
    ['hantabbā', 'hanati'], ['vyākātabbo', 'vyākaroti'], ['pacamānā', 'pacati'], ['corentī', 'coreti'],
    ['pacāpeti', 'pacati'], ['corāpetvā', 'coreti'], ['kiṇāpesi', 'kiṇāti'], ['kārāpesuṃ', 'karoti'], ['dāpetvā', 'dadāti'], ['bhāsāpetuṃ', 'bhāsati'],
    ['chedāpetvā', 'chindati'], ['sannipātāpetvā', 'sannipatati'], ['ocināpesi', 'ocināti'], ['mārāpesi', 'māreti'], ['pāyetvā', 'pivati'],
    ['gāhāpetvā', 'gaṇhāti'], ['uggaṇhāpesi', 'uggaṇhāti'], ['vandāpesi', 'vandati'], ['nisīdāpetvā', 'nisīdati']]) {
    assert.ok(analyses(form, id)?.length, `${form} → ${id}`);
  }
});
