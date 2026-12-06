# Plan: the whole Pāli Primer as lessons (Chapters 3–6, Lessons 12–32)

Goal: turn the rest of Lily de Silva's *Pāli Primer* into lessons like Lessons 1–11 — teaching pages, worked examples,
practice sentences, graded exercises, a quick revision of the lesson before, a recap and mind map per chapter — and
connect them to everything already built: the path, Flashcards, the Vocabulary search, XP, streaks and achievements.

---

## 1. Where we are

| | Done | To do |
|---|---|---|
| Chapters | 1 *The Eight Cases* (L1–8), 2 *Non-Finite Verb Forms* (L9–11), published | 3, 4, 5, 6 (shown as “Coming soon” from `content/roadmap.json`) |
| Lessons | 11 lesson files (`content/lessons/lesson-01…11.json`) | 21 lessons, 12–32 |
| Grammar engine | **All 32 lessons already**: every noun/adjective pattern, five tenses, three participles, causative, pronouns (`js/engine/*`, 99 tests, 98.3 % of the book’s exercise words understood) | — |
| Vocabulary | 603 words; 458 from later lessons, searchable, tagged “L18 · soon”, kept out of Flashcards | They join Flashcards automatically when their lesson is published |

The hard part of the grammar is done and tested. What is left is **writing the lessons** and **checking them with the engine**.

## 2. The chapters

The book has no chapters; the app groups its 32 lessons. The roadmap’s grouping, with one change proposed:

| Ch. | Title | Lessons | What the learner can do at the end |
|---|---|---|---|
| 1 ✓ | The Eight Cases | 1–8 | Decline *nara* and *phala*; read simple present-tense sentences |
| 2 ✓ | Non-Finite Verb Forms | 9–11 | Gerund, infinitive, present participle (m./n.) |
| 3 | Verb Conjugations, Tenses & Moods | 12–17 | Present, future, optative, imperative, past in all six persons |
| 4 | Feminine Nouns & Further Participles | 18–24 | Feminine nouns in -ā, -i, -ī, -u; past participle; present participle feminine; future passive participle; causative |
| 5 | Masculine & Neuter Declensions, Adjectives | 25–30 | Nouns in -i, -ī, -u, -ū; agent and relationship nouns; neuter -i/-u; -vantu/-mantu |
| 6 | Pronouns | **31–32** | Personal, relative, demonstrative, interrogative pronouns; -ci; pronominal adverbs |

**Proposed change:** the roadmap puts Lesson 31 (personal pronouns) in Chapter 5 and leaves Chapter 6 with one lesson.
Moving 31 into Chapter 6 makes Chapter 6 “all the pronouns” and keeps Chapter 5 about nouns and adjectives.

### Lesson by lesson (from the book)

