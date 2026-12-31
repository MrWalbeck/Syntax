import { describe, expect, it } from 'vitest';
import { msUntilNextDay } from './today';

describe('msUntilNextDay', () => {
  it('counts down to the next local midnight', () => {
    const late = new Date(2026, 11, 31, 23, 0, 0);
    expect(msUntilNextDay(late)).toBe(3600050);
  });

  it('waits a full day from the first moment of a day', () => {
    const early = new Date(2027, 0, 1, 0, 0, 0);
    expect(msUntilNextDay(early)).toBe(86400050);
  });

  it('never returns a zero or negative delay', () => {
    const edge = new Date(2027, 0, 1, 0, 0, 0, 50);
    expect(msUntilNextDay(edge)).toBeGreaterThanOrEqual(1000);
  });
});
