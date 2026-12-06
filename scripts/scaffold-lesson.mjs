// Start a lesson from the book: writes a draft content/lessons/lesson-NN.json from the decoded Primer text, so writing
// begins from the book's own material and nothing is retyped.
//
//   python -I scripts/extract-primer.py "E36- Pali Primer Lily de Silva -English.pdf" primer.txt
//   node scripts/scaffold-lesson.mjs 18 primer.txt            write the draft (refuses to overwrite one)
//   node scripts/scaffold-lesson.mjs 18 primer.txt --print    show it instead of writing it
//   node scripts/scaffold-lesson.mjs 18 primer.txt --check    which of the book's exercise sentences the lesson uses
//
// The draft has:
//   • the title, summary and chapter from content/roadmap.json when it exists, and `published: false`;
//   • the vocabulary the book introduces in this lesson (content/vocabulary/words.json, verbs.json), one entry per word;
//   • every exercise sentence of the book, as items with empty answers: the first 8 / 6 as Exercises A and B, the rest
//     as "More practice" (C and D, `optional`: they earn XP but are not needed to complete the lesson);
//   • `_book`: the book's explanation and examples as plain lines, to rewrite into `teach` and `examples`, then delete.
// The build accepts empty answers in a draft and counts them; a lesson cannot be published until every one is written.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';

const args = process.argv.slice(2);
const n = Number(args.find((a) => /^\d+$/.test(a)));
const src = args.find((a) => !a.startsWith('--') && !/^\d+$/.test(a));
if (!n || n < 1 || n > 32 || !src) {
  console.error('usage: node scripts/scaffold-lesson.mjs <lesson 1–32> <decoded primer text> [--print | --check]');
  process.exit(2);
}
const read = (p) => JSON.parse(readFileSync(new URL(`../${p}`, import.meta.url), 'utf8'));
const pad = String(n).padStart(2, '0');
const file = new URL(`../content/lessons/lesson-${pad}.json`, import.meta.url);

// ───────── the lesson's text in the book ─────────
function bookLesson(text, number) {
  const lines = text.split(/\r?\n/);
  const end = lines.findIndex((l, i) => i > 300 && l.trim() === 'List of Verbs');
  const start = lines.findIndex((l, i) => i < end && l.trim() === `Lesson ${number}`);
  if (start < 0) throw new Error(`Lesson ${number} not found in the book text`);
  let stop = lines.findIndex((l, i) => i > start && i < end && l.trim() === `Lesson ${number + 1}`);
  if (stop < 0) stop = end;
  const noise = (l) => /^=== PDF PAGE|Pāli Primer$|^Lesson \d+ \d+$|^\d+$|^Exercise \d+$/.test(l);
  const body = lines.slice(start + 1, stop).map((l) => l.trim()).filter((l) => l && !noise(l));

  const explanation = [], toEnglish = [], toPali = [];
  let mode = 'text', aside = false;
  for (const l of body) {
    if (/Translate into English/i.test(l)) { mode = 'en'; aside = false; continue; }
    if (/Translate into P[āa]li/i.test(l)) { mode = 'pali'; aside = false; continue; }
    if (mode === 'text') { explanation.push(l); continue; }
    const list = mode === 'en' ? toEnglish : toPali;
    const item = l.match(/^(\d+)\.\s*(.*)$/);
    if (item && Number(item[1]) === list.length + 1) { list.push(item[2]); aside = false; }
    // A numbered line out of sequence is a section of the book's explanation printed in the middle of the exercise
    // (Lesson 13's "7. The two verbs bhavati / hoti …"): it is explanation until the exercise's next item number.
    else if (item || aside) { explanation.push(l); aside = true; }
    // a sentence wrapped onto the next line; a word hyphenated at the line end (upa- / saṅkamantaṃ) is joined
    else if (list.length) list[list.length - 1] = /\p{L}-$/u.test(list[list.length - 1]) ? list[list.length - 1].slice(0, -1) + l : `${list[list.length - 1]} ${l}`;
  }
  const tidy = (s) => s.replace(/\s+/g, ' ').replace(/\s+([.,?!])/g, '$1').trim();
  return { explanation, toEnglish: toEnglish.map(tidy), toPali: toPali.map(tidy) };
}

