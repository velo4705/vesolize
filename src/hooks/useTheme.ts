import { useLayoutEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';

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

function applyTheme(theme: Theme) {
  const root = document.documentElement;
  root.dataset.theme = theme;

  try {
    localStorage.setItem(STORAGE_KEY, theme);
  } catch {
    // Ignore storage failures.
  }

  const meta = document.querySelector('meta[name="theme-color"]');
  const board = getComputedStyle(root).getPropertyValue('--color-board').trim();
  if (meta && board) meta.setAttribute('content', board);
}

export function useTheme() {
  const [theme, setTheme] = useState<Theme>(readTheme);
  const previousTheme = useRef<Theme | null>(null);

  useLayoutEffect(() => {
    const root = document.documentElement;
    const changed = previousTheme.current !== null && previousTheme.current !== theme;
    previousTheme.current = theme;

    if (!changed) {
      applyTheme(theme);
      return;
    }

    root.setAttribute('data-theme-switching', '');
    applyTheme(theme);
    const timer = window.setTimeout(() => {
      root.removeAttribute('data-theme-switching');
    }, 260);

    return () => window.clearTimeout(timer);
  }, [theme]);

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!document.startViewTransition || reduceMotion) {
      setTheme(next);
      return;
    }

    let applied = false;
    let fallback = 0;

    const apply = () => {
      if (applied) return;
      applied = true;
      window.clearTimeout(fallback);
      flushSync(() => setTheme(next));
    };

    const transition = document.startViewTransition(apply);
    transition.ready.catch(() => {});
    transition.finished.catch(() => {});
    // Some embedded browsers expose the API but never run its callback.
    fallback = window.setTimeout(apply, 120);
  };

  return { theme, toggleTheme };
}
