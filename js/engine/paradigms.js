// Noun and adjective declensions, copied from the tables of Lily de Silva's Pāli Primer.
// Each pattern: the ending to cut off the dictionary word (`cut`), and per case the endings added to what is left.
// An ending in brackets in the book, e.g. "(vanitābhi)", is an older form: written here with a trailing `*`.
// Every table is checked cell by cell against the book in tests/paradigms.test.mjs.

const T = (rows) => {
  const cases = ['nom', 'voc', 'acc', 'ins', 'abl', 'dat', 'gen', 'loc'];
  return Object.fromEntries(cases.map((c, i) => [c, { sg: rows[i][0], pl: rows[i][1] }]));
};

// ───────── masculine and neuter in -a (Lessons 1–8) ─────────
const A_M = T([
  [['o'], ['ā']],
  [['a'], ['ā']],
  [['aṃ'], ['e']],
  [['ena'], ['ehi', 'ebhi*']],
  [['ā', 'amhā', 'asmā'], ['ehi', 'ebhi*']],
  [['āya', 'assa'], ['ānaṃ']],
  [['assa'], ['ānaṃ']],
  [['e', 'amhi', 'asmiṃ'], ['esu']],
]);
const A_N = { ...A_M, nom: { sg: ['aṃ'], pl: ['āni'] }, voc: { sg: ['aṃ'], pl: ['āni'] }, acc: { sg: ['aṃ'], pl: ['āni'] } };

// ───────── feminine (Lessons 18, 20, 24) ─────────
const AA_F = T([                                  // vanitā
  [['ā'], ['ā', 'āyo']],
  [['e'], ['ā', 'āyo']],
  [['aṃ'], ['ā', 'āyo']],
  [['āya'], ['āhi', 'ābhi*']],
  [['āya'], ['āhi', 'ābhi*']],
  [['āya'], ['ānaṃ']],
  [['āya'], ['ānaṃ']],
  [['āya', 'āyaṃ'], ['āsu']],
]);
const I_F = T([                                   // bhūmi
  [['i'], ['ī', 'iyo']],
  [['i'], ['ī', 'iyo']],
  [['iṃ'], ['ī', 'iyo']],
  [['iyā'], ['īhi', 'ībhi*']],
  [['iyā'], ['īhi', 'ībhi*']],
  [['iyā'], ['īnaṃ']],
  [['iyā'], ['īnaṃ']],
  [['iyā', 'iyaṃ'], ['īsu']],
]);
// nadī: "declined like bhūmi, the only exception being the nominative and vocative singular, which end in -ī"
const II_F = { ...I_F, nom: { sg: ['ī'], pl: I_F.nom.pl }, voc: { sg: ['ī'], pl: I_F.voc.pl } };
const U_F = T([                                   // dhenu
  [['u'], ['ū', 'uyo']],
  [['u'], ['ū', 'uyo']],
  [['uṃ'], ['ū', 'uyo']],
  [['uyā'], ['ūhi', 'ūbhi*']],
  [['uyā'], ['ūhi', 'ūbhi*']],
  [['uyā'], ['ūnaṃ']],
  [['uyā'], ['ūnaṃ']],
  [['uyā', 'uyaṃ'], ['ūsu']],
]);

