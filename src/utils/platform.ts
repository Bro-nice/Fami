/**
 * Cross-OS runtime helpers (Web, PWA, Android, iOS, Tauri/Electron desktop wrapper).
 */

export function triggerHaptic(pattern: number | number[] = 18) {
  if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') return;
  try {
    navigator.vibrate(pattern);
  } catch {
    // Ignore unsupported vibration
  }
}

export function isCompactWidgetWindow(): boolean {
  if (typeof window === 'undefined') return false;
  return window.innerWidth <= 420 && window.innerHeight <= 420;
}

export function isDesktopShell(): boolean {
  if (typeof window === 'undefined') return false;
  const w = window as unknown as { __TAURI__?: unknown; process?: { versions?: { electron?: string } } };
  return Boolean(w.__TAURI__ || w.process?.versions?.electron);
}
