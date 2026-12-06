// Pāli morphology for the vocabulary search. Pure functions (no DOM) so every rule is unit-tested.
//   • declensions()/decline(): all eight cases × singular/plural for every noun pattern of the Primer (Lessons 1–30),
//     adjectives in all three genders
//   • verbForms(): present, future, optative, imperative and past in all six persons (Lessons 12–17),
//     gerund, infinitive, the three participles (Lessons 11, 19, 21, 22) and the causative (Lesson 23)
//   • participleDeclensions(): a participle declined in three genders, like an adjective
//   • pronouns (Lessons 31–32): ahaṃ, tvaṃ, yo, so, ko, koci, written out in full in js/engine/pronouns.js
//   • buildIndex()/search(): find a word by lemma, English meaning, OR any inflected form
import { stripMarks, canonical } from '../keyboard/map.js';
import { PARADIGMS, classFor } from './paradigms.js';
import { PRONOUNS } from './pronouns.js';
import { CONJUGATIONS, TENSES, TENSE_BY_ID, PERSONS, PERSON_NAME, PRONOUN, PARTICIPLES, verbClass } from './conjugations.js';

export { PRONOUNS, PARADIGMS, classFor, CONJUGATIONS, TENSES, TENSE_BY_ID, PERSONS, PERSON_NAME, PRONOUN, PARTICIPLES, verbClass };
const PTC_BY_ID = Object.fromEntries(PARTICIPLES.map((p) => [p.id, p]));

export const CASES = [
  { id: 'nom', name: 'Nominative',   abbr: 'Nom.', lesson: 1, job: 'subject — who does it' },
  { id: 'voc', name: 'Vocative',     abbr: 'Voc.', lesson: 8, job: 'calling out — “O …!”' },
  { id: 'acc', name: 'Accusative',   abbr: 'Acc.', lesson: 2, job: 'object, or place gone to' },
  { id: 'ins', name: 'Instrumental', abbr: 'Ins.', lesson: 3, job: 'by / with' },
  { id: 'abl', name: 'Ablative',     abbr: 'Abl.', lesson: 4, job: 'from' },
  { id: 'dat', name: 'Dative',       abbr: 'Dat.', lesson: 5, job: 'to / for' },
  { id: 'gen', name: 'Genitive',     abbr: 'Gen.', lesson: 6, job: 'of — possession' },
  { id: 'loc', name: 'Locative',     abbr: 'Loc.', lesson: 7, job: 'in / on / at' },
];
export const CASE_BY_ID = Object.fromEntries(CASES.map((c) => [c.id, c]));
export const NUMBER_NAME = { sg: 'singular', pl: 'plural' };
export const GENDER_NAME = { m: 'masculine', f: 'feminine', n: 'neuter' };

const caseOrder = CASES.map((c) => c.id);
const entry = (form, archaic = false) => ({ form, archaic });

/** Decline a word by one of the book's patterns (js/engine/paradigms.js). `*` in a pattern marks an older form. */
export function decline(lemma, classId) {
  const pron = pronounTable(classId);
  if (pron) return Object.fromEntries(caseOrder.map((c) => [c, Object.fromEntries(['sg', 'pl'].map((n) => [n,
    pron[c][n].map((f) => (f.endsWith('*') ? entry(f.slice(0, -1), true) : entry(f)))]))]));
  const p = PARADIGMS[classId];
  if (!p) return null;
  const stem = lemma.endsWith(p.cut) ? lemma.slice(0, lemma.length - p.cut.length) : lemma;
  const out = {};
  for (const c of caseOrder) {
    out[c] = {};
    for (const n of ['sg', 'pl']) out[c][n] = p.table[c][n].map((e) => (e.endsWith('*') ? entry(stem + e.slice(0, -1), true) : entry(stem + e)));
  }
  return out;
}

/** Pronoun tables are named "pron:<word>:<n>" (the n-th table of that pronoun, one per gender). */
function pronounTable(classId) {
  if (!classId?.startsWith('pron:')) return null;
  const [, word, i] = classId.split(':');
  return PRONOUNS[word]?.tables[Number(i)]?.table || null;
}

/** @returns {{[case:string]: {sg: {form:string, archaic:boolean}[], pl: {form:string, archaic:boolean}[]}} | null} */
export function nounForms(lemma, gender = 'm', classId = classFor(lemma, gender)) {
  return classId ? decline(lemma, classId) : null;
}

