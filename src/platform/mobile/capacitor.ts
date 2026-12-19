import { Capacitor } from '@capacitor/core';

export function isNativePlatform(): boolean {
  try {
    return Capacitor.isNativePlatform();
  } catch {
    return false;
  }
}

export function isTouchCapableDevice(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    isNativePlatform() ||
    'ontouchstart' in window ||
    navigator.maxTouchPoints > 0 ||
    window.matchMedia('(pointer: coarse)').matches
  );
}

export async function requestLandscapeFullscreen(): Promise<void> {
  try {
    if (document.documentElement.requestFullscreen && !document.fullscreenElement) {
      await document.documentElement.requestFullscreen();
    }
    const orientation = screen.orientation as unknown as {
      lock?: (mode: string) => Promise<void>;
    };
    if (orientation?.lock) {
      await orientation.lock('landscape');
    }
  } catch {
    // Graceful fallback when fullscreen/orientation lock is unsupported.
  }
}

export function attachHardwareBackHandler(onBack: () => boolean): () => void {
  const handlePopState = () => {
    const consumed = onBack();
    if (consumed) {
      window.history.pushState(null, '', window.location.href);
    }
  };
  window.addEventListener('popstate', handlePopState);
  return () => {
    window.removeEventListener('popstate', handlePopState);
  };
}
