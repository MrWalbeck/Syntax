import { describe, expect, it } from 'vitest';
import { tabIndexAt } from './tabs';

const left = 14, width = 332, count = 5;

describe('tabIndexAt', () => {
  it('maps each tab centre to its own index', () => {
    for (let i = 0; i < count; i += 1) {
      const centre = left + 6 + ((width - 12) / count) * (i + 0.5);
      expect(tabIndexAt(centre, left, width, count)).toBe(i);
    }
  });

  it('picks the tab a finger is inside, not the next one', () => {
    const step = (width - 12) / count;
    expect(tabIndexAt(left + 6 + step * 2 + 1, left, width, count)).toBe(2);
    expect(tabIndexAt(left + 6 + step * 2 - 1, left, width, count)).toBe(1);
  });

  it('clamps at both ends instead of returning nothing', () => {
    expect(tabIndexAt(-40, left, width, count)).toBe(0);
    expect(tabIndexAt(width + 200, left, width, count)).toBe(count - 1);
  });
});
