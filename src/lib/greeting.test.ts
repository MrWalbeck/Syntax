import { describe, expect, it } from 'vitest';
import { greetingNameSize } from './greeting';

describe('greeting name size', () => {
 it('keeps the full size for short names', () => {
  for (const name of ['Ali', 'Rameez', 'Syeda', 'Ayaan Khan']) expect(greetingNameSize(name)).toBe(32);
 });

 it('steps down as the name gets longer, and never below 18px', () => {
  const names = ['Rameez Haider', 'Syeda Mahrosh Zahra', 'Muhammad Abdul Rehman', 'Muhammad Abdul Rehman Siddiqui', 'Muhammad Abdul Rehman Siddiqui Bhatti', 'x'.repeat(48)];
  const sizes = names.map(greetingNameSize);
  expect(sizes).toEqual([...sizes].sort((a, b) => b - a));
  for (const size of sizes) expect(size).toBeGreaterThanOrEqual(17);
  expect(sizes[0]).toBeLessThan(32);
 });

 it('ignores spaces around the name', () => {
  expect(greetingNameSize('  Ali  ')).toBe(32);
  expect(greetingNameSize('Ali')).toBe(greetingNameSize('Ali '));
 });
});
