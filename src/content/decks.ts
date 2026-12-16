import { GLOSSARY } from './glossary';
import { LESSONS } from './lessons';
import { ALL_EXAMPLE_TREES } from './examples';
import { labelNames } from './questions';
import type { CardData } from '../store/data';
const rules = [
 ['S → NP VP','Basic declarative: subject NP before predicate VP.'],
 ['PP → P NP','The preposition is followed by its NP complement.'],
 ['AdjP → (Adv) Adj','An optional degree adverb may modify the adjective head.'],
 ['AdvP → (Adv) Adv','An adverb phrase can include a second adverb before its head.'],
 ['SVOO','Subject, verb, indirect object, direct object.'],
 ['CP → Comp S','The simplified pattern for CP with an overt marker.'],
] as const;
export const builtInDecks = {
 Terms:GLOSSARY.map(x=>({id:`term-${x.term}`,front:x.term,back:x.definition})),
 Labels:Object.entries(labelNames).map(([id,back])=>({id:`label-${id}`,front:id,back})),
 Rules:rules.map(([front,back],i)=>({id:`rule-${i}`,front,back})),
 Examples:ALL_EXAMPLE_TREES.map(t=>({id:`example-${t.id}`,front:t.sentence,back:t.bracket})),
} satisfies Record<string,CardData[]>;
export const builtInFlashcardCount = Object.values(builtInDecks).reduce((total, cards)=>total+cards.length,0);
export const bookmarkedCards = (bookmarks:string[]) => LESSONS.filter(l=>bookmarks.includes(l.id)).map(l=>({id:`bookmark-${l.id}`,front:l.title,back:l.summary}));
