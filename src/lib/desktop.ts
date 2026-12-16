import { useSyncExternalStore } from 'react';

export const windowsDesktop = typeof location !== 'undefined' && location.protocol === 'syntax:' && location.hostname === 'app';
export type DesktopLayout = 'workspace' | 'focus';
const key = 'syntax.windows.layout';
const listeners = new Set<() => void>();
let layout: DesktopLayout = 'workspace';
if (windowsDesktop) {
  try { if (localStorage.getItem(key) === 'focus') layout = 'focus'; } catch { /* Prefer the default if storage is unavailable. */ }
}
function subscribe(callback: () => void) {
  listeners.add(callback);
  return () => { listeners.delete(callback); };
}
export function useDesktopLayout() { return useSyncExternalStore(subscribe, () => layout); }
export function setDesktopLayout(next: DesktopLayout) {
  if (layout === next) return;
  layout = next;
  try { localStorage.setItem(key, next); } catch { /* Keep the preference for this window. */ }
  for (const callback of listeners) callback();
}
