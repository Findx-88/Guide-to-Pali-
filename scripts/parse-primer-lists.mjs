// Parse the Primer's "List of Verbs" and "Pāli Vocabulary (other than verbs)" from the text that
// scripts/extract-primer.py decoded, and tag each word with the lessons that use it.
//   node scripts/parse-primer-lists.mjs primer-clean.txt
// Writes content/vocabulary/verbs.json and content/vocabulary/words.json.
// Spelling fixes and lesson tags that cannot be read off the page live in content/vocabulary/corrections.json.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const src = process.argv[2];
if (!src) { console.error('usage: node scripts/parse-primer-lists.mjs <decoded primer text>'); process.exit(1); }
const text = readFileSync(src, 'utf8').normalize('NFC');
const corrections = JSON.parse(readFileSync('content/vocabulary/corrections.json', 'utf8'));
const lines = text.split(/\r?\n/);

// ───────── split the book into pages, lessons and the two lists ─────────
const isNoise = (l) => /^=== PDF PAGE \d+ ===$/.test(l) || /^\d+$/.test(l.trim()) || /^(\d+ )?Pāli Primer$/.test(l.trim())
  || /^(List of Verbs|Pāli Vocabulary|Glossary) \d+$/.test(l.trim()) || /^\d+ (List of Verbs|Pāli Vocabulary)$/.test(l.trim());
const idx = (re, from = 0) => { for (let i = from; i < lines.length; i++) if (re.test(lines[i].trim())) return i; return -1; };

const verbStart = idx(/^List of Verbs$/);
const wordStart = idx(/^Pāli Vocabulary \(other than Verbs\)$/, verbStart);
const wordEnd = idx(/^Glossary \(English - Pāli\)$/, wordStart);
if ([verbStart, wordStart, wordEnd].includes(-1)) throw new Error('could not find the list sections');

/** Join an entry's wrapped lines: "imperma-" + "nent" → "impermanent"; otherwise a space. */
function entries(from, to, isStart) {
  const out = [];
  for (const raw of lines.slice(from, to)) {
    const l = raw.trim();
    if (!l || isNoise(raw)) continue;
    if (isStart(l) || !out.length) out.push(l);
    else {
      const prev = out[out.length - 1];
      out[out.length - 1] = /[a-z]-$/.test(prev) && !/ -$/.test(prev) ? prev.slice(0, -1) + l : `${prev} ${l}`;
    }
  }
  return out;
}

const meanings = (s) => s.replace(/\s+/g, ' ').trim().replace(/\.$/, '')
  .split(/\s*[,;/]\s*/).map((m) => m.trim()).filter(Boolean);

// ───────── verbs: "āgacchati (ā + gam) - comes" ─────────
const verbLines = entries(verbStart + 1, wordStart, (l) => /^[^\s()]+( \/ [^\s()]+)? \(.*\)\s*-*\s*- /.test(l))
  .filter((l) => !/^(Prefixes and roots|within brackets)/.test(l));
const verbs = [];
for (const l of verbLines) {
  const m = l.match(/^(.+?) \((.*?)\)\s*-*\s*- (.+)$/);
  if (!m) { console.warn('verb line not understood:', l); continue; }
  const [lemma, ...variants] = m[1].replace(/^\*/, '').split(' / ').map((s) => s.trim());
  verbs.push({ lemma, variants, root: m[2].replace(/\s+/g, ' ').trim(), meaning: meanings(m[3]) });
}

// ───────── other words: "kaññā, f - girl" ─────────
const CODES = new Set(['m', 'f', 'n', 'mn', 'mf', 'fn', 'mfn', 'adj', 'ind', 'adv', 'pron']);
const wordLines = entries(wordStart + 1, wordEnd, (l) => /^[^,-]+, ?[a-z]+\s*-*\s*-/.test(l) || /^[^,-]+, ?[a-z]+$/.test(l) || /^\S+ - \S/.test(l))
  .filter((l) => !/^(Abbreviations|m = masculine|adj = adjective|adv = adverb)/.test(l));
