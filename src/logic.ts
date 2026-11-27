import { addDays, daysBetween, weekStart } from './dates';
import {
  blockExercise,
  EXERCISES,
  LADDERS,
  ladderOf,
  MINIS,
  RUN_LOOP_FROM,
  RUN_PLAN,
  RUN_STEPS,
  SESSIONS,
  type Block,
  type MiniDef,
  type RunBloc,
  type RunStep,
  type SessionTemplate,
} from './program';
import type { Activity, AppState, SetLog, Settings } from './storage';

// ---------- XP & niveaux ----------

export const XP = {
  mini: 10,
  miniBonus: 5,
  muscu: 50,
  perSet: 2,
  course: 40,
  perKm: 5,
  natation: 40,
  per100m: 2,
  record: 15,
  semaine: 50,
  badge: 20,
};

const TITRES = [
  'Canapé repenti',
  'Larve motivée',
  'Chaton musclé',
  'Écureuil vif',
  'Loutre athlétique',
  'Chèvre des montagnes',
  'Renard endurant',
  'Ours tranquille mais costaud',
  'Guépard du dimanche',
  'Titan de salon',
  'Héros du tapis',
  'Machine bienveillante',
  'Légende de Rennes',
  'Demi-dieu du gainage',
  'Mythe vivant',
];

/** XP total nécessaire pour atteindre le niveau n (n >= 1). */
export function xpForLevel(n: number): number {
  return 50 * n * (n - 1);
}

export function levelInfo(xp: number) {
  let level = 1;
  while (xpForLevel(level + 1) <= xp) level++;
  const from = xpForLevel(level);
  const to = xpForLevel(level + 1);
  return {
    level,
    title: TITRES[Math.min(level - 1, TITRES.length - 1)],
    into: xp - from,
    span: to - from,
  };
}

// ---------- Série & jokers ----------

export const JOKERS_AU_DEPART = 2;
export const JOKERS_MAX = 3;
export const JOURS_POUR_JOKER = 7;

export type DayStatus = 'actif' | 'joker' | 'repos';

export interface StreakInfo {
  streak: number;
  best: number;
  jokers: number;
  jokerProgress: number;
  todayActive: boolean;
  status: Record<string, DayStatus>;
  /** série au soir de chaque jour actif */
  streakOn: Record<string, number>;
}

/**
 * Un jour sans activité consomme un joker (la série tient sans monter).
 * Plus de joker : la série repart, mais le record reste. Aujourd'hui ne compte jamais comme raté.
 */
export function computeStreak(activeDays: Set<string>, today: string): StreakInfo {
  const keys = [...activeDays].filter((k) => k <= today).sort();
  const status: Record<string, DayStatus> = {};
  const streakOn: Record<string, number> = {};
  let streak = 0;
  let best = 0;
  let jokers = JOKERS_AU_DEPART;
  let progress = 0;
  const todayActive = activeDays.has(today);

  if (keys.length) {
    for (let d = keys[0]; d <= today; d = addDays(d, 1)) {
      if (activeDays.has(d)) {
        streak++;
        progress++;
        status[d] = 'actif';
        if (progress >= JOURS_POUR_JOKER) {
          progress = 0;
          jokers = Math.min(JOKERS_MAX, jokers + 1);
        }
        streakOn[d] = streak;
      } else if (d === today) {
        // pas encore joué aujourd'hui : rien n'est perdu
      } else if (jokers > 0 && streak > 0) {
        jokers--;
        status[d] = 'joker';
      } else {
        streak = 0;
        progress = 0;
        status[d] = 'repos';
      }
      best = Math.max(best, streak);
    }
  }
  return { streak, best, jokers, jokerProgress: progress, todayActive, status, streakOn };
}

// ---------- Records ----------

export interface ExerciseRecord {
  /** meilleure série (reps ou secondes) */
  value: number;
  /** charge max utilisée */
  weight: number;
  /** meilleure série reps × charge */
  volume: number;
}

export interface RunRecords {
  km: number;
  minutes: number;
  /** min/km, sur les sorties de 3 km et plus */
  pace: number | null;
  /** temps estimé sur 5 km, sorties de 5 km et plus */
  fiveK: number | null;
}

export interface RecordHit {
  label: string;
  value: string;
}

