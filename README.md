# Guide to Pāli

Learn to read Pāli in a few calm minutes a day. Google sign-in, saved progress on every device, XP, streaks, achievements, a spaced-repetition review, chapter recaps and interactive mind maps.

## How it fits together

```
 git push ──► Hostinger (static site)              Cloudflare Worker + D1 (the API)
              index.html, js/, css/, content/  ◄──►  worker/  (/api/*, cron reminders)
```

| Part | Where | Notes |
|---|---|---|
| App (no build step) | repo root: `index.html`, `js/`, `css/`, `config.js` | Hash routes (`#/home`, `#/lesson/l01`), so no server rewrites are needed. |
| Lessons, recaps, mind maps | `content/` (JSON) | **The only thing you edit to add content.** |
| API + database | `worker/` | Cloudflare Worker + D1. Auth, progress, XP, streaks, achievements, notifications. |
| Tests | `tests/` | `npm test` (offline), `npm run test:api` (needs the worker running). |

## What is on each page

| Page | What it does |
|---|---|
| **Landing** (signed out) | The original home page: hero, table of contents, Lily de Silva, features, sign-in. |
| **Home** | Daily goal ring, streak, and one "Today's plan" card (next lesson, then a short word review) with a single button. |
| **Lessons** | Chapters with All / Available / Completed / Coming soon filters. |
| **Lesson** | The whole lesson on one page: revision, grammar, vocabulary, examples, Exercise A and B (type, ✓ per item, Check all, Reset, score), sidebar reference table. A line under the title shows what completes the lesson (60% on each exercise). The three practice levels come last, after the reading. |
| **Vocabulary** | Search a Pāli word, **any inflected form of it**, or English. Shows meaning, lesson(s), all eight cases (or verb forms), and example sentences. Searching `narasmiṃ` answers *locative singular of nara*; `nara locative` highlights the locative. |
| **Flashcards** | Starts with words from the lessons you have opened; Pāli ⇄ English, filter by lesson, mastery stats, spaced repetition saved to your account. |
| **Typing guide + floating "Pāli Typing" panel** | Interactive keyboard, shortcut list, Mac/Windows switch; click a row to insert a letter. Shown only on pages where you type; on phones it is a small round “ā” button. A letter bar and `aa`→`ā` typing work on phones. |
| **Chapter recap / mind map** | Concepts, grammar, vocabulary, rules, mistakes, takeaways, and an interactive map per chapter. |

## How the vocabulary search stays correct

`content/lexicon.json` is **generated** from the vocabulary in the lesson files (`npm run content:build`), so there is one copy of every word. All forms are produced by `js/engine/morph.js`. Noun and adjective endings for every pattern the Primer teaches (Lessons 1–30: -a, -ā, -i, -ī, -u, -ū, agent and relationship nouns, -vantu/-mantu in three genders) are copied from the book's tables into `js/engine/paradigms.js`; `tests/paradigms.test.mjs` checks each table cell by cell. Verbs get the present, future, optative, imperative and past in all six persons (Lessons 12–17), from the tables in `js/engine/conjugations.js`, checked by `tests/verbs.test.mjs`; the book's irregular forms (ahosi, adāsi, gamissati, ṭhassati …) are listed per verb in `content/lexicon-overrides.json`. The present, past and future passive participles (Lessons 11, 19, 21, 22) are declined in three genders, and every verb has its causative (Lesson 23), conjugated in full with participles of its own, so `gatassa` is found as the genitive of `gata`, past participle of `gacchati`; `tests/participles.test.mjs` checks them against the book. Irregular participles and causatives (the Lesson 19 list, `kātabba`, `bhojāpeti` …) are in the `participles` section of the overrides; a prefixed verb takes the participles of its simple verb (`āharati` → `āhaṭa` from `harati` → `haṭa`). Pronouns (Lessons 31–32: `ahaṃ`, `tvaṃ`, and `yo`, `so`, `ko`, `koci` in three genders) are written out in full in `js/engine/pronouns.js`, checked by `tests/pronouns.test.mjs`. Search understands grammar words after a word (`gacchati future 3rd plural` → `gamissanti`, `gata genitive feminine`, `sabba feminine`, `pacati past participle`, `karoti causative`) and English verb forms (`went`, `gone`, `going` → `gacchati` "goes", via the small lemmatiser in `js/engine/english.js`); each matched form is tagged with the lesson that teaches it. A word not found as it stands is tried as a- “not” + a form (`asakkonto`, `ajānitvā`) or as a compound of a stem and a declined word (`manussalokamhā` = manussa + lokamhā, `rathācariyo` = ratha + ācariyo). Covered by `tests/search.test.mjs`. The page builds its index of about 150,000 forms in small slices (`startIndex`), so it can be searched at once; it is kept for the rest of the visit. Facts that cannot be guessed (which nouns are neuter, which -u nouns are agent nouns like `satthu`, irregular gerunds such as `gantvā`, `disvā`) live in `content/lexicon-overrides.json`.

**The whole book's vocabulary.** `content/vocabulary/verbs.json` and `words.json` hold every word of the Primer's *List of Verbs* and *Pāli Vocabulary* (Lessons 1–32), each tagged with the lesson that teaches it. They are generated once from the PDF:

```bash
python -I scripts/extract-primer.py "E36- Pali Primer Lily de Silva -English.pdf" primer.txt   # decodes the old Pāli font
node scripts/parse-primer-lists.mjs primer.txt                                                  # writes content/vocabulary/*.json
node scripts/check-coverage.mjs primer.txt --min 97                                             # how much of the book search understands
```

