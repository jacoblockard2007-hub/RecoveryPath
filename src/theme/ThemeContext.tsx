// src/theme/ThemeContext.tsx
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const THEME_KEY = '@recoverypath_theme';

export interface ThemeColors {
  // Backgrounds
  bgPrimary: string;
  bgSecondary: string;
  bgCard: string;
  bgCardAlt: string;
  bgInput: string;

  // Text
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  textFaint: string;

  // Borders
  border: string;
  borderLight: string;

  // Accent
  accent: string;
  accentBg: string;

  // Semantic
  success: string;
  danger: string;
  warning: string;
  info: string;

  // Status bar
  statusBar: 'light-content' | 'dark-content';
}

const darkColors: ThemeColors = {
  bgPrimary: '#0a0e1a',
  bgSecondary: '#12162a',
  bgCard: '#1a1f35',
  bgCardAlt: '#1a2f35',
  bgInput: '#1a1f35',

  textPrimary: '#ffffff',
  textSecondary: '#8b9bb4',
  textMuted: '#5a6078',
  textFaint: '#3a4060',

  border: '#2a2f45',
  borderLight: '#1e2235',

  accent: '#4ade80',
  accentBg: '#1a3525',

  success: '#4ade80',
  danger: '#ff4757',
  warning: '#fbbf24',
  info: '#3b82f6',

  statusBar: 'light-content',
};

const lightColors: ThemeColors = {
  bgPrimary: '#f0f2f5',
  bgSecondary: '#ffffff',
  bgCard: '#ffffff',
  bgCardAlt: '#f0fdf4',
  bgInput: '#f5f6f8',

  textPrimary: '#1a1a2e',
  textSecondary: '#5a6078',
  textMuted: '#8b9bb4',
  textFaint: '#b0b8c8',

  border: '#e0e4ea',
  borderLight: '#eef0f4',

  accent: '#16a34a',
  accentBg: '#dcfce7',

  success: '#16a34a',
  danger: '#dc2626',
  warning: '#d97706',
  info: '#2563eb',

  statusBar: 'dark-content',
};

interface ThemeContextType {
  isDark: boolean;
  colors: ThemeColors;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType>({
  isDark: true,
  colors: darkColors,
  toggleTheme: () => {},
});

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [isDark, setIsDark] = useState(true);

  useEffect(() => {
    AsyncStorage.getItem(THEME_KEY).then(saved => {
      if (saved === 'light') setIsDark(false);
      else if (saved === 'dark') setIsDark(true);
    });
  }, []);

  const toggleTheme = () => {
    const next = !isDark;
    setIsDark(next);
    AsyncStorage.setItem(THEME_KEY, next ? 'dark' : 'light');
  };

  const colors = isDark ? darkColors : lightColors;

  return (
    <ThemeContext.Provider value={{ isDark, colors, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
