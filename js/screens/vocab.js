// Vocabulary — search any word (dictionary form, ANY inflected form, or English) and see its meaning,
// its lessons and every grammatical form. Searching "narasmiṃ" answers: nara · man · locative singular.
import { h, clear, animate } from '../dom.js';
import { store, loadLexicon, loadAllLessons, loadJson, findLesson } from '../store.js';
import { icon } from '../ui/icons.js';
import { speakBtn } from '../ui/blocks.js';
import { attachPali } from '../keyboard/pali-input.js';
import { stripMarks, canonical } from '../keyboard/map.js';
import { PRONOUNS, CASES, CASE_BY_ID, NUMBER_NAME, GENDER_NAME, VERB_ROWS, TENSES, PERSONS, PRONOUN, CONJUGATIONS, PARADIGMS, decline, declensions, verbForms, startIndex, search, describeAll, declinable, participleDeclensions, lessonOf, TENSE_BY_ID } from '../engine/morph.js';

const POS_LABEL = { noun: 'noun', verb: 'verb', adj: 'adjective', other: 'word' };
const GENDER_LABEL = { m: 'masculine', f: 'feminine', n: 'neuter' };
const MAX_RESULTS = 40;
const roman = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX',
  'XXI', 'XXII', 'XXIII', 'XXIV', 'XXV', 'XXVI', 'XXVII', 'XXVIII', 'XXIX', 'XXX', 'XXXI', 'XXXII'];

// The form index (about 150,000 forms) is built once, in slices, and kept while the app is open.
let cachedIndex = null;
const indexFor = (lexicon) => (cachedIndex?.lexicon === lexicon ? cachedIndex : (cachedIndex = startIndex(lexicon)));

