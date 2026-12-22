import { useEffect, useState } from 'react';

async function hasPrecache(): Promise<boolean> {
  if (typeof caches === 'undefined') return false;
  const keys = await caches.keys();
  return keys.some((key) => key.includes('workbox-precache'));
}

export function useOfflineStatus() {
  const [online, setOnline] = useState(() => navigator.onLine);
  const [ready, setReady] = useState(false);
  const [syncing, setSyncing] = useState(false);

  useEffect(() => {
    void hasPrecache().then(setReady);
    const goOnline = () => setOnline(true);
    const goOffline = () => setOnline(false);
    window.addEventListener('online', goOnline);
    window.addEventListener('offline', goOffline);
    return () => {
      window.removeEventListener('online', goOnline);
      window.removeEventListener('offline', goOffline);
    };
  }, []);

  const resync = async () => {
    setSyncing(true);
    try {
      const registration = await navigator.serviceWorker?.getRegistration();
      await registration?.update();
      await new Promise((resolve) => window.setTimeout(resolve, 700));
      setReady(await hasPrecache());
    } finally {
      setSyncing(false);
    }
  };

  return { online, ready, syncing, resync };
}
