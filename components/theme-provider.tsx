'use client';

import { useEffect } from 'react';
import { COLOR_THEMES, DEFAULT_COLOR_THEME, type ColorTheme } from '@/lib/colors';

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    // Load saved theme from localStorage
    const savedTheme = localStorage.getItem('color-theme') as ColorTheme | null;
    const theme = savedTheme && savedTheme in COLOR_THEMES ? savedTheme : DEFAULT_COLOR_THEME;

    applyTheme(theme);

    // Listen for theme changes
    const handleThemeChange = (e: CustomEvent<ColorTheme>) => {
      applyTheme(e.detail);
    };

    window.addEventListener('theme-change', handleThemeChange as EventListener);

    return () => {
      window.removeEventListener('theme-change', handleThemeChange as EventListener);
    };
  }, []);

  return <>{children}</>;
}

function applyTheme(theme: ColorTheme) {
  const color = COLOR_THEMES[theme];
  document.documentElement.style.setProperty('--accent', color.value);
}

// Helper function to change theme
export function setColorTheme(theme: ColorTheme) {
  localStorage.setItem('color-theme', theme);
  applyTheme(theme);

  // Dispatch custom event to notify other components
  window.dispatchEvent(new CustomEvent('theme-change', { detail: theme }));
}

// Helper function to get current theme
export function getColorTheme(): ColorTheme {
  if (typeof window === 'undefined') return DEFAULT_COLOR_THEME;

  const saved = localStorage.getItem('color-theme') as ColorTheme | null;
  return saved && saved in COLOR_THEMES ? saved : DEFAULT_COLOR_THEME;
}