export default async function vocab({ q = '' } = {}) {
  const [lexicon, lessons] = await Promise.all([loadLexicon(), loadAllLessons()]);
  const index = indexFor(lexicon);
  const corpus = buildCorpus(lessons);
  const state = { text: decodeURIComponent(q), pos: 'all', lesson: 'all', kase: null, open: new Set() };
  const allLessons = store.manifest.chapters.flatMap((c) => c.lessons);
  const lessonInfo = (n) => allLessons.find((l) => l.number === n && l.published);
  const bookOnly = lexicon.filter((e) => !e.lessons.length).length;

  const input = attachPali(h('input.vocab-input', { type: 'search', value: state.text, placeholder: 'Search a Pāli word, any form of it, or English…', 'aria-label': 'Search vocabulary', enterkeyhint: 'search' }));
  const clearBtn = h('button.icon-btn.clear', { type: 'button', 'aria-label': 'Clear search', hidden: !state.text, onclick: () => { input.value = ''; state.text = ''; input.focus(); run(); } }, icon('x', 20));
  const results = h('div.vocab-results', { 'aria-live': 'polite' });
  const summary = h('p.vocab-summary.muted.small');

  const chips = (items, key, empty = 'all') => h('div.fchips', {}, items.map(([val, label]) => {
    const b = h('button.fchip', { type: 'button', 'aria-pressed': String(state[key] === val), onclick: () => { state[key] = state[key] === val && val !== empty ? (key === 'kase' ? null : empty) : val; paintChips(); run(); } }, label);
    b.dataset.key = key; b.dataset.val = String(val);
    return b;
  }));
  const posChips = chips([['all', 'All'], ['noun', 'Nouns'], ['verb', 'Verbs'], ['adj', 'Adjectives']], 'pos');
  const caseChips = chips(CASES.map((c) => [c.id, c.abbr.replace('.', '')]), 'kase', null);
  const lessonSel = h('select.sel.vocab-lesson', { 'aria-label': 'Filter by lesson', onchange: (e) => { state.lesson = e.target.value; run(); } },
    h('option', { value: 'all' }, 'All lessons'),
    ...store.manifest.chapters.flatMap((c) => c.lessons.filter((l) => l.published).map((l) => h('option', { value: l.number }, `Lesson ${roman[l.number] || l.number} · ${l.title}`))),
    h('option', { value: 'book' }, 'Later lessons (from the book)'));

  function paintChips() {
    for (const b of [...posChips.children, ...caseChips.children]) b.setAttribute('aria-pressed', String(state[b.dataset.key] === (b.dataset.val === 'null' ? null : b.dataset.val)));
  }

  // Until every form is indexed a search finds dictionary forms, meanings and the lesson words; then it runs again.
  if (!index.ready) index.done.then(() => { if (state.text.trim() && input.isConnected) run(); });

  let timer;
  input.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(() => { state.text = input.value; clearBtn.hidden = !state.text; run(); }, 130); });

  function run() {
    const hasQuery = state.text.trim().length > 0;
    const list = search(index, state.text, { pos: state.pos, lesson: state.lesson, kase: state.kase });
    clear(results);
    if (!hasQuery && !state.kase) {
      summary.textContent = state.lesson === 'all'
        ? `${list.length} words: ${list.length - bookOnly} from the ${lessons.length} lessons here, ${bookOnly} more from later lessons of the Primer. Tap a word to see its forms.`
        : `${list.length} words. Tap a word to see its forms.`;
      results.append(...browse(list));
      return;
    }
    summary.textContent = list.length ? `${list.length} word${list.length === 1 ? '' : 's'} found${list.length > MAX_RESULTS ? ` — showing the first ${MAX_RESULTS}` : ''}` : '';
    if (!list.length) {
      results.append(h('div.empty', {}, icon('book', 44), h('h3', {}, 'No word found'), h('p.muted', {}, `Nothing matches “${state.text}”. Try the dictionary form (e.g. nara), another form (narasmiṃ) or an English word (man).`)));
      return;
    }
    const auto = list.length <= 3;
    list.slice(0, MAX_RESULTS).forEach((r, i) => results.append(card(r, { open: auto || state.open.has(r.entry.id), animateIn: i < 8 })));
  }

  // Browse: grouped by lesson, like the original glossary.
  function browse(list) {
    const groups = new Map();
    for (const r of list) {
      const n = r.entry.lessons[0] ?? r.entry.introduced ?? 99;      // book-only words sit under the lesson that will teach them
      if (!groups.has(n)) groups.set(n, []);
      groups.get(n).push(r);
    }
    return [...groups.keys()].sort((a, b) => a - b).map((n) => {
      const info = lessonInfo(n);
      const title = n === 99 ? 'Other words in the book' : `Lesson ${roman[n] || n}`;
      return h('section.vgroup', {}, h('div.vgroup-title', {}, h('h2', {}, title), h('span', {}, info?.title || (n === 99 ? '' : 'Coming soon'))),
        h('div.vgrid', {}, groups.get(n).map((r) => card(r, { open: state.open.has(r.entry.id), compact: true }))));
    });
  }

  function card(r, { open = false, compact = false, animateIn = false } = {}) {
    const e = r.entry;
    const formHits = r.matches.filter((m) => m.via === 'form');
    const el = h('article.vcard' + (open ? '.open' : '') + (compact ? '.compact' : ''), { dataset: { id: e.id } });
    const head = h('button.vcard-head', { type: 'button', 'aria-expanded': String(open), onclick: () => { const o = el.classList.toggle('open'); head.setAttribute('aria-expanded', String(o)); o ? state.open.add(e.id) : state.open.delete(e.id); if (o && !el.querySelector('.vdetail')) el.append(detail(r)); } },
      h('span.vlemma', {}, e.lemma), h('span.vtags', {}, h('span.vtag', {}, posText(e)), ...lessonTags(e)),
      h('span.vmeaning', {}, e.meaning.join(', ')), icon('chevron', 18, 'vchev'));
    el.append(head);
    if (formHits.length) el.append(matchBanner(e, formHits));
    const eng = r.matches.find((m) => m.via === 'english');
    if (eng && !formHits.length) el.append(h('p.vmatch-english.small.muted', {}, icon('sparkle', 14), ` “${state.text.trim()}” is a form of “${eng.base}”, found in the meaning “${eng.word}”.`));
    if (r.focus.case && declinable(e)) el.append(focusLine(e, r.focus));
    if (open) el.append(detail(r));
    if (animateIn) animate(el, [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 300 });
    return el;
  }

  const posText = (e) => {
    if (e.kind) return e.kind;
    const genders = e.genders || (e.gender ? [e.gender] : []);
    return e.pos === 'noun' && genders.length ? `${genders.map((g) => GENDER_LABEL[g]).join(' / ')} ${POS_LABEL[e.pos]}` : (e.pos === 'adj' ? 'adjective' : POS_LABEL[e.pos]);
  };

  /** "L3" for lessons in the app; "L18 · soon" for a word whose lesson is only in the book so far.
   *  Book words of lessons already in the app are tagged with that lesson but stay out of Flashcards
   *  (they are not in the lesson's own word list). */
  function lessonTags(e) {
    if (e.lessons.length) return e.lessons.map((n) => h('span.vtag.lesson', {}, `L${n}`));
    if (!e.introduced) return [h('span.vtag.soon', { title: 'In the Primer’s word list' }, 'Book list')];
    if (lessonInfo(e.introduced)) return [h('span.vtag.lesson', { title: `Used in Lesson ${e.introduced} of the Primer` }, `L${e.introduced}`)];
    return [h('span.vtag.lesson.soon', { title: `Taught in Lesson ${e.introduced} of the Primer, coming soon` }, `L${e.introduced} · soon`)];
  }

  /** “narasmiṃ — locative singular of nara (man)” */
  function matchBanner(e, hits) {
    const byForm = new Map();                         // one line per form; a split word (a- + form, a compound) gets its own
    for (const m of hits) {
      const key = m.prefix ? `${m.prefix.text}+${m.row.form}` : m.row.form;
      if (!byForm.has(key)) byForm.set(key, { prefix: m.prefix, inner: m.row.form, rows: [] });
      byForm.get(key).rows.push(m.row);
    }
    return h('div.vmatch', {}, [...byForm.values()].map(({ prefix, inner, rows }) => {
      const names = describeAll(rows);
      const what = [h('strong', {}, names.join(' · ')), ' of ', h('strong.pali', {}, e.lemma), ' — “', e.meaning[0], '”'];
      const line = prefix
        ? [h('span.pali.big', {}, state.text.trim()), ' is ', h('strong.pali', {}, prefix.text), ` (“${prefix.gloss}”) + `, h('span.pali', {}, inner), ', the ', ...what,
          h('small.muted', {}, prefix.id ? ' (a compound: the first word keeps its stem form)' : ' (a- makes the word negative)')]
        : [h('span.pali.big', {}, inner), ' is the ', ...what];
      return h('p', {}, icon('sparkle', 16), ...line,
        names.length > 1 ? h('small.muted', {}, ' (several readings are possible; context decides)') : null, ' ', ...formLessonTags(rows));
    }));
  }

  /** "taught in Lesson XIV": one tag per lesson that explains this form (dashed when the lesson is not in the app yet). */
  function formLessonTags(rows) {
    const ns = [...new Set(rows.map(lessonOf).filter(Boolean))].sort((a, b) => a - b);
    return ns.map((n) => (lessonInfo(n)
      ? h('a.vtag.lesson', { href: `#/lesson/${lessonInfo(n).id}`, title: `Taught in Lesson ${roman[n]}` }, `L${n}`)
      : h('span.vtag.lesson.soon', { title: `Taught in Lesson ${roman[n]} of the Primer, coming soon` }, `L${n} · soon`)));
  }

  /** The word's tables (one per gender for adjectives), each with the forms the search matched. */
  function tablesOf(r, decls = declensions(r.entry), hits = r.matches.filter((m) => m.via === 'form')) {
    return decls.map((d) => {
      const t = decline(d.lemma, d.classId);
      const isHit = (c, n, form) => hits.some((m) => m.row.case === c && m.row.number === n && m.row.form === form && m.row.gender === d.gender && m.row.classId === d.classId);
      const hit = CASES.some((c) => ['sg', 'pl'].some((n) => t[c.id][n].some((f) => isHit(c.id, n, f.form))));
      return { ...d, t, isHit, hit };
    });
  }

  function focusLine(e, focus) {
    const tables = tablesOf({ entry: e, matches: [] });
    const t = tables[0].t[focus.case];
    const parts = ['sg', 'pl'].filter((n) => !focus.number || focus.number === n).map((n) => h('span', {}, h('small', {}, `${NUMBER_NAME[n]} `), h('span.pali', {}, t[n].map((f) => f.form).join(' / '))));
    return h('p.vfocus', {}, h('strong', {}, CASE_BY_ID[focus.case].name), ': ', parts.flatMap((p, i) => (i ? [' · ', p] : [p])));
  }

  function detail(r) {
    const e = r.entry;
    const body = h('div.vdetail', {},
      h('div.vtop', {}, speakBtn(e.lemma, 20), h('p.muted', {}, (e.lessons.length ? e.lessons : [e.introduced].filter(Boolean)).map((n) => { const li = lessonInfo(n); return li ? h('a.lesson-link', { href: `#/lesson/${li.id}` }, `Lesson ${roman[n] || n}`) : `Lesson ${roman[n] || n} of the Primer (coming soon)`; })
        .flatMap((x, i) => (i ? [' · ', x] : [x])))),
      e.variants?.length ? h('p.small.muted', {}, 'Also written ', ...e.variants.flatMap((v, i) => [i ? ', ' : '', h('span.pali', {}, v)])) : null,
      e.root ? h('p.small.muted', {}, 'Root (in Sanskrit): ', h('span.pali', {}, e.root)) : null,
      e.note ? h('p.small.muted', {}, e.note) : null,
      declinable(e) ? nounTable(e, r) : e.pos === 'verb' ? verbTable(e, r)
        : null,
      examples(e));
    return body;
  }

  function nounTable(e, r, tables = tablesOf(r), { lemma = null, note = null } = {}) {
    let shown = tables.findIndex((x) => x.hit);                         // open the table of the form that was searched,
    if (shown < 0) shown = tables.findIndex((x) => x.gender === r.focus.gender);   // or the gender asked for ("sabba feminine")
    shown = Math.max(0, shown);
    const holder = h('div');
    const one = (x) => {
      const pron = PRONOUNS[e.lemma] && x.classId.startsWith('pron:') ? PRONOUNS[e.lemma] : null;
      const p = pron ? { like: e.lemma, lesson: pron.lesson, label: `${pron.label}, stem ${pron.stem}` } : PARADIGMS[x.classId];
      const model = pron || x.lemma.toLowerCase() === p.like.toLowerCase() ? 'the book’s model word' : `declined like ${p.like}`;
      const caption = pron ? `${e.lemma} — ${p.label} · written out in full, no vocative (Lesson ${roman[p.lesson]})`
        : lemma ? `${x.lemma} · declined like ${p.like} (Lesson ${roman[p.lesson] || p.lesson})` : `${x.lemma} — ${e.meaning[0]} · ${p.label}, ${model} (Lesson ${roman[p.lesson] || p.lesson})`;
      return h('div.tbl-wrap', {}, h('table.tbl.forms', {},
        h('caption', {}, caption),
        h('thead', {}, h('tr', {}, h('th', {}, 'Case'), h('th', {}, 'Singular'), h('th', {}, 'Plural'))),
        h('tbody', {}, CASES.filter((c) => x.t[c.id].sg.length || x.t[c.id].pl.length).map((c) => h('tr', { class: r.focus.case === c.id ? 'focus-row' : '' },
          h('td', {}, h('strong', {}, c.name), h('small', {}, c.job)),
          ...['sg', 'pl'].map((n) => h('td', {}, x.t[c.id][n].map((f, i) => h('span', { class: 'form' + (x.isHit(c.id, n, f.form) ? ' hit' : '') + (f.archaic ? ' archaic' : ''), title: f.archaic ? 'older form' : '' }, f.form, i < x.t[c.id][n].length - 1 ? ' / ' : '')))))))));
    };
    const paint = () => clear(holder).append(one(tables[shown]));
    const wrap = h('div', {});
    if (tables.length > 1) {
      const sameGender = (x) => tables.filter((y) => y.gender === x.gender).length > 1;
      const tabs = h('div.fchips.vgender', { role: 'tablist', 'aria-label': 'Gender' }, tables.map((x, i) => {
        const b = h('button.fchip', { type: 'button', role: 'tab', 'aria-selected': String(i === shown), 'aria-pressed': String(i === shown),
          onclick: () => { shown = i; [...tabs.children].forEach((c, j) => { c.setAttribute('aria-pressed', String(j === i)); c.setAttribute('aria-selected', String(j === i)); }); paint(); } },
        GENDER_NAME[x.gender][0].toUpperCase() + GENDER_NAME[x.gender].slice(1), sameGender(x) ? ` · ${x.lemma}` : '');
        return b;
      }));
      wrap.append(tabs);
      if (e.kind === 'pronoun') wrap.append(h('p.small.muted', {}, 'Used before a noun, it takes the noun’s gender, number and case, like an adjective (so puriso, sā itthī, taṃ phalaṃ).'));
      else if (e.pos === 'adj' || note) wrap.append(h('p.small.muted', {}, note || 'An adjective takes the gender, number and case of the noun it describes.'));
    }
    paint();
    wrap.append(holder);
    return wrap;
  }

  function verbTable(e, r, { causative = null } = {}) {
    const v = causative ? verbForms(causative) : verbForms(e.lemma, e.irregular || {}, { root: e.root });
    const allHits = r.matches.filter((m) => m.via === 'form' && (m.row.causative || null) === causative);
    const hits = allHits.filter((m) => m.row.kind === 'verb');
    const isHit = (verbForm, person, form) => hits.some((m) => m.row.verbForm === verbForm && (m.row.person || null) === (person || null) && m.row.form === form);
    const formList = (forms, verbForm, person) => (forms.length
      ? forms.map((f, i) => h('span', { class: 'form' + (isHit(verbForm, person, f) ? ' hit' : '') }, f, i < forms.length - 1 ? ' / ' : ''))
      : h('span.muted', {}, '—'));
    const tenses = TENSES.filter((t) => PERSONS.some((p) => v.finite[t.id][p].length));
    let shown = tenses.findIndex((t) => hits.some((m) => m.row.verbForm === t.id));
    if (shown < 0 && (!r.focus.causative || causative)) shown = tenses.findIndex((t) => t.id === r.focus.tense);   // "gacchati future"
    shown = Math.max(0, shown);
    const holder = h('div');
    const grid = (t) => {
      const person = (n) => (num) => `${n}${num === 'sg' ? 'sg' : 'pl'}`;
      return h('div.tbl-wrap', {}, h('table.tbl.forms', {},
        h('caption', {}, `${causative || e.lemma} — ${t.name} (${t.hint}) · Lesson ${roman[t.lesson] || t.lesson}`),
        h('thead', {}, h('tr', {}, h('th', {}, 'Person'), h('th', {}, 'Singular'), h('th', {}, 'Plural'))),
        h('tbody', {}, ['3', '2', '1'].map((n) => h('tr', { class: r.focus.person === n ? 'focus-row' : '' },
          h('td', {}, h('strong', {}, `${n === '3' ? '3rd' : n === '2' ? '2nd' : '1st'} person`), h('small', {}, `${PRONOUN[person(n)('sg')]} / ${PRONOUN[person(n)('pl')]}`)),
          ...['sg', 'pl'].map((num) => h('td', {}, formList(v.finite[t.id][person(n)(num)], t.id, person(n)(num)))))))));
    };
    const paint = () => clear(holder).append(grid(tenses[shown]));
    const wrap = h('div', {});
    if (tenses.length) {
      const tabs = h('div.fchips.vtense', { role: 'tablist', 'aria-label': 'Tense' }, tenses.map((t, i) => h('button.fchip', {
        type: 'button', role: 'tab', 'aria-selected': String(i === shown), 'aria-pressed': String(i === shown),
        class: lessonInfo(t.lesson) ? '' : 'soon', title: lessonInfo(t.lesson) ? `Lesson ${roman[t.lesson]}` : `Lesson ${roman[t.lesson]} of the Primer, coming soon`,
        onclick: () => { shown = i; [...tabs.children].forEach((c, j) => { c.setAttribute('aria-pressed', String(j === i)); c.setAttribute('aria-selected', String(j === i)); }); paint(); },
      }, t.name)));
      wrap.append(tabs, holder);
      paint();
    }
    if (v.class) wrap.append(h('p.small.muted', {}, `Conjugated like ${CONJUGATIONS[v.class].like} (${CONJUGATIONS[v.class].label}).`));

    // Participles and causatives open their own table below: a declension in three genders, or a conjugation.
    const more = h('div.vmore');
    const opened = { key: null };
    const open = (key, btn, build) => {
      wrap.querySelectorAll('.form-btn[aria-expanded="true"]').forEach((b) => b !== btn && b.setAttribute('aria-expanded', 'false'));
      const show = opened.key !== key;
      opened.key = show ? key : null;
      btn.setAttribute('aria-expanded', String(show));
      clear(more);
      if (show) more.append(build());
    };
    const ptcTables = (id, stem) => tablesOf(r, participleDeclensions(stem), allHits.filter((m) => m.row.kind === 'participle' && m.row.ptc === id && m.row.stem === stem));
    const buttons = (forms, kind) => (forms.length ? forms.map((f, i) => {
      const hit = kind === 'causative' ? r.matches.some((m) => m.via === 'form' && m.row.causative === f) : allHits.some((m) => m.row.stem === f && m.row.ptc === kind) || isHit(kind, null, f);
      const b = h('button.form-btn', { type: 'button', class: 'form-btn' + (hit ? ' hit' : ''), 'aria-expanded': 'false', title: kind === 'causative' ? 'Show its tenses' : 'Show it declined' }, f);
      const build = kind === 'causative'
        ? () => h('div', {}, h('p.small.muted', {}, h('strong.pali', {}, f), ` — the causative of ${e.lemma} (“${e.meaning[0]}”): to have it done, or make someone do it (Lesson ${roman[23]}). Conjugated like coreti.`), verbTable(e, r, { causative: f }))
        : () => nounTable(e, r, ptcTables(kind, f), { lemma: f, note: `A participle takes the gender, number and case of the noun it describes (Lesson ${roman[VERB_ROWS.find((x) => x.id === kind).lesson]}).` });
      b.addEventListener('click', () => open(`${kind}:${f}`, b, build));
      const asked = !causative && (kind === 'causative' ? r.focus.causative : r.focus.ptc === kind || (r.focus.ptc === 'any' && kind === 'pp'));
      if ((hit || asked) && !(opened.auto && opened.autoHit)) { opened.auto = () => open(`${kind}:${f}`, b, build); opened.autoHit = hit; }
      return [i ? ' / ' : '', b];
    }).flat() : h('span.muted', {}, '—'));
    const rows = VERB_ROWS.filter((vr) => !causative || vr.id !== 'causative');
    wrap.append(h('div.tbl-wrap', {}, h('table.tbl.forms', {}, h('caption', {}, causative ? `Other forms of ${causative}` : 'Other forms'),
      h('thead', {}, h('tr', {}, h('th', {}, 'Form'), h('th', {}, 'Pāli'))),
      h('tbody', {}, rows.map((vr) => h('tr', {}, h('td', {}, h('strong', {}, vr.label), h('small', {}, `${vr.hint} · Lesson ${roman[vr.lesson]}`)),
        h('td', {}, ['gerund', 'infinitive'].includes(vr.id) ? formList(v[vr.id], vr.id, null) : buttons(v[vr.id], vr.id))))))));
    wrap.append(more);
    opened.auto?.();                                   // open the participle or causative the search found
    return wrap;
  }

  function examples(e) {
    const forms = new Set((index.rowsById.get(e.id) || []).map((r) => stripMarks(r.form)));
    const hits = [];
    for (const s of corpus) {
      const tokens = s.tokens;
      if (tokens.some((t) => forms.has(t))) { hits.push(s); if (hits.length >= 3) break; }
    }
    if (!hits.length) return h('p.small.muted.noex', {}, 'No example sentence in the lessons yet.');
    return h('div.vex', {}, h('p.eyebrow.tight', {}, 'In the lessons'),
      hits.map((s) => h('a.vex-row', { href: `#/lesson/${s.lessonId}` }, h('span.vex-pali', { html: highlight(s.pali, forms) }), h('span.vex-en', {}, s.english), h('small', {}, `Lesson ${roman[s.lesson] || s.lesson}`))));
  }

  const page = h('div.page.vocab', {},
    h('header.vhead', {}, h('p.eyebrow', {}, 'Master glossary'), h('h1', {}, 'Expand your ', h('em', {}, 'Lexicon')),
      h('p.muted', {}, 'Every Pāli word in the course. Search a word, any inflected form of it, or its English meaning, and see all its grammatical forms and which lesson it comes from.')),
    h('div.vsearch', {}, h('div.vsearch-box', {}, icon('book', 20), input, clearBtn)),
    h('div.vfilters', {}, posChips,
      h('div.vfilter-row', {}, h('span.small.muted', {}, 'Highlight case:'), caseChips), lessonSel,
      h('p.vhint.small.muted', {}, 'Try: ', ...['narasmiṃ', 'gantvā', 'man', 'nara locative', 'kaññāyo', 'pitaraṃ', 'gamissati', 'ahosi', 'gatassa', 'bhojāpesi'].flatMap((x, i) => [i ? ' · ' : '', h('button.link', { type: 'button', onclick: () => { input.value = x; state.text = x; clearBtn.hidden = false; run(); } }, x)]))),
    summary, results, await alphabet());
  paintChips();
  run();
  return page;
}

