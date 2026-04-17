import React, { createContext, useContext, useState, useEffect } from 'react';
import { useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SystemUI from 'expo-system-ui';
import { DarkColors, LightColors, ThemeColors } from '../constants/theme';
import { ENDPOINTS, USE_MOCK_DATA } from "../constants/Api";

export type ThemeMode = 'system' | 'dark' | 'light';

interface ThemeContextValue {
  colors: ThemeColors;
  scheme: 'dark' | 'light';
  mode: ThemeMode;
  setMode: (mode: ThemeMode) => void;
  isDark: boolean;
}

const THEME_KEY = '@clove/theme_mode';

const ThemeContext = createContext<ThemeContextValue>({
  colors: DarkColors,
  scheme: 'dark',
  mode: 'system',
  setMode: () => {},
  isDark: true,
});

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const systemScheme = useColorScheme();
  const [mode, setModeState] = useState<ThemeMode>('system');
  const [ready, setReady] = useState(false);

  // Restore persisted preference
  useEffect(() => {
    AsyncStorage.getItem(THEME_KEY)
      .then(saved => {
        if (saved === 'dark' || saved === 'light' || saved === 'system') {
          setModeState(saved);
        }
      })
      .finally(() => setReady(true));
  }, []);

  const setMode = async (newMode: ThemeMode) => {
    setModeState(newMode);
    await AsyncStorage.setItem(THEME_KEY, newMode);
  };

  const scheme: 'dark' | 'light' =
    mode === 'system' ? (systemScheme ?? 'dark') : mode;
  const colors = scheme === 'dark' ? DarkColors : LightColors;

  // Deep native fix: Dye the root OS "canvas" to match our theme
  useEffect(() => {
    if (ready) {
      // Use a timeout or a check to prevent rapid sequential calls
      const updateSystemUI = async () => {
        try {
          await SystemUI.setBackgroundColorAsync(colors.background);
        } catch (e) {
          console.warn("Failed to set system UI background:", e);
        }
      };
      updateSystemUI();
    }
  }, [colors.background, ready]);

  // Don't render children until we've loaded the persisted preference
  if (!ready) return null;

  return (
    <ThemeContext.Provider
      value={{ colors, scheme, mode, setMode, isDark: scheme === 'dark' }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
