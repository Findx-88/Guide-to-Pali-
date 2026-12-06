// Validates /content and builds content/manifest.json — the single contract shared
// by the static app (renders navigation) and the Worker (validates progress, syncs D1).
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';

const read = (p) => JSON.parse(readFileSync(p, 'utf8'));
const errors = [];
const fail = (m) => errors.push(m);

const chapters = readdirSync('content/chapters').filter((f) => f.endsWith('.json')).sort().map((f) => read(`content/chapters/${f}`));
const lessonFiles = readdirSync('content/lessons').filter((f) => f.endsWith('.json')).sort();
const lessons = lessonFiles.map((f) => ({ file: f, ...read(`content/lessons/${f}`) }));
const achievements = read('content/achievements.json');

const ids = new Set();
const unique = (id, what) => { if (ids.has(id)) fail(`duplicate id ${id} (${what})`); ids.add(id); };

for (const c of chapters) {
  unique(c.id, 'chapter');
  for (const key of ['recap', 'mindmap']) if (c[key] && !existsSync(c[key])) (process.argv.includes('--strict') ? fail : console.warn)(`${c.id}: missing ${key} file ${c[key]}`);
}

// Mind maps: unique node ids, links point at real nodes, lesson references exist.
const lessonIds = new Set(lessons.map((l) => l.id));
for (const c of chapters) {
  if (!c.mindmap || !existsSync(c.mindmap)) continue;
  const map = read(c.mindmap), nodeIds = new Set();
  (function walk(n) {
    if (nodeIds.has(n.id)) fail(`${c.id} mindmap: duplicate node id ${n.id}`);
    nodeIds.add(n.id);
    if (n.lesson && !lessonIds.has(n.lesson)) fail(`${c.id} mindmap: node ${n.id} links to unknown lesson ${n.lesson}`);
    (n.children || []).forEach(walk);
  })(map.root);
  for (const l of map.links || []) if (!nodeIds.has(l.from) || !nodeIds.has(l.to)) fail(`${c.id} mindmap: link ${l.from} → ${l.to} references a missing node`);
}

// A lesson is live when neither it nor its chapter is marked `published: false`. Drafts are built and validated like
// any lesson, and can be opened on localhost, but stay out of the path, Flashcards and the Worker's counts.
const isLive = (l) => l.published !== false && chapters.find((c) => c.number === l.chapter)?.published !== false;

const manifestChapters = chapters.map((c) => ({
  id: c.id, number: c.number, title: c.title, subtitle: c.subtitle, blurb: c.blurb,
  published: c.published !== false, recap: c.recap || null, mindmap: c.mindmap || null, lessons: [],
}));

const todo = {};                                     // draft lessons: answers still to write
for (const l of lessons) {
  unique(l.id, `lesson ${l.file}`);
  const ch = manifestChapters.find((c) => c.number === l.chapter);
  if (!ch) { fail(`${l.id}: unknown chapter ${l.chapter}`); continue; }
  const exercises = (l.exercises || []).map((e) => {
    const exId = `${l.id}.${e.id}`;
    unique(exId, 'exercise');
    e.items.forEach((it, i) => {
      if (!it.prompt) fail(`${exId} item ${i + 1}: empty prompt`);
      if (!it.answer) { if (isLive(l)) fail(`${exId} item ${i + 1}: empty answer`); else (todo[l.id] ??= []).push(i + 1); }
    });
    return { id: exId, kind: e.kind, items: e.items.length, ...(e.optional ? { optional: true } : {}) };
  });
  if (!l.teach?.length && !l.vocab?.length) fail(`${l.id}: no teaching content`);
  ch.lessons.push({
    id: l.id, number: l.number, title: l.title, subtitle: l.subtitle, summary: l.summary || l.subtitle, minutes: l.minutes || 10,
    xp: l.xp || 50, published: isLive(l), tags: l.tags || [], file: `content/lessons/${l.file}`,
    vocab: (l.vocab || []).length, exercises,
  });
}
manifestChapters.forEach((c) => c.lessons.sort((a, b) => a.number - b.number));

const achIds = new Set();
achievements.forEach((a) => { if (achIds.has(a.id)) fail(`duplicate achievement ${a.id}`); achIds.add(a.id); });

