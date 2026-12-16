import type { Lesson } from './types';

// Unit 3: Trees
export const LESSONS_3: Lesson[] = [
  {
    id: 'u3l1', unit: 3, unitTitle: 'Trees',
    title: 'Reading a Syntax Tree', summary: 'Nodes, branches, mothers, daughters and sisters.',
    minutes: 8, treeIds: ['t007', 't046'],
    sections: [
      { title: 'What a tree shows', body: [
        'A syntax tree is a map of a sentence. It shows which words group together, what each group is called, and which groups contain other groups.',
        'A complete sentence tree in this course has S as its root. A diagram of an individual phrase can start at that phrase’s label. Branching lines connect a node to the nodes it directly contains. Reading a tree top to bottom, you zoom from the whole sentence down to single words.',
      ] },
      { title: 'Node vocabulary', body: [
        'Every point in the tree is a node. A node directly above another is its mother; the node below is its daughter. Nodes sharing a mother are sisters.',
        'In "[S [NP ...] [VP ...]]", S is the mother of NP and VP, and NP and VP are sisters.',
      ], examples: [{ sentence: 'The cat chased the mouse.', note: 'S has two daughters: the subject NP and the predicate VP.' }] },
      { title: 'Preterminals and words', body: [
        'The lowest labeled nodes are preterminals: Det, N, V, Adj, Adv, P, Pron, Aux, Conj, Num, Neg, Comp. Each preterminal dominates exactly one word.',
        'Clause and phrase nodes (S, NP, VP, PP, AdjP, AdvP, CP) never dominate a bare word directly - they dominate other nodes.',
      ] },
      { title: 'Constituents', body: [
        'A constituent is any node together with everything under it. In "the cat sat on the mat", "on the mat" is a PP constituent, and "sat on the mat" is a VP constituent.',
        'A span is a constituent if one node dominates exactly those words, with no extra words. The whole sentence is a constituent under S. "Cat sat" crosses the NP and VP boundary and has no node of its own.',
      ] },
      { title: 'Dominance and containment', body: [
        'If you can walk down from node A to node B, A dominates B. The root S dominates every other node in the sentence tree. The NP "the cat" dominates Det and N.',
        'Dominance is how trees answer "what contains what". The Visualizer lets you tap any node to see exactly what it dominates.',
      ] },
      { title: 'Practice reading', body: [
        'Take "The cat sat on the mat". Top to bottom: S splits into NP and VP. The NP splits into Det "the" and N "cat". The VP splits into V "sat" and a PP, which splits into P "on" and its own NP "the mat".',
        'Say it aloud as bracket notation: [S [NP [Det the] [N cat]] [VP [V sat] [PP [P on] [NP [Det the] [N mat]]]]]. The Visualizer can show this labeled bracket view for any tree.',
      ] },
    ],
    practice: [
      { q: 'In the tree for "The cat sat", the NP and the VP are...', options: ['mother and daughter', 'sisters', 'unrelated', 'the same node'], answer: 1, explain: 'Both are daughters of S, so they are sisters.' },
      { q: 'Which of these is a preterminal label?', options: ['NP', 'VP', 'N', 'S'], answer: 2, explain: 'N is directly above a noun. NP and VP are phrase labels; S labels a clause. None of those three directly labels a word.' },
      { q: 'In "the cat sat on the mat", which group is a constituent?', options: ['cat sat', 'sat on', 'on the mat', 'the cat sat on'], answer: 2, explain: '"On the mat" sits under one PP node. The other strings cut across node boundaries.' },
    ],
  },
  {
    id: 'u3l2', unit: 3, unitTitle: 'Trees',
    title: 'Drawing a Tree Step by Step', summary: 'A reliable procedure from sentence to finished tree.',
    minutes: 9, treeIds: ['t015', 't104'],
    sections: [
      { title: 'Step 1: label every word', body: [
        'Start at the bottom. Give each word its class: determiner, noun, verb, adjective, adverb, preposition, pronoun, conjunction, number.',
        '"The young student read the difficult book" -> Det Adj N V Det Adj N. If you are unsure of a class, use the frame tests from Unit 1.',
      ] },
      { title: 'Step 2: build small phrases', body: [
        'Wrap adjectives into AdjPs and adverbs into AdvPs. Then attach them to their heads: AdjP + N becomes the core of an NP; add the determiner in front.',
        '"the young student" -> [NP [Det the] [AdjP [Adj young]] [N student]]. Do the same for "the difficult book".',
      ] },
      { title: 'Step 3: assemble the VP', body: [
        'The main verb heads the VP. Attach its object NP, then any complements it requires, then optional adverbs and PPs.',
        '"read the difficult book" -> [VP [V read] [NP [Det the] [AdjP [Adj difficult]] [N book]]].',
      ] },
      { title: 'Step 4: join subject and predicate', body: [
        'Apply S -> NP VP. The subject NP you built goes left, the VP goes right, and S is their mother.',
        'Check: every word is under a preterminal, every preterminal is inside a phrase, and every phrase connects up to S.',
      ], examples: [{ sentence: 'The young student read the difficult book.', note: 'S -> NP VP; VP -> V NP.' }] },
      { title: 'Step 5: verify with tests', body: [
        'Try a pronoun replacement for an NP and "do so" for a suitable action VP. A good replacement supports the grouping; use other tests too.',
        'Count your nodes against the sentence: every word exactly once, no word under two mothers.',
      ] },
      { title: 'Common errors to avoid', body: [
        'Do not put a bare word directly under a phrase node. In [NP [N cat]], NP has N as a daughter, and N directly dominates the word "cat".',
        'Do not cross branches: if the tree needs crossing lines, two of your groups overlap, and one of them is wrong.',
      ] },
    ],
    practice: [
      { q: 'What is the correct first step in drawing a tree?', options: ['draw S first', 'label each word with its class', 'write the bracket notation', 'find the subject'], answer: 1, explain: 'Work bottom-up: word classes first, then phrases, then the sentence node.' },
      { q: 'In "the young student", the AdjP "young" attaches...', options: ['directly under S', 'inside the NP before the noun', 'inside the VP', 'under the determiner'], answer: 1, explain: 'This attributive AdjP is inside the NP, between the determiner and the head noun.' },
      { q: 'Which is a sign that a tree is wrong?', options: ['every word under a preterminal', 'branches that cross', 'S at the top', 'NP and VP as sisters'], answer: 1, explain: 'Crossing branches mean overlapping constituents, which a well-formed tree never has.' },
    ],
  },
  {
    id: 'u3l3', unit: 3, unitTitle: 'Trees',
    title: 'Phrase Structure Rules', summary: 'Read common daughter patterns and see where they need extensions.',
    minutes: 8, treeIds: ['t021', 't032'],
    sections: [
      { title: 'Rules write trees', body: [
        'A phrase-structure rule states the category and order of a node’s immediate daughters. "S -> NP VP" describes the subject-before-predicate pattern of a simple declarative.',
        'The patterns below are a starter set. Questions, coordination, relative clauses and other constructions can need extra patterns.',
      ] },
      { title: 'The core rule set', body: [
        'S -> NP VP is the basic declarative pattern. Imperatives may use S -> VP; inversion changes the daughter order in questions.',
        'For simple NPs: NP -> (Det) (Num) AdjP* N (PP) (CP), or NP -> Pron. Compound nouns and coordinated NPs call for other patterns.',
        'Common VP daughters include V, any preceding Aux or Neg, and selected dependents such as NP, AdjP, PP or CP. An example with two objects is VP -> V NP NP. A verb can also take adjuncts. The verb and construction determine which daughters are possible.',
      ] },
      { title: 'The smaller phrases', body: [
        'PP -> P NP (or P S for adverbial clauses in our convention).',
        'AdjP -> (Adv) Adj. AdvP -> (Adv) Adv. Both allow one intensifier before the head.',
        'CP -> Comp S with an overt marker; CP -> S when an optional marker is absent. Comp labels a clause marker such as content-clause that. Our surface relative trees also use it for overt relative markers such as who; more detailed analyses distinguish relative pronouns and show gaps.',
      ] },
      { title: 'Parentheses and stars', body: [
        'Parentheses mean optional: NP -> (Det) N allows both "the cat" and "cats".',
        'A star means repeat any number of times, including zero: AdjP* allows "a cat", "a small cat" and "a small black cat".',
      ] },
      { title: 'Coordination rule', body: [
        'The common construction X -> X Conj X joins two units of the same category. Two NPs: "John and Mary". Two VPs: "washed the dishes and cleaned the kitchen". Two clauses: "it rained but we stayed dry".',
        'In these examples the coordinated elements have the same category. The course also shows some single-word coordination at word-label level: Adj Conj Adj in “poor but honest”, V Conj V in “sings and dances”. Equal function can matter too in a fuller grammar.',
      ], examples: [{ sentence: 'He washed the dishes and cleaned the kitchen.', note: 'VP Conj VP under one VP.' }] },
      { title: 'Using rules to check trees', body: [
        'Take any node in your tree and read off its daughters left to right. Compare the daughters with the pattern for that construction. A rule from this starter list may not cover the construction.',
        'Tree Builder checks your grouping and labels against a hand-written course tree for that exercise. A different textbook may use other levels or labels.',
      ] },
    ],
    practice: [
      { q: 'Which rule describes a simple declarative with an overt NP subject followed by its predicate VP?', options: ['NP -> Det N', 'S -> NP VP', 'VP -> V NP', 'PP -> P NP'], answer: 1, explain: 'For this basic pattern, S has the subject NP as its first daughter and the predicate VP as its second.' },
      { q: 'In "NP -> (Det) AdjP* N (PP)", the star means...', options: ['exactly one', 'zero or more', 'at least one', 'optional once'], answer: 1, explain: 'A star allows the item to repeat any number of times, including zero.' },
      { q: '"John and Mary" is generated by which pattern?', options: ['NP -> NP Conj NP', 'S -> NP VP', 'VP -> V NP', 'PP -> P NP'], answer: 0, explain: 'Coordination joins two of the same category: X -> X Conj X.' },
    ],
  },
  {
    id: 'u3l4', unit: 3, unitTitle: 'Trees',
    title: 'Structural Ambiguity', summary: 'When one sentence has two trees.',
    minutes: 8, treeIds: ['t115', 't116', 't059'],
    sections: [
      { title: 'One string, two structures', body: [
        'A sentence is structurally ambiguous when the same words support two different trees, one per meaning. The words are identical; the grouping differs.',
        'Classic case: "I saw the man with the telescope". Did I use the telescope to see (PP inside VP), or does the man have the telescope (PP inside NP)?',
      ], examples: [{ sentence: 'I saw the man with the telescope.', note: 'PP in the VP = instrument; PP in the NP = the man has it.' }] },
      { title: 'PP attachment ambiguity', body: [
        'PP attachment is a common source of structural ambiguity. A PP after "verb + NP" can attach to the verb or to the noun.',
        'In the ordinary placing sense, "put" needs a location complement in "She put the book on the shelf". Moving the PP inside the object NP would leave put without its destination.',
      ] },
      { title: 'Other famous ambiguities', body: [
        '"Flying planes can be dangerous" - does the subject refer to planes in flight, or to the activity of flying those planes? On the activity reading, "planes" is the object of "flying".',
        '"The chicken is ready to eat" - the chicken eats, or someone eats the chicken. This one involves a hidden subject, not just attachment.',
      ] },
      { title: 'Lexical vs structural ambiguity', body: [
        'Do not confuse the two. "Bank" (river or money) is lexical ambiguity: one word, two meanings, same tree.',
        'In structural ambiguity the syntactic analysis changes. Sometimes the same words keep their meanings; in other cases a word’s category or interpretation also differs. A tree shows structure, not which interpretation a speaker meant.',
      ] },
      { title: 'How to spot ambiguity', body: [
        'Paraphrase the sentence two ways. If both paraphrases are natural, draw the tree for each and find where they differ.',
        'For PP-attachment ambiguity, ask which constituent contains the PP: the object NP or the VP.',
      ] },
      { title: 'Why it matters', body: [
        'On the instrument reading, the PP is a daughter of VP: [VP [V saw] [NP [Det the] [N man]] [PP [P with] [NP [Det the] [N telescope]]]].',
        'On the possession reading, the PP is inside the object NP: [VP [V saw] [NP [Det the] [N man] [PP [P with] [NP [Det the] [N telescope]]]]]. Both complete sentence trees put this VP next to [NP [Pron I]] under S.',
      ] },
    ],
    practice: [
      { q: '"I saw the man with the telescope" is ambiguous because...', options: ['saw has two meanings', 'the PP can attach to the NP or the VP', 'man is ambiguous', 'it lacks a subject'], answer: 1, explain: 'The PP "with the telescope" can modify "man" (NP attachment) or "saw" (VP attachment).' },
      { q: 'Which example has a PP that can attach to either the verb phrase or the object noun phrase?', options: ['bank = river or money', 'bat = animal or club', 'We photographed the pilot with a drone.', 'lead = metal or guide'], answer: 2, explain: 'The drone can be the camera platform (VP attachment) or something the pilot had (NP attachment). The other choices give different meanings of single words.' },
      { q: 'The two trees for the telescope example differ in...', options: ['the words', 'the word meanings', 'the constituency of some phrase', 'the language'], answer: 2, explain: 'In this example, the disputed PP is inside the object NP on one reading and is a sister of that NP on the other.' },
    ],
  },
  {
    id: 'u3l5', unit: 3, unitTitle: 'Trees',
    title: 'Movement: Questions', summary: 'How auxiliaries and wh-words change position.',
    minutes: 7, treeIds: ['t093', 't095', 't109', 't110'],
    sections: [
      { title: 'Statement to question', body: [
        'Compare "She is reading" and "Is she reading?" The auxiliary goes from after the subject to before it. This is subject-auxiliary inversion. Copular be also inverts without do. In t094 our surface label Aux marks inverted finite be; It is still the copular predicate’s verb, and there is no separate main-verb node. Non-fronted linking be is labeled V.',
        'In our simplified trees we draw the question in its spoken order: Aux first, then the subject NP, then the VP.',
      ], examples: [{ sentence: 'Will they come tomorrow?', note: 'Aux will has moved in front of the subject "they".' }] },
      { title: 'Do-support', body: [
        'With an ordinary lexical verb and no invertible auxiliary, English inserts "do": "She reads" -> "Does she read?" The main verb goes back to its base form.',
        'Ordinary present-day sentence negation also uses do with ordinary lexical verbs: "She does not read".',
      ] },
      { title: 'Wh-movement', body: [
        'An object wh-question puts the question phrase at the front: "You saw what?" becomes "What did you see?" The wh-phrase leaves a gap in its original position.',
        'In "What did you see?", "what" is still the object of "see". Compare a subject question, "Who called?": "who" is already in the subject slot, and there is no inversion or do-support.',
      ] },
      { title: 'Why movement matters for trees', body: [
        'Movement explains why the verb stays in base form after "did" ("did" carries past tense), and why questions can have gaps.',
        'Some syntactic theories show the gap with a trace. The course trees show the overt words in surface order and leave the gap unprinted.',
      ] },
      { title: 'Yes-no vs wh-questions in the app', body: [
        'A first word is only a clue. "When it rains, we stay inside" begins with when but is a declarative with a fronted dependent clause. In questions, compare a polar question ("Did they leave?") with a wh-question ("When did they leave?").',
        'Try "Has the train left?" and "Did she call you?" in the Visualizer to see the auxiliary-first order.',
      ] },
      { title: 'Key takeaways', body: [
        'Inversion is typical in main-clause yes/no and object wh-questions, not subject wh-questions. Check what role the wh-phrase fills. Do not assume every question has an inverted auxiliary.',
      ] },
    ],
    practice: [
      { q: '"Does she read?" shows...', options: ['wh-movement', 'do-support with inversion', 'no movement', 'passive voice'], answer: 1, explain: 'The statement "she reads" has no auxiliary, so "does" is inserted and moved before the subject.' },
      { q: 'In "What did you see?", "what" is...', options: ['the subject', 'the moved object of "see"', 'an adverb', 'an auxiliary'], answer: 1, explain: 'The wh-phrase moved to the front from object position; it is still understood as the object of "see".' },
      { q: 'Which sentence requires do-support to form a question?', options: ['She is reading.', 'She can read.', 'She reads.', 'She has read.'], answer: 2, explain: 'Only "she reads" lacks an auxiliary, so the question needs "does".' },
    ],
  },
];
