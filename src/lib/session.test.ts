import { describe, expect, it, vi } from 'vitest';
import { createSession, splitStudyTime } from './session';
import { localDay } from './study';

// Wall-clock times are built in the test process's own timezone, so the same
// test passes in UTC and in Asia/Karachi. Run with TZ=Asia/Karachi to check the
// Pakistani midnight boundary itself.
const at = (day: number, hour: number, minute: number, second = 0, ms = 0) => new Date(2026, 11, day, hour, minute, second, ms).getTime();
const nextDay = (hour: number, minute: number, second = 0) => new Date(2027, 0, 1, hour, minute, second).getTime();

describe('splitStudyTime', () => {
  it('keeps one day when the session stays inside it', () => {
    expect(splitStudyTime(at(31, 10, 0), at(31, 10, 5))).toEqual([{ day: '2026-12-31', seconds: 300 }]);
  });

  it('splits a session that runs past midnight', () => {
    expect(splitStudyTime(at(31, 23, 59, 30), nextDay(0, 0, 30))).toEqual([
      { day: '2026-12-31', seconds: 30 },
      { day: '2027-01-01', seconds: 30 },
    ]);
  });

  it('credits a long session to each day it covers', () => {
    expect(splitStudyTime(at(31, 22, 0), nextDay(2, 0))).toEqual([
      { day: '2026-12-31', seconds: 7200 },
      { day: '2027-01-01', seconds: 7200 },
    ]);
  });

  it('ignores part seconds and empty ranges', () => {
    expect(splitStudyTime(at(31, 10, 0), at(31, 10, 0, 0, 900))).toEqual([]);
    expect(splitStudyTime(at(31, 10, 0), at(31, 10, 0))).toEqual([]);
  });

  it('puts the boundary at 12am Pakistan time when that is the local zone', () => {
    if (new Date(2026, 11, 31, 12).getTimezoneOffset() !== -300) return;
    // 18:59:30Z is 23:59:30 in Karachi (UTC+5).
    const from = Date.UTC(2026, 11, 31, 18, 59, 30);
    const to = Date.UTC(2026, 11, 31, 19, 0, 30);
    expect(splitStudyTime(from, to)).toEqual([
      { day: '2026-12-31', seconds: 30 },
      { day: '2027-01-01', seconds: 30 },
    ]);
  });
});

describe('createSession', () => {
  it('records the day as soon as the screen opens', () => {
    const commit = vi.fn();
    const session = createSession({ commit, now: () => at(31, 10, 0) });
    session.start();
    expect(commit).toHaveBeenCalledWith([{ day: '2026-12-31', seconds: 0 }]);
    expect(session.running()).toBe(true);
  });

  it('credits time in checkpoints, not at the end', () => {
    const commit = vi.fn();
    let time = at(31, 10, 0);
    const session = createSession({ commit, now: () => time });
    session.start();
    time += 25000;
    session.checkpoint();
    expect(commit).toHaveBeenLastCalledWith([{ day: '2026-12-31', seconds: 25 }]);
    time += 5000;
    session.stop();
    expect(commit).toHaveBeenLastCalledWith([{ day: '2026-12-31', seconds: 5 }]);
    expect(session.running()).toBe(false);
  });

  it('does not count time while the app is in the background', () => {
    const commit = vi.fn();
    let time = at(31, 10, 0);
    const session = createSession({ commit, now: () => time });
    session.start();
    time += 10000;
    session.pause();
    time += 600000;
    session.checkpoint();
    expect(commit).toHaveBeenCalledTimes(2);
    session.resume();
    time += 3000;
    session.stop();
    expect(commit).toHaveBeenLastCalledWith([{ day: '2026-12-31', seconds: 3 }]);
  });

  it('starts a new day when the session crosses midnight', () => {
    const commit = vi.fn();
    let time = at(31, 23, 59, 50);
    const session = createSession({ commit, now: () => time });
    session.start();
    time = nextDay(0, 0, 20);
    session.checkpoint();
    expect(commit).toHaveBeenLastCalledWith([
      { day: '2026-12-31', seconds: 10 },
      { day: '2027-01-01', seconds: 20 },
    ]);
  });

  it('caps a single session so an idle screen cannot inflate the day', () => {
    const commit = vi.fn();
    let time = at(31, 10, 0);
    const session = createSession({ commit, now: () => time, maxSeconds: 60 });
    session.start();
    time += 120000;
    session.stop();
    expect(commit).toHaveBeenLastCalledWith([{ day: '2026-12-31', seconds: 60 }]);
  });

  it('never commits an empty checkpoint', () => {
    const commit = vi.fn();
    const time = at(31, 10, 0);
    const session = createSession({ commit, now: () => time });
    session.start();
    session.checkpoint();
    session.checkpoint();
    expect(commit).toHaveBeenCalledTimes(1);
  });

  it('records the day it opened on, even if the clock is past midnight later', () => {
    const commit = vi.fn();
    let time = at(31, 23, 59, 59);
    const session = createSession({ commit, now: () => time });
    session.start();
    time = nextDay(0, 1);
    session.pause();
    expect(commit.mock.calls[0][0]).toEqual([{ day: '2026-12-31', seconds: 0 }]);
    expect(localDay(new Date(nextDay(0, 1)))).toBe('2027-01-01');
  });
});