/**
 * Every table a word has: one per gender for adjectives, one for most nouns.
 * Returns [{ gender, classId, lemma }] — `lemma` is the word the table is built on (guṇavatī for the feminine of guṇavantu).
 * `e.decl` (from content/lexicon-overrides.json "nounClass") names the pattern when the ending alone cannot tell
 * (agent and relationship nouns in -u, Bhagavā …).
 */
export function declensions(e) {
  if (e.kind === 'pronoun' && PRONOUNS[e.lemma]) {
    return PRONOUNS[e.lemma].tables.map((t, i) => ({ gender: t.gender, classId: `pron:${e.lemma}:${i}`, lemma: e.lemma }));
  }
  if (e.pos !== 'noun' && e.pos !== 'adj') return [];
  if (e.decl) {
    const d = typeof e.decl === 'string' ? { class: e.decl } : e.decl;
    return [{ gender: PARADIGMS[d.class].gender, classId: d.class, lemma: d.base || e.lemma }];
  }
  const lemma = e.lemma;
  if (e.pos === 'adj') {
    if (/[vm]antu$/.test(lemma)) {
      const stem = lemma.slice(0, -4);                              // guṇav
      return [{ gender: 'm', classId: 'vantu-m', lemma }, { gender: 'f', classId: 'ī-f', lemma: `${stem}atī` },
        { gender: 'f', classId: 'ī-f', lemma: `${stem}antī` }, { gender: 'n', classId: 'vantu-n', lemma }];
    }
    if (/a$/.test(lemma)) return [{ gender: 'm', classId: 'a-m', lemma }, { gender: 'f', classId: 'ā-f', lemma: `${lemma.slice(0, -1)}ā` }, { gender: 'n', classId: 'a-n', lemma }];
    return ['m', 'n'].map((g) => ({ gender: g, classId: classFor(lemma, g), lemma })).filter((d) => d.classId);
  }
  const genders = e.genders || [e.gender || 'm'];
  return genders.map((g) => ({ gender: g, classId: classFor(lemma, g), lemma })).filter((d) => d.classId);
}

const uniq = (a) => [...new Set(a.filter(Boolean))];

/** True when a past-tense form may take the a- augment (Lesson 17): the verb has no prefix (pacati → apaci;
 *  āharati → āhari) and starts with a consonant. Prefixes come from the book's root note, e.g. "ā + hṛ". */
export function takesAugment(lemma, root) {
  if (!root || /\+/.test(root) || /denom/.test(root)) return false;
  return !/^[aāiīuūeo]/i.test(lemma);
}

/**
 * Every form of a verb, by the book's tables (js/engine/conjugations.js).
 * `irregular` (content/lexicon-overrides.json "verbs") changes what the pattern gives:
 *   pres3pl · gerund · infinitive · participle (null = none) — as before;
 *   pp · fpp · causative: lists that replace what the pattern gives ([] = none);
 *   tenses: { fut: { base: ['gamiss'] } | { '3sg': [...], … , also?: true }, aor: {…}, pres: {…}, imp: {…}, opt: {…} }
 *     `base` replaces the future base (gam + iss → gamissati); a person list replaces that person's forms,
 *     or with also: true adds to them.
 * Returns { class, finite: { pres|fut|opt|imp|aor: { '3sg': string[], … } }, gerund, infinitive, participle, pp, fpp, causative,
 *           present: { sg, pl } (3rd person, kept for older callers) }.
 */
export function verbForms(lemma, irregular = {}, { root = null } = {}) {
  const cls = verbClass(lemma);
  const c = cls && CONJUGATIONS[cls];
  const stem = c ? lemma.slice(0, -c.cut.length) : null;
  const finite = {};
  for (const t of TENSES) {
    const over = irregular.tenses?.[t.id] || {};
    const table = {};
    for (const p of PERSONS) {
      let forms = c ? c[t.id][p].map((e) => stem + e) : [];
      if (t.id === 'fut' && over.base) forms = over.base.flatMap((b) => FUT_TAIL[p].map((e) => b + e));
      if (t.id === 'aor' && c && cls !== 'e' && takesAugment(lemma, root)) forms = forms.flatMap((f) => [`a${f}`, f]);
      if (t.id === 'pres' && p === '3pl' && irregular.pres3pl) forms = [irregular.pres3pl];
      if (over[p]) forms = over.also ? [...forms, ...over[p]] : over[p];
      table[p] = uniq(forms);
    }
    finite[t.id] = table;
  }
  const regular = (key) => (c ? c[key].map((e) => stem + e) : []);
  const participle = irregular.participle === null ? []
    : irregular.participle ? [irregular.participle, irregular.participle.replace(/nta$/, 'māna')]
      : c ? c.participle.map((e) => stem + e) : [];
  return {
    class: cls,
    finite,
    present: { sg: finite.pres['3sg'], pl: finite.pres['3pl'] },
    gerund: uniq(irregular.gerund ?? (c ? c.gerund.map((e) => stem + e) : [])),
    infinitive: uniq(irregular.infinitive ?? (c ? c.infinitive.map((e) => stem + e) : [])),
    participle: uniq(participle),
    pp: uniq(irregular.pp ?? regular('pp')),
    fpp: uniq(irregular.fpp ?? regular('fpp')),
    causative: uniq(irregular.causative ?? regular('causative')),
  };
}

