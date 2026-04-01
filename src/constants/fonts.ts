import { Platform } from 'react-native';

export const FontFamily = {
  regular: Platform.select({ ios: 'SF Pro Display', android: 'sans-serif' }) ?? 'sans-serif',
  medium: Platform.select({ ios: 'SF Pro Display', android: 'sans-serif-medium' }) ?? 'sans-serif-medium',
  bold: Platform.select({ ios: 'SF Pro Display', android: 'sans-serif' }) ?? 'sans-serif',
};

export const FontSize = {
  xs: 10,
  sm: 12,
  md: 14,
  base: 16,
  lg: 18,
  xl: 20,
  xxl: 24,
  xxxl: 28,
  title: 32,
  hero: 40,
} as const;

export const FontWeight = {
  regular: '400' as const,
  medium: '500' as const,
  semibold: '600' as const,
  bold: '700' as const,
  extrabold: '800' as const,
};
