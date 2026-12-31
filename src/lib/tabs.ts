// Which tab a finger is over while it slides along the bottom bar. The bar has
// 6px of padding on each side and an equal column per tab, so the maths is the
// same one the layout uses.
export const TAB_PAD = 6;

export function tabIndexAt(x: number, left: number, width: number, count: number): number {
  if (count < 1) return 0;
  const step = (width - TAB_PAD * 2) / count;
  if (step <= 0) return 0;
  const index = Math.floor((x - left - TAB_PAD) / step);
  return Math.max(0, Math.min(count - 1, index));
}
