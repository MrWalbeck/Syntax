import { describe, expect, it } from 'vitest';
import { fitGreetingSize, GREETING_MAX, GREETING_MIN } from './greeting';

const fitsUpTo = (limit: number) => (size: number) => size <= limit;

describe('fitGreetingSize', () => {
  it('keeps the full size when the name already fits', () => {
    expect(fitGreetingSize(fitsUpTo(40))).toBe(GREETING_MAX);
  });

  it('picks the largest size that still fits on one line', () => {
    expect(fitGreetingSize(fitsUpTo(24))).toBe(24);
    expect(fitGreetingSize(fitsUpTo(17))).toBe(17);
  });

  it('stops at the smallest size when nothing fits', () => {
    expect(fitGreetingSize(fitsUpTo(0))).toBe(GREETING_MIN);
  });

  it('never returns a size outside the allowed range', () => {
    for (const limit of [0, 10, 15, 22, 31, 32, 99]) {
      const size = fitGreetingSize(fitsUpTo(limit));
      expect(size).toBeGreaterThanOrEqual(GREETING_MIN);
      expect(size).toBeLessThanOrEqual(GREETING_MAX);
    }
  });
});
