import type { ExampleTree } from './types';
import { EXAMPLE_TREES } from './trees';
import { EXAMPLE_TREES_2 } from './trees2';
import { EXAMPLE_TREES_3 } from './trees3';

export const ALL_EXAMPLE_TREES: ExampleTree[] = [
  ...EXAMPLE_TREES,
  ...EXAMPLE_TREES_2,
  ...EXAMPLE_TREES_3,
];

export function treeById(id: string): ExampleTree | undefined {
  return ALL_EXAMPLE_TREES.find((t) => t.id === id);
}
