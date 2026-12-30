// Blank Tree: a starter tree the student labels themselves. The app never
// guesses a label or an answer here; it only draws the circles they build.
export type BlankTree = { title: string; labels: string[]; parents?: number[] };
export const STARTER_PARENTS = [-1, 0, 0, 1, 1, 2, 2];
export const MAX_NODES = 24;
export const MAX_DEPTH = 5;
export const MAX_LABEL = 16;
export const MAX_TITLE = 120;

export const parentsOf = (tree: BlankTree): number[] => tree.parents ?? STARTER_PARENTS;

export function validParents(parents: number[] | undefined, count: number): boolean {
  if (parents === undefined) return count === STARTER_PARENTS.length;
  if (!Array.isArray(parents) || count < 1 || count > MAX_NODES || parents.length !== count || parents[0] !== -1) return false;
  const depth: number[] = [0];
  for (let i = 1; i < parents.length; i++) {
    const parent = parents[i];
    if (!Number.isInteger(parent) || parent < 0 || parent >= i) return false;
    depth[i] = depth[parent] + 1;
    if (depth[i] > MAX_DEPTH) return false;
  }
  return true;
}

export function canAddChild(tree: BlankTree, index: number): boolean {
  const parents = parentsOf(tree);
  if (!Number.isInteger(index) || index < 0 || index >= parents.length || parents.length >= MAX_NODES) return false;
  let depth = 0;
  for (let i = index; i > 0; i = parents[i]) depth++;
  return depth < MAX_DEPTH;
}

export function addChild(tree: BlankTree, index: number, label: string): BlankTree {
  if (!canAddChild(tree, index)) return tree;
  return {
    ...tree,
    parents: [...parentsOf(tree), index],
    labels: [...tree.labels.map((value, at) => (at === index ? label : value)), ''],
  };
}

export function branchSize(parents: number[], index: number): number {
  const inside = new Set([index]);
  for (let i = index + 1; i < parents.length; i++) if (inside.has(parents[i])) inside.add(i);
  return inside.size;
}

export function removeBranch(tree: BlankTree, index: number): BlankTree {
  const parents = parentsOf(tree);
  if (!Number.isInteger(index) || index <= 0 || index >= parents.length) return tree;
  const gone = new Set([index]);
  for (let i = index + 1; i < parents.length; i++) if (gone.has(parents[i])) gone.add(i);
  const kept = parents.map((_, at) => at).filter(at => !gone.has(at));
  const renumber = new Map<number, number>();
  kept.forEach((at, next) => renumber.set(at, next));
  return {
    ...tree,
    labels: kept.map(at => tree.labels[at]),
    parents: kept.map(at => (at === 0 ? -1 : renumber.get(parents[at])!)),
  };
}

export type TreeLayout = { width: number; height: number; nodes: { x: number; y: number }[] };

// Leaves sit on an even grid; each parent sits above the middle of its children.
export function layout(parents: number[]): TreeLayout {
  const children: number[][] = parents.map(() => []);
  for (let i = 1; i < parents.length; i++) children[parents[i]].push(i);
  const nodes = parents.map(() => ({ x: 0, y: 0 }));
  let leaves = 0;
  let deepest = 0;
  const place = (index: number, depth: number): number => {
    const below = children[index].map(child => place(child, depth + 1));
    const x = below.length ? (below[0] + below[below.length - 1]) / 2 : 32 + 64 * leaves++;
    nodes[index] = { x, y: 34 + depth * 78 };
    deepest = Math.max(deepest, depth);
    return x;
  };
  place(0, 0);
  const width = Math.max(256, leaves * 64);
  const offset = (width - leaves * 64) / 2;
  return { width, height: 68 + deepest * 78, nodes: nodes.map(({ x, y }) => ({ x: x + offset, y })) };
}

export const blankTreeOf = (value: unknown): BlankTree | undefined => {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return undefined;
  const tree = value as BlankTree;
  if (typeof tree.title !== 'string' || !tree.title.trim() || tree.title.length > MAX_TITLE) return undefined;
  if (!Array.isArray(tree.labels) || !tree.labels.every(label => typeof label === 'string' && label.length <= MAX_LABEL)) return undefined;
  if (!validParents(tree.parents, tree.labels.length)) return undefined;
  return tree;
};
