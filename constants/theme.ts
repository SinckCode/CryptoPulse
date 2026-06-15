import { Platform } from 'react-native';

// Paleta CryptoPulse — tema oscuro estilo trading
export const Colors = {
  light: {
    text: '#DAE3EE',
    background: '#0B141C',
    tint: '#58A6FF',
    icon: '#8B919D',
    tabIconDefault: '#8B919D',
    tabIconSelected: '#58A6FF',
  },
  dark: {
    text: '#DAE3EE',
    background: '#0B141C',
    tint: '#58A6FF',
    icon: '#8B919D',
    tabIconDefault: '#8B919D',
    tabIconSelected: '#58A6FF',
  },
};

// Colores semánticos de la app
export const AppColors = {
  background: '#0B141C',
  surface: '#141C24',
  surfaceHigh: '#222B33',
  surfaceBright: '#313A43',
  textPrimary: '#DAE3EE',
  textSecondary: '#C0C7D4',
  textMuted: '#8B919D',
  primary: '#58A6FF',
  positive: '#67DF70',
  negative: '#FF7B70',
  border: '#414752',
};

export const Fonts = Platform.select({
  ios: {
    sans: 'system-ui',
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    mono: 'monospace',
  },
});
