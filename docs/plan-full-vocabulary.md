# Plan: every word in the Pāli Primer, searchable in every form

> **Status: done** (Phases 1–7, December 2026). Exercise-word coverage 98.3% (`scripts/check-coverage.mjs`); 99 tests. Beyond the plan: negated forms (a- + form) and two-word compounds are analysed too.

Goal: put **all the vocabulary of Lily de Silva's *Pāli Primer* (Lessons 1–32)** in the Vocabulary page, and make **every grammatical form** of every word findable. Search `gato` → *past participle of gacchati, masculine nominative singular, "gone"*. Search `gamissati` → *future, 3rd singular of gacchati*. Search `kaññāyo` → *nominative/accusative plural of kaññā*. The same idea as English *go → going, went, gone*, done for Pāli nouns, verbs, adjectives and pronouns.

---

## 0. What exists today (checked in the code)

| Piece | State |
|---|---|
| `content/lexicon.json` | Built by `npm run content:build` **only from lesson files 1–11**: 145 words (93 nouns, 50 verbs, 2 adjectives). |
| `js/engine/morph.js` | Generates forms for **two classes only**: masculine and neuter nouns in **-a** (8 cases × sg/pl), and 5 verb forms (present 3rd sg/pl, gerund, infinitive, present participle). |
| `content/lexicon-overrides.json` | Neuter list + ~12 irregular verbs (gantvā, disvā, daṭṭhuṃ …). |
| `js/screens/vocab.js` | Search by lemma, English, or any generated form; shows a case table or a verb table. |
| `tests/morph.test.mjs` | Tests for the two existing paradigms. |

So: a word like `kaññā` (fem. -ā), `aggi` (masc. -i), `satthu`, `ahaṃ`, or a form like `gacchissati`, `pacitvā`… `pacito`, `apaci` cannot be found today.

## 1. Sources and how the words are extracted

**The book PDF in the repo is the primary source.** Its text layer uses an old Pāli font, but every odd symbol stands for exactly one letter, so the text decodes to clean Unicode with a small table (checked on the vocabulary pages):

| PDF glyph | ± | ½ | º | ² | ³ | µ | ¹ | ¼ | ª | ñ | ¥ | œ | Œ |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| letter | ā | ṃ | ṇ | ī | ū | ṭ | ḍ | ḷ | ṅ | ñ | ṛ | ś | ṣ |

(`μ`, `¾` and capitals are still to confirm; the script stops and lists any unmapped glyph rather than guessing.) pypdf also repeats bold text five times ("Vanit±Vanit±…"), so the extractor collapses repeats.