for (const [id, items] of Object.entries(todo)) console.warn(`draft ${id}: ${items.length} exercise answers still to write`);
if (errors.length) { console.error('Content validation failed:\n - ' + errors.join('\n - ')); process.exit(1); }

// ───────── Lexicon: one entry per dictionary word, derived from every lesson's vocabulary ─────────
// Forms (all cases, verb forms) are generated in the browser by js/engine/morph.js; this file holds facts only.
const overrides = read('content/lexicon-overrides.json');
const neuter = new Set(overrides.neuter), alsoNeuter = new Set(overrides.alsoNeuter);
const strip = (w) => w.normalize('NFC').toLowerCase();
const lex = new Map();
for (const l of lessons.slice().sort((a, b) => a.number - b.number)) {
  for (const v of l.vocab || []) {
    for (const lemma of v.pali) {
      const id = strip(lemma);
      const group = (v.group || '').toLowerCase();
      let pos = 'other';
      if (/\bverbs?\b/.test(group) || (lemma.endsWith('ti') && !/\b(adverbs?|indeclinables?|nouns?|numbers?|numerals?)\b/.test(group))) pos = 'verb';   // not “adverbs”, nor nouns in -ti (ratti, yuvati), nor numbers (vīsati)
      else if (/\badjectives?\b/.test(group)) pos = 'adj';
      else if (/\b(indeclinables?|adverbs?|pronouns?|particles?|numbers?|numerals?)\b/.test(group)) pos = 'other';   // saha is not a noun in -a
      else if (/\bnouns?\b/.test(group) || lemma.endsWith('a')) pos = 'noun';
      const gender = pos === 'verb' || pos === 'other' ? null
        : group.includes('feminine') ? 'f' : neuter.has(id) || group.includes('neuter') || l.id === 'l08' ? 'n' : 'm';
      const cur = lex.get(id) || { id, lemma, pos, gender, meaning: [], lessons: [], group: v.group };
      for (const m of v.english) if (!cur.meaning.includes(m)) cur.meaning.push(m);
      if (isLive(l) && !cur.lessons.includes(l.number)) cur.lessons.push(l.number);   // a draft's words stay “soon”
      lex.set(id, cur);
    }
  }
}
for (const x of overrides.extraLessons) {
  const e = lex.get(strip(x.pali));
  if (e) { if (!e.lessons.includes(x.lesson)) e.lessons.push(x.lesson); e.lessons.sort((a, b) => a - b); }
  else fail(`lexicon extraLessons: ${x.pali} is not in any lesson`);
}
// ───────── The Primer's own word lists (content/vocabulary, from scripts/parse-primer-lists.mjs) ─────────
// Every word of the book's 32 lessons. `lessons` stays "app lessons that teach it" (flashcards, filters);
// `introduced` / `bookLessons` say where the book teaches it, so words of lessons not yet in the app can be searched.
const POS_FROM_BOOK = { noun: 'noun', adj: 'adj', verb: 'verb', ind: 'other', adv: 'other', pron: 'other', num: 'other' };
const KIND_FROM_BOOK = { ind: 'indeclinable', adv: 'adverb', pron: 'pronoun', num: 'numeral' };
const bookVerbs = read('content/vocabulary/verbs.json').verbs.map((v) => ({ ...v, pos: 'verb' }));
const bookWords = read('content/vocabulary/words.json').words;
const bare = (w) => strip(w).normalize('NFD').replace(/\p{M}/gu, '');
const claimed = new Map();                                     // id → the book word that filled it
for (const b of [...bookVerbs, ...bookWords]) {
  const spellings = [b.lemma, ...(b.variants || [])];
  const ids = [...new Set(spellings.map(strip))];                 // gaṅgā and Gaṅgā are one id
  // A lesson may list the word under a variant (pibati / pivati), or list two variants as two words
  // (sahāya, sahāyaka): the book facts go to every entry that exists.
  let targets = ids.filter((x) => lex.has(x));
  const pos = POS_FROM_BOOK[b.pos];
  if (!targets.length) {
    lex.set(ids[0], { id: ids[0], lemma: b.lemma, pos, gender: pos === 'noun' ? b.genders[0] : pos === 'adj' ? 'm' : null, meaning: [], lessons: [], group: 'Book list' });
    targets = [ids[0]];
  }
  for (const id of targets) {
    if (claimed.has(id)) fail(`book words ${claimed.get(id)} and ${b.lemma} both map to ${id}`);
    claimed.set(id, b.lemma);
    const e = lex.get(id);
    // The lesson spelled the word without its marks (khanati): show the book's spelling but keep the id,
    // because saved flashcard progress is keyed by it.
    if (strip(e.lemma) !== strip(b.lemma) && bare(e.lemma) === bare(b.lemma)) e.lemma = b.lemma;
    for (const m of b.meaning) if (!e.meaning.some((x) => x.toLowerCase() === m.toLowerCase())) e.meaning.push(m);
    if (KIND_FROM_BOOK[b.pos]) e.kind = KIND_FROM_BOOK[b.pos];
    const variants = spellings.filter((x) => strip(x) !== strip(e.lemma) && !lex.has(strip(x)));
    if (variants.length) e.variants = [...new Set([...(e.variants || []), ...variants])];
    if (b.genders?.length > 1) e.genders = b.genders;
    if (b.root) e.root = b.root;
    e.bookLessons = b.lessons;
    e.introduced = e.lessons.length ? Math.min(e.lessons[0], b.introduced ?? Infinity) : b.introduced;
  }
}
for (const e of lex.values()) e.source = e.lessons.length ? 'lesson' : 'book';
for (const id of Object.keys(overrides.nounClass || {})) if (!lex.has(id)) fail(`nounClass: ${id} is not in the lexicon`);
const participles = overrides.participles || {};
for (const id of Object.keys(participles)) if (lex.get(id)?.pos !== 'verb') fail(`participles: ${id} is not a verb in the lexicon`);
if (errors.length) { console.error('Lexicon build failed:\n - ' + errors.join('\n - ')); process.exit(1); }

