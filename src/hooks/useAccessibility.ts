import { useEffect, useState } from 'react';

const STORAGE_KEY = 'vesolize-accessibility';

interface Preferences {
  colorblind: boolean;
  reducedMotion: boolean;
}

function readPreferences(): Preferences {
  const systemReduced =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved) as Partial<Preferences>;
      return {
        colorblind: Boolean(parsed.colorblind),
        reducedMotion:
          typeof parsed.reducedMotion === 'boolean'
            ? parsed.reducedMotion
            : Boolean(systemReduced),
      };
    }
  } catch {
    // Ignore storage failures.
  }
  return { colorblind: false, reducedMotion: Boolean(systemReduced) };
}

export function useAccessibility() {
  const [preferences, setPreferences] = useState<Preferences>(readPreferences);

  useEffect(() => {
    document.documentElement.dataset.contrast = preferences.colorblind
      ? 'colorblind'
      : 'default';
    document.documentElement.dataset.reducedMotion = preferences.reducedMotion
      ? 'reduce'
      : 'no-preference';
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(preferences));
    } catch {
      // Ignore storage failures.
    }
  }, [preferences]);

  return {
    colorblind: preferences.colorblind,
    reducedMotion: preferences.reducedMotion,
    toggleColorblind: () =>
      setPreferences((current) => ({ ...current, colorblind: !current.colorblind })),
    toggleReducedMotion: () =>
      setPreferences((current) => ({ ...current, reducedMotion: !current.reducedMotion })),
  };
}