// ---------- Badges ----------

export interface Counters {
  minis: number;
  muscu: number;
  runs: number;
  swims: number;
  km: number;
  pompes: number;
  records: number;
  weeksOk: number;
  sessionsDone: Set<string>;
  streak: number;
  level: number;
  kettlebell: boolean;
  longestRun: number;
  hour: number;
  gapBefore: number;
  planIndex: number;
}

export interface Badge {
  id: string;
  emoji: string;
  name: string;
  hint: string;
  test: (c: Counters) => boolean;
}

export const BADGES: Badge[] = [
  { id: 'premier', emoji: '🌱', name: 'Premier pas', hint: 'Faire une première activité', test: (c) => c.minis + c.muscu + c.runs + c.swims >= 1 },
  { id: 'mini10', emoji: '🍬', name: 'Dix bonbons', hint: '10 minis du jour', test: (c) => c.minis >= 10 },
  { id: 'mini50', emoji: '🍭', name: 'Accro aux minis', hint: '50 minis du jour', test: (c) => c.minis >= 50 },
  { id: 'seance1', emoji: '🏋️', name: 'Baptême de fonte', hint: 'Première séance de muscu', test: (c) => c.muscu >= 1 },
  { id: 'abc', emoji: '🔤', name: 'ABC', hint: 'Faire les séances A, B et C', test: (c) => c.sessionsDone.size >= 3 },
  { id: 'seance10', emoji: '🛠️', name: 'Bricoleur de muscles', hint: '10 séances de muscu', test: (c) => c.muscu >= 10 },
  { id: 'seance25', emoji: '🏛️', name: 'Statue grecque en cours', hint: '25 séances de muscu', test: (c) => c.muscu >= 25 },
  { id: 'run1', emoji: '👟', name: 'Lacets serrés', hint: 'Première course', test: (c) => c.runs >= 1 },
  { id: 'run10', emoji: '🦌', name: 'Cerf urbain', hint: '10 courses', test: (c) => c.runs >= 10 },
  { id: '5k', emoji: '5️⃣', name: 'Cinq bornes', hint: 'Une course de 5 km ou plus', test: (c) => c.longestRun >= 5 },
  { id: '8k', emoji: '🎱', name: 'Huit bornes', hint: 'Une course de 8 km ou plus', test: (c) => c.longestRun >= 8 },
  { id: 'bloc1', emoji: '🧱', name: 'Fondations posées', hint: 'Finir le bloc 1 du plan course', test: (c) => c.planIndex >= 8 },
  { id: 'bloc2', emoji: '🏗️', name: 'Coureur construit', hint: 'Finir le bloc 2 du plan course', test: (c) => c.planIndex >= 17 },
  { id: 'km42', emoji: '🗺️', name: 'Marathon en kit', hint: '42 km cumulés', test: (c) => c.km >= 42 },
  { id: 'km100', emoji: '🌍', name: 'Tour de Bretagne', hint: '100 km cumulés', test: (c) => c.km >= 100 },
  { id: 'pompes100', emoji: '💯', name: 'Cent pompes', hint: '100 pompes au total', test: (c) => c.pompes >= 100 },
  { id: 'pompes500', emoji: '🦍', name: 'Gorille sympa', hint: '500 pompes au total', test: (c) => c.pompes >= 500 },
  { id: 'pompes1000', emoji: '🐉', name: 'Mille pompes', hint: '1000 pompes au total', test: (c) => c.pompes >= 1000 },
  { id: 'serie7', emoji: '🔥', name: 'Une semaine pleine', hint: 'Série de 7 jours', test: (c) => c.streak >= 7 },
  { id: 'serie30', emoji: '☄️', name: 'Un mois en feu', hint: 'Série de 30 jours', test: (c) => c.streak >= 30 },
  { id: 'serie100', emoji: '🌋', name: 'Volcan', hint: 'Série de 100 jours', test: (c) => c.streak >= 100 },
  { id: 'semaine1', emoji: '✅', name: 'Contrat rempli', hint: 'Atteindre l’objectif de la semaine', test: (c) => c.weeksOk >= 1 },
  { id: 'semaine4', emoji: '📅', name: 'Quatre semaines réussies', hint: 'Objectif hebdo atteint 4 fois', test: (c) => c.weeksOk >= 4 },
  { id: 'record1', emoji: '🏆', name: 'Plus fort qu’hier', hint: 'Battre un premier record', test: (c) => c.records >= 1 },
  { id: 'record10', emoji: '👑', name: 'Collectionneur de records', hint: '10 records battus', test: (c) => c.records >= 10 },
  { id: 'kettle', emoji: '🔔', name: 'Ding ding', hint: 'Utiliser une kettlebell', test: (c) => c.kettlebell },
  { id: 'nage', emoji: '🐬', name: 'Dauphin', hint: 'Première séance de natation', test: (c) => c.swims >= 1 },
  { id: 'matin', emoji: '🌅', name: 'Lève-tôt', hint: 'Bouger avant 8h', test: (c) => c.hour < 8 },
  { id: 'nuit', emoji: '🦉', name: 'Hibou', hint: 'Bouger après 22h', test: (c) => c.hour >= 22 },
  { id: 'retour', emoji: '🪃', name: 'Le retour', hint: 'Revenir après 4 jours ou plus de pause', test: (c) => c.gapBefore >= 4 },
  { id: 'niveau5', emoji: '⭐', name: 'Niveau 5', hint: 'Atteindre le niveau 5', test: (c) => c.level >= 5 },
  { id: 'niveau10', emoji: '🌟', name: 'Niveau 10', hint: 'Atteindre le niveau 10', test: (c) => c.level >= 10 },
];

