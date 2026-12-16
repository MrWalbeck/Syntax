export const TIPS = `Start with the finite verb when you cannot see where a clause begins.
A basic declarative often has a subject NP and a predicate VP.
A single pronoun can realize an entire noun phrase.
Find the head noun before labeling its modifiers.
A determiner is not the head of an NP in this course.
Use “it” as a first test for an inanimate NP.
Replacement is evidence of constituency, not a proof by itself.
A preposition and its complement often form a PP.
A PP can modify a noun or a verb phrase.
Ask which noun a postmodifier helps identify.
Mark the subject as a whole phrase, not merely its last word.
The direct object does not control subject-verb agreement.
A passive subject may receive an action rather than perform it.
In an imperative, an overt subject is usually absent.
The subject in a yes-no question often follows the finite auxiliary.
After auxiliary did, look for the base form of the main verb.
Do not count an auxiliary and its main verb as two clauses.
Separate optional adjuncts from the verb's selected complements.
Optionality is a clue, but some complements can be left implicit.
A change in verb meaning can change its complement pattern.
An indirect object often identifies a recipient or beneficiary.
In a double-object pattern, the indirect object normally comes first.
An object complement describes or identifies the direct object.
A subject complement describes or identifies the subject.
Compare “became cold” with “bought tea” to distinguish C from O.
In SVA, the adverbial is part of the core pattern.
Do not add A to the core pattern for every optional time phrase.
An AdjP can be as short as one adjective.
An AdvP can be as short as one adverb.
The function “adverbial” and the phrase type AdvP are different.
A word ending in -ly is not necessarily an adverb: try friendly.
Fast can be an adjective or an adverb depending on its use.
Check whether a degree word modifies an adjective or an adverb.
A subject NP may contain a smaller PP.
The NP inside a PP is not automatically a clause subject.
A compound sentence has at least two independent clauses.
A conjunction can join phrases without joining full clauses.
Look for the subject on each side of a coordinator.
A simple sentence can contain a long, elaborate noun phrase.
Dependent clauses are not always at the end of a sentence.
A content clause can occur without overt that.
A relative clause can modify a noun inside an object NP.
Ask what role is understood inside a relative-clause gap.
An object relative can often omit its overt clause marker.
A nonrestrictive relative adds supplementary information.
A full stop tells you about punctuation, not the internal phrase structure.
An exclamation mark does not by itself make a clause exclamative in form.
An interrogative can function as a request.
In subject wh-questions, auxiliary inversion often does not occur.
A fronted wh-expression can still be understood as the object.
Begin a tree with the spoken word order.
Each overt word should appear once in a surface tree.
Use matching square brackets for every constituent.
In these trees a word sits directly under its word-class label.
A phrase node should not directly contain an unlabeled word.
A node and everything below it form a constituent.
Sisters share the same immediate parent.
A node can dominate another without being its immediate parent.
Det and N can be daughters of the same NP.
An NP and VP can be sisters under S in a basic declarative.
Count the closing brackets from the deepest phrase outward.
Read bracket notation aloud with pauses at constituent boundaries.
Try drawing two trees for a genuine PP attachment ambiguity.
Paraphrase each reading of an ambiguous sentence before drawing.
Lexical ambiguity does not have to change a phrase boundary.
A verb-particle combination and a verb followed by a PP can look similar.
In “pick it up,” up can follow the pronoun object.
The subject can be nonreferential, as in “It is raining.”
Existential there is not always an adverb of place.
A present-tense verb form can refer to scheduled future time.
Have plus a past participle is a clue to perfect aspect.
Be plus an -ing verb is a clue to progressive aspect.
The same form of be can be a copula or an auxiliary.
Syntactic form and communicative function need not match.
A single noun can head an NP without an overt determiner.
Plural count nouns can appear without an article.
A mass noun in one sense can be countable in a different sense.
A possessive pronoun like mine can stand without a following noun.
Use local context to tell her in “saw her” from her in “her book.”
Numerals get the label Num in the course trees.
Start reviewing a hard tree by locating the outer S node.
Do not rely on a single constituency test when the result is unclear.
A question word can be part of a larger phrase, as in “which book.”
A finite auxiliary can express tense while a lexical verb stays in base form.
A nonfinite clause may have an understood subject.
A clause used as a subject is still a clause by form.
A complement can be an NP, PP, AdjP or clause depending on its head.
Substitute before moving a long phrase to test whether it stays together.
Sketch the subject and predicate before filling word-level labels.
Label the entire phrase before deciding the individual word classes.
Compare two minimal examples that differ by only one element.
Use the same label convention on both trees in a comparison.
Inspect attached PPs when a parse looks plausible but feels wrong.
Read the answer explanation even when you select the right option.
Write down why a distractor was tempting; it can expose a rule you missed.
Check your course's notation before copying a tree to an exam.
Practice identifying an object complement without thinking about word order alone.
When you record your own example, add a reason alongside its label.
Review an old mistake before starting a new topic.
Try replacing an entire predicate with “did so” in a natural context.
Treat computer-generated analyses of unfamiliar sentences as hypotheses.
Distinguish a verb's selected preposition from a freely added time expression.
For a final tree check, read the terminal words left to right.
Study one ambiguous example slowly instead of memorizing both diagrams.`.split('\n');
export const FAQ = [
 ['Does Syntax work offline?','Yes. Its lessons, questions, parser and saved progress work without a connection. Optional email and store links open another app.'],
 ['Where is my progress saved?','Progress is stored locally on this device. Export a backup before uninstalling the app or clearing app data.'],
 ['How do I restore my data on a new phone?','Export a backup from the old phone, transfer it yourself, then use Restore from file and review the confirmation.'],
 ['Why is a tree different from my textbook?','Syntax uses a simplified phrase structure convention. Different courses use different category labels and levels of detail.'],
 ['Can I use the parser for an assignment?','Use it to test ideas, then check the result against your course convention. The parser is approximate, especially on complex sentences.'],
 ['What makes a lesson complete?','Tap Mark complete on the Summary tab. Completing a lesson unlocks the next lesson.'],
 ['How do I build a tree?','Select adjacent words or labeled groups, choose a label, and continue grouping from the bottom up. Check tree compares with the exercise answer.'],
 ['How do I export a tree?','Choose PNG or bracket text on Tree Visualizer. Android opens its share sheet for the export.'],
 ['How does a study streak work?','Days with study activity count. A streak continues across consecutive local calendar days.'],
 ['What does Exam mode hide?','Exam mode records answers without showing correctness during the exam. Results show after you finish.'],
 ['How can I change the text size?','Open Profile, then Settings, and select a text size. You can also adjust text size in a lesson.'],
 ['When do flashcards come back?','Again brings a card back quickly. Hard, Good and Easy schedule longer intervals according to your review history.'],
 ['Do reminders need internet?','No. They are scheduled on the phone, but Android notification permission is needed on supported versions.'],
 ['How do I add a widget?','Long-press a blank spot on the Android home screen, choose Widgets, find Syntax and place a widget.'],
 ['Does Syntax send reports automatically?','No. The support link opens GitHub Issues. Only share what you choose to enter there.'],
 ['Can I remove just my notes?','Yes. Delete each note from Notes, or choose Clear notes in Settings and confirm.'],
 ['Can I change my name?','Yes. Open Profile and use Edit profile. The app uses the saved name in Home and Results.'],
] as const;
export const tipFor = (date = new Date()) => TIPS[Math.floor(Date.UTC(date.getFullYear(),date.getMonth(),date.getDate())/86400000)%TIPS.length];
