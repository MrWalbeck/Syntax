import type { GlossaryTerm } from './types';
const entries = `
Adjunct|An optional dependent that adds information such as time, place or manner.|We met after lunch.|Complement;Modifier
Adjective|A word class that includes words that modify nouns or act as predicative complements.|The road is narrow.|Adjective phrase;Predicative complement
Adjective phrase|A phrase headed by an adjective.|Extremely narrow.|Adjective;Head
Adverb|A word class that includes words modifying verbs, adjectives, adverbs or clauses.|We left early.|Adverb phrase;Adjunct
Adverb phrase|A phrase headed by an adverb.|Quite slowly.|Adverb;Intensifier
Adverbial|A function often expressing setting, manner, cause or degree.|At noon in “We left at noon.”|Adjunct;SVA
Adverbial clause|A subordinate clause with an adverbial function.|When the bus arrives, we can go.|Subordinate clause;Adverbial
Agreement|A grammatical dependency in which a form reflects features of another word or phrase.|The dog runs; the dogs run.|Person;Number
Ambiguity|Availability of more than one interpretation.|I saw her duck.|Structural ambiguity;Lexical ambiguity
Anaphor|An expression whose reference is determined by another expression; the term often refers specifically to reflexives and reciprocals.|Mina saw herself.|Antecedent;Reflexive pronoun
Antecedent|The expression linked to the interpretation of another expression.|Lina in “Lina said she agreed.”|Pronoun;Relative clause
Apposition|Two adjacent noun phrases that refer to the same person or thing.|My brother, a chef, arrived.|Noun phrase;Supplement
Article|A determiner marking definiteness or indefiniteness in English.|the, a, an|Determiner;Definiteness
Aspect|How a clause presents the time course of an event or state.|is reading; has read|Perfect;Progressive
Attributive adjective|An adjective used inside a noun phrase to modify a noun.|a narrow path|Adjective;Predicative adjective
Auxiliary|A verb that helps express aspect, tense, voice, modality or clause type.|is in “is reading”|Main verb;Modal auxiliary
Bare infinitive|A base-form verb used without infinitival to.|leave in “She can leave.”|Infinitive;Modal auxiliary
Bare plural|A plural noun phrase with no overt determiner.|Dogs bark.|Plural;Noun phrase
Base form|The plain form of the verb, without a tense or agreement suffix.|read in “they will read”|Inflection;Bare infinitive
Binary branching|A tree arrangement in which each branching node has exactly two daughters.|S with daughters NP and VP.|Branch;Daughter
Bound morpheme|A meaningful grammatical unit that cannot stand alone.|-ed in walked|Morpheme;Suffix
Bracket notation|A compact way of showing a tree with nested square brackets.|[NP [Det the] [N cat]]|Constituent;Syntax tree
Branch|A line connecting a node to one of its daughters.|The line from NP to Det.|Node;Daughter
Case|A grammatical distinction often reflected in pronoun form in English.|she (subject) vs her (object)|Pronoun;Nominative
Clause|A grammatical unit organized around a predicate, with an overt or understood subject in many cases.|that we should leave|Predicate;Subordinate clause
Clause boundary|Where one clause starts or ends.|The boundary before “because” in “We left because it rained.”|Clause;Subordinator
Clause marker|A word used to introduce an embedded clause in this course notation.|that in “I know that she left”|Complementizer;Comp
Clause type|The grammatical form of a clause, such as declarative, interrogative or imperative.|“Can she swim?” is interrogative.|Declarative;Interrogative
Cleft|A construction that splits a message into two parts to focus one element.|It was Mina who called.|Focus;Relative clause
Closed class|A category that rarely gains new members.|Central modal auxiliaries.|Open class;Word class
Collective noun|A noun that denotes a group.|team, committee|Common noun;Number
Common noun|A noun naming a type of entity rather than functioning as a name.|city, student|Proper noun;Noun
Comparative|A form or construction expressing a higher or lower degree relative to something else.|taller than Mia|Degree;Superlative
Complement|A dependent selected by its head; it may be obligatory or understood from context.|on the shelf in “She put it on the shelf.”|Adjunct;Head
Complement clause|A clause selected by a larger head.|that we should leave in “I suggested that we should leave.”|Content clause;Complement
Complementizer|A marker introducing certain subordinate clauses.|that in “She said that Jo left.”|CP;Clause marker
Complete predicate|The full expression predicated of the subject, commonly the VP in a basic declarative.|has read the book in “Jo has read the book.”|Predicate;Simple predicate
Complete subject|The full phrase that functions as subject.|The old tree in “The old tree fell.”|Subject;Simple subject
Complex sentence|A sentence with exactly one independent clause and at least one subordinate clause.|We stopped because it rained.|Compound sentence;Subordinate clause
Complex-transitive|A use of a verb taking a direct object and a complement predicated of it.|They found the room empty.|Object complement;SVOC
Compound noun|A noun formed by joining words or stems.|toothbrush|Noun;Head
Compound sentence|A sentence with at least two coordinated independent clauses and no subordinate clause.|I spoke and she listened.|Complex sentence;Coordination
Compound-complex sentence|A sentence with at least two independent clauses and at least one subordinate clause.|When it rained, I stayed, and she left.|Compound sentence;Complex sentence
Conjunction|A traditional label for words joining units or introducing subordinate clauses.|and, although|Coordinator;Subordinator
Conjunct|One of the units linked in coordination.|tea in “tea or coffee”|Coordinator;Coordination
Constituency|The grouping of words into units in a sentence.|“The old tree” can act as one unit.|Constituent;Syntax tree
Constituency test|A diagnostic for whether words act as one unit.|Replace “the cat” with “it.”|Substitution;Movement
Constituent|A node and everything it dominates in a tree.|“under the desk” as a PP.|Node;Dominance
Content clause|A subordinate clause expressing a proposition, question or similar content.|that she left in “They know that she left.”|Complement clause;Relative clause
Contraction|A shortened form combining grammatical elements in writing or speech.|isn't for is not|Negation;Auxiliary
Coordination|Linking two or more syntactically parallel units.|cats and dogs|Conjunct;Coordinator
Coordinator|A word linking units in coordination.|and, or, but|Coordination;Conjunct
Copula|A linking verb, especially be, connecting a subject with a predicative expression.|is in “The soup is hot.”|Linking verb;Subject complement
Count noun|A noun that can normally be counted and have singular and plural forms.|one chair, two chairs|Mass noun;Number
CP|Complementizer phrase in the course notation, used for embedded content and relative clauses.|[CP [Comp that] [S ...]]|Complementizer;Relative clause
Daughter|A node immediately under another node.|NP is a daughter of S.|Mother;Sister
Declarative|A clause type typically used to make a statement.|The window is open.|Interrogative;Clause type
Definite article|The article the.|the window|Article;Definiteness
Definiteness|A distinction connected to whether a referent is identifiable in context.|the book vs a book|Article;Definite article
Degree|Amount or intensity expressed by a gradable word or expression.|very in “very warm”|Comparative;Intensifier
Demonstrative|A pointing expression such as this, that, these or those.|those books|Determiner;Pronoun
Dependency|A grammatical relation in which one element relies on or modifies another.|an object licensed by a verb|Dependent;Head
Dependent|An element related to a head as complement, modifier or another dependent type.|the soup in “tasted the soup”|Complement;Modifier
Dependent clause|A clause subordinate to a larger structure.|although the door was open|Subordinate clause;Main clause
Determiner|A word class introducing or specifying a noun phrase.|the, this, my|Article;Noun phrase
Direct object|An object typically closely associated with a transitive verb.|the card in “Jo sent the card.”|Indirect object;Transitive verb
Direct speech|Quoted speech presented as the speaker's words.|She said, “I am ready.”|Reported speech;Content clause
Ditransitive|A use of a verb with two objects.|Mia gave Leo a book.|Direct object;Indirect object
Do-support|Insertion of auxiliary do in certain questions, negatives and emphatic clauses.|Does she work here?|Auxiliary;Inversion
Dominance|A relation between a tree node and another node below it along a path.|S dominates Det through NP.|Daughter;Node
Dummy subject|A syntactic subject without an ordinary referring role.|It in “It is raining.”|Subject;Existential there
Ellipsis|Omission of material that can be understood from context.|Ana can swim, and Jo can too.|Constituent;Auxiliary
Embedded clause|A clause inside a larger clause or phrase.|who lives nearby in “the person who lives nearby”|Subordinate clause;Matrix clause
Endocentric phrase|A phrase with a head of the category associated with the phrase.|a noun phrase headed by a noun|Head;Phrase
Exclamative|A clause type that often starts with what or how and expresses evaluation or surprise.|How bright the room is!|Clause type;Interrogative
Expletive|A nonreferential element filling a grammatical slot.|There in “There is a problem.”|Dummy subject;Existential there
Existential there|Nonreferential there used to introduce existence or occurrence.|There was a delay.|Dummy subject;Expletive
Finite clause|A clause with a finite verb, including a tensed or modal auxiliary.|She will study.|Nonfinite clause;Finiteness
Finite verb|A verb form that carries tense or is a modal, and can carry agreement.|has in “She has left.”|Tense;Agreement
Finiteness|A grammatical distinction separating finite clauses or verb forms from nonfinite ones.|she leaves vs for her to leave|Finite verb;Nonfinite clause
Focus|The part presented as salient or informative in context.|Mina in “It was Mina who called.”|Cleft;Topic
Form|What category or shape an expression has.|“on the shelf” has PP form.|Function;Word class
Formulaic expression|A conventional expression often learned as a unit.|by the way|Idiom;Phrase
Free morpheme|A morpheme that can occur as a word on its own.|book|Morpheme;Bound morpheme
Fronting|Placement of an element before its more usual position.|That book, I liked.|Movement;Topicalization
Function|What role an expression plays in a larger structure.|“the cat” can function as subject.|Form;Subject
Fused relative|A relative construction with no separate overt antecedent.|I took what you offered.|Relative clause;Antecedent
Gap|An unspoken position understood through a link to another element in a construction.|What did she read __?|Movement;Wh-question
Genitive|A form associated with possession and related relations.|the teacher's desk|Case;Possessive determiner
Gerund-participle|The -ing form of an English verb.|reading in “She enjoys reading.”|Participle;Nonfinite clause
Gradable adjective|An adjective that permits degrees in a typical use.|rather warm, warmer|Degree;Comparative
Head|The central element determining a phrase's category and many of its properties.|cat in “the tired cat”|Dependent;Phrase
Head noun|The noun at the center of a noun phrase.|book in “a new book”|Head;Noun phrase
Head verb|The lexical verb that is central to a VP in this course convention.|read in “has read the book”|Head;Verb phrase
Idiom|A conventional expression whose meaning is not fully predictable from its parts.|spill the beans|Formulaic expression;Phrase
Imperative|A clause type often used for directions or commands, typically with a base-form verb.|Open the door.|Clause type;Understood subject
Indefinite article|The article a or an.|a book; an apple|Article;Definiteness
Independent clause|A clause that can normally stand as a sentence.|The rain stopped.|Dependent clause;Main clause
Indirect object|The first object in a typical English double-object construction, often a recipient.|him in “She gave him a key.”|Ditransitive;Direct object
Infinitival clause|A nonfinite clause headed by an infinitive.|to reply soon|Nonfinite clause;Infinitive
Infinitive|A base-form verb in a construction with or without infinitival to.|to go; can go|Bare infinitive;Infinitival clause
Inflection|A change in word form marking grammatical information.|walk, walks, walked|Tense;Agreement
Intensifier|A modifier raising or specifying degree.|extremely in “extremely cold”|Degree;Adverb
Interrogative|A clause type typically used to ask a question.|Did they leave?|Yes-no question;Wh-question
Intransitive|A use of a verb with no direct object.|The baby slept.|Transitive verb;SV
Inversion|Reversal of usual subject and auxiliary order in certain constructions.|Will she arrive?|Do-support;Yes-no question
Irregular plural|A plural not formed by the regular -s or -es pattern.|children, mice|Plural;Inflection
Lexical ambiguity|Ambiguity from different meanings of a word.|bank: a financial institution or river edge|Ambiguity;Structural ambiguity
Lexical verb|A verb contributing the core action or state rather than auxiliary information.|read in “has read”|Main verb;Auxiliary
Linking verb|A verb connecting a subject with a description or identification.|seems in “She seems tired.”|Copula;Subject complement
Main clause|The clause not subordinate to another in the relevant sentence.|We left in “We left because it rained.”|Independent clause;Embedded clause
Main verb|The lexical verb central to a clause's predicate.|driven in “has driven”|Auxiliary;Head verb
Mass noun|A noun that is not ordinarily counted as individual units in a particular sense.|water, furniture|Count noun;Noun
Matrix clause|A clause that contains an embedded clause.|The full clause in “I know that she left.”|Embedded clause;Main clause
Modal auxiliary|An auxiliary expressing meanings such as possibility, necessity or prediction.|may, must, will|Modality;Auxiliary
Modality|Grammar and meaning relating to possibility, necessity and related notions.|She might leave.|Modal auxiliary;Clause
Modifier|A dependent that qualifies or adds information to another expression.|quiet in “the quiet room”|Adjunct;Head
Morpheme|A minimal unit of form with lexical or grammatical meaning.|book and -s in books|Bound morpheme;Free morpheme
Mother|A node immediately above another node in a tree.|S is the mother of NP and VP.|Daughter;Sister
Movement|A way to analyze a constituent appearing away from its canonical position.|What did they buy __?|Gap;Fronting
Negation|Grammatical expression of denial or absence.|not in “She did not leave.”|Neg;Contraction
Neg|The course label for the negation marker not.|[Neg not]|Negation;Auxiliary
Node|A point in a tree corresponding to a word or category.|NP|Branch;Constituent
Nominative|The case of pronouns typically used in subject position.|I, she, they|Case;Subject
Nonfinite clause|A clause whose verb does not show finite tense or agreement.|to see the result|Finite clause;Infinitival clause
Nonrestrictive relative|A relative clause adding supplementary information rather than selecting a particular referent.|My bike, which is red, needs repair.|Restrictive relative;Supplement
Noun|A word class that commonly heads noun phrases and can denote entities or ideas.|student, chair, honesty|Head noun;Noun phrase
Noun clause|Teaching term for a subordinate clause in a role often associated with noun phrases.|What she said surprised us.|Content clause;Subordinate clause
Noun phrase|A phrase headed by a noun or represented by a pronoun in the course convention.|the old bridge|Noun;Head noun
NP|The tree label for noun phrase.|[NP [Det the] [N cat]]|Noun phrase;VP
Number|A grammatical distinction such as singular versus plural.|this book / these books|Agreement;Plural
Numeral|A word or expression for a number.|three in “three books”|Num;Number
Num|The course label for numerals.|[Num three]|Numeral;Determiner
Object|A dependent typically licensed by a verb or preposition.|the book in “She read the book.”|Direct object;Object of a preposition
Object complement|A predicative complement that describes or identifies a direct object.|red in “I painted the door red.”|Subject complement;SVOC
Object of a preposition|A complement, commonly an NP, selected by a preposition.|the mat in “on the mat”|Preposition;Prepositional phrase
Objective case|Case of pronouns typically used as objects.|me, him, them|Case;Direct object
Open class|A word class readily accepting new members.|Nouns can gain new terms for inventions.|Closed class;Word class
Parenthetical|An interrupting expression set off from the core structure.|“I think” in “That is, I think, correct.”|Supplement;Clause
Participle|A nonfinite verb form, such as the -ing or past participle.|gone in “has gone”|Nonfinite clause;Perfect
Passive|A construction that places a participant normally expressed as an object in subject position.|The window was broken.|Voice;Subject
Perfect|A construction built with have and a past participle.|has left|Aspect;Participle
Person|A distinction between speaker, addressee and others.|I, you, she|Agreement;Pronoun
Phrase|A syntactic unit organized around a head in the course's five main phrase types.|the quiet room|Head;Constituent
Phrase structure rule|A rule describing possible daughters of a category.|S → NP VP for a basic declarative.|Bracket notation;Syntax tree
Plural|The number category usually associated with more than one.|books, children|Singular;Number
Possessive determiner|An expression like my or their used in the determiner slot of an NP.|my book|Genitive;Determiner
Postmodifier|A modifier coming after its head.|on the desk in “the book on the desk”|Premodifier;Modifier
PP|The tree label for prepositional phrase.|[PP [P under] [NP ...]]|Prepositional phrase;Preposition
Predicate|The contribution made about the subject, often realized by a VP in a basic declarative.|read the book in “Jo read the book.”|Subject;Verb phrase
Predicative adjective|An adjective used as a complement describing a subject or object.|cold in “The tea became cold.”|Attributive adjective;Predicative complement
Predicative complement|A complement attributing a property or identity to a subject or object.|a doctor in “She is a doctor.”|Subject complement;Object complement
Prefix|A bound element attached before a base.|un- in unhappy|Suffix;Bound morpheme
Premodifier|A modifier coming before its head.|tall in “the tall tree”|Postmodifier;Modifier
Preposition|A word class often used with an NP complement to express relationships.|under in “under the bridge”|Object of a preposition;PP
Prepositional phrase|A phrase headed by a preposition.|on the table|Preposition;PP
Preterminal|A labeled node immediately above a word in the course trees.|N above cat|Terminal;Node
Progressive|The construction with be and an -ing form, often presenting an event in progress.|is reading|Aspect;Gerund-participle
Pronoun|A word such as she, it or they that can occupy many NP positions.|She left.|Noun phrase;Case
Proper noun|A noun used as a name.|Lahore, Maya|Common noun;Noun
Quantifier|An expression indicating quantity or amount.|many in “many books”|Numeral;Determiner
Recipient|The participant to whom something is transferred.|Leo in “She gave Leo a book.”|Indirect object;Ditransitive
Reflexive pronoun|A pronoun such as herself or themselves linked to an antecedent.|Mia blamed herself.|Anaphor;Antecedent
Relative clause|A subordinate clause linked to a noun or an implicit antecedent.|who called in “the person who called”|Antecedent;CP
Relative pronoun|A pronoun introducing a relative clause in many analyses.|who in “the person who called”|Relative clause;Antecedent
Reported speech|Speech conveyed indirectly rather than quoted verbatim.|She said that she was ready.|Direct speech;Content clause
Restrictive relative|A relative clause that helps narrow the set of possible referents.|Students who enrolled can attend.|Nonrestrictive relative;Relative clause
Root node|The top node in a tree.|S in the course sentence trees.|Node;Dominance
S|The course tree label for a sentence or clause.|[S [NP ...] [VP ...]]|Clause;Root node
Selection|The way a head licenses particular categories or kinds of dependent.|rely selects an on-PP in this use|Complement;Head
Simple predicate|A traditional term for the main verb or main verb group apart from its dependents.|laughed in “She laughed loudly.”|Predicate;Complete predicate
Simple sentence|A sentence with one independent clause and no subordinate clause.|The train arrived.|Complex sentence;Independent clause
Simple subject|The core noun or pronoun in the subject in traditional classroom analysis.|tree in “The old tree fell.”|Complete subject;Head noun
Singular|The number category typically associated with one.|book, this|Plural;Agreement
Sister|A node sharing its immediate mother with another node.|NP and VP under S.|Mother;Daughter
Structural ambiguity|More than one interpretation from different constituent structures.|I saw the man with the telescope.|Constituency;Lexical ambiguity
Subject|A clause function commonly realized by an NP and linked to agreement in English.|the cats in “The cats run.”|Agreement;Predicate
Subject complement|A complement ascribing a property or identity to a subject.|tired in “She seems tired.”|Object complement;Predicative complement
Subject-auxiliary inversion|Placement of a finite auxiliary before the subject.|Are they coming?|Inversion;Yes-no question
Subordinate clause|A clause integrated into, or dependent on, a larger structure.|that she left in “I know that she left”|Embedded clause;Main clause
Subordinator|A marker introducing a subordinate clause.|because in “because it rained”|Adverbial clause;Clause marker
Substitution|Replacing a string with a shorter expression to test its behavior as a unit.|Replace “the old dog” with “it.”|Constituency test;Constituent
Suffix|A bound element attached after a base.|-ness in kindness|Prefix;Bound morpheme
Superlative|A form marking the highest or lowest degree within a comparison set.|the tallest building|Comparative;Degree
Supplement|Loosely attached material, often separated by punctuation or intonation.|Jo, a skilled cook, arrived.|Apposition;Nonrestrictive relative
SV|Core pattern with subject and verb and no required object or complement after it.|Birds sing.|Intransitive;SVO
SVA|Core pattern with subject, verb and a required adverbial.|The keys are on the desk.|Adverbial;SV
SVC|Core pattern with subject, verb and subject complement.|The tea became cold.|Subject complement;SVO
SVO|Core pattern with subject, verb and direct object.|She read a book.|Direct object;SV
SVOA|Core pattern with subject, verb, direct object and a required adverbial.|She put the book on the shelf.|Adverbial;SVO
SVOC|Core pattern with subject, verb, direct object and object complement.|They painted the wall blue.|Object complement;SVOO
SVOO|Core pattern with subject, verb and two objects.|She gave him a ticket.|Indirect object;Ditransitive
Syntax|The study of how words combine into larger grammatical structures.|An English basic declarative has subject before predicate.|Constituency;Syntax tree
Syntax tree|A diagram of categories and their hierarchical relationships.|S branches into NP and VP in “Birds sing.”|Node;Bracket notation
Tense|A grammatical category often locating a situation relative to a reference time.|walks vs walked|Aspect;Finite verb
Terminal|An endpoint node with no daughters; the overt words in the course trees.|cat|Preterminal;Node
Topic|An expression established as what the utterance is about.|That book, I did enjoy.|Focus;Topicalization
Topicalization|Fronting a constituent to present it as a topic.|This photo, I remember vividly.|Topic;Fronting
Transitive verb|A verb used with a direct object.|read in “read a book”|Intransitive;Direct object
Understood subject|A subject interpreted despite not being spoken or written.|Understood you in “Close the door.”|Subject;Imperative
Verb|A word class containing predicates and auxiliaries, with characteristic tense and aspect forms.|walk, walked, has|Main verb;Verb phrase
Verb phrase|A phrase headed by a verb in the course convention.|has finished the work|Verb;VP
Voice|A contrast in how participants map to functions such as subject and object.|Jo broke it; it was broken by Jo.|Passive;Subject
VP|The tree label for verb phrase.|[VP [V read] [NP ...]]|Verb phrase;NP
Wh-phrase|An interrogative expression containing a word such as who, what or which.|which book|Wh-question;Movement
Wh-question|A question asking for missing information with an interrogative phrase.|Which book did she choose?|Wh-phrase;Interrogative
Word class|A category of words with similar grammatical behavior.|Noun, verb, adjective.|Form;Syntax
Word order|The arrangement of words and phrases in a clause.|“She is ready” vs “Is she ready?”|Inversion;Syntax
Yes-no question|A polar question normally answerable with yes or no.|Is she ready?|Interrogative;Subject-auxiliary inversion
`;
export const GLOSSARY:GlossaryTerm[] = entries.trim().split('\n').map(l=>{const [term,definition,example,related]=l.split('|');return {term,pos:'Syntax term',definition,example,related:related.split(';')};}).sort((a,b)=>a.term.localeCompare(b.term));