/**
 * A participle declined like an adjective (Lessons 11, 19, 21, 22): masculine and neuter like nara / phala;
 * feminine in -ntī like nadī (pacantī), otherwise in -ā like vanitā (pacamānā, pacitā, pacitabbā).
 * Returns [{ gender, classId, lemma }] as declensions() does.
 */
export function participleDeclensions(stem) {
  if (!stem.endsWith('a')) return [];
  const fem = stem.endsWith('nta') ? { classId: 'ī-f', lemma: `${stem.slice(0, -1)}ī` } : { classId: 'ā-f', lemma: `${stem.slice(0, -1)}ā` };
  return [{ gender: 'm', classId: 'a-m', lemma: stem }, { gender: 'f', ...fem }, { gender: 'n', classId: 'a-n', lemma: stem }];
}
const FUT_TAIL = { '3sg': ['ati'], '2sg': ['asi'], '1sg': ['āmi'], '3pl': ['anti'], '2pl': ['atha'], '1pl': ['āma'] };

/** The non-finite forms, shown under the tense tables. */
export const VERB_ROWS = [
  { id: 'gerund', label: 'Gerund', hint: 'having …ed', lesson: 9 },
  { id: 'infinitive', label: 'Infinitive', hint: 'to …', lesson: 10 },
  ...PARTICIPLES,
  { id: 'causative', label: 'Causative', hint: 'makes someone …, has it …ed', lesson: 23 },
];

// ───────── searching ─────────
/**
 * lexicon: [{ id, lemma, pos: 'noun'|'verb'|'adj'|'other', gender, meaning: string[], lessons: number[], irregular? }]
 * Every analysis row: { id (entry id), form, kind: 'noun'|'verb', case?, number?, verbForm?, archaic }
 */
/** True when the engine can decline this word (it follows a pattern the Primer teaches). */
export const declinable = (e) => declensions(e).length > 0;

export function formsOf(e) {
  const variants = (e.variants || []).map((form) => ({ form, kind: 'variant' }));
  return [...inflections(e), ...variants];
}

function inflections(e) {
  const decls = declensions(e);
  if (decls.length) {
    const multi = new Set(decls.map((d) => d.gender)).size > 1;       // adjectives: say which gender a form is
    const rows = [];
    for (const d of decls) {
      const t = decline(d.lemma, d.classId);
      for (const c of caseOrder) for (const n of ['sg', 'pl']) for (const f of t[c][n]) {
        rows.push({ form: f.form, kind: 'noun', case: c, number: n, gender: d.gender, classId: d.classId, archaic: f.archaic, ...(multi ? { showGender: true } : {}) });
      }
    }
    return rows;
  }
  if (e.pos === 'verb') {
    const v = verbForms(e.lemma, e.irregular || {}, { root: e.root });
    const rows = [...verbRows(v), ...participleRows(v)];
    // The causative is a verb of its own (pacāpeti, -e class): every tense and participle (kārāpita, bhojetabba).
    for (const caus of v.causative) {
      const cv = verbForms(caus);
      for (const r of [...verbRows(cv), ...participleRows(cv)]) rows.push({ ...r, causative: caus });
    }
    return rows;
  }
  return [{ form: e.lemma, kind: 'other' }];   // indeclinables, and nouns whose class is taught later (Phase 2)
}

function verbRows(v) {
  const rows = [];
  for (const t of TENSES) for (const p of PERSONS) for (const f of v.finite[t.id][p]) rows.push({ form: f, kind: 'verb', verbForm: t.id, person: p });
  for (const k of ['gerund', 'infinitive', ...PARTICIPLES.map((p) => p.id)]) v[k].forEach((f) => rows.push({ form: f, kind: 'verb', verbForm: k }));
  return rows;
}