// ───────── helpers ─────────
function buildCorpus(lessons) {
  const out = [];
  const strip = (s) => s.replace(/<[^>]+>/g, '');
  const tok = (s) => strip(s).split(/[^\p{L}]+/u).filter(Boolean).map(stripMarks);
  const add = (lesson, pali, english) => { if (pali && english) out.push({ lesson: lesson.number, lessonId: lesson.id, pali: strip(pali), english: strip(english), tokens: tok(pali) }); };
  for (const l of lessons) {
    for (const x of l.examples || []) add(l, x.pali, x.english);
    for (const s of l.sentences || []) add(l, s.dir === 'p2e' ? s.pali[0] : s.pali[0], s.english[0]);
    for (const ex of l.exercises || []) for (const it of ex.items) ex.kind === 'to_english' ? add(l, it.prompt, it.answer) : add(l, it.answer, it.prompt);
  }
  return out;
}

function highlight(pali, forms) {
  return pali.replace(/[\p{L}]+/gu, (w) => (forms.has(stripMarks(w)) ? `<mark>${w}</mark>` : w));
}

async function alphabet() {
  const data = await loadJson('content/alphabet.json').catch(() => null);
  if (!data) return h('div');
  return h('section.alphabet.card', {}, h('p.eyebrow', {}, 'Quick reference'), h('h2', {}, 'The Pāli alphabet'),
    data.groups.map((g) => h('div.agroup', {}, h('h4', {}, g.name), h('div.arow', {}, g.letters.map(([l, kind]) => h('div.acell', {}, h('span.pali', {}, l), h('small', {}, kind))))) ),
    h('p.muted.small', {}, data.note));
}
