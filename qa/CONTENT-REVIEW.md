# Syntax educational content repair

Base: `Syntax-source-working-checkpoint-5e16b11b.zip`. Apply these files from the project root. This archive is an internal source patch, not an APK or user deliverable.

- `src/content/lessons1.ts` to `lessons4.ts`: corrected explanation, key, and bracket errors across the 18 lessons. Added targeted examples and a core adverbial vs adjunct question. Existing lesson IDs and question IDs stay intact; `u4l4-q4` is new.
- `src/content/trees*.ts` and `trees*.json`: same TypeScript exports; authored data now lives in JSON. All original tree IDs remain. Fixed the coordinated NP structures of `t071`, `t072`, `t076`, `t078`, `t080`. Added `t109` to `t119` for wh, imperative, SVOC, unmarked embedded clauses, attachment, numerals and PP examples. The course explicitly uses Aux for fronted copular be in `t094`, V for non-fronted copular be, and no other lexical verb in the inverted copular tree.
- `src/content/questions.ts` and `question-bank.json`: replaced mechanically generated tree lookups with 256 authored items. Kept `Question`, `QUESTIONS`, `labelNames`, `topics`, and existing lesson IDs. Old `tNNN-*` quiz IDs are intentionally retired. Do not remap old responses to new questions. `bank-*-u*-NN` IDs are stable once deployed.
- `src/content/glossary.ts`: align the simple/compound/complex/compound-complex distinction with the lesson treatment.

## Runtime contracts

311 total: 113 MCQ (55 also in lesson practice), 40 true/false, 38 missing-node, 24 complete-tree choice, 40 fill-label, 24 three-pair term-definition sets, and 32 word-order items. By topic: 76 Foundations, 78 Phrase structure, 76 Trees, 81 Clauses and patterns. No new `Question` field. For missing-node use line breaks and let the full bracket tree wrap; `[? ...]` is the single missing label. Complete-tree options are whole trees with identical token sequences and different groupings. Match left strings are terms and right strings are definitions, so let both wrap. For order items the correct sequence still lives in `options`; present it shuffled. The app already shuffles option-based questions.

Display sentences now preserve question marks, fronted-clause commas and an imperative exclamation mark. Leaf tokens stay unpunctuated. Normalize `t.sentence` with the parser's `tokenize` before comparing it with `sentenceOf(tree)` in validators. Keep punctuation when showing the sentence. Curated lookups already normalize display text. In the final UI check, include both wh exemplars; in `t110`, the fronted NP `what` is the semantic object of `see` even though it is not a daughter of the surface VP.

## Checks in this pass

Read and repaired the lesson prose and reviewed keyed answers. A separate source reader verified all 119 bracket trees for allowed labels, correct word/preterminal shape, root S, balanced brackets, unique sentence records and token order. It also verified each blank restores its tree, each full-tree distractor has the same words but a different grouping, and order stems do not contain the assembled answer. Strict TypeScript passed for changed content and its imports. Compiled content passed a separate runtime check of counts, key indices, unique prompts and IDs, matching/order serialization, and all lesson tree references. No bundled scripts or APK executed during content review; no app UI, parser runtime or physical-device validation claimed by this patch.
