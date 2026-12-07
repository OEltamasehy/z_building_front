import React, { createContext, useContext, useEffect, useState } from 'react';

interface ThemeModeContextValue {
  isDark: boolean;
  toggle: () => void;
}

const ThemeModeContext = createContext<ThemeModeContextValue | null>(null);

function getInitialIsDark() {
  if (typeof window === 'undefined') return false;
  return localStorage.getItem('zAdminTheme') === 'dark';
}

export const ThemeModeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isDark, setIsDark] = useState(getInitialIsDark);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    localStorage.setItem('zAdminTheme', isDark ? 'dark' : 'light');
  }, [isDark]);

  return (
    <ThemeModeContext.Provider value={{ isDark, toggle: () => setIsDark((v) => !v) }}>
      {children}
    </ThemeModeContext.Provider>
  );
};

export function useThemeMode() {
  const ctx = useContext(ThemeModeContext);
  if (!ctx) throw new Error('useThemeMode must be used within ThemeModeProvider');
  return ctx;
}
