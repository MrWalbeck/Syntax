// The Home greeting prints the learner's name beside the streak chip. The name
// is measured, not guessed from its length: it steps down until it fits on one
// line, and only wraps when even the smallest size is too wide for the screen.
export const GREETING_MAX = 32;
export const GREETING_MIN = 15;

export function fitGreetingSize(fits: (size: number) => boolean, max = GREETING_MAX, min = GREETING_MIN): number {
  if (fits(max)) return max;
  let low = min;
  let high = max;
  while (low < high) {
    const mid = Math.ceil((low + high) / 2);
    if (fits(mid)) low = mid;
    else high = mid - 1;
  }
  return low;
}
