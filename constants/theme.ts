/**
 * Clove Design Token System — Dark & Light Mode
 */

// ─── Shared (non-color) tokens ─────────────────────────────────────────────

export const Spacing = {
  xs: 4, sm: 8, md: 16, lg: 24, xl: 32, xxl: 48, xxxl: 64,
};

export const Radii = {
  xs: 8, sm: 12, md: 16, lg: 24, xl: 32, xxl: 40, full: 9999,
};

export const Shadows = {
  primary: {
    shadowColor: '#6366f1',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 8,
  },
  subtle: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 4,
  },
};

// ─── ThemeColors interface ─────────────────────────────────────────────────

export interface ThemeColors {
  // Backgrounds
  background: string;
  surface: string;
  surfaceAlt: string;
  surfaceRaised: string;

  // Borders
  border: string;
  borderLight: string;
  borderFaint: string;

  // Brand (same in both modes)
  primary: string;
  primaryDark: string;
  primaryLight: string;
  primaryGlow: string;
  primaryGlowStrong: string;
  accent: string;
  accentLight: string;
  accentGlow: string;

  // Text
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  textDim: string;
  textFaint: string;

  // Semantic
  success: string;
  successBg: string;
  warning: string;
  warningBg: string;
  danger: string;
  dangerBg: string;
  info: string;
  infoBg: string;

  // Event type colours
  weddingColor: string;
  weddingBg: string;
  partyColor: string;
  partyBg: string;

  // Gradient pairs (tuple for LinearGradient)
  gradientPrimary: [string, string];
  gradientBackground: [string, string];  // full-screen bg gradient
  gradientSurface: [string, string];
  gradientSubtle: [string, string];
}

// ─── Dark palette ──────────────────────────────────────────────────────────

export const DarkColors: ThemeColors = {
  background: '#020617',
  surface: '#0f172a',
  surfaceAlt: '#1e293b',
  surfaceRaised: '#162032',

  border: '#1e293b',
  borderLight: '#334155',
  borderFaint: '#0f172a',

  primary: '#6366f1',
  primaryDark: '#4f46e5',
  primaryLight: '#818cf8',
  primaryGlow: 'rgba(99, 102, 241, 0.15)',
  primaryGlowStrong: 'rgba(99, 102, 241, 0.25)',
  accent: '#a855f7',
  accentLight: '#c084fc',
  accentGlow: 'rgba(168, 85, 247, 0.15)',

  textPrimary: '#f1f5f9',
  textSecondary: '#94a3b8',
  textMuted: '#64748b',
  textDim: '#475569',
  textFaint: '#334155',

  success: '#22c55e',
  successBg: 'rgba(34, 197, 94, 0.12)',
  warning: '#f59e0b',
  warningBg: 'rgba(245, 158, 11, 0.12)',
  danger: '#ef4444',
  dangerBg: 'rgba(239, 68, 68, 0.12)',
  info: '#38bdf8',
  infoBg: 'rgba(56, 189, 248, 0.12)',

  weddingColor: '#f43f5e',
  weddingBg: 'rgba(244, 63, 94, 0.12)',
  partyColor: '#f59e0b',
  partyBg: 'rgba(245, 158, 11, 0.12)',

  gradientPrimary: ['#6366f1', '#a855f7'],
  gradientBackground: ['#0a0a1a', '#020617'],
  gradientSurface: ['#0f172a', '#020617'],
  gradientSubtle: ['rgba(99, 102, 241, 0.08)', 'rgba(168, 85, 247, 0.04)'],
};

// ─── Light palette ─────────────────────────────────────────────────────────

export const LightColors: ThemeColors = {
  background: '#f8fafc',
  surface: '#ffffff',
  surfaceAlt: '#f1f5f9',
  surfaceRaised: '#f8fafc',

  border: '#e2e8f0',
  borderLight: '#cbd5e1',
  borderFaint: '#f1f5f9',

  primary: '#6366f1',
  primaryDark: '#4f46e5',
  primaryLight: '#818cf8',
  primaryGlow: 'rgba(99, 102, 241, 0.10)',
  primaryGlowStrong: 'rgba(99, 102, 241, 0.18)',
  accent: '#a855f7',
  accentLight: '#c084fc',
  accentGlow: 'rgba(168, 85, 247, 0.10)',

  textPrimary: '#0f172a',
  textSecondary: '#334155',
  textMuted: '#64748b',
  textDim: '#94a3b8',
  textFaint: '#cbd5e1',

  success: '#16a34a',
  successBg: 'rgba(22, 163, 74, 0.10)',
  warning: '#d97706',
  warningBg: 'rgba(217, 119, 6, 0.10)',
  danger: '#dc2626',
  dangerBg: 'rgba(220, 38, 38, 0.10)',
  info: '#0284c7',
  infoBg: 'rgba(2, 132, 199, 0.10)',

  weddingColor: '#e11d48',
  weddingBg: 'rgba(225, 29, 72, 0.10)',
  partyColor: '#d97706',
  partyBg: 'rgba(217, 119, 6, 0.10)',

  gradientPrimary: ['#6366f1', '#a855f7'],
  gradientBackground: ['#eef2ff', '#f8fafc'],
  gradientSurface: ['#ffffff', '#f8fafc'],
  gradientSubtle: ['rgba(99, 102, 241, 0.06)', 'rgba(168, 85, 247, 0.03)'],
};

// Backward-compat static export (replaced by useTheme() at runtime)
export const Colors = DarkColors;
