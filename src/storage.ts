import AsyncStorage from '@react-native-async-storage/async-storage';
import type { RunKind } from './program';

export interface SetLog {
  exerciseId: string;
  /** répétitions ou secondes, une valeur par série faite */
  values: number[];
  /** kg (par haltère ou kettlebell), absent si poids du corps */
  weight?: number;
}

interface Base {
  id: string;
  /** dayKey */
  date: string;
  /** ISO */
  at: string;
}

export type Activity =
  | (Base & { type: 'mini'; exerciseId: string; amount: number })
  | (Base & { type: 'muscu'; sessionId: string; sets: SetLog[] })
  | (Base & {
      type: 'course';
      kind: RunKind;
      /** index de l'étape du plan suivie (absent = sortie libre) */
      planStep?: number;
      minutes: number;
      km: number;
      feel: 1 | 2 | 3;
      /** douleur pendant ou après, 0 à 10 */
      pain?: number;
    })
  | (Base & { type: 'natation'; minutes: number; meters: number });

export interface Settings {
  reminder: { hour: number; minute: number };
  relance: boolean;
  weeklyGoal: number;
  dumbbellKg: number;
  kettlebellKg: number | null;
  pauseEau: boolean;
  /** échelle de variantes -> exercice choisi */
  variants: Record<string, string>;
  /** poids de corps en kg (pour la cible de protéines) */
  bodyKg: number;
  /** ambiance de couleurs choisie (vide = pas encore choisie) */
  ambiance?: string;
  /** secondes ajoutées ou retirées à tous les repos */
  restOffset: number;
}

export interface Draft {
  sessionId: string;
  startedAt: string;
  express?: boolean;
  sets: SetLog[];
}

export interface AppState {
  activities: Activity[];
  settings: Settings;
  /** dayKey -> nombre de relances du mini */
  rerolls: Record<string, number>;
  draft: Draft | null;
}

const KEY = 'bouge-toi/state/v1';

export const DEFAULT_SETTINGS: Settings = {
  reminder: { hour: 20, minute: 0 },
  relance: true,
  weeklyGoal: 2,
  dumbbellKg: 6,
  kettlebellKg: null,
  pauseEau: true,
  variants: {},
  bodyKg: 65,
  restOffset: 0,
};

export const EMPTY_STATE: AppState = { activities: [], settings: DEFAULT_SETTINGS, rerolls: {}, draft: null };

export async function loadState(): Promise<AppState> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (raw) {
      const p = JSON.parse(raw) as Partial<AppState>;
      return {
        activities: p.activities ?? [],
        settings: { ...DEFAULT_SETTINGS, ...(p.settings ?? {}) },
        rerolls: p.rerolls ?? {},
        draft: p.draft ?? null,
      };
    }
  } catch {
    // stockage illisible : on repart proprement
  }
  return EMPTY_STATE;
}

export async function saveState(state: AppState): Promise<void> {
  await AsyncStorage.setItem(KEY, JSON.stringify(state));
}

export function newId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}