**Your four screenshots** (the book's *List of Verbs* and *Pāli Vocabulary*, complete from *a* to *h*) are the cross-check: every word decoded from the PDF lists must match a word in the screenshots, letter for letter. Any mismatch is a decoding bug or a typo and goes on a review list.

### Step-by-step extraction (a script, `scripts/extract-primer.py`, run once, output committed)

1. Decode all 169 pages → `primer.txt` (clean Unicode, kept out of git in the scratch folder).
2. **Master lists** (book pp. 131–143): parse each line `lemma (prefix + root) : meaning` / `lemma, pos : meaning` into records:
   - verbs: `lemma`, variants (`dadāti / deti`, `nayati / neti`), Sanskrit `root` and `prefixes` (shown on the word card), meanings;
   - other words: `lemma`, part-of-speech code (`m`, `f`, `n`, `mn`, `fn`, `mfn`, `adj`, `ind`, `adv`, `pron`), meanings, notes such as `sahāya (ka)`.
3. **Lesson of first appearance**: walk Lessons 1–32 and record every word in their *Vocabulary*, *similarly declined*, and *following are some past participles* lists, plus every word used in exercise sentences. A word gets `lessons: [first, …others]`. Words in the master list but in no lesson get `lessons: []` and the tag "Book list".
4. **Paradigm tables**: every declension/conjugation table in Lessons 1–32 is captured as a test fixture (see §5), e.g. `vanitā` (L18), `ratti`, `nadī` (L20), `dhenu` (L24), `aggi` (L25), `garu`, `bhikkhu` (L27), `satthu`, `pitu` (L28), `aṭṭhi`, `cakkhu` (L29), `guṇavantu` (L30), `ahaṃ`, `tvaṃ`, `so/sā/taṃ`, `yo`, `ko` (L31–32), present/future/optative/imperative/past of `pacati`, `coreti`, `kiṇāti` (L12–17).
5. **Irregular forms the book lists**: the past participles in L19 (`gata`, `hata`, `nīta`, `chinna`, `nisinna`, `tiṇṇa`, `kaṭṭha`, `puṭṭha`, `daṭṭha`, `pīta`, `cuta`, `nikkhanta` …), irregular aorists, futures, gerunds, infinitives, causatives (L23), future passive participles (L22). These go into overrides, each with the lesson it came from.

Result: about **200 verbs and 520 other words (~720 entries)**, up from 145.

## 2. Data layout (new and changed files)

```
content/vocabulary/verbs.json      ← NEW. Every verb in the book list (+ root, prefixes, lessons)
content/vocabulary/words.json      ← NEW. Every other word (nouns, adjectives, pronouns, indeclinables)
content/lexicon-overrides.json     ← GROWS. Irregular forms + paradigm-class exceptions, each with its lesson
content/lessons/*.json             ← unchanged; their vocab still merges in (lesson meanings win on wording)
content/lexicon.json               ← still GENERATED, now from all three sources
js/engine/paradigms.js             ← NEW. Endings tables transcribed from the book, one per class
js/engine/morph.js                 ← GROWS. Picks a class per word, generates and labels every form
```

Each lexicon entry gains: `class` (which paradigm, see §3), `genders` (for adjectives and participles), `root`, `prefixes`, `variants`, `source: "lesson" | "book-list"`.

The class is **derived automatically** from the ending + gender code, so most words need nothing by hand:

| Ending + code | Class |
|---|---|
| -a, m | `a-m` (nara) |
| -a, n | `a-n` (phala) |
| -ā, f | `ā-f` (vanitā) |
| -i, f / -ī, f | `i-f` (ratti) / `ī-f` (nadī) |
| -u, f / -ū, f | `u-f` (dhenu) / `ū-f` (vadhū) |
| -i, m / -ī, m | `i-m` (aggi) / `ī-m` (hatthī, sāmī) |
| -u, m / -ū, m | `u-m` (garu, bhikkhu) / `ū-m` (viññū) |
| -i, n / -u, n | `i-n` (aṭṭhi) / `u-n` (cakkhu, madhu) |
| -vantu / -mantu | `vantu` in m, f (-vatī), n |
| -a, adj / mfn | adjective: m `a-m`, n `a-n`, f `ā-f` |
| ind / adv | no forms (lemma only) |

Words the ending alone cannot place are listed by hand in overrides: **agent and relationship nouns** in -u/-ar (`satthu`, `kattu`, `dātu`, `vattu`, `sotu`, `viññātu`, `jetu`, `netu`, `nattu`; `pitu`, `bhātu`; `mātu`, `dhītu`/`duhitu` feminine), `itthī`, `Bhagavā`, `sakhī`, compounds like `rukkhamūla`, and the pronouns.

## 3. Noun, adjective and pronoun forms

For each class, `paradigms.js` holds the endings **exactly as the book's table prints them**, including alternatives (`aggimhā / aggismā`, `garavo`, the `-bhi` forms in brackets marked "older form"). Every generated form carries a label: *case, number, gender, class, lesson where it's taught*.

| Class | Book lesson | Example forms the search will know |
|---|---|---|
| a-m, a-n | 1–8 (exists) | narassa, narehi · phalāni |
| ā-f | 18 | kaññāya, kaññāyo, kaññāsu |
| i-f, ī-f | 20 | rattiyā, rattiyo · nadiyā, nadiyo, nadīsu |
| u-f | 24 | dhenuyā, dhenuyo |
| i-m | 25 | agginā, aggimhi, aggayo |
| ī-m | 26 | hatthinā, hatthino |
| u-m, ū-m | 27 | garunā, garavo, bhikkhūnaṃ |
| agent / relation | 28 | satthā, satthāraṃ, satthari · pitā, pitaraṃ |
| i-n, u-n | 29 | aṭṭhīni, cakkhūni |
| -vantu / -mantu | 30 | guṇavā, guṇavantaṃ, guṇavatī |
| personal pronouns | 31 | mayaṃ, mama, mayhaṃ, me, tumhākaṃ, te, vo |
| relative, demonstrative, interrogative | 32 | yo, yā, yaṃ, yassa · so, sā, taṃ, tassā · ko, kā, kiṃ, kassa |

Pronouns are closed sets, so they are stored as **complete tables** (not generated), copied from L31–32.

## 4. Verb forms

### 4a. Present-stem class (derived from the lemma)

| Lemma ends in | Class | Example |
|---|---|---|
| -ati | `a` | pacati |
| -eti | `e` | coreti, deseti, pūjeti |
| -āti (-nāti, -ṇāti) | `ā` | kiṇāti, jānāti, pāpuṇāti |
| -oti | `o` | karoti, sakkoti |
| special | irregular table | atthi, hoti, dadāti/deti, neti |

### 4b. What gets generated for every verb (each with the lesson that teaches it)

| Form | Lesson | pacati gives | coreti gives |
|---|---|---|---|
| Present, all 6 persons | 12–13 | pacati, pacanti, pacasi, pacatha, pacāmi, pacāma | coreti … corema |
| Future, 6 persons | 14 | pacissati, pacissanti, pacissasi … pacissāma | coressati … |
| Optative, 6 persons | 15 | paceyya, paceyyuṃ, paceyyāsi … | coreyya … |
| Imperative, 6 persons | 16 | pacatu, pacantu, paca/pacāhi, pacatha, pacāmi, pacāma | coretu … |
| Past (aorist), 6 persons, with and without the a- augment | 17 | apaci/paci, apaciṃsu/paciṃsu, apaciṃ … pacimha | coresi/corayi, coresuṃ/corayiṃsu … |
| Gerund | 9 | pacitvā | coretvā |
| Infinitive | 10 | pacituṃ | coretuṃ |
| Present participle, m/n (L11) and f (L21), **fully declined** | 11, 21 | pacanto, pacantaṃ, pacantī, pacamāno … | corento … |
| Past participle, **fully declined** in 3 genders | 19 | pacito, pacitā, pacitaṃ, pacitassa … (and the book's `pakka`) | corito … |
| Future passive participle, declined | 22 | pacitabbo, pacanīyaṃ … | coretabba … |
| Causative + its own present/past | 23 | pāceti, pacāpeti … | — |

The exact endings are typed from the book's tables (L12–17, 19, 21–23), not from a general grammar, so the dictionary agrees with what the learner is studying.

### 4c. Irregulars

Regular rules + the book's own lists cover most verbs. Everything the book gives irregularly goes in `lexicon-overrides.json` per verb, e.g.

```json
"gacchati": { "lesson": { "pp": 19 },
  "gerund": ["gantvā"], "infinitive": ["gantuṃ"],
  "future": "gamissati", "aorist": ["agami", "agamāsi"], "pp": ["gata"] }
```

Any override **replaces** the regular form, or with `"also": true` **adds** to it (e.g. `pacita` + `pakka`). Expected size: about 60–80 verbs with at least one irregular form.

### 4d. Chained analysis (this is how "gone" → "go" works)

A participle is a word inside a word. Searching `gatassa` returns:

> **gatassa** — genitive/dative singular masculine of **gata**, the past participle of **gacchati** "goes" → "of the one who has gone".

So participle forms always lead back to their verb, with both labels shown.

## 5. How we know the forms are right

1. **Golden tables**: every paradigm table in the book (≈30 tables) becomes a fixture in `tests/paradigms.test.mjs`. The engine must reproduce each table cell-for-cell, alternatives included.
2. **Book-sentence coverage**: every Pāli word in the exercise sentences of Lessons 1–32 (every "Translate into English" sentence, decoded from the PDF) is looked up. Target: **≥ 97 %** of word tokens analyse to a dictionary word. The script prints the unanalysed ones; each is either a missing irregular (add an override) or a word outside the list (add it). This single check catches most mistakes.
3. **Cross-check against your screenshots**: every lemma decoded from the PDF lists must equal its screenshot spelling.
4. **Collision report**: forms that belong to more than one word (e.g. `gate` = locative of `gata` and of `gati`, `te` = pronoun forms) are listed once for review. They are correct to show together; the report is just to catch accidental ones.
5. **Speed**: ~720 words make roughly 50,000 forms. They are generated in the browser when the Vocabulary page first opens (target under 150 ms on a phone, measured in a test). If it is slower, the index is built in the background and the page shows lemma/English results meanwhile.

## 6. Search and page changes (`js/screens/vocab.js`, `morph.js`)

- **One result can have several analyses**, listed together: `narassa` → dative singular · genitive singular.
- **Grammar words in the query** (already works for cases) extended to: `future`, `optative`, `imperative`, `past`/`aorist`, `participle`, `1st`/`2nd`/`3rd`, `masculine`/`feminine`/`neuter`. Example: `gacchati future` highlights the future row.
- **English inflections**: `went`, `gone`, `going`, `cooked` find the verb whose meaning is "goes"/"cooks" (a small English lemmatiser: regular -s/-ed/-ing plus a table of ~80 irregular English verbs used in the meanings). This is the English mirror of your go/going/gone example.
- **Word card layout**
  - Nouns: the 8-case table for the word's own class, with the class named ("declined like *aggi*, Lesson 25").
  - Adjectives and participles: masculine / feminine / neuter tabs.
  - Verbs: tabs for Present, Future, Optative, Imperative, Past (6-person grids), then Gerund + Infinitive, then each participle (expands to a 3-gender table), then Causative. Root and prefixes shown (`gacchati — √gam`).
  - Pronouns: their full table.
- **Lesson badge on each form** ("taught in Lesson 15"); forms from lessons the learner has not reached are shown dimmed, not hidden.

## 7. Phases (each one ships on its own)

| # | Phase | Output | Rough size |
|---|---|---|---|
| 1 | Decode the PDF, extract the two master lists, tag lessons, cross-check with screenshots | `content/vocabulary/*.json`, ~720 words searchable by lemma and English; existing -a nouns and verbs already get forms | 1 session |
| 2 | Noun classes (L18–30) + adjectives in 3 genders + golden-table tests | every noun/adjective form findable | 1 session |
| 3 | Verb tenses (L12–17) + verb class detection + irregular overrides | all finite verb forms findable | 1–2 sessions |
| 4 | Participles, future passive participle, causative (L19, 21–23) with chained analysis | `gata`, `gatassa`, `pacitabba` … | 1 session |
| 5 | Pronouns (L31–32) | complete pronoun tables | short |
| 6 | Search and page changes (§6) incl. English inflections | new word cards and query words | 1 session |
| 7 | Sentence-coverage run, fix gaps, README update | coverage report ≥ 97 % | short |

Run `npm test` and `npm run content:build -- --strict` at the end of every phase.

## 8. Decisions for you

1. **Book-list words not yet in an app lesson** (Lessons 12–32 don't exist in the app yet): recommended to show them in the Vocabulary search with a "Lesson 18 · coming soon" tag, and **keep them out of Flashcards** until that lesson is published. Alternative: include them in Flashcards now.
2. **Scope of forms**: recommended to generate only what the Primer teaches (above). Middle-voice endings, the passive (-iyati) and the conditional are not in the book and are left out, so nothing appears that the learner can't check in the book.
3. **Older forms** (`narebhi`, `aggībhi`, the a- augment in the past): shown and searchable, marked "older / optional".

## 9. Risks

- **Over-generation**: regular rules can produce forms the language doesn't actually use (e.g. a regular `gacchitvā`). Mitigation: where the book gives an irregular, it replaces the regular one; generated-but-unattested forms are searchable but never shown as the main form.
- **Wrong class guess** for a handful of -u/-i words: caught by the golden tables and the sentence-coverage run.
- **Decoding**: two glyphs (`μ`, `¾`) are not confirmed yet; the extractor refuses unknown glyphs so nothing is silently wrong.