/** The past and future passive participles of a prefixed verb come from its simple verb when the book gives only those:
 *  āharati (ā + hṛ) ends in harati (hṛ) → āhaṭa from haṭa; vikkiṇāti → vikkīta from kīta. The roots must agree. */
function inherited(e) {
  const own = participles[e.id] || {};
  if (!e.root || !e.root.includes('+')) return own;
  const lastRoot = e.root.split('+').pop().trim();
  const base = [...lex.values()]
    .filter((b) => b.pos === 'verb' && b.id !== e.id && participles[b.id] && e.lemma.endsWith(b.lemma) && b.root === lastRoot)
    .sort((a, b) => b.lemma.length - a.lemma.length)[0];
  if (!base) return own;
  const prefix = e.lemma.slice(0, -base.lemma.length);
  const out = { ...own };
  for (const k of ['pp', 'fpp']) if (participles[base.id][k] && !(k in out)) out[k] = participles[base.id][k].map((f) => prefix + f);
  return out;
}

for (const e of lex.values()) {
  if (e.pos === 'verb') {
    const extra = inherited(e);
    if (overrides.verbs[e.id] || Object.keys(extra).length) e.irregular = { ...(overrides.verbs[e.id] || {}), ...extra };
  }
  if (overrides.nounClass?.[e.id]) e.decl = overrides.nounClass[e.id];
  if (alsoNeuter.has(e.id)) e.note = 'In other Pāli texts this word can also be neuter.';
  e.lessons.sort((a, b) => a - b);
}
const lexicon = [...lex.values()].sort((a, b) => a.lemma.localeCompare(b.lemma, 'pi'));
writeFileSync('content/lexicon.json', JSON.stringify(lexicon, null, 1) + '\n');
console.log(`lexicon: ${lexicon.length} words, ${lexicon.filter((e) => e.source === 'book').length} from the book list only (${lexicon.filter((e) => e.pos === 'noun').length} nouns, ${lexicon.filter((e) => e.pos === 'verb').length} verbs, ${lexicon.filter((e) => e.pos === 'adj').length} adjectives)`);

const body = { chapters: manifestChapters, achievements };
const version = createHash('sha256').update(JSON.stringify(body)).digest('hex').slice(0, 12);
writeFileSync('content/manifest.json', JSON.stringify({ version, ...body }, null, 2) + '\n');
console.log(`manifest v${version}: ${manifestChapters.length} chapters, ${lessons.length} lessons, ${achievements.length} achievements`);
