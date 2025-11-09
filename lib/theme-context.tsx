'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';

type Theme = 'light' | 'dark' | 'system';
type ResolvedTheme = 'light' | 'dark';

interface ThemeContextType {
  theme: Theme;
  resolvedTheme: ResolvedTheme;
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<Theme>('light');
  const [resolvedTheme, setResolvedTheme] = useState<ResolvedTheme>('light');
  const [mounted, setMounted] = useState(false);

  // Load theme preference from settings or localStorage on mount
  useEffect(() => {
    try {
      // Check new settings format first
      const settingsJson = localStorage.getItem('kanban_user_settings');
      let themePreference: Theme = 'light';

      if (settingsJson) {
        const settings = JSON.parse(settingsJson);
        themePreference = settings.theme || 'light';
      } else {
        // Fall back to old theme storage
        const savedTheme = localStorage.getItem('theme') as Theme | null;
        themePreference = savedTheme || 'light';
      }

      setThemeState(themePreference);
      applyTheme(themePreference);
    } catch (error) {
      console.error('Failed to load theme:', error);
      applyTheme('light');
    }
    setMounted(true);
  }, []);

  const applyTheme = (newTheme: Theme) => {
    const root = document.documentElement;
    let resolvedThemeValue: ResolvedTheme = 'light';

    if (newTheme === 'system') {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      resolvedThemeValue = prefersDark ? 'dark' : 'light';
    } else {
      resolvedThemeValue = newTheme;
    }

    if (resolvedThemeValue === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }

    setResolvedTheme(resolvedThemeValue);

    // Update both old and new storage formats for backward compatibility
    localStorage.setItem('theme', resolvedThemeValue);

    // Update settings
    try {
      const settingsJson = localStorage.getItem('kanban_user_settings');
      const settings = settingsJson ? JSON.parse(settingsJson) : {};
      settings.theme = newTheme;
      localStorage.setItem('kanban_user_settings', JSON.stringify(settings));
    } catch (error) {
      console.error('Failed to save theme setting:', error);
    }
  };

  const setTheme = (newTheme: Theme) => {
    setThemeState(newTheme);
    applyTheme(newTheme);
  };

  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
  };

  // Listen for system theme changes when in system mode
  useEffect(() => {
    if (theme !== 'system') return;

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = () => {
      applyTheme('system');
    };

    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, [theme]);

  // Prevent flash of unstyled content
  if (!mounted) {
    return <>{children}</>;
  }

  return (
    <ThemeContext.Provider value={{ theme, resolvedTheme, setTheme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return context;
}
