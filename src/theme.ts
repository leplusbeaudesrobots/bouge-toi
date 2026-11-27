import { useColorScheme } from 'react-native';

export interface Theme {
  bg: string;
  card: string;
  ink: string;
  muted: string;
  line: string;
  /** couleur d'action principale (boutons, sélection) */
  accent: string;
  accentSoft: string;
  /** texte posé sur accent */
  onAccent: string;
  /** couleur « victoire » (mini, XP, valider) */
  lime: string;
  limeSoft: string;
  /** texte posé sur lime */
  onLime: string;
  fire: string;
  fireSoft: string;
  green: string;
  greenSoft: string;
  gold: string;
  goldSoft: string;
  water: string;
  off: string;
}

export interface Ambiance {
  id: string;
  name: string;
  pitch: string;
  light: Theme;
  dark: Theme;
}

const common = { water: '#2E9BDA' };

export const AMBIANCES: Ambiance[] = [
  {
    id: 'terracotta',
    name: 'Terre cuite',
    pitch: 'Chaud, sportif rétro, papier crème',
    light: {
      ...common,
      bg: '#F6F0E8', card: '#FFFCF8', ink: '#2A1E17', muted: '#857266', line: '#EADFD3',
      accent: '#C9502A', accentSoft: '#F6DED3', onAccent: '#FFFFFF',
      lime: '#2F6F4F', limeSoft: '#DCEBE1', onLime: '#FFFFFF',
      fire: '#E0662F', fireSoft: '#FBE3D6', green: '#2F6F4F', greenSoft: '#DCEBE1',
      gold: '#E0A526', goldSoft: '#FBEFD2', off: '#EFE6DB',
    },
    dark: {
      ...common,
      bg: '#1A1411', card: '#251C17', ink: '#F6F0E8', muted: '#B09C8E', line: '#3A2C24',
      accent: '#E2683E', accentSoft: '#4A2A1D', onAccent: '#FFFFFF',
      lime: '#4FA97C', limeSoft: '#1E3A2C', onLime: '#0F1F17',
      fire: '#F07A45', fireSoft: '#4A2618', green: '#4FA97C', greenSoft: '#1E3A2C',
      gold: '#F0B93B', goldSoft: '#3F3118', off: '#2E231D',
    },
  },
  {
    id: 'lagon',
    name: 'Lagon',
    pitch: 'Frais et calme, sarcelle et ambre',
    light: {
      ...common,
      bg: '#EEF5F3', card: '#FFFFFF', ink: '#0F2522', muted: '#5F7773', line: '#D7E6E2',
      accent: '#0E7468', accentSoft: '#D2ECE7', onAccent: '#FFFFFF',
      lime: '#FFB23F', limeSoft: '#FFEFD2', onLime: '#2A1A00',
      fire: '#F2704A', fireSoft: '#FDE2D9', green: '#1C9C6B', greenSoft: '#D5F2E5',
      gold: '#F2B33D', goldSoft: '#FFF0CF', off: '#E1EDEA',
    },
    dark: {
      ...common,
      bg: '#0B1716', card: '#132321', ink: '#EAF5F2', muted: '#8DA8A3', line: '#22403B',
      accent: '#26A896', accentSoft: '#173B36', onAccent: '#04110F',
      lime: '#FFB23F', limeSoft: '#3D2D12', onLime: '#2A1A00',
      fire: '#FF8560', fireSoft: '#47251B', green: '#35C08A', greenSoft: '#143829',
      gold: '#F5BE4E', goldSoft: '#3E3016', off: '#1A2E2B',
    },
  },
  {
    id: 'encre',
    name: 'Encre',
    pitch: 'Éditorial : noir, blanc cassé, un seul corail',
    light: {
      ...common,
      bg: '#F3F2EE', card: '#FFFFFF', ink: '#121212', muted: '#6E6C66', line: '#E2E0D9',
      accent: '#121212', accentSoft: '#E6E4DE', onAccent: '#FFFFFF',
      lime: '#FF5A36', limeSoft: '#FFE1D9', onLime: '#FFFFFF',
      fire: '#FF5A36', fireSoft: '#FFE1D9', green: '#1F8A5B', greenSoft: '#DDF0E5',
      gold: '#D99A1E', goldSoft: '#F7ECD2', off: '#EAE8E2',
    },
    dark: {
      ...common,
      bg: '#0E0E0E', card: '#1A1A19', ink: '#F3F2EE', muted: '#A3A19B', line: '#2C2B29',
      accent: '#F3F2EE', accentSoft: '#2E2D2A', onAccent: '#121212',
      lime: '#FF6A48', limeSoft: '#432119', onLime: '#FFFFFF',
      fire: '#FF6A48', fireSoft: '#432119', green: '#3DBE85', greenSoft: '#143726',
      gold: '#F0B33B', goldSoft: '#3D3016', off: '#232321',
    },
  },
  {
    id: 'electrique',
    name: 'Électrique',
    pitch: 'La version de départ : violet et lime',
    light: {
      ...common,
      bg: '#F5F2FF', card: '#FFFFFF', ink: '#1C1530', muted: '#7A7392', line: '#E6E0F7',
      accent: '#6C4BFF', accentSoft: '#E7E0FF', onAccent: '#FFFFFF',
      lime: '#B8E62A', limeSoft: '#EEF9C9', onLime: '#1C1530',
      fire: '#FF6B3D', fireSoft: '#FFE3D8', green: '#22A06B', greenSoft: '#D6F3E5',
      gold: '#F5B93B', goldSoft: '#FFF1CF', off: '#ECE8F6',
    },
    dark: {
      ...common,
      bg: '#110D1C', card: '#1D1730', ink: '#F5F2FF', muted: '#A39CBC', line: '#2C2443',
      accent: '#8E73FF', accentSoft: '#2D2357', onAccent: '#FFFFFF',
      lime: '#C6F432', limeSoft: '#2E3A10', onLime: '#1C1530',
      fire: '#FF7A4F', fireSoft: '#47231A', green: '#3DBE85', greenSoft: '#143726',
      gold: '#F5B93B', goldSoft: '#3E3016', off: '#251E3A',
    },
  },
];

export function ambianceFor(id: string | undefined): Ambiance {
  return AMBIANCES.find((a) => a.id === id) ?? AMBIANCES[0];
}

export function useTheme(ambiance?: string): Theme {
  const a = ambianceFor(ambiance);
  return useColorScheme() === 'dark' ? a.dark : a.light;
}
