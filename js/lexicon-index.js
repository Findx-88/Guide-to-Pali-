// The form index (about 150,000 forms) is built once, in slices, and kept while the app is open: the Vocabulary
// search and the lesson answer checker share it.
import { loadLexicon } from './store.js';
import { startIndex } from './engine/morph.js';

let cached = null;
/** The index of this lexicon (started now, or the one already being built). It can be used before it is `ready`. */
export const indexFor = (lexicon) => (cached?.lexicon === lexicon ? cached : (cached = startIndex(lexicon)));
/** Loads the lexicon and starts the index. */
export const lexiconIndex = () => loadLexicon().then(indexFor);
