import type { TreeNode } from '../content/types';

// Parse bracket notation like [S [NP [Det the] [N cat]] [VP [V sat]]] into a TreeNode tree.
// Tokens are separated by whitespace; every node is [Label child child ...] where a child
// is either another bracket or a bare word (only allowed as the single child of a preterminal).
export function parseBracket(bracket: string): TreeNode {
  const tokens = bracket.replace(/\[/g, ' [ ').replace(/\]/g, ' ] ').trim().split(/\s+/);
  let pos = 0;
  function parseNode(): TreeNode {
    if (tokens[pos] !== '[') throw new Error(`Expected [ at token ${pos}: ${tokens[pos]}`);
    pos++;
    const label = tokens[pos++];
    if (!label || label === '[' || label === ']') throw new Error('Missing label');
    const node: TreeNode = { label };
    const children: TreeNode[] = [];
    while (pos < tokens.length && tokens[pos] !== ']') {
      if (tokens[pos] === '[') {
        children.push(parseNode());
      } else {
        // bare word child: only valid when this node is a preterminal (single word child)
        const word = tokens[pos++];
        if (word === '[' || word === ']') throw new Error('Unexpected token');
        children.push({ label: word });
      }
    }
    if (tokens[pos] !== ']') throw new Error(`Expected ] for ${label}`);
    pos++;
    node.children = children;
    return node;
  }
  const root = parseNode();
  if (pos !== tokens.length) throw new Error('Trailing tokens after tree');
  return root;
}

export function toBracket(node: TreeNode): string {
  if (!node.children || node.children.length === 0) return `[${node.label}]`;
  return `[${node.label} ${node.children.map(toBracketInline).join(' ')}]`;
}
function toBracketInline(node: TreeNode): string {
  if (!node.children || node.children.length === 0) return node.label;
  return `[${node.label} ${node.children.map(toBracketInline).join(' ')}]`;
}

export function isPreterminal(node: TreeNode): boolean {
  return !!node.children && node.children.length === 1 && !node.children[0].children;
}

// Leaves of the tree (words) left to right.
export function leaves(node: TreeNode): string[] {
  if (!node.children || node.children.length === 0) return [node.label];
  if (isPreterminal(node)) return [node.children[0].label];
  return node.children.flatMap(leaves);
}

export function sentenceOf(node: TreeNode): string {
  return leaves(node).join(' ');
}

export function countNodes(node: TreeNode): number {
  let n = 1;
  for (const c of node.children ?? []) n += countNodes(c);
  return n;
}

export function maxDepth(node: TreeNode): number {
  if (!node.children || node.children.length === 0) return 1;
  return 1 + Math.max(...node.children.map(maxDepth));
}

// Validate a tree: no empty labels, words only under preterminals, preterminals have exactly one word.
const PHRASE_LABELS = new Set(['S', 'NP', 'VP', 'PP', 'AdjP', 'AdvP', 'CP']);
const PRETERMINALS = new Set(['Det', 'N', 'V', 'Aux', 'P', 'Pron', 'Adj', 'Adv', 'Conj', 'Comp', 'Neg', 'Num']);
export const ALL_LABELS = new Set([...PHRASE_LABELS, ...PRETERMINALS]);

export function validateTree(node: TreeNode, path = 'root'): string[] {
  const errors: string[] = [];
  if (!node.label || !ALL_LABELS.has(node.label)) {
    errors.push(`${path}: unknown label "${node.label}"`);
  }
  const kids = node.children ?? [];
  if (PRETERMINALS.has(node.label)) {
    if (kids.length !== 1 || kids[0].children) {
      errors.push(`${path}/${node.label}: preterminal must dominate exactly one word`);
    }
  } else if (kids.length === 0 || kids.some(k => !k.children)) {
    errors.push(`${path}/${node.label}: phrase node must contain only labeled nodes`);
  }
  kids.forEach((c, i) => {
    if (c.children) errors.push(...validateTree(c, `${path}/${node.label}[${i}]`));
  });
  return errors;
}

// ---- SVG layout ----
export interface LaidNode {
  node: TreeNode;
  x: number; // px
  y: number;
  depth: number;
  id: string;
  parent?: string;
}

export interface Layout {
  nodes: LaidNode[];
  width: number;
  height: number;
}

// Tidy tree layout: leaves spaced evenly, parents centered over children.
export function layoutTree(root: TreeNode, leafGap = 88, levelGap = 64, padX = 24, padY = 20): Layout {
  const nodes: LaidNode[] = [];
  let leafIndex = 0;
  let counter = 0;
  function place(node: TreeNode, depth: number, parent?: string): LaidNode {
    const id = `n${counter++}`;
    const kids = (node.children ?? []).filter((c) => c.children); // skip word leaves; drawn with preterminal
    let x: number;
    if (kids.length === 0) {
      x = padX + leafIndex * leafGap + leafGap / 2;
      leafIndex++;
    } else {
      const placedKids = kids.map((k) => place(k, depth + 1, id));
      x = (placedKids[0].x + placedKids[placedKids.length - 1].x) / 2;
    }
    const ln: LaidNode = { node, x, y: padY + depth * levelGap, depth, id, parent };
    nodes.push(ln);
    return ln;
  }
  place(root, 0);
  const width = padX * 2 + Math.max(1, leafIndex) * leafGap;
  const height = padY * 2 + maxDepth(root) * levelGap;
  return { nodes, width, height };
}

// Collapse helpers
export function getNodeByPath(root: TreeNode, path: number[]): TreeNode {
  let cur = root;
  for (const i of path) cur = (cur.children ?? [])[i];
  return cur;
}
