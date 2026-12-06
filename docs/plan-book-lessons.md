# Plan: the whole Pāli Primer as lessons (Chapters 3–6, Lessons 12–32)

Goal: turn the rest of Lily de Silva's *Pāli Primer* into lessons like Lessons 1–11 — teaching pages, worked examples,
practice sentences, graded exercises, a quick revision of the lesson before, a recap and mind map per chapter — and
connect them to everything already built: the path, Flashcards, the Vocabulary search, XP, streaks and achievements.

---

## 1. Where we are

| | Done | To do |
|---|---|---|
| Chapters | 1 *The Eight Cases* (L1–8), 2 *Non-Finite Verb Forms* (L9–11), published | 3, 4, 5, 6 (drafted; shown as “Coming soon” until published) |
| Lessons | 11 published (`lesson-01…11.json`); 12–15 drafted on `chapter-3` | 17 lessons, 16–32 (see §9) |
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
| B | Chapter 3 | 12–17 | 6 lessons, recap, mind map, achievement — **12–15 drafted** |
| C | Chapter 4 | 18–24 | 7 lessons, recap, mind map, achievement |
| D | Chapter 5 | 25–30 | 6 lessons, recap, mind map, achievement |
| E | Chapter 6 | 31–32 | 2 lessons, recap, mind map, achievement, “Finish the Primer” |
| F | Close | — | course-wide review quiz, roadmap file retired, README, deploy |

Inside a chapter, lessons go in book order, one commit per lesson, published together when the chapter is done
(so a learner never meets a half-finished chapter).

## 8. Decisions (all made)

1. **Chapter 6:** Lesson 31 is in Chapter 6.
2. **Exercise size:** 8 to-English + 6 to-Pāli required (A, B); every other book sentence goes in “More practice”
   (C, D) with `"optional": true` — it earns XP but does not block finishing the lesson.
3. **Publishing:** per chapter.
4. **English answers:** written here; the user may review each chapter before it is published (the review gate in §9).

## 9. Execution plan to the end of the book

**Left as of Lesson 15 (commit d6e588d):** 17 lessons to write (16–32), about 660 book exercise items, 4 chapter
wrap-ups (Chapters 3–6), and the close. Lessons 12–15 are drafts waiting for Chapter 3 to be published.

**Engine readiness.** A probe of every to-English sentence in Lessons 16–32 against the engine finds 21 unread words
out of ~2,700. They are almost all book typos or PDF splits, fixed in the prompt as for Lessons 13 and 15
(*sappurese, hattesu, pokkaraṇiyā, manusssānaṃ, tuhme, āhiṇḍfituṃ, anatarāmagge*; *ṭṭho, ṭhetvā, ṭhetha, ṭṭhāsi*
are split words to rejoin from the book). The *saṅkam-* words the probe also flagged in 17, 21, 24 and 25 were
*upa-saṅkam-* hyphenated across a line; the scaffold now joins such words (done in Lesson 17). The real gaps are small:

| Gap | Lessons | Fix |
|---|---|---|
| compounds *hitasukhāya*, *aniccasaññaṃ* | 29, 31 | lexicon entries or a gloss in the prompt |
| *dadhimhā* (dadhi, neuter -i) | 31 | check *dadhi* is in the lexicon; add with `i-n` if not |
| `splitWord` tries the shortest second part first (*candālokaṃ* → canda + lokaṃ) | any compound | longest-match first; one engine test |

### The loop for each lesson (one turn: “Go on to Lesson N”)

1. Read the lesson in the book; `scaffold-lesson.mjs N --print` for its vocabulary and exercises.
2. Check the engine’s forms for the new grammar (tables, irregulars) and look up the exercise words.
3. Write `lesson-NN.json`: revision of N−1, teach (engine tables), vocab, the book’s examples, ~10 practice cards,
   exercises A 8 / B 6 (with a `grammar` filter) / C, D optional; correct book typos and say so.
4. `npm run content:build -- --strict`, `node --test tests/lessons.test.mjs`; diff the lexicon against HEAD;
   read every answer word’s analysis.
5. `npm test`, `npm run test:api` (local Worker on 8787), and look at the page on localhost (tables, tabs, console).
6. Report: what is in it, typos fixed, answer choices worth a second look. Commit when asked.

### The loop for each chapter (one turn: “Wrap up Chapter N”)

1. `content/recap/chapter-0N.json` and `content/mindmaps/chapter-0N.json`, shaped like Chapters 1–2.
2. Achievement `chapter_N` in `content/achievements.json`; chapter file’s description and lesson list checked.
3. **Review gate:** the user reads the chapter’s English answers (and anything flagged) on localhost.
4. Publish: `"published": true` on the chapter and its lessons; rebuild; the words join Flashcards, the
   Vocabulary tags turn into links, the roadmap drops the chapter.
5. Full tests, a click-through of the path → lesson → quiz → Flashcards, then merge the chapter branch into `main`.
   Deploying (`npm run deploy:api` and the site) is a separate step, done only when asked.

### Phase B — finish Chapter 3 (branch `chapter-3`)

