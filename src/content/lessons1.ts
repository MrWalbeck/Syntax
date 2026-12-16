import type { Lesson } from './types';

// Unit 1: Foundations
export const LESSONS_1: Lesson[] = [
  {
    id: 'u1l1', unit: 1, unitTitle: 'Foundations',
    title: 'Parts of Speech', summary: 'Core word classes and how to recognize them.',
    minutes: 8, treeIds: ['t117', 't007', 't061'],
    sections: [
      { title: 'What are parts of speech?', body: [
        'A word has a class in a particular use. Its position, forms and neighbors help identify the class: compare the noun in “a walk” with the verb in “they walk”.',
        'Start with nouns, verbs, adjectives, adverbs, pronouns, prepositions, coordinators and determiners. Our tree notation distinguishes auxiliary verbs (Aux), numerals (Num), the negation marker not (Neg) and embedded clause markers (Comp).',
      ], examples: [{ sentence: 'The tired hiker finally reached the summit.', note: 'Determiner, adjective, noun, adverb, verb, determiner, noun.' }] },
      { title: 'Nouns', body: [
        'Nouns name people, places, things and ideas: teacher, Lahore, book, freedom. Most nouns can be pluralized (books) and can follow a determiner (the book).',
        'Proper nouns name specific people or places and are capitalized: Mary, Pakistan. Common nouns name classes of things rather than giving an individual name: city, singer, language.',
      ], examples: [{ sentence: 'The students read several novels.' }] },
      { title: 'Verbs', body: [
        'Verbs express actions, events and states: run, think, seem, become. Many verbs change form for tense (walk / walked), and some finite forms show agreement (she walks / they walk). Modal verbs such as can do not take an agreement ending.',
        'Auxiliary verbs such as be, have, do, will, can and must help the main verb. In a simple declarative, an auxiliary comes before the main verb: she is reading, they have left.',
      ], examples: [{ sentence: 'She is reading a novel.', note: 'is is the auxiliary; reading is the main verb.' }] },
      { title: 'Adjectives and adverbs', body: [
        'Adjectives describe nouns: a tall building, an interesting book. They can appear before a noun or after a linking verb: the building is tall.',
        'Adverbs describe verbs, adjectives or other adverbs: she sings beautifully, very tall, quite quickly. Many adverbs end in -ly, but not all: fast, well, very.',
      ], examples: [{ sentence: 'The very tall man entered quietly.' }] },
      { title: 'Pronouns, prepositions, conjunctions, determiners', body: [
        'A pronoun can form an NP on its own: she, him, it, they. Prepositions such as on, in and with often take an NP complement. Coordinators such as and, but and or join units of equal status.',
        'Determiners include the, a, this, my and some. Label cardinal numbers such as three Num in our trees. In “the three tickets”, the is Det and three is Num.',
      ], examples: [{ sentence: 'My brother and his friend bought three tickets.' }] },
      { title: 'Why word classes matter in syntax', body: [
        'Syntax trees label every word with its class and every group of words with the phrase it forms. If you cannot tell a noun from a verb, you cannot draw the tree.',
        'A useful test: try the word in a frame. Nouns fit "the ___ is here", verbs fit "they will ___", adjectives fit "a very ___ idea".',
      ] },
    ],
    practice: [
      { q: 'In "The old bridge collapsed", what class is "bridge"?', options: ['Verb', 'Noun', 'Adjective', 'Determiner'], answer: 1, explain: 'Bridge names a thing and follows the determiner "the", so it is a noun.' },
      { q: 'Which word is an auxiliary in "She will not come"?', options: ['she', 'will', 'not', 'come'], answer: 1, explain: '"Will" is a modal auxiliary helping the main verb "come". The separate label Neg marks "not" in our trees.' },
      { q: 'In "He runs very fast", what does "very" modify?', options: ['runs', 'fast', 'he', 'nothing'], answer: 1, explain: '"Very" is an adverb modifying another adverb, "fast".' },
    ],
  },
  {
    id: 'u1l2', unit: 1, unitTitle: 'Foundations',
    title: 'Phrases and Clauses', summary: 'Tell phrases and clauses apart and see how one can contain the other.',
    minutes: 8, treeIds: ['t046', 't073'],
    sections: [
      { title: 'From words to groups', body: [
        'A phrase is a unit built around a head. It can be one word or several. In the subject slot of "The old man slept", the whole NP can be replaced with "John" or "he".',
        'In the main phrase types introduced here, the head determines the category and what can combine with it. In "the old man", the head is the noun "man", so the group is a noun phrase (NP).',
      ], examples: [{ sentence: 'The old man slept.', note: '"The old man" is one NP: you can replace it with "he".' }] },
      { title: 'The main phrase types', body: [
        'Noun phrase (NP): the tall student. Verb phrase (VP): quickly ate the cake. Adjective phrase (AdjP): very proud. Adverb phrase (AdvP): quite slowly. Prepositional phrase (PP): under the bridge.',
        'The phrase is named after its head. If the head is a verb, the whole group is a VP; if the head is a preposition, it is a PP, and so on.',
      ], examples: [{ sentence: 'The tall student quickly ate the cake under the bridge.', note: 'NP + VP containing a PP.' }] },
      { title: 'What is a clause?', body: [
        'A clause is organized around a predicate. A finite clause usually has an overt subject and a finite verb: "she laughed". An imperative like "Wait!" and a nonfinite clause like "to leave" in "she hoped to leave" can have understood subjects.',
        'A phrase can contain a clause. "After the movie" is a PP with an NP inside. In this course, "after the movie ended" is a PP with a clause inside: "the movie" is that clause’s subject and "ended" its verb.',
      ], examples: [{ sentence: 'We left after the movie ended.', note: 'Two clauses: "we left" and "the movie ended".' }] },
      { title: 'Phrase vs clause: the quick test', body: [
        'Start by looking for a predicate and its subject. Then check the boundary: a subject inside a larger group may belong to an embedded clause rather than to the whole group.',
        '"Down the street" is a PP headed by "down". "The dog ran down the street" is a clause containing that PP.',
      ] },
      { title: 'Why the difference matters', body: [
        'Trees treat phrases and clauses differently. In course trees, S marks the clause core. A CP wraps many embedded clauses; selected adverbial clauses can appear inside a PP. NP, VP, PP, AdjP and AdvP are the other main phrase labels.',
        'Confusing them is the most common beginner mistake: calling "in the morning" a clause, or calling "she arrived" a phrase.',
      ] },
      { title: 'Key takeaways', body: [
        'Phrases have heads; clauses are built around predicates. A clause can be embedded in a phrase, and its subject can be understood rather than spoken.',
        'Substitution is your friend: replace a group with "it", "he" or "do so" to see whether it acts as one unit.',
      ] },
    ],
    practice: [
      { q: 'Which of these is a clause?', options: ['under the bed', 'the cat sleeps', 'very quickly', 'my best friend'], answer: 1, explain: 'Only "the cat sleeps" has a subject (the cat) and a verb (sleeps).' },
      { q: '"On the top shelf" is a...', options: ['noun phrase', 'verb phrase', 'prepositional phrase', 'clause'], answer: 2, explain: 'The group is headed by the preposition "on", whose complement is the NP "the top shelf".' },
      { q: 'What is the head of the NP "the three little pigs"?', options: ['the', 'three', 'little', 'pigs'], answer: 3, explain: 'The noun "pigs" is the head; the other words are its determiner and modifiers.' },
    ],
  },
  {
    id: 'u1l3', unit: 1, unitTitle: 'Foundations',
    title: 'Subject and Predicate', summary: 'Identify the subject and predicate in basic clauses and questions.',
    minutes: 7, treeIds: ['t002', 't009'],
    sections: [
      { title: 'Two parts of a basic declarative', body: [
        'A basic declarative has a subject and a predicate. The subject typically controls agreement on the finite verb. The predicate contains the verb and says something about the subject. “Who or what is it about?” can be a clue, but "it" in "it rained" is still the subject even though it does not refer to anything.',
        'In "The students arrived", the subject is "the students" and the predicate is "arrived". In a tree, the subject is the NP under S and the predicate is the VP under S.',
      ], examples: [{ sentence: '[The students] [arrived].', note: 'Subject NP, predicate VP.' }] },
      { title: 'Finding the subject', body: [
        'Ask "who or what?" before the verb. In "The tall girl won the race", who won? The tall girl. That whole NP is the subject.',
        'The subject also controls verb agreement: "the girl wins" but "the girls win". Use agreement to check your answer.',
      ] },
      { title: 'Simple vs complete subject', body: [
        'The complete subject is the whole noun phrase: "the three tired hikers". The simple subject is just the head noun: "hikers".',
        'In a basic declarative, the complete predicate is the whole VP. In traditional exercises the simple predicate is the verb or verb group, not its objects, complements or modifiers. In "They have finished the project", "finished" is the main verb and "have finished" is the verb group.',
      ] },
      { title: 'Subject, meaning and position', body: [
        'With many action verbs the active subject is the agent, but this is not a definition. A passive subject can denote the thing affected: "The ball was kicked" still has "the ball" as subject.',
        'In questions the subject may come after an auxiliary: "Did she call?" - "she" is still the subject.',
      ], examples: [{ sentence: 'Did she call you?', note: 'The subject "she" sits between the auxiliary and the main verb.' }] },
      { title: 'Imperatives: the hidden subject', body: [
        'Commands like "Sit down" have no visible subject. The understood subject is "you": (You) sit down.',
        'In syntax trees for this course, we analyze the spoken form and leave the understood subject out of the tree.',
      ] },
      { title: 'Key takeaways', body: [
        'For a simple canonical declarative with an overt NP subject, start with S -> NP VP. Questions, imperatives, coordination and subordination can need other structures.',
      ] },
    ],
    practice: [
      { q: 'What is the complete subject of "The hungry lions roared loudly"?', options: ['lions', 'The hungry lions', 'roared', 'roared loudly'], answer: 1, explain: 'The complete subject is the whole NP; "lions" alone is only the simple subject.' },
      { q: 'In "Has the train left?", the subject is...', options: ['has', 'the train', 'left', 'there is none'], answer: 1, explain: 'Questions move the auxiliary before the subject, but "the train" is still the subject NP.' },
      { q: 'The predicate of "My sister plays the flute" is...', options: ['My sister', 'plays', 'plays the flute', 'the flute'], answer: 2, explain: 'The predicate is the entire VP: verb plus everything it brings with it.' },
    ],
  },
  {
    id: 'u1l4', unit: 1, unitTitle: 'Foundations',
    title: 'Sentence Types', summary: 'Declarative, interrogative, imperative and exclamatory.',
    minutes: 6, treeIds: ['t093', 't094', 't109', 't110', 't111'],
    sections: [
      { title: 'Four types by purpose', body: [
        'English sentences come in four types by what they do. Declaratives state: "The shop is open." Interrogatives ask: "Is the shop open?" Imperatives command: "Open the shop." Exclamations exclaim: "What a big shop!"',
        'Each type has a typical word order. Learning the order tells you the type, and the type tells you where the pieces go in a tree.',
      ] },
      { title: 'Declarative sentences', body: [
        'A declarative is the form most often used for a statement. A period is common in writing, but punctuation does not by itself decide form. Its order is subject then predicate: "She is reading."',
        'Most of the sentences you will analyze are declaratives. They are the default pattern everything else is compared to.',
      ] },
      { title: 'Interrogative sentences', body: [
        'Yes-no questions move the auxiliary before the subject: "She is reading" becomes "Is she reading?" With an ordinary lexical verb and no auxiliary, insert a form of "do": "She reads" becomes "Does she read?" Copular be can invert on its own: "The shop is open" becomes "Is the shop open?"',
        'An object wh-question typically starts with a wh-phrase, then the auxiliary and subject: "What is she reading?" A subject wh-question does not need inversion: "Who called?"',
      ], examples: [{ sentence: 'Did she call you?', note: 'Auxiliary + subject + main verb.' }] },
      { title: 'Imperative sentences', body: [
        'Imperatives give commands and usually drop the subject: "Sit down", "Open the door". The verb is in its base form.',
        'The subject is understood as "you". Negatives use "do not": "Do not touch the wet paint."',
      ] },
      { title: 'Exclamatory sentences', body: [
        'Exclamations express strong feeling and often start with "what" or "how": "What a beautiful day!", "How quickly time flies!"',
        'A full exclamative typically keeps subject before verb after the opening phrase: "How quickly time flies!" Exclamation marks can also occur on other forms: "Stop!" is still an imperative.',
      ] },
      { title: 'Type vs function', body: [
        'Form and function usually match, but not always. "Can you pass the salt?" has interrogative form but works as a request. In this course we classify by form.',
        'The Sentence Analysis tool reports the form: declarative, interrogative, imperative or exclamatory.',
      ] },
    ],
    practice: [
      { q: '"Close the window." is...', options: ['declarative', 'interrogative', 'imperative', 'exclamatory'], answer: 2, explain: 'It gives a command with the base verb and an understood subject "you".' },
      { q: '"What a strange idea!" is...', options: ['declarative', 'interrogative', 'imperative', 'exclamatory'], answer: 3, explain: 'It expresses strong feeling with a "what" opening, the mark of an exclamation.' },
      { q: 'Which is an interrogative?', options: ['She is late.', 'Is she late?', 'Be late.', 'How late she is!'], answer: 1, explain: 'The auxiliary "is" has moved before the subject, forming a yes-no question.' },
    ],
  },
];
