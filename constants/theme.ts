import { Platform } from 'react-native';

// Paleta CryptoPulse — estilo Binance
export const Colors = {
  light: {
    text: '#EAECEF',
    background: '#181A20',
    tint: '#F0B90B',
    icon: '#848E9C',
    tabIconDefault: '#848E9C',
    tabIconSelected: '#F0B90B',
  },
  dark: {
    text: '#EAECEF',
    background: '#181A20',
    tint: '#F0B90B',
    icon: '#848E9C',
    tabIconDefault: '#848E9C',
    tabIconSelected: '#F0B90B',
  },
};

export const AppColors = {
  background: '#181A20',
  surface: '#1E2329',
  surfaceHigh: '#2B3139',
  surfaceBright: '#363C45',
  textPrimary: '#EAECEF',
  textSecondary: '#B7BDC6',
  textMuted: '#848E9C',
  primary: '#F0B90B',
  primaryDark: '#C99400',
  positive: '#0ECB81',
  negative: '#F6465D',
  border: '#2B3139',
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