// ---------- Rejeu complet ----------

export interface ActivityResult {
  xp: number;
  records: RecordHit[];
  badges: Badge[];
  weekGoalReached: boolean;
  levelUp: number | null;
}

export interface Summary {
  xp: number;
  level: ReturnType<typeof levelInfo>;
  streak: StreakInfo;
  week: { start: string; count: number; goal: number; days: Record<string, Activity['type'][]> };
  weeksOk: number;
  records: Record<string, ExerciseRecord>;
  run: RunRecords;
  badges: Record<string, string>;
  results: Record<string, ActivityResult>;
  totals: { minis: number; muscu: number; runs: number; swims: number; km: number; pompes: number };
}

const isRealSession = (a: Activity) => a.type !== 'mini';

export function sortActivities(list: Activity[]): Activity[] {
  return [...list].sort((a, b) => (a.at < b.at ? -1 : a.at > b.at ? 1 : 0));
}

function fmt(n: number): string {
  return Number.isInteger(n) ? String(n) : n.toFixed(1).replace('.', ',');
}

export function formatPace(p: number): string {
  const m = Math.floor(p);
  const s = Math.round((p - m) * 60);
  return s === 60 ? `${m + 1}'00` : `${m}'${String(s).padStart(2, '0')}`;
}

export function formatMinutes(min: number): string {
  const m = Math.floor(min);
  const s = Math.round((min - m) * 60);
  return s ? `${m} min ${String(s).padStart(2, '0')}` : `${m} min`;
}

