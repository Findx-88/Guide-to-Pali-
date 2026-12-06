// How much of the Pāli Primer the Vocabulary search understands: every Pāli word of every "Translate into English"
// exercise of Lessons 1–32 is looked up, and the words the engine cannot analyse are listed.
//
//   python -I scripts/extract-primer.py "E36- Pali Primer Lily de Silva -English.pdf" primer.txt
//   node scripts/check-coverage.mjs primer.txt [--min 95] [--collisions]
//
// --min N        exit with an error when coverage is below N %
// --collisions   also list forms that belong to more than one word (te = so / tvaṃ): correct, but worth a look
import { readFileSync } from 'node:fs';
import { buildIndex, splitWord } from '../js/engine/morph.js';
import { stripMarks } from '../js/keyboard/map.js';

const args = process.argv.slice(2);
const src = args.find((a) => !a.startsWith('--') && !/^\d+$/.test(a));
if (!src) { console.error('usage: node scripts/check-coverage.mjs <decoded primer text> [--min 95] [--collisions]'); process.exit(2); }
const min = args.includes('--min') ? Number(args[args.indexOf('--min') + 1]) : null;

const index = buildIndex(JSON.parse(readFileSync(new URL('../content/lexicon.json', import.meta.url), 'utf8')));
const lines = readFileSync(src, 'utf8').split(/\r?\n/);
const end = lines.findIndex((l, i) => i > 300 && l.trim() === 'List of Verbs');

const noise = (l) => /^=== PDF PAGE|Pāli Primer$|^Lesson \d+ \d+$|^\d+$|^Exercise \d+/.test(l);
const per = {};
let lesson = null, inExercise = false;
for (let i = 0; i < end; i++) {
  const l = lines[i].trim();
  const title = l.match(/^Lesson (\d+)$/);
  if (title) { lesson = Number(title[1]); inExercise = false; }
  if (/Translate into English/.test(l)) { inExercise = true; continue; }
  if (/Translate into Pāli/.test(l)) inExercise = false;
  if (!lesson || !inExercise || noise(l)) continue;
  const text = l.replace(/^\d+\.\s*/, '').replace(/\([^)]*\)?/g, ' ').replace(/\*.*$/, '');   // drop English glosses "(sick)"
  for (const w of text.split(/[^a-zA-ZāīūṃṅñṭḍṇḷĀĪŪ]+/).filter((x) => x.length > 1)) {
    const k = stripMarks(w.toLowerCase());
    const p = (per[lesson] ??= { total: 0, ok: 0, miss: {} });
    p.total++;
    if (index.byForm.has(k) || splitWord(index, k).length) p.ok++;        // a form, or a- + form, or a compound
    else p.miss[w] = (p.miss[w] || 0) + 1;
  }
}

let total = 0, ok = 0;
const missed = {};
for (const [n, p] of Object.entries(per)) {
  total += p.total; ok += p.ok;
  for (const [w, c] of Object.entries(p.miss)) (missed[w] ??= { count: 0, lessons: new Set() }).count += c, missed[w].lessons.add(Number(n));
}
const pct = (a, b) => (100 * a / b).toFixed(1);
console.log(Object.entries(per).map(([n, p]) => `L${n} ${Math.round(100 * p.ok / p.total)}%`).join(' · '));
console.log(`\ncoverage: ${pct(ok, total)}% (${ok} of ${total} words)`);
const list = Object.entries(missed).sort((a, b) => b[1].count - a[1].count || a[0].localeCompare(b[0]));
console.log(`\nnot understood (${list.length} different words):`);
console.log(list.map(([w, m]) => `${w}${m.count > 1 ? `×${m.count}` : ''} [L${[...m.lessons].join(',')}]`).join('  '));

if (args.includes('--collisions')) {
  const shared = [...index.byForm].filter(([, rows]) => new Set(rows.map((r) => r.id)).size > 1);
  console.log(`\nforms shared by more than one word: ${shared.length}`);
  console.log(shared.slice(0, 200).map(([form, rows]) => `${form}: ${[...new Set(rows.map((r) => r.id))].join(' / ')}`).join('\n'));
}
if (min != null && ok / total * 100 < min) { console.error(`\ncoverage ${pct(ok, total)}% is below ${min}%`); process.exit(1); }