const words = [];
for (const l of wordLines) {
  let m = l.match(/^(.+?), ?([a-z]+)\s*-*\s*- (.+)$/);
  if (m && CODES.has(m[2])) { words.push(record(m[1], m[2], m[3])); continue; }
  m = l.match(/^(\S+) - (.+)$/);                                   // "vīsati - twenty" (numeral, no code)
  if (m) { words.push(record(m[1], 'num', m[2])); continue; }
  console.warn('word line not understood:', l);
}

function record(head, code, meaning) {
  const note = head.match(/\((.+?)\)/)?.[1] || null;               // "sahāya (ka)"
  const [lemma, ...variants] = head.replace(/\s*\(.+?\)\s*/, '').trim().split(' / ').map((x) => x.trim());
  const pos = { m: 'noun', f: 'noun', n: 'noun', mn: 'noun', mf: 'noun', fn: 'noun', mfn: 'adj', adj: 'adj', ind: 'ind', adv: 'adv', pron: 'pron', num: 'num' }[code];
  const genders = /^[mfn]+$/.test(code) ? code.split('') : code === 'adj' ? ['m', 'f', 'n'] : [];
  return { lemma, variants, code, pos, genders, meaning: meanings(meaning), ...(note ? { note: `also ${lemma}${note}` } : {}) };
}

// ───────── corrections (spelling, meanings) ─────────
function applyFixes(list, fixes) {
  for (const [lemma, fix] of Object.entries(fixes || {})) {
    const e = list.find((x) => x.lemma === lemma);
    if (!e) { console.warn(`correction for unknown word ${lemma}`); continue; }
    Object.assign(e, fix);
  }
}
applyFixes(verbs, corrections.verbs);
applyFixes(words, corrections.words);
// Words a lesson teaches that the book's end lists leave out (kassaka, vanitā, the -vantu adjectives of Lesson 30 …).
for (const a of corrections.additions || []) {
  const list = a.pos === 'verb' ? verbs : words;
  if (list.some((x) => x.lemma === a.lemma)) { console.warn(`addition ${a.lemma} is already in the book list`); continue; }
  const { pos, code, lesson, ...rest } = a;
  const genders = /^[mfn]+$/.test(code || '') ? code.split('') : pos === 'adj' ? ['m', 'f', 'n'] : [];
  list.push(pos === 'verb' ? { variants: [], root: null, ...rest, fromLesson: lesson } : { variants: [], code, pos, genders, ...rest, fromLesson: lesson });
}

// ───────── lessons: which lessons use each word ─────────
// Lesson n runs from its title ("Lesson n" followed by "1. …") to the next lesson's title;
// running page headers ("Lesson 9  33") are not titles.
const lessonText = new Map();
const listed = new Map();                       // word → lessons whose vocabulary lists show it ("kaññā / dārikā - girl")
{
  let cur = null;
  for (let i = 0; i < verbStart; i++) {
    const l = lines[i].trim();
    const head = l.match(/^Lesson (\d+)$/);
    if (head && /^1\.\s*\S/.test((lines.slice(i + 1, i + 5).find((x) => x.trim() && !isNoise(x)) || '').trim())) cur = Number(head[1]);
    if (!cur || isNoise(lines[i])) continue;
    lessonText.set(cur, (lessonText.get(cur) || '') + ' ' + l);
    const vocabLine = l.match(/^([^-–:=]+?)\s*-\s+\S/);
    if (vocabLine) for (const w of vocabLine[1].split('/').map((x) => x.trim().toLowerCase()).filter(Boolean)) {
      if (!listed.has(w)) listed.set(w, new Set());
      listed.get(w).add(cur);
    }
  }
}
const lessonTokens = new Map();
for (const [n, t] of lessonText) lessonTokens.set(n, new Set(t.toLowerCase().split(/[^a-zāīūṃṅñṭḍṇḷ]+/).filter(Boolean)));