/** Participles, declined: gatassa → genitive singular masculine of gata, the past participle of gacchati. */
function participleRows(v) {
  const rows = [];
  for (const ptc of PARTICIPLES) for (const stem of v[ptc.id]) {
    for (const d of participleDeclensions(stem)) {
      const t = decline(d.lemma, d.classId);
      for (const c of caseOrder) for (const n of ['sg', 'pl']) for (const f of t[c][n]) {
        if (f.form === stem) continue;                  // the base form itself is its own row ("Past participle")
        rows.push({ form: f.form, kind: 'participle', ptc: ptc.id, stem, case: c, number: n, gender: d.gender, classId: d.classId, archaic: f.archaic });
      }
    }
  }
  return rows;
}

export function buildIndex(lexicon) {
  const byForm = new Map();                    // stripped form → analyses[]
  const rowsById = new Map();
  for (const e of lexicon) {
    const rows = formsOf(e).map((r) => ({ ...r, id: e.id }));
    rowsById.set(e.id, rows);
    for (const r of rows) {
      const k = stripMarks(r.form);
      if (!byForm.has(k)) byForm.set(k, []);
      byForm.get(k).push(r);
    }
  }
  return { lexicon, byForm, rowsById, byId: new Map(lexicon.map((e) => [e.id, e])) };
}

const CASE_WORDS = {
  nominative: 'nom', nom: 'nom', vocative: 'voc', voc: 'voc', accusative: 'acc', acc: 'acc',
  instrumental: 'ins', ins: 'ins', inst: 'ins', ablative: 'abl', abl: 'abl', dative: 'dat', dat: 'dat',
  genitive: 'gen', gen: 'gen', locative: 'loc', loc: 'loc',
};
const NUMBER_WORDS = { singular: 'sg', sg: 'sg', plural: 'pl', pl: 'pl' };

/** Pull grammar words ("locative", "pl") out of a query: "nara locative" → { text: 'nara', case: 'loc' }. */
export function parseQuery(q) {
  const words = canonical(q).trim().split(/\s+/).filter(Boolean);
  let kase = null, number = null;
  const rest = [];
  for (const w of words) {
    const lw = w.toLowerCase().replace(/[.,]$/, '');
    if (CASE_WORDS[lw] && words.length > 1) kase = CASE_WORDS[lw];
    else if (NUMBER_WORDS[lw] && words.length > 1) number = NUMBER_WORDS[lw];
    else rest.push(w);
  }
  return { text: rest.join(' '), case: kase, number };
}

/**
 * Returns [{ entry, matches: [{row, via}], rank }] sorted best first.
 *   via: 'form'    — the query is an inflected form (shows its case/number)
 *        'lemma'   — the query is (the start of) the dictionary word
 *        'meaning' — the query is found in the English meaning
 */
export function search(index, rawQuery, { pos = 'all', lesson = 'all', kase = null } = {}) {
  const { text, case: qCase, number: qNumber } = parseQuery(rawQuery);
  const q = stripMarks(text);
  const focusCase = kase || qCase;
  const found = new Map();
  const add = (id, match, rank) => {
    const cur = found.get(id) || { entry: index.byId.get(id), matches: [], rank: 99 };
    const same = (a, b) => a.via === b.via && ['form', 'case', 'number', 'gender', 'verbForm', 'person', 'ptc', 'stem', 'causative'].every((k) => a.row?.[k] === b.row?.[k]);
    if (match && !cur.matches.some((m) => same(m, match))) cur.matches.push(match);
    cur.rank = Math.min(cur.rank, rank);
    found.set(id, cur);
  };

  if (q) {
    // Exact-diacritic matches win ("narā" = a form); if the learner typed no marks, fall back to loose matching.
    const qExact = canonical(text).toLowerCase();
    const rows = index.byForm.get(q) || [];
    const exactRows = rows.filter((r) => canonical(r.form).toLowerCase() === qExact);
    for (const r of exactRows.length ? exactRows : rows) {
      const lemma = index.byId.get(r.id).lemma;
      if (r.kind === 'variant' || r.kind === 'other') add(r.id, { via: 'lemma' }, 1);   // another spelling of the word itself
      else if (canonical(lemma).toLowerCase() === qExact) add(r.id, { via: 'lemma' }, 1);      // the dictionary word itself
      else if (!exactRows.length && stripMarks(lemma) === q) continue;                      // "nara" typed without marks: not "narā"
      else add(r.id, { row: r, via: 'form' }, 0);
    }
    for (const e of index.lexicon) {
      const lem = stripMarks(e.lemma);
      const spellings = [lem, ...(e.variants || []).map(stripMarks)];
      if (spellings.includes(q)) add(e.id, { via: 'lemma' }, 1);
      else if (spellings.some((s) => s.startsWith(q))) add(e.id, { via: 'lemma' }, 2);
      else if (e.meaning.some((m) => new RegExp(`(^|[^a-z])${q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`).test(m.toLowerCase()))) add(e.id, { via: 'meaning' }, 3);
      else if (lem.includes(q) && q.length > 2) add(e.id, { via: 'lemma' }, 4);
    }
  } else if (focusCase) {
    for (const e of index.lexicon) if (declinable(e)) add(e.id, { via: 'lemma' }, 5);
  } else {
    for (const e of index.lexicon) add(e.id, { via: 'lemma' }, 6);
  }

  let results = [...found.values()];
  if (pos !== 'all') results = results.filter((r) => r.entry.pos === pos);
  if (lesson === 'book') results = results.filter((r) => !r.entry.lessons.length);
  else if (lesson !== 'all') results = results.filter((r) => r.entry.lessons.includes(Number(lesson)));
  if (qCase && q) results = results.filter((r) => declinable(r.entry) || r.matches.some((m) => m.via === 'form'));
  results.sort((a, b) => a.rank - b.rank || a.entry.lemma.localeCompare(b.entry.lemma, 'pi'));
  return results.map((r) => ({ ...r, focus: { case: focusCase, number: qNumber } }));
}

