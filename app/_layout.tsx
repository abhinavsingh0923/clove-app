import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ThemeProvider as NavThemeProvider, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { ThemeProvider, useTheme } from '../context/ThemeContext';
import { DeepLinkService } from '../services/DeepLinkService';
import { useEffect } from 'react';
import { useAuthStore } from '../store/authStore';
import { authApi } from '../services/apiService';

function RootStack() {
  const { colors, isDark } = useTheme();

  // Create a custom navigation theme that matches our app tokens
  const navigationTheme = {
    ...(isDark ? DarkTheme : DefaultTheme),
    colors: {
      ...(isDark ? DarkTheme.colors : DefaultTheme.colors),
      primary: colors.primary,
      background: colors.background,
      card: colors.surface,
      text: colors.textPrimary,
      border: colors.border,
      notification: colors.primary,
    },
  };

  return (
    <NavThemeProvider value={navigationTheme}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <Stack screenOptions={{ 
        headerShown: false,
        contentStyle: { backgroundColor: colors.background },
        headerStyle: { backgroundColor: colors.background },
      }}>
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="events/create" options={{ presentation: 'modal' }} />
        <Stack.Screen name="events/[id]/index" />
        <Stack.Screen name="events/[id]/gallery" />
        <Stack.Screen name="events/[id]/qr" />
        <Stack.Screen name="events/[id]/uploaders" />
        <Stack.Screen name="events/[id]/upload" />
        <Stack.Screen name="guest/[eventId]/my-photos" />
        <Stack.Screen name="invite/[token]" options={{ presentation: 'modal' }} />
        <Stack.Screen name="join/[token]" options={{ presentation: 'modal' }} />
      </Stack>
    </NavThemeProvider>
  );
}

export default function RootLayout() {
  useEffect(() => {
    // Check for deferred links (QR and Invite) on startup
    const initializeApp = async () => {
      // 1. Check Link logic
      await DeepLinkService.checkDeferredLink();
      await DeepLinkService.checkDeferredInvite();

      // 2. Validate session if authenticated
      const { isAuthenticated, accessToken, logout } = useAuthStore.getState();
      if (isAuthenticated && accessToken) {
        try {
          await authApi.verifyToken(accessToken);
        } catch (error) {
          console.warn('Session expired on startup, logging out.');
          logout();
        }
      }
    };
    initializeApp();
  }, []);

  return (
    <ThemeProvider>
      <RootStack />
    </ThemeProvider>
  );
}
