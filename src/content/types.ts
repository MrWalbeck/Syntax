// Shared content types for lessons, questions, glossary, tips, achievements, FAQ.

export interface TreeNode {
  label: string;
  children?: TreeNode[];
  word?: string; // set on preterminal leaves' children
}

export interface LessonSection {
  title: string;
  body: string[]; // paragraphs
  examples?: { sentence: string; note?: string }[];
}

export interface LessonQuestion {
  q: string;
  options: string[];
  answer: number; // index into options
  explain: string;
}

export interface Lesson {
  id: string;
  unit: number;
  unitTitle: string;
  title: string;
  summary: string;
  minutes: number;
  sections: LessonSection[];
  practice: LessonQuestion[];
  treeIds: string[]; // example tree ids used in the lesson
}

export type QuestionType =
  | 'mcq'
  | 'truefalse'
  | 'label-node'
  | 'choose-tree'
  | 'fill-label'
  | 'match'
  | 'order';

export interface Question {
  id: string;
  type: QuestionType;
  topic: string;
  difficulty: 1 | 2 | 3;
  prompt: string;
  options?: string[];
  answer: string | number; // index for option-based types, text for fill/match/order
  pairs?: [string, string][]; // match
  explain: string;
}

export interface GlossaryTerm {
  term: string;
  pos: string; // part of speech of the term, e.g. "noun"
  definition: string;
  example: string;
  related: string[];
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string; // lucide icon name key
  rule: string; // human-readable unlock rule
}

export interface ExampleTree {
  id: string;
  sentence: string;
  bracket: string; // hand-written bracket notation
}

export interface FaqItem { q: string; a: string; }
