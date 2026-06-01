/** Viewport breakpoint aligned with mobile student app layout. */
const MOBILE_MAX_WIDTH = 767;

export function isCapacitorNative(): boolean {
  if (typeof window === 'undefined') return false;
  const cap = (window as Window & { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor;
  return cap?.isNativePlatform?.() === true;
}

export function isMobileViewport(): boolean {
  if (typeof window === 'undefined') return false;
  return window.innerWidth <= MOBILE_MAX_WIDTH;
}

/** True when running as an installed PWA. */
export function isStandalonePwa(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    (window.navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

/** Students take quizzes on mobile / installed app only — not desktop web. */
export function isStudentAppAccess(): boolean {
  return isCapacitorNative() || isMobileViewport() || isStandalonePwa();
}

/** Teacher CMS is intended for desktop/laptop web browsers. */
export function isTeacherWebAccess(): boolean {
  return !isCapacitorNative() && !isMobileViewport();
}
