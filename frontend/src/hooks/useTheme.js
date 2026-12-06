import { useCallback, useEffect, useState } from 'react';

const STORAGE_KEY = 'theme';

function currentTheme() {
  return document.documentElement.classList.contains('dark') ? 'dark' : 'light';
}

function applyTheme(theme) {
  const root = document.documentElement;
  root.classList.toggle('dark', theme === 'dark');
  root.classList.toggle('light', theme !== 'dark');
}

/**
 * Light/dark theme. The initial class is set by an inline script in index.html
 * (saved choice, else OS preference) so there is no flash before React loads.
 * Follows OS changes until the user picks a theme explicitly.
 */
export default function useTheme() {
  const [theme, setTheme] = useState(currentTheme);

  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-color-scheme: dark)');
    if (!mq) return undefined;
    const onChange = (e) => {
      if (localStorage.getItem(STORAGE_KEY)) return; // user choice wins
      const next = e.matches ? 'dark' : 'light';
      applyTheme(next);
      setTheme(next);
    };
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  const toggleTheme = useCallback(() => {
    const next = currentTheme() === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    try { localStorage.setItem(STORAGE_KEY, next); } catch { /* private mode */ }
    setTheme(next);
  }, []);

  return { theme, toggleTheme };
}