export function computeSummary(state: AppState, today: string): Summary {
  const acts = sortActivities(state.activities).filter((a) => a.date <= today);
  const activeDays = new Set(acts.map((a) => a.date));
  const streak = computeStreak(activeDays, today);

  const records: Record<string, ExerciseRecord> = {};
  const run: RunRecords = { km: 0, minutes: 0, pace: null, fiveK: null };
  const badges: Record<string, string> = {};
  const results: Record<string, ActivityResult> = {};
  const weekCount: Record<string, number> = {};
  const minisPerDay: Record<string, number> = {};
  const c: Counters = {
    minis: 0, muscu: 0, runs: 0, swims: 0, km: 0, pompes: 0, records: 0, weeksOk: 0,
    sessionsDone: new Set(), streak: 0, level: 1, kettlebell: false, longestRun: 0, hour: 12, gapBefore: 0, planIndex: 0,
  };
  let lastRunDate: string | null = null;
  let xp = 0;
  let lastDay: string | null = null;

  const touch = (exerciseId: string, value: number, weight: number | undefined, hits: RecordHit[]) => {
    const ex = EXERCISES[exerciseId];
    const w = weight ?? 0;
    const prev = records[exerciseId];
    const unit = ex?.kind === 'hold' ? 's' : ' reps';
    if (!prev) {
      records[exerciseId] = { value, weight: w, volume: value * w };
      return;
    }
    if (value > prev.value) {
      hits.push({ label: ex?.name ?? exerciseId, value: `${value}${unit}` });
      prev.value = value;
    }
    if (w > prev.weight) {
      hits.push({ label: `${ex?.name ?? exerciseId} (charge)`, value: `${fmt(w)} kg` });
      prev.weight = w;
    }
    if (w > 0 && value * w > prev.volume) {
      // record de volume seulement s'il n'est pas déjà célébré par les deux autres
      if (!hits.some((h) => h.label.startsWith(ex?.name ?? exerciseId))) {
        hits.push({ label: `${ex?.name ?? exerciseId} (reps × kg)`, value: `${value} × ${fmt(w)} kg` });
      }
      prev.volume = value * w;
    }
  };

  for (const a of acts) {
    const hits: RecordHit[] = [];
    let gain = 0;
    const levelBefore = levelInfo(xp).level;

    c.gapBefore = lastDay && lastDay !== a.date ? daysBetween(lastDay, a.date) - 1 : 0;
    c.hour = new Date(a.at).getHours();

    if (a.type === 'mini') {
      minisPerDay[a.date] = (minisPerDay[a.date] ?? 0) + 1;
      gain += minisPerDay[a.date] === 1 ? XP.mini : XP.miniBonus;
      c.minis++;
      if (a.exerciseId === 'pompes') c.pompes += a.amount;
      touch(a.exerciseId, a.amount, undefined, hits);
    } else if (a.type === 'muscu') {
      c.muscu++;
      c.sessionsDone.add(a.sessionId);
      const nSets = a.sets.reduce((n, s) => n + s.values.length, 0);
      gain += XP.muscu + XP.perSet * nSets;
      for (const s of a.sets) {
        if (EXERCISES[s.exerciseId]?.load === 'kettlebell' && s.values.length) c.kettlebell = true;
        if (s.exerciseId === 'pompes') c.pompes += s.values.reduce((x, y) => x + y, 0);
        if (!s.values.length) continue;
        // meilleure série de la séance
        let bestI = 0;
        s.values.forEach((v, i) => {
          if (v > s.values[bestI]) bestI = i;
        });
        touch(s.exerciseId, s.values[bestI], s.weight, hits);
      }
    } else if (a.type === 'course') {
      c.planIndex = advancePlan(c.planIndex, a, lastRunDate).index;
      lastRunDate = a.date;
      c.runs++;
      c.km += a.km;
      c.longestRun = Math.max(c.longestRun, a.km);
      gain += XP.course + Math.round(XP.perKm * a.km);
      const had = c.runs > 1;
      if (a.km > run.km) {
        if (had) hits.push({ label: 'Plus longue course', value: `${fmt(a.km)} km` });
        run.km = a.km;
      }
      if (a.minutes > run.minutes) {
        if (had && a.km <= run.km - 0.001) hits.push({ label: 'Plus longue durée', value: formatMinutes(a.minutes) });
        run.minutes = a.minutes;
      }
      if (a.km >= 3 && a.minutes > 0) {
        const pace = a.minutes / a.km;
        if (run.pace !== null && pace < run.pace) hits.push({ label: 'Meilleure allure', value: `${formatPace(pace)} /km` });
        if (run.pace === null || pace < run.pace) run.pace = pace;
      }
      if (a.km >= 5 && a.minutes > 0) {
        const t = (a.minutes * 5) / a.km;
        if (run.fiveK !== null && t < run.fiveK) hits.push({ label: 'Temps sur 5 km', value: formatMinutes(t) });
        if (run.fiveK === null || t < run.fiveK) run.fiveK = t;
      }
    } else {
      c.swims++;
      gain += XP.natation + Math.round((a.meters / 100) * XP.per100m);
    }

    c.records += hits.length;
    gain += hits.length * XP.record;

    let weekGoalReached = false;
    if (isRealSession(a)) {
      const w = weekStart(a.date);
      weekCount[w] = (weekCount[w] ?? 0) + 1;
      if (weekCount[w] === state.settings.weeklyGoal) {
        weekGoalReached = true;
        c.weeksOk++;
        gain += XP.semaine;
      }
    }

    c.streak = streak.streakOn[a.date] ?? 0;
    c.level = levelInfo(xp + gain).level;

    const newBadges: Badge[] = [];
    for (const b of BADGES) {
      if (!badges[b.id] && b.test(c)) {
        badges[b.id] = a.date;
        newBadges.push(b);
        gain += XP.badge;
      }
    }
    // un badge peut faire monter de niveau, et le niveau débloquer un badge
    c.level = levelInfo(xp + gain).level;
    for (const b of BADGES) {
      if (!badges[b.id] && b.test(c)) {
        badges[b.id] = a.date;
        newBadges.push(b);
        gain += XP.badge;
      }
    }

    xp += gain;
    const levelAfter = levelInfo(xp).level;
    results[a.id] = {
      xp: gain,
      records: hits,
      badges: newBadges,
      weekGoalReached,
      levelUp: levelAfter > levelBefore ? levelAfter : null,
    };
    lastDay = a.date;
  }

  const ws = weekStart(today);
  const days: Record<string, Activity['type'][]> = {};
  for (let i = 0; i < 7; i++) days[addDays(ws, i)] = [];
  for (const a of acts) if (days[a.date]) days[a.date].push(a.type);

  return {
    xp,
    level: levelInfo(xp),
    streak,
    week: { start: ws, count: weekCount[ws] ?? 0, goal: state.settings.weeklyGoal, days },
    weeksOk: c.weeksOk,
    records,
    run,
    badges,
    results,
    totals: { minis: c.minis, muscu: c.muscu, runs: c.runs, swims: c.swims, km: c.km, pompes: c.pompes },
  };
}

