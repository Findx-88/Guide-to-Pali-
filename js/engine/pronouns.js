// Pronouns, copied from the tables of Lily de Silva's Pāli Primer (Lessons 31–32). Unlike nouns they are written out
// in full, not as endings. They have no vocative. A form in brackets in the book, e.g. "(tesānaṃ)", is written with a `*`.
// Checked cell by cell in tests/pronouns.test.mjs.

const CASES = ['nom', 'acc', 'ins', 'abl', 'dat', 'gen', 'loc'];
/** rows: [sg, pl] per case, in the book's order Nom., Acc., Ins., Abl., Dat., Gen., Loc. */
const T = (rows) => ({
  voc: { sg: [], pl: [] },
  ...Object.fromEntries(CASES.map((c, i) => [c, { sg: rows[i][0], pl: rows[i][1] }])),
});
/** The neuter: "the rest is similar to the masculine declension" — only Nom. and Acc. differ. */
const neuter = (m, nom) => ({ ...m, nom, acc: nom });

// ───────── personal pronouns (Lesson 31) ─────────
const AHAM = T([
  [['ahaṃ'], ['mayaṃ', 'amhe']],
  [['maṃ', 'mamaṃ'], ['amhe', 'amhākaṃ', 'no']],
  [['mayā', 'me'], ['amhehi', 'no']],
  [['mayā'], ['amhehi']],
  [['mama', 'mayhaṃ', 'mamaṃ', 'me'], ['amhaṃ', 'amhākaṃ', 'no']],
  [['mama', 'mayhaṃ', 'mamaṃ', 'me'], ['amhaṃ', 'amhākaṃ', 'no']],
  [['mayi'], ['amhesu']],
]);
const TVAM = T([
  [['tvaṃ', 'tuvaṃ'], ['tumhe']],
  [['taṃ', 'tavaṃ', 'tuvaṃ'], ['tumhe', 'tumhākaṃ', 'vo']],
  [['tvayā', 'tayā', 'te'], ['tumhehi', 'vo']],
  [['tvayā', 'tayā'], ['tumhehi', 'vo']],
  [['tava', 'tuyhaṃ', 'te'], ['tumhaṃ', 'tumhākaṃ', 'vo']],
  [['tava', 'tuyhaṃ', 'te'], ['tumhaṃ', 'tumhākaṃ', 'vo']],
  [['tvayi', 'tayi'], ['tumhesu']],
]);

// ───────── relative, demonstrative, interrogative (Lesson 32) ─────────
// Built from the stem (y-, t-, k-) as the book's three columns are; the irregular cells are written out.
function threeGenders(s, { nomM, nomF, nomN, ablM, datM, locM }) {
  const m = T([
    [[nomM], [`${s}e`]],
    [[`${s}aṃ`], [`${s}e`]],
    [[`${s}ena`], [`${s}ehi`]],
    [ablM, [`${s}ehi`]],
    [datM, [`${s}esaṃ`, `${s}esānaṃ*`]],
    [datM, [`${s}esaṃ`, `${s}esānaṃ*`]],
    [locM, [`${s}esu`]],
  ]);
  const f = T([
    [[nomF], [`${s}ā`, `${s}āyo`]],
    [[`${s}aṃ`], [`${s}ā`, `${s}āyo`]],
    [[`${s}āya`], [`${s}āhi`]],
    [[`${s}āya`], [`${s}āhi`]],
    [[`${s}assā`, `${s}āya`], [`${s}āsaṃ`, `${s}āsānaṃ*`]],
    [[`${s}assā`, `${s}āya`], [`${s}āsaṃ`, `${s}āsānaṃ*`]],
    [[`${s}assaṃ`, `${s}āyaṃ`], [`${s}āsu`]],
  ]);
  const n = neuter(m, { sg: [nomN], pl: [`${s}āni`, `${s}e`] });
  return { m, f, n };
}
const YA = threeGenders('y', { nomM: 'yo', nomF: 'yā', nomN: 'yaṃ', ablM: ['yamhā', 'yasmā'], datM: ['yassa'], locM: ['yamhi', 'yasmiṃ'] });
const TA = threeGenders('t', { nomM: 'so', nomF: 'sā', nomN: 'taṃ', ablM: ['tamhā', 'tasmā'], datM: ['tassa'], locM: ['tamhi', 'tasmiṃ'] });
const KA = threeGenders('k', { nomM: 'ko', nomF: 'kā', nomN: 'kiṃ', ablM: ['kasmā', 'kismā'], datM: ['kassa', 'kissa'], locM: ['kamhi', 'kasmiṃ', 'kimhi', 'kismiṃ'] });

// The indefinite particle -ci on every form of the interrogative (Lesson 32): koci, kenaci, kiñci, kāci, kāyaci.
// Before -ci a final -ṃ becomes -ñ (kiṃ + ci = kiñci); older (bracketed) forms are left out.
const withCi = (t) => Object.fromEntries(Object.entries(t).map(([c, v]) => [c, Object.fromEntries(['sg', 'pl'].map((n) => [n,
  v[n].filter((f) => !f.endsWith('*')).map((f) => `${f.replace(/ṃ$/, 'ñ')}ci`)]))]));
const KACI = { m: withCi(KA.m), f: withCi(KA.f), n: withCi(KA.n) };

/** Pronoun tables by dictionary word. Each: [{ gender (null = the same for all genders), table }]. */
export const PRONOUNS = {
  ahaṃ: { label: 'first person pronoun (I, we)', stem: 'amha', lesson: 31, tables: [{ gender: null, table: AHAM }] },
  tvaṃ: { label: 'second person pronoun (you)', stem: 'tumha', lesson: 31, tables: [{ gender: null, table: TVAM }] },
  yo:   { label: 'relative pronoun (who, which)', stem: 'ya', lesson: 32, tables: ['m', 'f', 'n'].map((g) => ({ gender: g, table: YA[g] })) },
  so:   { label: 'demonstrative pronoun (he, she, it, that)', stem: 'ta', lesson: 32, tables: ['m', 'f', 'n'].map((g) => ({ gender: g, table: TA[g] })) },
  ko:   { label: 'interrogative pronoun (who? which?)', stem: 'ka', lesson: 32, tables: ['m', 'f', 'n'].map((g) => ({ gender: g, table: KA[g] })) },
  koci: { label: 'indefinite pronoun (someone, any)', stem: 'ka + ci', lesson: 32, tables: ['m', 'f', 'n'].map((g) => ({ gender: g, table: KACI[g] })) },
};
