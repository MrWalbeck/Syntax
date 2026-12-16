import { ALL_EXAMPLE_TREES } from '../src/content/examples';
import { parseBracket, validateTree, sentenceOf } from '../src/lib/tree';
let bad = 0;
for (const t of ALL_EXAMPLE_TREES) {
  try {
    const n = parseBracket(t.bracket);
    const errs = validateTree(n);
    const sent = sentenceOf(n);
    if (errs.length) { console.log(t.id, 'VALIDATE:', errs.join('; ')); bad++; }
    if (sent.toLowerCase() !== t.sentence.toLowerCase()) { console.log(t.id, 'SENTENCE MISMATCH:', sent, '!=', t.sentence); bad++; }
  } catch (e) { console.log(t.id, 'PARSE FAIL:', (e as Error).message); bad++; }
}
const ids = new Set(ALL_EXAMPLE_TREES.map(t => t.id));
if (ids.size !== ALL_EXAMPLE_TREES.length) console.log('DUPLICATE IDS');
console.log(`checked ${ALL_EXAMPLE_TREES.length} trees, ${bad} problems`);
