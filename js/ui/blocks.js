// Renders lesson/recap content blocks. Content HTML is authored by the site owner in /content (trusted).
//   heading · prose · callout · rule · table · html · list · mistakes · pairs
//   paradigm · conjugation: tables drawn by the grammar engine (js/engine/tables.js), filled once the lexicon loads
import { h } from '../dom.js';
import { icon } from './icons.js';
import { speakPali, canSpeak } from '../engine/audio.js';
import { paradigmTable, conjugationTable } from '../engine/tables.js';
import { loadLexicon } from '../store.js';

export const speakBtn = (text, size = 18) => canSpeak()
  ? h('button.speak', { type: 'button', 'aria-label': 'Hear pronunciation', onclick: (e) => { e.stopPropagation(); speakPali(text); } }, icon('speaker', size))
  : null;

export function renderBlock(b) {
  switch (b.type) {
    case 'heading':
      return h('div.blk.heading', {}, b.eyebrow ? h('p.eyebrow', {}, b.eyebrow) : null, h(b.level === 3 ? 'h3' : 'h2', { html: b.html }));
    case 'prose':
      return h('p.blk.prose', { html: b.html });
    case 'callout':
      return h('div.blk.callout', {}, icon('sparkle', 20), h('p', { html: b.html }));
    case 'rule':
      return h('div.blk.rule', {}, h('p.rule-title', { html: b.title }), b.formulas.map((f) => h('p.rule-formula', { html: f })));
    case 'table':
      return tableBlock(b);
    case 'paradigm':
    case 'conjugation':
      return engineTable(b);
    case 'list':
      return h('ul.blk.list', {}, b.items.map((i) => h('li', { html: i })));
    case 'mistakes':
      return h('div.blk.mistakes', {}, b.items.map((m) => h('div.mistake', {},
        h('div.m-bad', {}, icon('x', 16), h('span', { html: m.wrong })),
        h('div.m-good', {}, icon('check', 16), h('span', { html: m.right })),
        m.why ? h('p.m-why', { html: m.why }) : null)));
    case 'pairs':        // Pāli ⇄ English rows, e.g. sentence patterns / examples
      return h('div.blk.pairs', {}, b.items.map((p) => h('div.pair', {}, h('div.pair-pali', {}, h('span.pali', { html: p.pali }), speakBtn(p.pali.replace(/<[^>]+>/g, ''))), h('div.pair-en', { html: p.english }))));
    case 'html':
    default:
      return h('div.blk', { html: b.html });
  }
}

function tableBlock(b) {
  return h('div.blk.tbl-wrap', {}, h('table.tbl', {},
    b.caption ? h('caption', { html: b.caption }) : null,
    h('thead', {}, h('tr', {}, b.head.map((c) => h('th', { html: c })))),
    h('tbody', {}, b.rows.map((r) => h('tr', {}, r.map((c) => h('td', { html: c })))))));
}

/** A placeholder the size of a short table, replaced by the engine's table when the lexicon has loaded. */
function engineTable(b) {
  const build = b.type === 'paradigm' ? paradigmTable : conjugationTable;
  const slot = h('div.blk.tbl-wrap.loading', { 'aria-busy': 'true' }, h('p.muted.small', {}, `Drawing the table of ${b.word}…`));
  loadLexicon().then((lexicon) => {
    const t = build(lexicon, b);
    slot.replaceWith(t ? tableBlock(t) : h('p.blk.muted.small', {}, `No table for ${b.word}.`));
    if (!t) console.warn('lesson block: the engine has no table for', b);
  });
  return slot;
}

export const renderBlocks = (blocks) => blocks.map(renderBlock);
