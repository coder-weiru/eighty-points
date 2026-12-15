import { Platform } from 'react-native';

export const colors = {
  felt: '#1e6b4a',
  feltLight: '#2a8a60',
  feltDark: '#123f2c',
  rail: '#0d2e20',
  ink: '#1d1d1f',
  muted: '#6b6b70',
  paper: '#fffdf7',
  red: '#c8102e',
  gold: '#f2c14e',
  goldDark: '#9a7413',
  us: '#4aa3ff',
  them: '#ff9a4d',
  danger: '#c0392b',
  white: '#ffffff',
  glass: 'rgba(0,0,0,0.28)',
};

export const radius = 12;
export const nativeDriver = Platform.OS !== 'web';

export const shadow = {
  shadowColor: '#000',
  shadowOpacity: 0.3,
  shadowRadius: 6,
  shadowOffset: { width: 0, height: 3 },
  elevation: 4,
};
