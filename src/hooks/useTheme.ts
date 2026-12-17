import { useEffect, useState } from 'react';

export type ThemeMode = 'light' | 'dark';

const THEME_STORAGE_KEY = 'ma_ville_propre_theme';

let currentTheme: ThemeMode = 'light';
let initialized = false;
const listeners = new Set<() => void>();

function applyThemeToDOM(theme: ThemeMode) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  if (theme === 'dark') {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.setAttribute('content', theme === 'dark' ? '#0f172a' : '#059669');
  }
}

function initThemeStore() {
  if (initialized || typeof window === 'undefined') return;
  initialized = true;
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'dark' || saved === 'light') {
      currentTheme = saved;
    } else if (document.documentElement.classList.contains('dark')) {
      currentTheme = 'dark';
    }
  } catch {
    currentTheme = 'light';
  }
  applyThemeToDOM(currentTheme);
}

export function setThemeMode(theme: ThemeMode) {
  currentTheme = theme;
  applyThemeToDOM(theme);
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Ignore storage restrictions
  }
  listeners.forEach(fn => fn());
}

export function useTheme() {
  initThemeStore();
  const [, setTick] = useState(0);

  useEffect(() => {
    const update = () => setTick(t => t + 1);
    listeners.add(update);
    return () => {
      listeners.delete(update);
    };
  }, []);

  const toggleTheme = () => {
    setThemeMode(currentTheme === 'dark' ? 'light' : 'dark');
  };

  return {
    theme: currentTheme,
    isDark: currentTheme === 'dark',
    setTheme: setThemeMode,
    toggleTheme,
  };
}