`check-coverage.mjs` looks up every Pāli word of every “Translate into English” exercise in Lessons 1–32 and lists the ones the engine cannot analyse (now 98.3%; what is left is mostly typos in the book and words split across PDF lines). Add `--collisions` to list forms shared by more than one word.

Fix spellings, meanings or lesson tags in `content/vocabulary/corrections.json` (never in the generated files), then re-run both commands and `npm run content:build`. Words of lessons not yet in the app are searchable (tagged “L18 · soon”) but stay out of Flashcards until their lesson is published. How their grammatical forms are generated, phase by phase, is in `docs/plan-full-vocabulary.md`.

Your original site files are kept for reference in `legacy/` (local only, not deployed, not committed).

## Adding content (no code changes)

The plan for Lessons 12–32 is in `docs/plan-book-lessons.md`. One lesson at a time:

1. **Start from the book**: `node scripts/scaffold-lesson.mjs 18 primer.txt` writes a draft `content/lessons/lesson-18.json` (`"published": false`) with the title and chapter (from a roadmap file, if one exists), the words the book introduces in that lesson, and every exercise sentence of the book as an item with an empty answer (8 + 6 as Exercises A and B, the rest as “More practice” C and D, marked `"optional": true`: they earn XP but are not needed to complete the lesson). The book's explanation is kept in `_book` to rewrite into `teach`, then deleted.
2. **Write it**: `teach` blocks are `heading, prose, callout, rule, table, list, mistakes, pairs`, plus two tables the engine draws, so they always match the Vocabulary page and the tests:
   `{ "type": "paradigm", "word": "vanitā" }` (options: `gender`, `cases`, `participle: true`, `class`) and
   `{ "type": "conjugation", "word": "pacati", "tense": "fut" }` (`pres`, `fut`, `opt`, `imp`, `aor`).
   Give a `to_pali` exercise `"grammar": { "tense": "fut" }` (or `case`, `verbForm`, `ptc` …) and the tests check every answer uses that form.
3. **Check it**: `npm test` runs `tests/lessons.test.mjs` on every lesson: every Pāli word in examples, sentences and answers must be understood by the engine (this catches typos), vocabulary must be in the lexicon, tables must draw. `node scripts/scaffold-lesson.mjs 18 primer.txt --check` lists which of the book's sentences the lesson uses.
4. **Read it on localhost**: a draft opens from the path at http://localhost:5173 (marked “Draft”), never on the live site. Its words stay “soon” and out of Flashcards; the build counts its answers still to write.
5. **Publish**: when a chapter's lessons are done, add its recap and mind map, set `"published": true` on the chapter (`content/chapters/chapter-0N.json`) and its lessons, run `npm run content:build -- --strict`, commit and push. The Worker syncs the new lessons into D1 on its first request after it is redeployed. Achievements live in `content/achievements.json`.

**Answers.** Pāli answers are checked by `js/engine/checker.js`. Besides the listed answer and `alts`, it accepts another word order, another ending with the same grammar (`naramhā` for `narasmā`, `pacimha` for `apacimha`), a synonym the lesson's vocabulary lists in one entry (`"pali": ["kaññā", "kumārī"]`) and a dropped `ahaṃ`/`mayaṃ`/`tvaṃ`/`tumhe`, each with a note to the learner. So `alts` only need other wordings, not every ending.

## Local development

```bash
npm install
cp worker/.dev.vars.example worker/.dev.vars     # enables local email-only sign-in
npm run db:migrate:local
npm run dev:api        # Worker on :8787
npm run dev:web        # site on :5173  →  http://localhost:5173
npm test && npm run test:api
```

## One-time deployment

**A. Google sign-in.** Google Cloud Console → APIs & Services → Credentials → *OAuth client ID* → Web application. Under *Authorized JavaScript origins* add your site (e.g. `https://yourdomain.com`) and `http://localhost:5173`. Put the client ID in **`config.js`** and in **`worker/wrangler.toml`** (`GOOGLE_CLIENT_ID`). It is public, not a secret.

**B. API.**
```bash
cd worker
npx wrangler login                       # or set CLOUDFLARE_API_TOKEN (Workers + D1 edit)
npx wrangler d1 create guide-to-pali     # paste the printed database_id into wrangler.toml
npm run db:migrate:remote                # from the repo root
npx wrangler deploy                      # prints https://guide-to-pali-api.<you>.workers.dev
```
Then set `ALLOWED_ORIGINS` in `wrangler.toml` to your site (e.g. `https://yourdomain.com`) and redeploy.

**C. Site.** Put the Worker URL in `config.js` (`apiBase`), commit, push. Hostinger deploys the static files as it does today.

To deploy the Worker automatically from git too, connect the repo in Cloudflare (Workers & Pages → Create → Import a repository) with the deploy command `cd worker && npx wrangler deploy`.

> Never put `DEV_LOGIN` in production, and never commit an API token. `.dev.vars` is gitignored.

## Daily loop (how the pieces talk)

Complete an exercise → `POST /api/progress` → the Worker saves the result → awards XP once (idempotent) → updates the daily goal and streak → updates chapter progress → unlocks achievements → creates notifications → returns one snapshot the UI animates from. An hourly cron adds at most one gentle reminder per user per local day.
