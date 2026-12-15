import { useEffect, useState } from 'react';

export type Theme = 'light' | 'dark';

const STORAGE_KEY = 'vesolize-theme';

function readTheme(): Theme {
  const fromDocument = document.documentElement.dataset.theme;
  if (fromDocument === 'dark' || fromDocument === 'light') return fromDocument;

  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
  } catch {
    // Storage can be unavailable in private contexts.
  }

  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function useTheme() {
  const [theme, setTheme] = useState<Theme>(readTheme);

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-theme-switching', '');
    root.dataset.theme = theme;

    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      // Ignore storage failures.
    }

    const meta = document.querySelector('meta[name="theme-color"]');
    const board = getComputedStyle(root).getPropertyValue('--color-board').trim();
    if (meta && board) meta.setAttribute('content', board);

    const frame = requestAnimationFrame(() => {
      root.removeAttribute('data-theme-switching');
    });

    return () => cancelAnimationFrame(frame);
  }, [theme]);

  return {
    theme,
    toggleTheme: () => setTheme((current) => (current === 'dark' ? 'light' : 'dark')),
  };
}
