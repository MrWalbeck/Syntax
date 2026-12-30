// The main navigation opens as a drawer on Android and stays as a sidebar on
// Windows. Both use the same list, so the two platforms look alike.
export const TAB_PATHS = ['/', '/learn', '/practice', '/progress', '/profile'];
export const isTabPath = (path: string) => TAB_PATHS.includes(path);
const event = 'syntax:open-menu';
export const openMenu = () => window.dispatchEvent(new Event(event));
export const onOpenMenu = (listener: () => void) => {
  window.addEventListener(event, listener);
  return () => window.removeEventListener(event, listener);
};
