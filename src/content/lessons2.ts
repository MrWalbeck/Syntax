import type { Lesson } from './types';

// Unit 2: Phrase structure
export const LESSONS_2: Lesson[] = [
  {
    id: 'u2l1', unit: 2, unitTitle: 'Phrase structure',
    title: 'The Noun Phrase', summary: 'Determiners, modifiers and the head noun.',
    minutes: 8, treeIds: ['t015', 't061', 't056'],
    sections: [
      { title: 'Anatomy of an NP', body: [
        'A noun phrase is built around a head noun. Before the noun you can have a determiner (the, a, my), a numeral if needed, and one or more adjective phrases: "the three tired hikers".',
        'After the noun you can add prepositional phrases and relative clauses: "the book on the desk", "the man who called".',
      ], examples: [{ sentence: 'The letter from her friend arrived.', note: 'PP "from her friend" modifies "letter" inside the NP.' }] },
      { title: 'Determiners', body: [
        'In the simple NPs here, an article (the, a, an), a possessive (my, his, their), a demonstrative (this, those) or a quantifier such as many can fill the determiner slot. Label cardinal numerals such as two Num.',
        'Central determiners usually do not stack: we say "the book" or "my book", not "the my book". A numeral can follow a determiner: "the three books".',
      ] },
      { title: 'Pre-head modifiers', body: [
        'Adjective phrases sit between the determiner and the noun: "a very tall man". Each adjective phrase can itself contain an adverb: "very tall".',
        'Nouns can also modify nouns: "ice cream", "the school bus". In trees, each modifier gets its own node.',
      ], examples: [{ sentence: 'A small black cat followed me.', note: 'Two separate AdjP nodes before the head noun.' }] },
      { title: 'Post-head modifiers', body: [
        'A PP can follow the head noun as a modifier ("the man with the hat") or as a selected complement ("a student of linguistics"). Both fit inside the NP.',
        'Relative clauses also follow the noun: "the book that I read". These are CP nodes attached inside the NP.',
      ] },
      { title: 'Pronouns are complete NPs', body: [
        'A pronoun stands in for a whole noun phrase, so "she" or "it" is a full NP by itself. In a tree, the NP node directly dominates the pronoun.',
        'Ordinary personal pronouns normally stand alone in these examples: "she" replaces "the tall student", not just "student".',
      ], examples: [{ sentence: 'She smiled.', note: 'NP contains only the pronoun.' }] },
      { title: 'NP tests', body: [
        'Replacement: a real NP can be replaced by a pronoun. "The old man with the stick" -> "he".',
        'Movement: NPs move as units. "The book on the desk, I really like." The whole group travels together.',
      ] },
    ],
    practice: [
      { q: 'In "the three tired hikers", what is the head of the NP?', options: ['the', 'three', 'tired', 'hikers'], answer: 3, explain: 'The noun "hikers" is the head; "the" is Det, "three" is Num and "tired" heads an AdjP.' },
      { q: 'Which can replace the whole NP "the letter from her friend"?', options: ['it', 'from', 'the', 'letter'], answer: 0, explain: 'The whole NP, including its PP modifier, is replaced by a single pronoun.' },
      { q: 'In "a student of linguistics", the PP "of linguistics" is...', options: ['outside the NP', 'a selected PP inside the NP', 'the predicate', 'an adverb phrase'], answer: 1, explain: 'The PP follows the head noun inside the NP and names the field of study selected by "student".' },
    ],
  },
  {
    id: 'u2l2', unit: 2, unitTitle: 'Phrase structure',
    title: 'The Verb Phrase', summary: 'Main verbs, auxiliaries and what verbs bring along.',
    minutes: 8, treeIds: ['t035', 't021', 't047'],
    sections: [
      { title: 'The heart of the predicate', body: [
        'The verb phrase is the predicate of the clause. Its head is the main verb, and it can contain auxiliaries, objects, complements and adverb modifiers.',
        '"She is reading a novel" has the VP "is reading a novel": auxiliary is, main verb reading, object NP a novel.',
      ] },
      { title: 'Auxiliaries', body: [
        'Auxiliaries come before the main verb. Modals such as will, can, should and must are auxiliaries. Be, have and do can also be main verbs: "is tired", "has a bike", "does the dishes".',
        'Negation with "not" sits after the first auxiliary: "she will not come", "he does not like coffee". In our trees, Aux and Neg are separate nodes inside the VP.',
      ], examples: [{ sentence: 'He does not like coffee.', note: 'Aux "does", Neg "not", main verb "like".' }] },
      { title: 'Objects and complements', body: [
        'Transitive verbs take an object NP: "read the book". Ditransitive verbs take two: "gave him a book" (indirect then direct object).',
        'Linking verbs (be, seem, become, taste) take a complement instead: an AdjP ("seem happy"), an NP ("became a teacher") or a PP ("is on the table").',
      ], examples: [{ sentence: 'The company offered her a job.', note: 'Two object NPs after the ditransitive verb.' }] },
      { title: 'Adverbs and PPs inside the VP', body: [
        'Adverb phrases modify the verb and usually appear at the edge of the VP: "slept peacefully", "will call you tomorrow".',
        'A PP dependent of a verb may be selected ("relies on his friends") or freely added ("played in the garden"). We attach both inside VP. The worked trees treat sentence-level adverbial clauses differently, as dependents of S.',
      ] },
      { title: 'Verb phrase tests', body: [
        'Replacement: a VP can be replaced by "do so" or "did too". "She read the book, and he did so too."',
        'This test works best with action verbs. A bad substitution with a stative verb is not enough to rule out a VP.',
      ] },
      { title: 'Common mistakes', body: [
        'Do not attach the subject NP inside the VP: the subject is a sister of the VP under S.',
        'Do not split a ditransitive verb phrase into two VPs. Both objects belong to the same VP: gave + him + a book.',
      ] },
    ],
    practice: [
      { q: 'In "She gave him a book", how many object NPs does the VP contain?', options: ['none', 'one', 'two', 'three'], answer: 2, explain: '"Gave" is ditransitive: "him" is the indirect object and "a book" the direct object.' },
      { q: 'Which word is the main verb in "They have finished the project"?', options: ['have', 'finished', 'project', 'they'], answer: 1, explain: '"Have" is the auxiliary; "finished" is the main verb.' },
      { q: 'In "The soup tastes delicious", "delicious" is...', options: ['an object', 'a subject complement (AdjP)', 'an adverb', 'a determiner'], answer: 1, explain: 'After the linking verb "tastes", the AdjP describes the subject, so it is a complement.' },
    ],
  },
  {
    id: 'u2l3', unit: 2, unitTitle: 'Phrase structure',
    title: 'Adjective and Adverb Phrases', summary: 'Small phrases that add description.',
    minutes: 7, treeIds: ['t062', 't064', 't066'],
    sections: [
      { title: 'The AdjP', body: [
        'An adjective phrase is built around an adjective. It can be a bare adjective ("happy") or include an intensifying adverb before it ("very happy", "extremely intelligent").',
        'AdjPs appear in two places: before a noun inside an NP ("a very tall man") and after linking verbs ("she is extremely intelligent").',
      ], examples: [{ sentence: 'The very tall man entered.', note: 'AdjP "very tall" between Det and N.' }] },
      { title: 'The AdvP', body: [
        'An adverb phrase is built around an adverb, optionally with its own modifier: "fast", "very fast", "incredibly fast".',
        'An AdvP can modify a VP, as "incredibly fast" does in "runs incredibly fast". Inside an AdjP or AdvP, the simple degree modifier is labeled Adv in this course: "very tall", "very quickly".',
      ] },
      { title: 'Intensifiers', body: [
        'Words like very, quite, rather, extremely and incredibly are intensifier adverbs. In the patterns here they modify an adjective or another adverb: "very cold", "rather slowly".',
        'In a tree, the intensifier is an Adv node inside the AdjP or AdvP it modifies: [AdjP [Adv very] [Adj tall]].',
      ] },
      { title: 'Position tells the role', body: [
        'Before a noun, a descriptive word is an adjective: "the old tree". After a verb of action, a word telling how is an adverb: "the tree fell slowly".',
        'Watch out for "fast", "hard" and "early": they can be adjectives or adverbs depending on position.',
      ], examples: [{ sentence: 'He works hard.', note: '"hard" after the verb is an adverb.' }] },
      { title: 'Multiple modifiers', body: [
        'A noun can take several adjective phrases: "a small black cat". Each adjective gets its own AdjP node in the tree, side by side before the noun.',
        'Adjective order in English is conventional: opinion before size before color ("a nice small black cat" sounds better than "a black small nice cat").',
      ] },
      { title: 'Key takeaways', body: [
        'AdjP = (optional intensifier) + adjective. AdvP = (optional intensifier) + adverb. Both are small, single-head phrases that add description to bigger phrases.',
      ] },
    ],
    practice: [
      { q: 'In "She is extremely intelligent", what kind of phrase is "extremely intelligent"?', options: ['AdvP', 'AdjP', 'NP', 'VP'], answer: 1, explain: 'The head is the adjective "intelligent"; "extremely" is an intensifier inside the AdjP.' },
      { q: 'In "He runs very fast", what does the AdvP "very fast" modify?', options: ['he', 'runs', 'very', 'nothing'], answer: 1, explain: 'The AdvP tells how he runs, so it modifies the verb inside the VP.' },
      { q: 'Which sentence contains two separate AdjP nodes before the noun?', options: ['The very tall man entered.', 'A small black cat followed me.', 'She is extremely intelligent.', 'He runs fast.'], answer: 1, explain: '"Small" and "black" are separate adjectives, each forming its own AdjP before "cat".' },
    ],
  },
  {
    id: 'u2l4', unit: 2, unitTitle: 'Phrase structure',
    title: 'The Prepositional Phrase', summary: 'P plus NP, and where PPs attach.',
    minutes: 7, treeIds: ['t046', 't054', 't059'],
    sections: [
      { title: 'Structure of a PP', body: [
        'A common PP has a preposition and an NP complement: [PP [P on] [NP [Det the] [N mat]]]. That NP is also called the object of the preposition.',
        'Common prepositions: on, in, at, to, from, with, of, for, about, over, under, by, before, after.',
      ], examples: [{ sentence: 'The cat sat on the mat.', note: 'PP "on the mat" = P "on" + NP "the mat".' }] },
      { title: 'PPs inside noun phrases', body: [
        'A PP can modify a noun and live inside the NP: "the book on the desk", "the man with the hat", "a student of linguistics".',
        'Check whether the PP helps pick out the noun’s referent, or specifies content selected by the noun. "The book on the desk" - which book? The one on the desk.',
      ] },
      { title: 'PPs inside verb phrases', body: [
        'A PP can complete the verb ("relies on his friends", "listened to the teacher") or add where/when information ("played in the garden", "arrived in the morning").',
        'When these PPs depend on the verb, they attach inside the VP. The next lesson distinguishes selected complements from freely added adjuncts.',
      ], examples: [{ sentence: 'He relies on his friends.', note: 'Rely selects an on-PP to name what he depends on.' }] },
      { title: 'PPs of time and place', body: [
        'Time and place PPs are usually optional extras: "she arrived in the morning", "we met at the library".',
        'Some linking verbs require a place phrase: "the keys are on the table". Here the PP is the complement of "are".',
      ] },
      { title: 'Clause-taking P in the course notation', body: [
        'Words like because, when, if and although can introduce whole clauses: "she left because she was tired".',
        'In our simplified convention, a clause introduced by one of these words sits inside a PP node: [PP [P because] [S ...]]. The PP is attached at S level in the course examples. Other grammars may use a subordinator or CP label for this construction.',
      ], examples: [{ sentence: 'She left because she was tired.', note: 'PP dominates P + a full clause S.' }] },
      { title: 'Key takeaways', body: [
        'PP = P + NP (or, in our convention, P + clause for adverbial clauses). PPs modify nouns inside NPs and verbs inside VPs. Position in the tree shows what the PP belongs to.',
      ] },
    ],
    practice: [
      { q: 'In "The book on the desk is mine", where does the PP attach?', options: ['inside the VP', 'inside the NP', 'directly under S', 'inside another PP'], answer: 1, explain: '"On the desk" tells which book, so it modifies the noun inside the subject NP.' },
      { q: 'What is the object of the preposition in "She talked about the movie"?', options: ['about', 'the', 'the movie', 'talked'], answer: 2, explain: 'The NP "the movie" follows the preposition "about" and is its object.' },
      { q: 'In our convention, "because she was tired" is drawn as...', options: ['a VP', 'a PP containing a clause', 'an NP', 'two sentences'], answer: 1, explain: 'The PP has two daughters: the word label P for "because", and S for "she was tired". P does not dominate S.' },
    ],
  },
  {
    id: 'u2l5', unit: 2, unitTitle: 'Phrase structure',
    title: 'Complements and Adjuncts', summary: 'Distinguish selected dependents from freely added modifiers.',
    minutes: 7, treeIds: ['t054', 't118', 't052'],
    sections: [
      { title: 'Two kinds of dependents', body: [
        'Everything a head brings with it is a dependent, but dependents come in two flavors. A complement is selected by the head; it can be required or optional. An adjunct can be freely added when its meaning fits.',
        '"She put the book on the shelf": both "the book" and "on the shelf" are complements - remove either and the sentence breaks. "She read in the garden": "in the garden" is an adjunct - the sentence works without it.',
      ], examples: [{ sentence: 'She put the book on the shelf.', note: '"*She put the book" is incomplete: the PP is a complement.' }] },
      { title: 'The removal test', body: [
        'Try removing the phrase while keeping the same sense of the head. If what remains is unacceptable or requires another sense, the phrase is probably selected. If removal works, use additional evidence: some selected complements can be left out.',
        'In "He relies on his friends", rely selects an on-PP naming what he depends on. In "He slept on the floor", a where-phrase is freely added; "He slept" has the same sense without it.',
      ] },
      { title: 'Selection: verbs choose their complements', body: [
        'On the listening-target reading, "listen to the teacher" uses a selected to-PP. "They listened" can omit the target. "They listened in the library" adds a place adjunct, not a target.',
        'Do not generalize to all uses of a verb. "Look at the painting" and "look for a painting" use different selected PPs in different senses of look.',
      ], examples: [{ sentence: 'The students listened to the teacher.', note: '"listen to" is a fixed selection.' }] },
      { title: 'Complements and adjuncts inside NPs', body: [
        'Nouns show the same split. "A student of linguistics": the PP is a complement - "student" selects "of". "A student with red hair": the PP is an adjunct.',
        'Both PPs can be omitted. Ask whether the PP fills a slot tied to the meaning of the noun (field of study), or simply adds a description (hair color).',
      ] },
      { title: 'Why the distinction matters for trees', body: [
        'Many analyses group a complement more closely with its head than an adjunct. Our flat trees may show both as daughters of the same phrase. Complement before adjunct is common in the basic examples, not a universal rule.',
        'Word order reflects this: "the student of linguistics with red hair" is natural; "*the student with red hair of linguistics" is not.',
      ] },
      { title: 'Key takeaways', body: [
        'Complement: selected by the head, even when left implicit. Adjunct: a freely added dependent. Use selection, meaning and removal together.',
      ] },
    ],
    practice: [
      { q: 'In "She read the letter in the garden", "in the garden" is...', options: ['a complement', 'an adjunct', 'the subject', 'the object'], answer: 1, explain: '"In the garden" adds the place of the reading. Read does not select this location, and it can be omitted without changing the verb’s sense.' },
      { q: 'In "He relies on his friends", "on his friends" is...', options: ['an adjunct', 'a complement', 'a subject', 'an adverb'], answer: 1, explain: 'Rely in this sense selects an on-PP naming the person or thing depended on.' },
      { q: 'Which sentence contains a PP complement of the verb?', options: ['We met at the library.', 'She arrived in the morning.', 'He relies on his friends.', 'They played in the garden.'], answer: 2, explain: 'Only the on-PP is selected by its verb. The library, morning and garden PPs freely add place or time.' },
    ],
  },
];