// ---------- Suggestions ----------

export function nextSession(activities: Activity[]): SessionTemplate {
  const last = sortActivities(activities).filter((a) => a.type === 'muscu').pop();
  if (!last || last.type !== 'muscu') return SESSIONS[0];
  const i = SESSIONS.findIndex((s) => s.id === last.sessionId);
  return SESSIONS[(i + 1) % SESSIONS.length];
}

export interface Target {
  values: number[];
  weight?: number;
  last: SetLog | null;
  /** toutes les séries au max la dernière fois */
  levelUp: boolean;
}

export function lastLogFor(activities: Activity[], exerciseId: string): SetLog | null {
  const list = sortActivities(activities);
  for (let i = list.length - 1; i >= 0; i--) {
    const a = list[i];
    if (a.type !== 'muscu') continue;
    const s = a.sets.find((x) => x.exerciseId === exerciseId && x.values.length);
    if (s) return s;
  }
  return null;
}

/** Double progression : +1 rep par série jusqu'au haut de la fourchette, puis on monte la charge ou la variante. */
export function targetFor(block: Block, activities: Activity[], settings: Settings): Target {
  const ex = blockExercise(block, settings.kettlebellKg !== null, settings.variants);
  const defaultWeight =
    ex.load === 'dumbbells' ? settings.dumbbellKg : ex.load === 'kettlebell' ? settings.kettlebellKg ?? undefined : undefined;
  const last = lastLogFor(activities, ex.id);
  if (!last) {
    return { values: Array(block.sets).fill(block.min), weight: defaultWeight, last: null, levelUp: false };
  }
  const step = ex.kind === 'hold' ? 5 : 1;
  const levelUp = last.values.length >= Math.min(2, block.sets) && last.values.every((v) => v >= block.max);
  const values = Array.from({ length: block.sets }, (_, i) => {
    const prev = last.values[i] ?? last.values[last.values.length - 1] ?? block.min;
    if (levelUp) return block.max;
    return Math.min(block.max, Math.max(block.min, prev + step));
  });
  return { values, weight: last.weight ?? defaultWeight, last, levelUp };
}

/** Variante suivante et précédente dans l'échelle d'un exercice. */
export function neighbours(exerciseId: string): { harder: string | null; easier: string | null } {
  const l = ladderOf(exerciseId);
  if (!l) return { harder: null, easier: null };
  const ids = LADDERS[l];
  const i = ids.indexOf(exerciseId);
  return { harder: ids[i + 1] ?? null, easier: i > 0 ? ids[i - 1] : null };
}

