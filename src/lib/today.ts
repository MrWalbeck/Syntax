import { useEffect, useState } from 'react';

// A local-midnight timer, so screens showing today's numbers change at 12am
// even when the app stays open across it.
export function msUntilNextDay(now = new Date()): number {
  const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0, 50);
  return Math.max(1000, next.getTime() - now.getTime());
}

export function useToday(): Date {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    let timer = 0;
    const arm = () => { window.clearTimeout(timer); timer = window.setTimeout(tick, msUntilNextDay()); };
    const tick = () => { setNow(new Date()); arm(); };
    const visible = () => { if (document.visibilityState !== 'hidden') { setNow(new Date()); arm(); } };
    arm();
    document.addEventListener('visibilitychange', visible);
    return () => { window.clearTimeout(timer); document.removeEventListener('visibilitychange', visible); };
  }, []);
  return now;
}
