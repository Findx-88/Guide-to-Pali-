// One answer checker for the whole app (the old site had two that disagreed).
//   • English: case/punctuation/articles ignored (Pāli has no articles, so they are never testable).
//   • Pāli:    typed text is canonicalised (NFC, ṁ→ṃ). In "lenient" mode (practice exercises) a missing diacritic
//              is accepted but flagged; in "strict" mode (mastery quiz levels 2–3) diacritics must be exact.
//              Word by word it also accepts, each with a note for the learner:
//                order    the same words in another order (Pāli word order is free);
//                form     another ending with the same grammar (naramhā for narasmā, pacimha for apacimha), when the
//                         caller passes `analyse` (see formAnalyser);
//                synonym  a word the lesson lists as meaning the same (kaññā / kumārī), from `same`;
//                pronoun  ahaṃ, mayaṃ, tvaṃ, tumhe left out: the verb's ending already says who.
import { canonical, stripMarks } from '../keyboard/map.js';

const PUNCT = /[.,!?;:"“”‘’()]/g;
const normEnglish = (s) => canonical(s).toLowerCase()
  .replace(PUNCT, ' ').replace(/\b(a|an|the)\b/g, ' ').replace(/\s+/g, ' ').trim();
const normPali = (s) => canonical(s).toLowerCase().replace(PUNCT, ' ').replace(/\s+/g, ' ').trim();

/** Subject pronouns that may be left out, as the book says (Lesson 12): the verb's ending gives the person. */
const DROPPABLE = new Set(['ahaṃ', 'mayaṃ', 'amhe', 'tvaṃ', 'tuvaṃ', 'tumhe']);
const RANK = { exact: 0, marks: 1, order: 2, pronoun: 2, form: 3, synonym: 4 };

/**
 * @param {string} input   what the learner typed
 * @param {string[]} accepted  every accepted answer (first = display answer)
 * @param {'english'|'pali'} lang  language of the *answer*
 * @param {{strict?: boolean, analyse?: (word: string, strict: boolean) => {key: string, id: string, exact: boolean}[],
 *          same?: string[][]}} opts
 * @returns {{correct: boolean, exact: boolean, expected: string, notes: string[]}}
 *   `exact` is true when nothing had to be forgiven; `notes` names what was (marks, order, form, synonym, pronoun),
 *   and `expected` is the accepted answer the input was matched to.
 */
export function checkAnswer(input, accepted, lang, { strict = false, analyse = null, same = [] } = {}) {
  const typed = lang === 'pali' ? normPali(input) : normEnglish(input);
  const fail = { correct: false, exact: false, expected: accepted[0], notes: [] };
  if (!typed) return fail;

  if (lang === 'english') {
    const ok = accepted.some((a) => normEnglish(a) === typed);
    return { ...fail, correct: ok, exact: ok };
  }
  const hit = accepted.find((a) => normPali(a) === typed);
  if (hit) return { correct: true, exact: true, expected: hit, notes: [] };

  const group = synonymGroups(same);
  let best = null;
  for (const a of accepted) {
    const notes = matchWords(typed.split(' '), normPali(a).split(' '), { strict, analyse, group });
    if (notes && (!best || score(notes) < score(best.notes))) best = { expected: a, notes };
  }
  if (!best) return fail;
  return { correct: true, exact: best.notes.length === 0, expected: best.expected, notes: best.notes };
}

const score = (notes) => notes.reduce((s, n) => s + RANK[n], 0);
const bare = (w) => stripMarks(w);

/** word → group id, for the lesson's synonyms (by their dictionary forms, marks ignored). */
function synonymGroups(same) {
  const m = new Map();
  same.forEach((g, i) => g.forEach((w) => m.set(bare(normPali(w)), i)));
  return m;
}

/** How a typed word can stand for an expected one: the best note, or null when it cannot. */
function relate(t, a, { strict, analyse, group }) {
  if (t === a) return 'exact';
  if (!strict && bare(t) === bare(a)) return 'marks';
  if (!analyse) return null;
  const ta = analyse(t, strict), aa = analyse(a, true);
  if (!ta.length || !aa.length) return null;
  const keys = new Set(aa.map((r) => r.key));
  const sameForm = ta.filter((r) => keys.has(r.key));
  if (sameForm.length) return sameForm.some((r) => r.exact) || strict ? 'form' : 'form+marks';
  // a synonym in the same case / person: kumāriṃ for kaññaṃ
  const gkey = (r) => { const g = group.get(bare(r.id)); return g === undefined ? null : `${g}|${r.key.slice(r.key.indexOf('|') + 1)}`; };
  const gkeys = new Set(aa.map(gkey).filter(Boolean));
  const syn = ta.filter((r) => gkey(r) && gkeys.has(gkey(r)));
  if (syn.length) return syn.some((r) => r.exact) || strict ? 'synonym' : 'synonym+marks';
  return null;
}

/** Pair every expected word with a typed one (any order). Returns the notes, or null when they do not pair up. */
function matchWords(typed, expected, opts) {
  const used = new Array(typed.length).fill(false);
  const notes = new Set();
  const order = [];
  for (const a of expected) {
    let bestI = -1, bestNote = null;
    typed.forEach((t, i) => {
      if (used[i]) return;
      const n = relate(t, a, opts);
      if (n && (bestNote === null || RANK[n.split('+')[0]] < RANK[bestNote.split('+')[0]])) { bestI = i; bestNote = n; }
    });
    if (bestI < 0) {
      if (DROPPABLE.has(a)) { notes.add('pronoun'); continue; }
      return null;
    }
    used[bestI] = true;
    order.push(bestI);
    for (const n of bestNote.split('+')) if (n !== 'exact') notes.add(n);
  }
  if (used.some((u) => !u)) return null;                         // words typed that the answer does not have
  if (order.some((x, i) => i && x < order[i - 1])) notes.add('order');
  return [...notes].sort((x, y) => RANK[x] - RANK[y]);
}

/**
 * An `analyse` function for checkAnswer from the search index (js/engine/morph.js startIndex / buildIndex):
 * every reading of a word, as a key "id|grammar". `exact` says the marks were typed right.
 */
export function formAnalyser(index) {
  const IGNORE = new Set(['form', 'archaic', 'classId', 'showGender', 'spelling', 'id']);
  const keyOf = (r) => `${r.id}|${Object.keys(r).filter((k) => !IGNORE.has(k)).sort().map((k) => `${k}=${r[k]}`).join(',')}`;
  return (word, strict) => (index.byForm.get(index.strip(word)) || [])
    .filter((r) => !strict || r.form === word)
    .map((r) => ({ key: keyOf(r), id: r.id, exact: r.form === word }));
}

/** Synonym groups from a lesson's vocabulary: every entry that lists more than one Pāli word for one meaning. */
export const lessonSynonyms = (lesson) => (lesson?.vocab || []).filter((v) => v.pali.length > 1).map((v) => v.pali);

/** Feedback for a correct answer that was not word-for-word the book's: what to show before the expected answer. */
export function forgivenNote(notes) {
  if (notes.includes('synonym')) return 'Correct — the lesson’s answer uses another word:';
  if (notes.includes('form')) return 'Correct — another ending for the same form. The lesson has:';
  if (notes.includes('order')) return 'Correct — Pāli word order is free. The lesson has:';
  if (notes.includes('pronoun')) return 'Correct — the verb already says who. With the pronoun:';
  if (notes.includes('marks')) return 'Correct — mind the marks:';
  return 'Correct!';
}

/** Exercise item → who answers in which language. `to_english` items answer in English, `to_pali` in Pāli. */
export const answerLang = (exerciseKind) => (exerciseKind === 'to_pali' ? 'pali' : 'english');
export const acceptedFor = (item) => [item.answer, ...(item.alts || [])];