// ───────── masculine in -i, -ī, -u, -ū (Lessons 25–27) ─────────
const I_M = T([                                   // aggi
  [['i'], ['ī', 'ayo']],
  [['i'], ['ī', 'ayo']],
  [['iṃ'], ['ī', 'ayo']],
  [['inā'], ['īhi', 'ībhi*']],
  [['inā', 'imhā', 'ismā'], ['īhi', 'ībhi*']],
  [['ino', 'issa'], ['īnaṃ']],
  [['ino', 'issa'], ['īnaṃ']],
  [['imhi', 'ismiṃ'], ['īsu']],
]);
const II_M = {                                    // pakkhī: like aggi except Nom/Voc/Acc, plus the locative pakkhini
  ...I_M,
  nom: { sg: ['ī'], pl: ['ī', 'ino'] },
  voc: { sg: ['ī'], pl: ['ī', 'ino'] },
  acc: { sg: ['inaṃ', 'iṃ'], pl: ['ī', 'ino'] },
  loc: { sg: ['ini', 'imhi', 'ismiṃ'], pl: ['īsu'] },
};
const U_M = T([                                   // garu
  [['u'], ['ū', 'avo']],
  [['u'], ['ū', 'avo']],
  [['uṃ'], ['ū', 'avo']],
  [['unā'], ['ūhi', 'ūbhi*']],
  [['unā'], ['ūhi', 'ūbhi*']],
  [['uno', 'ussa'], ['ūnaṃ']],
  [['uno', 'ussa'], ['ūnaṃ']],
  [['umhi', 'usmiṃ'], ['ūsu']],
]);
const UU_M = {                                    // vidū: "the rest is similar to the garu declension"
  ...U_M,
  nom: { sg: ['ū'], pl: ['ū', 'uno'] },
  voc: { sg: ['ū'], pl: ['ū', 'uno'] },
  acc: { sg: ['uṃ'], pl: ['ū', 'uno'] },
};

// ───────── agent and relationship nouns (Lesson 28) ─────────
const AGENT = T([                                 // satthu / satthar
  [['ā'], ['āro']],
  [['ā', 'a'], ['āro']],
  [['āraṃ'], ['āro']],
  [['ārā'], ['ārehi', 'ūhi']],
  [['ārā'], ['ārehi', 'ūhi']],
  [['u', 'uno', 'ussa'], ['ārānaṃ', 'ūnaṃ']],
  [['u', 'uno', 'ussa'], ['ārānaṃ', 'ūnaṃ']],
  [['ari'], ['āresu', 'ūsu']],
]);
const REL_M = T([                                 // pitu / pitar, bhātu / bhātar
  [['ā'], ['aro']],
  [['ā', 'a'], ['aro']],
  [['araṃ'], ['aro']],
  [['arā'], ['arehi', 'ūhi']],
  [['arā'], ['arehi', 'ūhi']],
  [['u', 'uno', 'ussa'], ['arānaṃ', 'ūnaṃ']],
  [['u', 'uno', 'ussa'], ['arānaṃ', 'ūnaṃ']],
  [['ari'], ['aresu', 'ūsu']],
]);
const REL_F = T([                                 // mātu / mātar (also dhītu, duhitu)
  [['ā'], ['aro']],
  [['ā', 'a', 'e'], ['aro']],
  [['araṃ'], ['aro']],
  [['arā', 'uyā'], ['arehi', 'ūhi']],
  [['arā', 'uyā'], ['arehi', 'ūhi']],
  [['u', 'uyā', 'āya'], ['arānaṃ', 'ūnaṃ', 'ānaṃ']],
  [['u', 'uyā', 'āya'], ['arānaṃ', 'ūnaṃ', 'ānaṃ']],
  [['ari', 'uyā', 'uyaṃ'], ['aresu', 'ūsu']],
]);

// ───────── neuter in -i and -u (Lesson 29) ─────────
const I_N = T([                                   // aṭṭhi
  [['i'], ['ī', 'īni']],
  [['i'], ['ī', 'īni']],
  [['iṃ'], ['ī', 'īni']],
  [['inā'], ['īhi', 'ībhi*']],
  [['inā'], ['īhi', 'ībhi*']],
  [['ino', 'issa'], ['īnaṃ']],
  [['ino', 'issa'], ['īnaṃ']],
  [['ini', 'imhi', 'ismiṃ'], ['īsu']],
]);
const U_N = {                                     // cakkhu: "the rest is similar to the declension of garu"
  ...U_M,
  nom: { sg: ['u'], pl: ['ū', 'ūni'] },
  voc: { sg: ['u'], pl: ['ū', 'ūni'] },
  acc: { sg: ['uṃ'], pl: ['ū', 'ūni'] },
};

