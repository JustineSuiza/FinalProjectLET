import { isCapacitorNative } from './device';

/** Shared API base — uses env override, native app fallback, or current page origin. */
export function getApiBase(): string {
  const env = import.meta.env.VITE_API_URL;
  if (env && typeof env === 'string') {
    return env.replace(/\/$/, '');
  }

  const isNative = isCapacitorNative();
  if (isNative) {
    // Native webview origins can be capacitor://localhost, so use a host reachable from the device.
    // Use 192.168.100.18 for physical devices (WiFi IP), 10.0.2.2 for emulator fallback
    return 'http://192.168.100.18:3001';
  }

  if (typeof window !== 'undefined' && window.location?.origin) {
    return window.location.origin;
  }

  return '';
}

export function apiUrl(path: string): string {
  const base = getApiBase();
  const segment = path.startsWith('/') ? path : `/${path}`;
  return `${base}/api${segment}`;
}