| L | Book topic | Engine piece already built | New words | Book exercises (Eng / Pāli) |
|---|---|---|---|---|
| 12 | Conjugation — present, all persons (pacati) | `conjugations.js` a-class | — | ~25 / 25 |
| 13 | Bases in -e/-aya, -nā, -o; *atthi*, *karoti* | e/ā/o classes, *atthi* override | 41 | ~30 / 30 |
| 14 | The future tense (-ssati) | future + irregulars (gamissati, dassati, ṭhassati) | 2 | ~25 / 25 |
| 15 | The optative (-eyya) | optative | 8 | ~20 / 20 |
| 16 | The imperative (-tu, -hi, mā) | imperative | 1 | ~15 / 15 |
| 17 | The past tense (aorist, a- augment) | past + augment rule + irregulars (ahosi, adāsi, akāsi) | — | ~25 / 10 |
| 18 | Feminine nouns in -ā (vanitā) | `ā-f` | 42 | ~20 / 10 |
| 19 | The past participle | pp list of 36 + prefix inheritance | 7 | ~30 / 10 |
| 20 | Feminine nouns in -i, -ī (bhūmi, nadī) | `i-f`, `ī-f` | 37 | ~15 / 10 |
| 21 | Present participle, feminine (pacantī) | -ntī / -mānā | 9 | ~30 / 20 |
| 22 | Future passive participle (-tabba, -anīya) | fpp | 6 | ~25 / 12 |
| 23 | The causative (-āpeti) | causative + its participles | 3 | ~20 / 10 |
| 24 | Feminine nouns in -u (dhenu) | `u-f` | 23 | ~20 / 12 |
| 25 | Masculine nouns in -i (aggi) | `i-m` | 32 | ~40 / 20 |
| 26 | Masculine nouns in -ī (pakkhī) | `ī-m` | 19 | ~25 / 10 |
| 27 | Masculine nouns in -u, -ū (garu, vidū) | `u-m`, `ū-m` | 24 | ~20 / 12 |
| 28 | Agent & relationship nouns (satthu, pitu, mātu) | `agent`, `rel-m`, `rel-f` | 23 | ~25 / 12 |
| 29 | Neuter nouns in -i, -u (aṭṭhi, cakkhu) | `i-n`, `u-n` | 40 | ~25 / 10 |
| 30 | Adjectives in -vantu, -mantu | `vantu-m/n` + feminine -atī/-antī | 24 | ~30 / 15 |
| 31 | Personal pronouns (ahaṃ, tvaṃ) | `pronouns.js` | 9 | ~30 / 15 |
| 32 | Relative, demonstrative, interrogative pronouns; -ci; adverbs | `pronouns.js` | 27 | ~30 / 10 |

Roadmap titles and summaries are corrected from the book while writing (e.g. L14 is “The Future Tense”, not
“Further”; L17 has no reduplication; L23’s agent is accusative *or* instrumental; L26 is not about agent nouns).

## 3. What one lesson is

Same file shape as Lessons 1–11 (`content/lessons/lesson-NN.json`), so the lesson page, path and Worker need no change:

| Part | What goes in it | Source |
|---|---|---|
| `revision` | Quick revision of the previous lesson + a “connection” line + 3 questions | written |
| `teach` | The grammar, in short blocks: heading, prose, rule, table, callout, pairs, mistakes | the book’s explanation, rewritten plainly |
| `vocab` | The lesson’s words, grouped (Nouns / Verbs / …) | `content/vocabulary/words.json`, `verbs.json` (already tagged by lesson) |
| `examples` | The book’s “Examples in sentence formation” with translations | the book |
| `sentences` | Practice cards, Pāli → English and English → Pāli | the book’s exercises |
| `exercises` | `to_english` and `to_pali` sets, each item with answer + accepted alternatives | the book’s exercises; answers written |
| `reference` | The endings to remember (cheat sheet) | the book’s tables |
| `summary`, `tags`, `minutes` | | written |

Per chapter: `content/chapters/chapter-0N.json`, a recap (`content/recap/`), a mind map (`content/mindmaps/`) and an
achievement (“Finish Chapter N”).

**The Primer has no answer key.** English translations of the Pāli exercises, and Pāli answers to the English ones,
are written here. Pāli answers are machine-checked (§5); English answers need a human read.

## 4. New pieces to build first (Phase A)

1. **Tables drawn by the engine, not typed by hand.** Two new lesson blocks:
   - `{ "type": "paradigm", "word": "vanitā" }` → the full declension table from `paradigms.js`;
   - `{ "type": "conjugation", "word": "pacati", "tense": "fut" }` → the six-person grid from `conjugations.js`.

   The tables in the lessons are then the same ones the 99 tests check against the book, and can never disagree
   with the Vocabulary page.
2. **Lesson scaffold script** `scripts/scaffold-lesson.mjs 19`: from the decoded book text it writes a draft
   `lesson-19.json` with the lesson’s vocabulary, its examples, and every exercise sentence as an item with an empty
   answer. Writing starts from the book’s own material, nothing is retyped.
3. **A fairer Pāli answer checker.** Pāli word order is free, and the book often gives two endings
   (*narasmā / narasmiṃ*, *dadi / adāsi*). The checker (`js/engine/checker.js`) will also accept:
   - the same words in another order (with a gentle “the verb usually comes last” note);
   - another ending of the **same** case/number/person, using the engine (*pacimha* for *apacimha*);
   - a synonym the lesson lists (*kaññā / dārikā*).