// ───────── the draft ─────────
function draft(book) {
  let roadmap = { chapters: [] };
  try { roadmap = read('content/roadmap.json'); } catch { /* the roadmap is retired: the lessons are all written */ }
  const ch = roadmap.chapters.find((c) => c.lessons.some((l) => l.number === n));
  const plan = ch?.lessons.find((l) => l.number === n) || { title: `Lesson ${n}`, summary: '', tags: [] };

  const GROUP = { noun: { m: 'Masculine nouns', f: 'Feminine nouns', n: 'Neuter nouns' }, adj: 'Adjectives', verb: 'Verbs',
    ind: 'Indeclinables', adv: 'Adverbs', pron: 'Pronouns', num: 'Numbers' };
  const words = [...read('content/vocabulary/verbs.json').verbs.map((v) => ({ ...v, pos: 'verb' })), ...read('content/vocabulary/words.json').words]
    .filter((w) => w.introduced === n);
  const group = (w) => (w.pos === 'noun' ? GROUP.noun[w.genders?.[0]] || 'Nouns' : GROUP[w.pos] || 'Other words');
  const order = Object.values(GROUP).flatMap((g) => (typeof g === 'string' ? [g] : Object.values(g)));
  const vocab = words.map((w) => ({ group: group(w), pali: [w.lemma], english: w.meaning }))
    .sort((a, b) => order.indexOf(a.group) - order.indexOf(b.group));

  const items = (list) => list.map((prompt) => ({ prompt, answer: '', alts: [] }));
  const exercises = [
    { id: 'a', kind: 'to_english', instruction: 'Translate into English.', items: items(book.toEnglish.slice(0, 8)) },
    { id: 'b', kind: 'to_pali', instruction: 'Translate into Pāli.', items: items(book.toPali.slice(0, 6)) },
    { id: 'c', kind: 'to_english', optional: true, instruction: 'More practice: translate into English.', items: items(book.toEnglish.slice(8)) },
    { id: 'd', kind: 'to_pali', optional: true, instruction: 'More practice: translate into Pāli.', items: items(book.toPali.slice(6)) },
  ].filter((e) => e.items.length);

  return {
    id: `l${pad}`, number: n, chapter: ch?.number ?? null, title: plan.title, subtitle: plan.summary, tags: plan.tags || [],
    minutes: 20, published: false,
    revision: { title: `Quick Revision — Lesson ${n - 1}`, summaryHtml: '', connectionHtml: '<strong>Connection:</strong> ', questions: [] },
    teach: [{ id: 'grammar', title: plan.title, blocks: [{ type: 'heading', html: plan.title }, { type: 'prose', html: '' }] }],
    vocab,
    examples: [],
    sentences: [],
    exercises,
    reference: [],
    summary: plan.summary,
    _book: { explanation: book.explanation },
  };
}

// ───────── which book sentences a lesson uses ─────────
const norm = (s) => s.normalize('NFC').toLowerCase().replace(/\([^)]*\)/g, ' ').replace(/[^\p{L}\s]/gu, ' ').replace(/\s+/g, ' ').trim();
function check(book, lesson) {
  const used = new Set([...(lesson.exercises || []).flatMap((e) => e.items.map((i) => norm(i.prompt))),
    ...(lesson.sentences || []).flatMap((s) => [...s.pali, ...s.english].map(norm))]);
  const skipped = new Set((lesson._skipped || []).map(norm));
  let missing = 0;
  for (const [label, list] of [['Translate into English', book.toEnglish], ['Translate into Pāli', book.toPali]]) {
    console.log(`\n${label}:`);
    list.forEach((s, i) => {
      const k = norm(s);
      const mark = used.has(k) ? '✓' : skipped.has(k) ? '–' : (missing++, '·');
      console.log(` ${mark} ${i + 1}. ${s}`);
    });
  }
  console.log(`\n✓ used · – listed in _skipped · not used: ${missing}`);
}

const book = bookLesson(readFileSync(src, 'utf8'), n);
if (args.includes('--check')) {
  if (!existsSync(file)) { console.error(`no lesson-${pad}.json yet`); process.exit(1); }
  check(book, JSON.parse(readFileSync(file, 'utf8')));
} else if (args.includes('--fill-vocab')) {
  // A lesson written with "vocab": "auto" gets the vocabulary the word list tags for this lesson (the book's list), grouped.
  const lesson = JSON.parse(readFileSync(file, 'utf8'));
  if (lesson.vocab !== 'auto') { console.error('the lesson’s "vocab" is not "auto"; nothing to fill'); process.exit(1); }
  lesson.vocab = draft(book).vocab;
  // Keep short string arrays on one line so the lesson stays readable and easy to edit.
  const compact = JSON.stringify(lesson, null, 2).replace(/\[\s*("[^"\\\]]*"(?:,\s*"[^"\\\]]*")*)\s*\]/g, (m, inner) => `[${inner.replace(/,\s+/g, ', ')}]`);
  writeFileSync(file, `${compact}\n`);
  console.log(`lesson-${pad}.json: ${lesson.vocab.length} vocabulary entries filled in`);
} else {
  const json = `${JSON.stringify(draft(book), null, 2)}\n`;
  if (args.includes('--print')) process.stdout.write(json);
  else if (existsSync(file)) { console.error(`content/lessons/lesson-${pad}.json exists; not overwriting it (use --print)`); process.exit(1); }
  else {
    writeFileSync(file, json);
    console.log(`wrote content/lessons/lesson-${pad}.json: ${book.toEnglish.length} + ${book.toPali.length} book sentences, ${draft(book).vocab.length} words`);
  }
}
