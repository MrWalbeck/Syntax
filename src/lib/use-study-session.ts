import { useEffect } from 'react';
import { App } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';
import { activity, flush, useData } from '../store/data';
import { createSession, SESSION_CHECKPOINT_MS, type StudyPart } from './session';

function credit(parts: StudyPart[]) {
  if (!parts.length) return;
  useData.getState().change(data => parts.reduce((next, part) => activity(next, part.seconds, 0, part.day), data));
}

// Count an open study screen as study time. The day is recorded the moment the
// screen opens, time lands in short checkpoints and again whenever the app
// leaves the foreground, so a session that ends in the recents tray is kept.
export function useStudySession(active = true) {
  useEffect(() => {
    if (!active) return;
    const session = createSession({ commit: credit });
    session.start();
    const tick = window.setInterval(() => session.checkpoint(), SESSION_CHECKPOINT_MS);
    const leave = () => { session.pause(); void flush(); };
    const back = () => session.resume();
    const onVisibility = () => (document.visibilityState === 'hidden' ? leave() : back());
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('pagehide', leave);
    let disposed = false;
    let handles: { remove: () => void }[] = [];
    if (Capacitor.isNativePlatform()) {
      void Promise.all([
        App.addListener('pause', leave).catch(() => null),
        App.addListener('appStateChange', ({ isActive }) => (isActive ? back() : leave())).catch(() => null),
      ]).then(found => {
        handles = found.filter((handle): handle is NonNullable<typeof handle> => Boolean(handle));
        if (disposed) handles.forEach(handle => handle.remove());
      });
    }
    return () => {
      disposed = true;
      window.clearInterval(tick);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pagehide', leave);
      handles.forEach(handle => handle.remove());
      session.stop();
      void flush();
    };
  }, [active]);
}
