import { describe, expect, it } from 'vitest';
import { updateNoticeFor } from './update-notice';

describe('update notice decision', () => {
 it('stays quiet on the same version and on a genuine first run', () => {
  expect(updateNoticeFor('1.5.0', '1.5.0', true)).toBe('none');
  expect(updateNoticeFor(null, '1.5.0', false)).toBe('mark');
 });
 it('shows after an update, including from a version before the notice existed', () => {
  expect(updateNoticeFor('1.4.0', '1.5.0', true)).toBe('show');
  // 1.4.0 never wrote the key; pre-existing data at boot proves this is not a first run.
  expect(updateNoticeFor(null, '1.5.0', true)).toBe('show');
 });
 it('does not show on the first Home after onboarding of a fresh install', () => {
  expect(updateNoticeFor(null, '1.5.0', false)).toBe('mark');
 });
});
