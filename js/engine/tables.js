// Grammar tables for lesson pages, drawn by the engine instead of typed by hand, so a lesson's table is the same one
// the tests check against the book and the Vocabulary page shows. Used by the lesson blocks
//   { "type": "paradigm", "word": "vanitā" }                     a declension (noun, adjective, pronoun, participle)
//   { "type": "conjugation", "word": "pacati", "tense": "fut" }   the six persons of one tense
// Both return { caption, head, rows } for the ordinary table block, or null when the engine cannot build the table.
import { PRONOUNS, PARADIGMS, TENSE_BY_ID, CASE_BY_ID, GENDER_NAME, decline, declensions, verbForms, participleDeclensions } from './morph.js';

/** The book lists the cases in this order, the vocative last. */
const BOOK_CASES = ['nom', 'acc', 'ins', 'abl', 'dat', 'gen', 'loc', 'voc'];
const nfc = (s) => String(s).normalize('NFC');

/** The lexicon entry for a word: its dictionary form, its id, or another spelling of it. */
export function findEntry(lexicon, word) {
  const w = nfc(word).toLowerCase();
  return lexicon.find((e) => e.id === w || nfc(e.lemma).toLowerCase() === w)
    || lexicon.find((e) => (e.variants || []).some((v) => nfc(v).toLowerCase() === w)) || null;
}

const cell = (forms) => forms.map((f) => (f.archaic ? `(${f.form})` : f.form)).join(', ') || '—';

/**
 * A declension table.
 * block: { word, class?, gender?, participle?, cases?, caption? }
 *   class       a pattern id from paradigms.js ('ā-f'), when the word is not in the lexicon or to force one
 *   gender      'm' | 'f' | 'n': which table, for an adjective, pronoun or participle (default: the first)
 *   participle  true: `word` is a participle stem in -a (pacanta, pacita), declined in three genders
 *   cases       only these cases, e.g. ["nom", "acc"] while a lesson has taught only those
 */
export function paradigmTable(lexicon, block) {
  const { word } = block;
  let decls;
  if (block.class) {
    const lemma = word;
    decls = [{ gender: PARADIGMS[block.class]?.gender ?? null, classId: block.class, lemma }];
  } else if (block.participle) {
    decls = participleDeclensions(word);
  } else {
    const e = lexicon && findEntry(lexicon, word);
    decls = e ? declensions(e) : [];
  }
  const d = (block.gender ? decls.find((x) => x.gender === block.gender || x.gender === null) : null) || decls[0];
  if (!d) return null;
  const forms = decline(d.lemma, d.classId);
  if (!forms) return null;
  const cases = BOOK_CASES.filter((c) => (!block.cases || block.cases.includes(c)) && (forms[c].sg.length || forms[c].pl.length));
  const pron = d.classId.startsWith('pron:') ? PRONOUNS[d.classId.split(':')[1]] : null;
  const p = PARADIGMS[d.classId];
  const gender = d.gender ? GENDER_NAME[d.gender] : '';
  const head = pron ? forms.nom.sg[0]?.form || d.lemma : d.lemma;              // sā for the feminine of so
  const caption = block.caption ?? (pron
    ? `<span class="pali">${head}</span>${gender ? ` — ${gender}` : ''} · ${pron.label}, Lesson ${pron.lesson}`
    : block.participle
      ? `<span class="pali">${head}</span> — participle, ${gender}, declined like <span class="pali">${p.like}</span> (Lesson ${p.lesson})`
      : `<span class="pali">${head}</span> — ${p.label}${p.like !== head ? `, like <span class="pali">${p.like}</span>` : ''} · Lesson ${p.lesson}`);
  return {
    caption,
    head: ['Case', 'Singular', 'Plural'],
    rows: cases.map((c) => [CASE_BY_ID[c].name, `<span class="pali">${cell(forms[c].sg)}</span>`, `<span class="pali">${cell(forms[c].pl)}</span>`]),
  };
}

const BASE_NAME = { a: '-a', e: '-e / -aya', ā: '-ā / -nā', o: '-o' };
const PERSON_ROWS = [['3', '3rd person', 'so', 'te'], ['2', '2nd person', 'tvaṃ', 'tumhe'], ['1', '1st person', 'ahaṃ', 'mayaṃ']];

/**
 * A conjugation table: one tense in the book's layout, 3rd person first, singular and plural side by side.
 * block: { word, tense: 'pres'|'fut'|'opt'|'imp'|'aor', pronouns?: true, caption? }
 * The word's irregular forms (content/lexicon-overrides.json) are used when it is in the lexicon.
 */
export function conjugationTable(lexicon, block) {
  const t = TENSE_BY_ID[block.tense];
  if (!t) return null;
  const e = lexicon && findEntry(lexicon, block.word);
  const lemma = e?.lemma || block.word;
  const v = verbForms(lemma, e?.irregular || {}, { root: e?.root });
  if (!v.class && !e?.irregular?.tenses?.[t.id]) return null;
  const table = v.finite[t.id];
  if (PERSON_ROWS.every(([p]) => !table[`${p}sg`].length && !table[`${p}pl`].length)) return null;
  const pali = (forms, pron) => `<span class="pali">${block.pronouns === false ? '' : `${pron} `}${forms.join(' / ') || '—'}</span>`;
  // The present tense of verbs in -a is Lesson 12; bases in -e, -nā, -o and the special verbs are Lesson 13.
  const irregular = Boolean(e?.irregular?.tenses?.[t.id]) || !v.class;
  const base = irregular ? 'irregular' : `base in ${BASE_NAME[v.class]}`;
  const lesson = t.id === 'pres' && (irregular || v.class !== 'a') ? 13 : t.lesson;
  return {
    caption: block.caption ?? `<span class="pali">${lemma}</span> — ${t.name.toLowerCase()} tense (${t.hint}), ${base} · Lesson ${lesson}`,
    head: ['', 'Singular', 'Plural'],
    rows: PERSON_ROWS.map(([p, name, sg, pl]) => [name, pali(table[`${p}sg`], sg), pali(table[`${p}pl`], pl)]),
  };
}
