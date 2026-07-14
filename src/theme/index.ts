import { MD3LightTheme, type MD3Theme } from 'react-native-paper';

import { brand, neutral } from './colors';

export * from './colors';

/** Escala de espaçamento (múltiplos de 4) — evita "números mágicos" nos styles. */
export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;

/** Raio de borda padrão dos componentes (Material Design 3). */
export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  full: 999,
} as const;

/**
 * Tema Material Design 3 do app.
 * Sobrescreve apenas as cores da marca; o restante (tipografia, elevação,
 * animações) vem do MD3 padrão do React Native Paper.
 */
export const theme: MD3Theme = {
  ...MD3LightTheme,
  roundness: 2,
  colors: {
    ...MD3LightTheme.colors,
    primary: brand.primary,
    onPrimary: neutral.white,
    primaryContainer: brand.primaryLight,
    onPrimaryContainer: brand.primaryDark,
    secondary: brand.secondary,
    onSecondary: neutral.white,
    secondaryContainer: brand.secondaryLight,
    tertiary: brand.success,
    onTertiary: neutral.white,
    tertiaryContainer: brand.successLight,
    error: brand.error,
    errorContainer: brand.errorLight,
    background: neutral.background,
    surface: neutral.surface,
    surfaceVariant: neutral.surfaceVariant,
    onSurface: neutral.onSurface,
    onSurfaceVariant: neutral.onSurfaceVariant,
    outline: neutral.outline,
  },
};
