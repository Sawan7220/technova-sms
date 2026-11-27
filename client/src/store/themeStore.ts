import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type ThemeMode = 'light' | 'dark' | 'system';

interface ThemeState {
  theme: ThemeMode;
  isDark: boolean;
  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
}

export const applyThemeToDOM = (theme: ThemeMode): boolean => {
  const root = document.documentElement;
  let isDarkMode = false;

  if (theme === 'system') {
    isDarkMode = typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches;
  } else {
    isDarkMode = theme === 'dark';
  }

  if (isDarkMode) {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }

  return isDarkMode;
};

export const useThemeStore = create<ThemeState>()(
  persist(
    (set, get) => ({
      theme: 'light',
      isDark: false,
      setTheme: (theme: ThemeMode) => {
        const isDark = applyThemeToDOM(theme);
        set({ theme, isDark });
      },
      toggleTheme: () => {
        const isCurrentlyDark = get().isDark;
        const nextTheme: ThemeMode = isCurrentlyDark ? 'light' : 'dark';
        const isDark = applyThemeToDOM(nextTheme);
        set({ theme: nextTheme, isDark });
      },
    }),
    {
      name: 'sms-theme-mode',
      onRehydrateStorage: () => (state) => {
        if (state) {
          state.isDark = applyThemeToDOM(state.theme || 'light');
        }
      },
    }
  )
);

// Initialize theme immediately on script execution to avoid flash
if (typeof window !== 'undefined') {
  try {
    const raw = localStorage.getItem('sms-theme-mode');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed?.state?.theme) {
        applyThemeToDOM(parsed.state.theme);
      }
    }
  } catch (e) {
    // Ignore storage parse errors
  }
}
