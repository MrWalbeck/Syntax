import { localDay } from './study';

// Study time is credited in short checkpoints while a study screen is open,
// instead of once when the screen closes. A lesson that is closed (or killed by
// Android) from inside itself therefore still records its day and its time.
export const SESSION_CHECKPOINT_MS = 20000;
export const SESSION_MAX_SECONDS = 3600;

export type StudyPart = { day: string; seconds: number };

// Split the time between two checkpoints across local midnights, so a session
// that runs past 12am credits each day only with the time spent in it.
export function splitStudyTime(from: number, to: number): StudyPart[] {
  const parts: StudyPart[] = [];
  let at = from;
  while (at < to) {
    const start = new Date(at);
    const midnight = new Date(start.getFullYear(), start.getMonth(), start.getDate() + 1).getTime();
    const end = Math.min(to, midnight);
    if (end <= at) break;
    const seconds = Math.floor((end - at) / 1000);
    if (seconds > 0) parts.push({ day: localDay(start), seconds });
    at = end;
  }
  return parts;
}

export type SessionOptions = {
  commit: (parts: StudyPart[]) => void;
  now?: () => number;
  maxSeconds?: number;
};

export type Session = {
  start: (at?: number) => void;
  checkpoint: (at?: number) => void;
  pause: (at?: number) => void;
  resume: (at?: number) => void;
  stop: (at?: number) => void;
  running: () => boolean;
};

export function createSession({ commit, now = Date.now, maxSeconds = SESSION_MAX_SECONDS }: SessionOptions): Session {
  let opened = 0;
  let last = 0;
  let live = false;
  let started = false;
  const flush = (at: number) => {
    if (!live) return;
    const end = Math.min(at, opened + maxSeconds * 1000);
    if (end <= last) return;
    const parts = splitStudyTime(last, end);
    last = end;
    if (parts.length) commit(parts);
  };
  return {
    // Opening a study screen records the day straight away: a session that is
    // cut short still counts as the day it started on.
    start(at = now()) { opened = at; last = at; live = true; started = true; commit([{ day: localDay(new Date(at)), seconds: 0 }]); },
    checkpoint(at = now()) { flush(at); },
    pause(at = now()) { flush(at); live = false; },
    resume(at = now()) { if (started) { last = at; live = true; } },
    stop(at = now()) { flush(at); live = false; },
    running() { return live; },
  };
}
