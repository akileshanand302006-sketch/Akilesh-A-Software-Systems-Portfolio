import { useEffect, useCallback } from 'react';

/**
 * Locked Obsidian Dark theme hook.
 */
export function useTheme() {
  const theme = 'dark';

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-theme', 'dark');
    root.style.colorScheme = 'dark';

    try {
      localStorage.setItem('portfolio-theme', 'dark');
    } catch {
      // localStorage unavailable
    }

    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', '#090A0D');
    }
  }, []);

  const toggleTheme = useCallback(() => {}, []);

  return { theme, toggleTheme, isDark: true };
}