| Step | Lesson / task | Book | Notes |
|---|---|---|---|
| B5 ✓ | **16 The Imperative** | 1 word; 16 + 15 items | -tu/-ntu, -hi/-a/-tha, -mi/-ma; *mā* + imperative for “do not”; tables *pacati*, *coreti* (imp) |
| B6 ✓ | **17 The Past Tense** | 0 words; 25 + 10 items | -i/-iṃsu, -ittha, -iṃ/-imha; -esi / -ayi for -e bases; optional *a-* augment (both accepted); *ahosi, akāsi, adāsi, aṭṭhāsi* — drafted |
| B7 ◐ | Chapter 3 wrap-up | — | recap “Verb Conjugations, Tenses & Moods”, mind map of the five tenses/moods, `chapter_three`; publish 12–17; merge |

### Phase C — Chapter 4: Feminine Nouns & Further Participles (branch `chapter-4`, Lessons 18–24)

| Step | Lesson | Book | Notes |
|---|---|---|---|
| C1 | **18 Feminine Nouns in -ā** | 43 words; 20 + 10 | `paradigm vanitā`; first feminine — contrast with *nara*; fix *sappurese* |
| C2 | **19 The Past Participle** | 8 words; 30 + 30 | the 36 pp forms (table); active vs passive; agent in the instrumental; pp as the main verb; largest set — C, D long |
| C3 | **20 Feminine Nouns in -i, -ī** | 37 words; 15 + 10 | `paradigm bhūmi`, `nadī`; rejoin *ṭhetvā / ṭhetha / ṭṭhāsi* from the book |
| C4 | **21 Present Participle, feminine** | 9 words; 30 + 20 | *pacantī*, *pacamānā* declined like *nadī* / *vanitā*; fix *pokkharaṇiyā* |
| C5 | **22 Future Passive Participle** | 6 words; 25 + 12 | -tabba, -anīya; agent in the instrumental; the *a-* negative prefix the book glosses |
| C6 | **23 The Causative** | 3 words; 20 + 10 | -e-, -aya-, -āpe-, -āpaya-; agent acc. *or* ins.; causative participles |
| C7 | **24 Feminine Nouns in -u** | 23 words; 20 + 12 | `paradigm dhenu`; fix *hatthesu* |
| C8 | Chapter 4 wrap-up | — | recap, mind map (three feminine classes + three participles + causative), `chapter_four`; publish; merge |

### Phase D — Chapter 5: Masculine & Neuter Declensions, Adjectives (branch `chapter-5`, Lessons 25–30)

| Step | Lesson | Book | Notes |
|---|---|---|---|
| D1 | **25 Masculine Nouns in -i** | 32 words; 40 + 20 | `paradigm aggi`; largest set of the book (C has 32); fix *tumhe, āhiṇḍituṃ, antarāmagge* |
| D2 | **26 Masculine Nouns in -ī** | 19 words; 25 + 10 | `paradigm pakkhī` |
| D3 | **27 Masculine Nouns in -u, -ū** | 24 words; 20 + 12 | `paradigm garu`, `vidū` |
| D4 | **28 Agent & Relationship Nouns** | 23 words; 25 + 12 | `satthu`, `pitu` (rel-m), `mātu` (rel-f) |
| D5 | **29 Neuter Nouns in -i, -u** | 40 words; 25 + 10 | `aṭṭhi`, `cakkhu`; *aniccasaññā* compound |
| D6 | **30 Adjectives in -vantu, -mantu** | 24 words; 30 + 15 | `guṇavantu` m./n. tables, feminine -atī / -antī |
| D7 | Chapter 5 wrap-up | — | recap, mind map of all noun classes, `chapter_five`; publish; merge |

### Phase E — Chapter 6: Pronouns (branch `chapter-6`, Lessons 31–32)

| Step | Lesson | Book | Notes |
|---|---|---|---|
| E1 | **31 Personal Pronouns** | 9 words; 30 + 15 | full *ahaṃ*, *tvaṃ* tables incl. enclitics *me, te, no, vo*; *hitasukhāya*, *dadhimhā*; fix *manussānaṃ* |
| E2 | **32 Relative, Demonstrative, Interrogative** | 27 words; 30 + 10 | *ya, ta (so/sā/taṃ), eta, ima, ka*; *-ci* indefinites; *yattha/tattha/kattha, yadā/tadā/kadā* |
| E3 | Chapter 6 wrap-up | — | recap, mind map, `chapter_six` + `finish_primer`; publish; merge |

### Phase F — Close (branch `close`)

1. ✓ Course-wide review: a final mastery quiz drawing from all 32 lessons.
2. ✓ Retire `content/roadmap.json` (every chapter is real now) and its “Coming soon” code path.
3. ✓ README and this plan updated to “complete”; the vocabulary “soon” tags should all be gone.
4. ✓ A last full run: all tests, lexicon coverage (expect ~100 % of the book’s exercise words), a click-through.
5. Deploy the Worker and site — only when asked.

**Pace.** One lesson per turn, one wrap-up per turn: 17 lesson turns + 4 wrap-ups + 1 close ≈ 22 turns.
The engine fixes ride along with the first lesson that needs them, so no separate phase is needed.