// ───────── adjectives in -vantu / -mantu (Lesson 30) ─────────
// Cut "antu": guṇavantu → guṇav, cakkhumantu → cakkhum.
const VANTU_M = T([
  [['ā', 'anto'], ['anto', 'antā']],
  [['ā', 'a', 'anta'], ['anto', 'antā']],
  [['antaṃ'], ['anto', 'ante']],
  [['atā', 'antena'], ['antehi', 'antebhi*']],
  [['atā', 'antamhā', 'antasmā'], ['antehi', 'antebhi*']],
  [['ato', 'antassa'], ['ataṃ', 'antānaṃ']],
  [['ato', 'antassa'], ['ataṃ', 'antānaṃ']],
  [['ati', 'ante', 'antamhi', 'antasmiṃ'], ['antesu']],
]);
// ojavantu: the book gives the neuter Nom. and Acc.; "the rest is similar to the masculine".
const VANTU_N = { ...VANTU_M, nom: { sg: ['antaṃ'], pl: ['antāni'] }, acc: { sg: ['antaṃ'], pl: ['antāni'] } };

/** Every pattern the engine knows. `like` is the book's model word; `lesson` where the book teaches it. */
export const PARADIGMS = {
  'a-m':    { cut: 'a',    gender: 'm', like: 'nara',      lesson: 1,  label: 'masculine in -a', table: A_M },
  'a-n':    { cut: 'a',    gender: 'n', like: 'phala',     lesson: 8,  label: 'neuter in -a', table: A_N },
  'ā-f':    { cut: 'ā',    gender: 'f', like: 'vanitā',    lesson: 18, label: 'feminine in -ā', table: AA_F },
  'i-f':    { cut: 'i',    gender: 'f', like: 'bhūmi',     lesson: 20, label: 'feminine in -i', table: I_F },
  'ī-f':    { cut: 'ī',    gender: 'f', like: 'nadī',      lesson: 20, label: 'feminine in -ī', table: II_F },
  'u-f':    { cut: 'u',    gender: 'f', like: 'dhenu',     lesson: 24, label: 'feminine in -u', table: U_F },
  'i-m':    { cut: 'i',    gender: 'm', like: 'aggi',      lesson: 25, label: 'masculine in -i', table: I_M },
  'ī-m':    { cut: 'ī',    gender: 'm', like: 'pakkhī',    lesson: 26, label: 'masculine in -ī', table: II_M },
  'u-m':    { cut: 'u',    gender: 'm', like: 'garu',      lesson: 27, label: 'masculine in -u', table: U_M },
  'ū-m':    { cut: 'ū',    gender: 'm', like: 'vidū',      lesson: 27, label: 'masculine in -ū', table: UU_M },
  'agent':  { cut: 'u',    gender: 'm', like: 'satthu',    lesson: 28, label: 'agent noun in -u / -ar', table: AGENT },
  'rel-m':  { cut: 'u',    gender: 'm', like: 'pitu',      lesson: 28, label: 'relationship noun in -u / -ar', table: REL_M },
  'rel-f':  { cut: 'u',    gender: 'f', like: 'mātu',      lesson: 28, label: 'relationship noun in -u / -ar', table: REL_F },
  'i-n':    { cut: 'i',    gender: 'n', like: 'aṭṭhi',     lesson: 29, label: 'neuter in -i', table: I_N },
  'u-n':    { cut: 'u',    gender: 'n', like: 'cakkhu',    lesson: 29, label: 'neuter in -u', table: U_N },
  'vantu-m': { cut: 'antu', gender: 'm', like: 'guṇavantu', lesson: 30, label: 'adjective in -vantu / -mantu', table: VANTU_M },
  'vantu-n': { cut: 'antu', gender: 'n', like: 'ojavantu',  lesson: 30, label: 'adjective in -vantu / -mantu', table: VANTU_N },
};

/** The pattern a word follows, from its ending and gender (as the book groups them). null = not taught as a noun. */
export function classFor(lemma, gender) {
  if (/[vm]antu$/.test(lemma)) return gender === 'n' ? 'vantu-n' : gender === 'f' ? null : 'vantu-m';
  const end = lemma.slice(-1);
  const map = {
    a: { m: 'a-m', n: 'a-n' },
    ā: { f: 'ā-f' },
    i: { m: 'i-m', f: 'i-f', n: 'i-n' },
    ī: { m: 'ī-m', f: 'ī-f' },
    u: { m: 'u-m', f: 'u-f', n: 'u-n' },
    ū: { m: 'ū-m' },
  };
  return map[end]?.[gender] ?? null;
}
