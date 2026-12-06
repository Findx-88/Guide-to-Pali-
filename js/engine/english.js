// A small English lemmatiser for the meaning search: "went", "gone", "going" and "goes" all lead to "go", so searching
// any of them finds gacchati ("goes"). It does not need to be exact: it returns every base a word could come from,
// and two words match when they share one. Irregular verbs are those used in the dictionary's meanings.

const IRREGULAR = {
  go: 'goes went gone going', do: 'does did done doing', be: 'is am are was were been being', have: 'has had having',
  become: 'became', begin: 'began begun', bind: 'bound', bite: 'bit bitten', break: 'broke broken', bring: 'brought',
  build: 'built', buy: 'bought', come: 'came', dig: 'dug', drink: 'drank drunk', drive: 'drove driven', dwell: 'dwelt dwelled',
  eat: 'ate eaten', fall: 'fell fallen', feel: 'felt', fly: 'flew flown flies', get: 'got gotten', give: 'gave given',
  hear: 'heard', hide: 'hid hidden', hit: 'hit', keep: 'kept', know: 'knew known', lead: 'led', learn: 'learnt learned',
  leave: 'left', light: 'lit lighted', make: 'made', put: 'put', rise: 'rose risen', run: 'ran', see: 'saw seen',
  seek: 'sought', sell: 'sold', send: 'sent', set: 'set', sew: 'sewn sewed', shoot: 'shot', shut: 'shut', sing: 'sang sung',
  sit: 'sat', sleep: 'slept', sow: 'sown sowed', speak: 'spoke spoken', spend: 'spent', spoil: 'spoilt spoiled',
  spread: 'spread', stand: 'stood', steal: 'stole stolen', sting: 'stung', strike: 'struck stricken', sweep: 'swept',
  take: 'took taken', teach: 'taught', think: 'thought', throw: 'threw thrown', understand: 'understood', weep: 'wept',
  win: 'won', write: 'wrote written', cut: 'cut', can: 'could', die: 'died dying', lie: 'lay lain lying', tie: 'tied tying',
  say: 'said', tell: 'told', find: 'found', catch: 'caught', fight: 'fought', grow: 'grew grown', lose: 'lost', meet: 'met',
  wear: 'wore worn', shine: 'shone', hold: 'held', draw: 'drew drawn', swim: 'swam swum', fear: 'feared',
};
const BASE_OF = new Map();
for (const [base, forms] of Object.entries(IRREGULAR)) for (const f of forms.split(' ')) BASE_OF.set(f, [...(BASE_OF.get(f) || []), base]);

const VOWEL = /[aeiouy]/;
/** Every base an English word could come from, the word itself included: cooked → cook, cooke; makes → make, mak. */
export function englishBases(word) {
  const w = word.toLowerCase();
  const out = new Set([w, ...(BASE_OF.get(w) || [])]);
  const add = (b) => { if (b.length >= 3 && VOWEL.test(b)) out.add(b); };
  const undouble = (b) => (/([bcdfgklmnprstvz])\1$/.test(b) ? b.slice(0, -1) : null);
  if (w.endsWith('ies')) add(`${w.slice(0, -3)}y`);
  else if (w.endsWith('es')) { add(w.slice(0, -2)); add(w.slice(0, -1)); }
  else if (w.endsWith('s') && !w.endsWith('ss')) add(w.slice(0, -1));
  if (w.endsWith('ied')) add(`${w.slice(0, -3)}y`);
  else if (w.endsWith('ed')) { const b = w.slice(0, -2); add(b); add(`${b}e`); add(undouble(b) || ''); }
  if (w.endsWith('ing')) { const b = w.slice(0, -3); add(b); add(`${b}e`); add(undouble(b) || ''); }
  return out;
}

/** The words of a meaning: "approaches, goes near" → ['approaches', 'goes', 'near']. */
export const meaningWords = (m) => m.toLowerCase().split(/[^a-z]+/).filter((w) => w.length > 1);
