import { describe, expect, it } from 'vitest';
import { parseVideoSpeed, readVideoSpeed, rememberVideoSpeed, VIDEO_SPEEDS, videoSpeedKey } from './playback';

describe('playback speed preference', () => {
 it('accepts only the offered speeds and defaults to normal', () => {
  for (const speed of VIDEO_SPEEDS) expect(parseVideoSpeed(String(speed))).toBe(speed);
  expect(parseVideoSpeed(null)).toBe(1);
  expect(parseVideoSpeed('')).toBe(1);
  expect(parseVideoSpeed('2')).toBe(1);
  expect(parseVideoSpeed('fast')).toBe(1);
 });
 it('round trips through storage and survives storage failures', () => {
  const bag = new Map<string, string>();
  const storage = { getItem: (k: string) => bag.get(k) ?? null, setItem: (k: string, v: string) => void bag.set(k, v) };
  rememberVideoSpeed(1.25, storage);
  expect(bag.get(videoSpeedKey)).toBe('1.25');
  expect(readVideoSpeed(storage)).toBe(1.25);
  const broken = { getItem: () => { throw new Error('denied'); }, setItem: () => { throw new Error('denied'); } };
  expect(readVideoSpeed(broken)).toBe(1);
  expect(() => rememberVideoSpeed(0.75, broken)).not.toThrow();
 });
});