export interface MiniPick {
  def: MiniDef;
  amount: number;
}

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Tirage du mini du jour (stable dans la journée), qui grossit doucement avec l'habitude. */
export function miniOfDay(today: string, rerolls: number, minisDone: number): MiniPick {
  const def = MINIS[hash(`${today}#${rerolls}`) % MINIS.length];
  const factor = 1 + Math.min(1, Math.floor(minisDone / 10) * 0.1);
  const raw = def.amount * factor;
  const step = EXERCISES[def.exerciseId].kind === 'hold' ? 5 : 1;
  return { def, amount: Math.round(raw / step) * step };
}

// ---------- Plan course adaptatif ----------

type RunActivity = Extract<Activity, { type: 'course' }>;

export interface PlanMove {
  index: number;
  note: string | null;
}

/**
 * Fait avancer le plan après une sortie.
 * - longue pause : on recule (2 étapes après 2 semaines, 4 après 4 semaines)
 * - douleur 5+ : on recule d'une étape ; 3-4 : on refait la même
 * - footing vécu comme très dur : on refait la même
 * - sortie libre : le plan ne bouge pas
 */
export function advancePlan(index: number, run: RunActivity, prevRunDate: string | null): PlanMove {
  let i = index;
  let note: string | null = null;
  if (prevRunDate) {
    const gap = daysBetween(prevRunDate, run.date);
    if (gap > 28) i = Math.max(0, i - 4);
    else if (gap > 14) i = Math.max(0, i - 2);
  }
  if (run.planStep === undefined) return { index: i, note };
  const pain = run.pain ?? 0;
  const step = RUN_STEPS[i]?.step;
  if (pain >= 5) {
    i = Math.max(0, i - 1);
    note = 'Douleur forte la dernière fois : on recule d’une étape.';
  } else if (pain >= 3) {
    note = 'Petite douleur la dernière fois : même étape, encore plus doux.';
  } else if (run.feel === 1 && step?.kind === 'facile') {
    note = 'Le dernier footing était très dur : on le refait, plus lentement.';
  } else {
    i = i + 1 >= RUN_STEPS.length ? RUN_LOOP_FROM : i + 1;
  }
  return { index: i, note };
}

export interface RunSuggestion {
  index: number;
  bloc: RunBloc;
  blocIndex: number;
  step: RunStep;
  /** durée ajustée (jamais +10 % au-dessus de ta plus longue sortie récente) */
  minutes: number;
  note: string | null;
  /** pause conseillée après une douleur forte */
  pause: { days: number } | null;
}

export function nextRun(activities: Activity[], today: string): RunSuggestion {
  const runs = sortActivities(activities).filter((a): a is RunActivity => a.type === 'course' && a.date <= today);
  let index = 0;
  let note: string | null = null;
  let prev: string | null = null;
  for (const r of runs) {
    const m = advancePlan(index, r, prev);
    index = m.index;
    note = r.planStep === undefined ? note : m.note;
    prev = r.date;
  }
  const last = runs[runs.length - 1];
  if (last) {
    const gap = daysBetween(last.date, today);
    if (gap > 28) {
      index = Math.max(0, index - 4);
      note = `${gap} jours sans courir : on reprend 4 étapes en arrière, sans pression.`;
    } else if (gap > 14) {
      index = Math.max(0, index - 2);
      note = `${gap} jours sans courir : on reprend 2 étapes en arrière.`;
    }
  }
  const entry = RUN_STEPS[index];
  const blocIndex = RUN_PLAN.indexOf(entry.bloc);
  const recent = runs.filter((r) => daysBetween(r.date, today) <= 42);
  const longest = recent.length ? Math.max(...recent.map((r) => r.minutes)) : 0;
  const cap = longest ? Math.max(20, Math.round(longest * 1.1)) : entry.step.minutes;
  const minutes = entry.step.kind === 'facile' ? Math.min(entry.step.minutes, cap) : entry.step.minutes;
  const pause = last && (last.pain ?? 0) >= 5 && daysBetween(last.date, today) < 4 ? { days: 4 - daysBetween(last.date, today) } : null;
  return { index, bloc: entry.bloc, blocIndex, step: entry.step, minutes, note, pause };
}