const or = (words) => (words.length < 2 ? words.join('') : `${words.slice(0, -1).join(', ')} or ${words.at(-1)}`);

/**
 * The readings of one searched form, merged so they read as a sentence: the four readings of gatassa
 * (dative / genitive × masculine / neuter) become “Dative or genitive singular masculine or neuter of gata, the past participle”.
 * Nouns and pronouns merge the same way (narānaṃ: “Dative or genitive plural”). Verb forms are described one by one.
 */
export function describeAll(rows) {
  const out = [];
  const groups = new Map();
  for (const r of rows) {
    const declined = r.kind === 'participle' || r.kind === 'noun';
    if (!declined) { out.push(describe(r)); continue; }
    const key = [r.kind, r.ptc, r.stem, r.causative, r.number, r.showGender || r.kind === 'participle' ? 'g' : ''].join('|');
    if (!groups.has(key)) { groups.set(key, { row: r, byCase: new Map() }); out.push(key); }
    const g = groups.get(key).byCase;
    if (!g.has(r.case)) g.set(r.case, new Set());
    g.get(r.case).add(r.gender);
  }
  return [...new Set(out.flatMap((item) => {
    const g = groups.get(item);
    if (!g) return [item];
    // cases that share the same genders go together: "Nominative or accusative plural neuter"
    const bySet = new Map();
    for (const [c, genders] of g.byCase) {
      const gs = ['m', 'f', 'n'].filter((x) => genders.has(x)).join(',');
      if (!bySet.has(gs)) bySet.set(gs, []);
      bySet.get(gs).push(c);
    }
    return [...bySet].map(([gs, cases]) => {
      const caseText = or(caseOrder.filter((c) => cases.includes(c)).map((c, i) => (i ? CASE_BY_ID[c].name.toLowerCase() : CASE_BY_ID[c].name)));
      const withGender = g.row.kind === 'participle' || g.row.showGender;
      const text = `${caseText} ${NUMBER_NAME[g.row.number]}${withGender ? ` ${or(gs.split(',').map((x) => GENDER_NAME[x]))}` : ''}`;
      if (g.row.kind !== 'participle') return text;
      return `${text} of ${g.row.stem}, the ${PTC_BY_ID[g.row.ptc].name}${g.row.causative ? ` of ${g.row.causative}, the causative` : ''}`;
    });
  }))];
}

/** Plain-language description of one analysis: “Locative singular”; for a participle or a causative form, what
 *  it is built on: “Genitive singular masculine of gata, the past participle” (the screen adds “of gacchati”). */
export function describe(row) {
  if (!row) return '';
  if (row.kind === 'noun') return `${CASE_BY_ID[row.case].name} ${NUMBER_NAME[row.number]}${row.showGender ? ` ${GENDER_NAME[row.gender]}` : ''}`;
  const caus = row.causative ? ` of ${row.causative}, the causative` : '';
  if (row.kind === 'participle') return `${CASE_BY_ID[row.case].name} ${NUMBER_NAME[row.number]} ${GENDER_NAME[row.gender]} of ${row.stem}, the ${PTC_BY_ID[row.ptc].name}${caus}`;
  if (row.kind === 'verb') {
    const what = TENSE_BY_ID[row.verbForm] ? `${TENSE_BY_ID[row.verbForm].name}, ${PERSON_NAME[row.person]}` : VERB_ROWS.find((v) => v.id === row.verbForm)?.label || '';
    return what + caus;
  }
  return '';
}
