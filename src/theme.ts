import { useColorScheme } from 'react-native';

const light = {
  bg: '#F5F2FF',
  card: '#FFFFFF',
  ink: '#1C1530',
  muted: '#7A7392',
  line: '#E6E0F7',
  accent: '#6C4BFF',
  accentSoft: '#E7E0FF',
  lime: '#B8E62A',
  limeSoft: '#EEF9C9',
  fire: '#FF6B3D',
  fireSoft: '#FFE3D8',
  green: '#22A06B',
  greenSoft: '#D6F3E5',
  gold: '#F5B93B',
  goldSoft: '#FFF1CF',
  water: '#2E9BDA',
  off: '#ECE8F6',
};

export type Theme = typeof light;

const dark: Theme = {
  bg: '#110D1C',
  card: '#1D1730',
  ink: '#F5F2FF',
  muted: '#A39CBC',
  line: '#2C2443',
  accent: '#8E73FF',
  accentSoft: '#2D2357',
  lime: '#C6F432',
  limeSoft: '#2E3A10',
  fire: '#FF7A4F',
  fireSoft: '#47231A',
  green: '#3DBE85',
  greenSoft: '#143726',
  gold: '#F5B93B',
  goldSoft: '#3E3016',
  water: '#4BB2EE',
  off: '#251E3A',
};

export function useTheme(): Theme {
  return useColorScheme() === 'dark' ? dark : light;
}