4. **Lesson checks** `tests/lessons.test.mjs`, run for every lesson file:
   - every Pāli word in examples, sentences and answers is understood by the engine;
   - every `to_pali` answer uses the grammar the lesson teaches (e.g. Lesson 14 answers contain a future form);
   - every vocab word exists in the lexicon; ids, item counts and alternatives are well-formed;
   - every book exercise sentence of the lesson is either used or listed as deliberately skipped.
5. **Chapter regrouping** (if agreed): move Lesson 31 to Chapter 6 in `content/roadmap.json`.

**Phase A, as built:** `paradigm` / `conjugation` blocks (`js/engine/tables.js`), `scripts/scaffold-lesson.mjs`,
the fairer checker (`js/engine/checker.js`, `tests/checker.test.mjs`), `tests/lessons.test.mjs` (with an exercise-level
`grammar` filter), chapters 3–6 as unpublished files, and drafts that open on localhost only. The README’s
“Adding content” section is the how-to.

## 5. How a lesson is written and checked (repeat for 12 → 32)

1. `node scripts/scaffold-lesson.mjs N` → draft.
2. Write `teach` from the book’s explanation (plain words, short blocks; engine tables via `paradigm` / `conjugation`).
3. Write `revision` (looks back at lesson N−1) and the connection line.
4. Fill exercise answers and alternatives; pick the practice `sentences`.
5. Run `npm test` (the lesson checks above) and `npm run content:build -- --strict`.
6. Open it on localhost; read it through.
7. Set `"published": true` → it appears on the path; its words leave “soon” and join Flashcards; Vocabulary links to it.

## 6. Connecting everything

| Piece | What changes when a lesson or chapter is published |
|---|---|
| Path / home | The chapter and its lessons appear as available (the next one marked “current”); until then they show as “Coming soon” from the roadmap |
| Quick revision | Each lesson opens with a revision of the previous one, across chapter borders (L12 revises L11) |
| Chapter recap + mind map | One per chapter, written when its last lesson is done |
| Vocabulary page | Lesson tags turn from “L18 · soon” into links; the lesson filter lists the new lesson |
| Flashcards | The lesson’s words join the deck (only published lessons’ words are reviewed) |
| Achievements | `chapter_three` … `chapter_six`, plus “Finish the Primer” |
| Worker | Syncs the manifest on the next deploy (`npm run deploy:api`): new lessons and exercise ids become valid for XP |
| Mastery quiz | Each lesson’s three-level quiz is built from that lesson’s own content, so it comes with the lesson |

## 7. Execution order (each step ships on its own)

| Step | Scope | Lessons | Output |
|---|---|---|---|
| A ✓ | Foundation | — | engine table blocks, scaffold script, fairer checker, lesson checks, chapter regrouping — **done** |
| B | Chapter 3 | 12–17 | 6 lessons, recap, mind map, achievement |
| C | Chapter 4 | 18–24 | 7 lessons, recap, mind map, achievement |
| D | Chapter 5 | 25–30 | 6 lessons, recap, mind map, achievement |
| E | Chapter 6 | 31–32 | 2 lessons, recap, mind map, achievement, “Finish the Primer” |
| F | Close | — | course-wide review quiz, roadmap file retired, README, deploy |

Inside a chapter, lessons go in book order, one commit per lesson, published together when the chapter is done
(so a learner never meets a half-finished chapter).

## 8. Decisions to make before starting

1. **Chapter 6:** ~~move Lesson 31 into it or keep the roadmap’s grouping?~~ Decided: Lesson 31 is in Chapter 6.
2. **Exercise size:** the book has 20–40 sentences per lesson. Lessons 1–11 use about 8 + 6. Keep that and put the
   rest in a “More practice” set, or include them all?
3. **Publishing:** per chapter (recommended) or per lesson?
4. **English answers:** written here; do you want to review each chapter’s answers before it is published?
