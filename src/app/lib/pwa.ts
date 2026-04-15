// PWA utilities for offline detection and management

export function registerServiceWorker() {
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      // Note: Service worker registration would happen here in production
      // For this prototype, we're using IndexedDB for offline storage
      console.log('PWA: Offline storage enabled via IndexedDB');
    });
  }
}

export function useOnlineStatus() {
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return isOnline;
}

// Check if app can be installed as PWA
export function checkInstallability() {
  let deferredPrompt: any = null;

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
  });

  return {
    canInstall: () => deferredPrompt !== null,
    promptInstall: async () => {
      if (!deferredPrompt) return false;

      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      deferredPrompt = null;

      return outcome === 'accepted';
    },
  };
}

// Import at top of file
import { useState, useEffect } from 'react';