// Tag by the dictionary form and its variants. Inflected uses in sentences are matched in Phase 2,
// once every form can be generated.
for (const e of [...verbs, ...words]) {
  const forms = [e.lemma, ...e.variants].map((f) => f.toLowerCase());
  const used = [...lessonTokens].filter(([, toks]) => forms.some((f) => toks.has(f))).map(([n]) => n);
  const taught = forms.flatMap((f) => [...(listed.get(f) || [])]);
  if (e.fromLesson) taught.push(e.fromLesson);
  delete e.fromLesson;
  e.lessons = [...new Set([...used, ...taught])].sort((a, b) => a - b);
  // "introduced": the lesson whose vocabulary list teaches the word; else the first lesson that uses it.
  e.introduced = taught.length ? Math.min(...taught) : (e.lessons[0] ?? null);
}
// Words used only in inflected forms ("mukhena", "sabbe", "likhitvā"): match stem + a common ending.
// Rough on purpose; Phase 2 replaces this with the full form generator.
const ENDINGS = ['a', 'ā', 'o', 'aṃ', 'e', 'ena', 'ehi', 'esu', 'assa', 'āya', 'ānaṃ', 'āni', 'asmiṃ', 'amhi', 'asmā', 'amhā', 'āyo', 'āhi', 'āsu', 'āyaṃ',
  'i', 'ī', 'iṃ', 'ayo', 'inā', 'ino', 'issa', 'īhi', 'īnaṃ', 'īsu', 'iyā', 'iyo', 'u', 'ū', 'uṃ', 'unā', 'uno', 'ussa', 'ūhi', 'ūnaṃ', 'ūsu', 'avo',
  'ati', 'anti', 'āmi', 'āma', 'asi', 'atha', 'itvā', 'ituṃ', 'issati', 'issanti', 'issāmi', 'eyya', 'eyyuṃ', 'atu', 'antu', 'i', 'iṃsu', 'ita', 'ito', 'itā', 'itaṃ', 'anto', 'antā',
  'eti', 'enti', 'emi', 'ema', 'etvā', 'etuṃ', 'essati', 'esi', 'esuṃ', 'etu', 'entu', 'ento', 'entā'];
for (const e of [...verbs, ...words]) {
  if (e.lessons.length) continue;
  const stem = e.lemma.toLowerCase().replace(/(ati|eti|a|ā|i|ī|u|ū)$/, '');
  if (stem.length < 3) continue;
  const used = [...lessonTokens].filter(([, toks]) => ENDINGS.some((x) => toks.has(stem + x))).map(([n]) => n);
  if (used.length) { e.lessons = used; e.introduced = used[0]; }
}
for (const [lemma, ls] of Object.entries(corrections.lessons || {})) {
  const e = verbs.find((x) => x.lemma === lemma) || words.find((x) => x.lemma === lemma);
  if (!e) { console.warn(`lesson tag for unknown word ${lemma}`); continue; }
  e.lessons = [...new Set([...e.lessons, ...ls])].sort((a, b) => a - b);
  e.introduced = e.introduced ?? e.lessons[0];
}
// Book order (the Pāli alphabet) is kept; additions follow at the end.

mkdirSync('content/vocabulary', { recursive: true });
const header = (what) => ({ _readme: `${what} from Lily de Silva's Pāli Primer (book list), generated by scripts/parse-primer-lists.mjs. Edit content/vocabulary/corrections.json, not this file.` });
writeFileSync('content/vocabulary/verbs.json', JSON.stringify({ ...header('Every verb'), verbs }, null, 1) + '\n');
writeFileSync('content/vocabulary/words.json', JSON.stringify({ ...header('Every word other than verbs'), words }, null, 1) + '\n');
const untagged = [...verbs, ...words].filter((e) => !e.lessons.length);
console.log(`lessons found: ${[...lessonTokens.keys()].join(', ')}`);
console.log(`verbs: ${verbs.length} · other words: ${words.length} · not found in any lesson: ${untagged.length}`);
if (untagged.length) console.log('  ' + untagged.map((e) => e.lemma).join(', '));
