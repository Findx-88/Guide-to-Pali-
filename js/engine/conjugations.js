// Verb conjugations, copied from the tables of Lily de Silva's Pāli Primer (Lessons 12–17), with the regular endings of the
// participles (Lessons 11, 19, 21, 22) and the causative (Lesson 23).
// A verb's class comes from its present-tense ending; `cut` is removed from the dictionary form and the endings
// are added to what is left: pacati → pac + issati. Persons run in the book's order: 3rd, 2nd, 1st.
// Checked against the book in tests/verbs.test.mjs.

export const PERSONS = ['3sg', '2sg', '1sg', '3pl', '2pl', '1pl'];
export const PERSON_NAME = {
  '3sg': '3rd person singular', '2sg': '2nd person singular', '1sg': '1st person singular',
  '3pl': '3rd person plural', '2pl': '2nd person plural', '1pl': '1st person plural',
};
export const PRONOUN = { '3sg': 'so', '2sg': 'tvaṃ', '1sg': 'ahaṃ', '3pl': 'te', '2pl': 'tumhe', '1pl': 'mayaṃ' };

export const TENSES = [
  { id: 'pres', name: 'Present', lesson: 12, hint: 'does, is doing' },
  { id: 'fut',  name: 'Future', lesson: 14, hint: 'will do' },
  { id: 'opt',  name: 'Optative', lesson: 15, hint: 'would / should / might do' },
  { id: 'imp',  name: 'Imperative', lesson: 16, hint: 'let him do! do!' },
  { id: 'aor',  name: 'Past', lesson: 17, hint: 'did' },
];
export const TENSE_BY_ID = Object.fromEntries(TENSES.map((t) => [t.id, t]));

// The participles (Lessons 11, 19, 21, 22): each is declined like an adjective in three genders.
export const PARTICIPLES = [
  { id: 'participle', name: 'present participle', label: 'Present participle', hint: '… -ing (agrees with its noun)', lesson: 11 },
  { id: 'pp', name: 'past participle', label: 'Past participle', hint: '…ed, has …ed', lesson: 19 },
  { id: 'fpp', name: 'future passive participle', label: 'Future passive participle', hint: 'to be …ed, should be …ed', lesson: 22 },
];

const P = (a) => Object.fromEntries(PERSONS.map((p, i) => [p, a[i]]));

// The optative and the 1st / 2nd person future endings are the same for every class (Lessons 14–15).
const FUT = P([['issati'], ['issasi'], ['issāmi'], ['issanti'], ['issatha'], ['issāma']]);
const OPT = P([['eyya'], ['eyyāsi'], ['eyyāmi'], ['eyyuṃ'], ['eyyātha'], ['eyyāma']]);
// Past of bases in -a and -nā (Lesson 17). The a- augment is added separately (see `augment` in morph.js).
const AOR_A = P([['i'], ['i'], ['iṃ'], ['iṃsu'], ['ittha'], ['imha']]);

export const CONJUGATIONS = {
  // pacati (Lesson 12)
  a: {
    cut: 'ati', like: 'pacati', label: 'base in -a',
    pres: P([['ati'], ['asi'], ['āmi'], ['anti'], ['atha'], ['āma']]),
    fut: FUT, opt: OPT,
    imp: P([['atu'], ['a', 'āhi'], ['āmi'], ['antu'], ['atha'], ['āma']]),
    aor: AOR_A,
    gerund: ['itvā'], infinitive: ['ituṃ'], participle: ['anta', 'amāna'],
    pp: ['ita'], fpp: ['itabba', 'anīya'], causative: ['āpeti'],                            // pacita, pacitabba / pacanīya, pacāpeti
  },
  // coreti / corayati (Lesson 13): two bases, core- and coraya-
  e: {
    cut: 'eti', like: 'coreti', label: 'base in -e (also -aya)',
    pres: P([['eti', 'ayati'], ['esi', 'ayasi'], ['emi', 'ayāmi'], ['enti', 'ayanti'], ['etha', 'ayatha'], ['ema', 'ayāma']]),
    fut: P([['essati'], ['essasi'], ['essāmi'], ['essanti'], ['essatha'], ['essāma']]),        // coressati (Lesson 14)
    opt: OPT,                                                                                  // coreyya
    imp: P([['etu'], ['ehi'], ['emi'], ['entu'], ['etha'], ['ema']]),
    // Lesson 17 prints the 2nd plural "corayitha"; its own examples use pūjayittha, so -ayittha is used.
    aor: P([['esi', 'ayi'], ['esi'], ['esiṃ', 'ayiṃ'], ['esuṃ', 'ayiṃsu'], ['ayittha'], ['ayimha']]),
    gerund: ['etvā'], infinitive: ['etuṃ'], participle: ['enta', 'ayamāna'],                  // "retaining the -e" (Lesson 13)
    pp: ['ita'], fpp: ['etabba', 'anīya'], causative: ['āpeti'],                            // desita, kathetabba / pūjanīya, corāpeti
  },
  // kiṇāti (Lesson 13): the 3rd plural shortens the ā (kiṇanti)
  ā: {
    cut: 'āti', like: 'kiṇāti', label: 'base in -nā',
    pres: P([['āti'], ['āsi'], ['āmi'], ['anti'], ['ātha'], ['āma']]),
    fut: FUT, opt: OPT,                                                                        // kiṇissati, kiṇeyya
    imp: P([['ātu'], ['āhi'], ['āmi'], ['antu'], ['ātha'], ['āma']]),
    aor: AOR_A,                                                                                // "conjugated in the past tense as above"
    gerund: ['itvā'], infinitive: ['ituṃ'], participle: ['anta', 'amāna'],
    // The past participles of -nā verbs are all irregular (kīta, ñāta, suta …): they come from the overrides.
    pp: [], fpp: ['itabba'], causative: ['āpeti'],                                          // vikkiṇitabba, kiṇāpeti
  },
  // karoti (Lesson 13)
  o: {
    cut: 'oti', like: 'karoti', label: 'base in -o',
    pres: P([['oti'], ['osi'], ['omi'], ['onti'], ['otha'], ['oma']]),
    fut: FUT, opt: OPT,                                                                        // karissati (Lesson 14)
    imp: P([['otu'], ['ohi'], ['omi'], ['ontu'], ['otha'], ['oma']]),
    aor: AOR_A,
    gerund: ['itvā'], infinitive: ['ituṃ'], participle: ['onta'],                              // karonta (karonte in Lesson 13)
    pp: [], fpp: [], causative: [],                                                          // kata, kātabba, kāreti: overrides
  },
};

/** A verb's class from its present-tense ending. null: no regular pattern (atthi); forms come from overrides only. */
export function verbClass(lemma) {
  if (lemma.endsWith('eti')) return 'e';
  if (lemma.endsWith('oti')) return 'o';
  if (lemma.endsWith('āti')) return 'ā';
  if (lemma.endsWith('ati')) return 'a';
  return null;
}
