/**
 * Programme débutant, matériel maison : haltères, tapis, chaises (+ kettlebell en option).
 *
 * Principes appliqués :
 * - Full body 2 à 3 fois par semaine : chaque zone travaillée au moins 2 fois (Schoenfeld 2016).
 * - Double progression : on monte les répétitions dans la fourchette, puis la charge ou la variante.
 * - Charges légères (6 kg) : fourchettes hautes (jusqu'à 20) et exercices sur une jambe pour garder du défi.
 * - Séances de 30 à 35 min, échauffement compris : assez courtes pour ne pas faire peur.
 */

export type Zone = 'pousse' | 'tire' | 'jambes' | 'fessiers' | 'gainage' | 'cardio';

export const ZONES: Record<Zone, { label: string; emoji: string }> = {
  pousse: { label: 'Haut : pousser', emoji: '💪' },
  tire: { label: 'Haut : tirer', emoji: '🪝' },
  jambes: { label: 'Jambes', emoji: '🦵' },
  fessiers: { label: 'Fessiers', emoji: '🍑' },
  gainage: { label: 'Gainage', emoji: '🧱' },
  cardio: { label: 'Cardio', emoji: '❤️‍🔥' },
};

export interface Exercise {
  id: string;
  name: string;
  zone: Zone;
  /** reps = répétitions, hold = secondes tenues */
  kind: 'reps' | 'hold';
  perSide?: boolean;
  /** 'dumbbells' = poids saisi par haltère, 'kettlebell' = poids de la kettlebell */
  load?: 'dumbbells' | 'kettlebell';
  cue: string;
  easier?: string;
  harder?: string;
}

export const EXERCISES: Record<string, Exercise> = {
  pompes: {
    id: 'pompes', name: 'Pompes', zone: 'pousse', kind: 'reps',
    cue: 'Corps gainé comme une planche, coudes à 45°, la poitrine frôle le sol.',
    easier: 'Mains sur une chaise ou genoux au sol',
    harder: 'Pompes tempo : 3 s pour descendre',
  },
  squat_goblet: {
    id: 'squat_goblet', name: 'Squat goblet', zone: 'jambes', kind: 'reps', load: 'dumbbells',
    cue: 'Haltères contre la poitrine, talons au sol, descends comme pour t’asseoir.',
    easier: 'Sans charge, fesses qui touchent une chaise',
    harder: 'Pause 2 s en bas',
  },
  rdl: {
    id: 'rdl', name: 'Soulevé de terre jambes tendues', zone: 'fessiers', kind: 'reps', load: 'dumbbells',
    cue: 'Dos plat, genoux légèrement fléchis, pousse les fesses en arrière, haltères le long des cuisses.',
    harder: 'Sur une jambe, l’autre part en arrière',
  },
  developpe: {
    id: 'developpe', name: 'Développé épaules assis', zone: 'pousse', kind: 'reps', load: 'dumbbells',
    cue: 'Assis sur une chaise, dos droit, pousse les haltères au-dessus de la tête sans cambrer.',
    harder: 'Debout, une jambe en avant',
  },
  planche: {
    id: 'planche', name: 'Planche', zone: 'gainage', kind: 'hold',
    cue: 'Sur les avant-bras, fesses serrées, nombril rentré. Ça doit trembler un peu.',
    easier: 'Genoux au sol',
    harder: 'Lever un pied en alternance',
  },
  fente_arriere: {
    id: 'fente_arriere', name: 'Fente arrière', zone: 'jambes', kind: 'reps', perSide: true, load: 'dumbbells',
    cue: 'Grand pas en arrière, genou arrière qui frôle le sol, buste droit.',
    easier: 'Sans haltères, main sur une chaise',
  },
  rowing_1bras: {
    id: 'rowing_1bras', name: 'Rowing un bras sur chaise', zone: 'tire', kind: 'reps', perSide: true, load: 'dumbbells',
    cue: 'Main et genou sur la chaise, dos plat, tire le coude vers la hanche.',
    harder: '2 haltères dans la même main, ou pause 2 s en haut',
  },
  pont_1jambe: {
    id: 'pont_1jambe', name: 'Pont fessier une jambe', zone: 'fessiers', kind: 'reps', perSide: true,
    cue: 'Allongé, un pied au sol, pousse dans le talon et serre la fesse en haut 1 s.',
    easier: 'Pont sur deux jambes',
    harder: 'Haltère posé sur la hanche',
  },
  elevations: {
    id: 'elevations', name: 'Élévations latérales', zone: 'pousse', kind: 'reps', load: 'dumbbells',
    cue: 'Bras presque tendus, monte jusqu’aux épaules, redescends lentement.',
    easier: 'Un seul haltère à la fois',
  },
  curl: {
    id: 'curl', name: 'Curl biceps', zone: 'tire', kind: 'reps', load: 'dumbbells',
    cue: 'Coudes collés au corps, pas d’élan, descente lente.',
    harder: 'Curl marteau tempo 3 s',
  },
  dead_bug: {
    id: 'dead_bug', name: 'Dead bug', zone: 'gainage', kind: 'reps', perSide: true,
    cue: 'Sur le dos, bas du dos collé au sol, bras et jambe opposés s’allongent doucement.',
    harder: 'Un haltère tenu bras tendus',
  },
  bulgare: {
    id: 'bulgare', name: 'Squat bulgare (pied sur chaise)', zone: 'jambes', kind: 'reps', perSide: true, load: 'dumbbells',
    cue: 'Pied arrière posé sur la chaise, descends droit, genou avant au-dessus du pied.',
    easier: 'Sans haltères',
  },
  dips_chaise: {
    id: 'dips_chaise', name: 'Dips sur chaise', zone: 'pousse', kind: 'reps',
    cue: 'Mains au bord d’une chaise stable, coudes vers l’arrière, descends à 90° max.',
    easier: 'Pieds plus près, genoux pliés',
    harder: 'Jambes tendues',
  },
  rowing_2bras: {
    id: 'rowing_2bras', name: 'Rowing penché deux bras', zone: 'tire', kind: 'reps', load: 'dumbbells',
    cue: 'Buste penché à 45°, dos plat, tire les coudes vers l’arrière et serre les omoplates.',
  },
  mountain: {
    id: 'mountain', name: 'Mountain climbers', zone: 'cardio', kind: 'hold',
    cue: 'En position de pompe, ramène les genoux vers la poitrine en alternance, rythme régulier.',
    easier: 'Mains sur une chaise',
  },
  gainage_lat: {
    id: 'gainage_lat', name: 'Gainage latéral', zone: 'gainage', kind: 'hold', perSide: true,
    cue: 'Sur un avant-bras, corps aligné, hanche haute.',
    easier: 'Genoux au sol',
  },
  swing: {
    id: 'swing', name: 'Kettlebell swing', zone: 'fessiers', kind: 'reps', load: 'kettlebell',
    cue: 'Charnière de hanche (pas un squat), claque les fesses pour envoyer la kettlebell à hauteur de poitrine.',
  },
  goblet_kb: {
    id: 'goblet_kb', name: 'Squat goblet kettlebell', zone: 'jambes', kind: 'reps', load: 'kettlebell',
    cue: 'Kettlebell tenue par les cornes contre la poitrine, descends entre tes genoux.',
  },
  // Exercices des minis uniquement
  squat: { id: 'squat', name: 'Squats', zone: 'jambes', kind: 'reps', cue: 'Talons au sol, dos droit.' },
  chaise_mur: { id: 'chaise_mur', name: 'Chaise contre le mur', zone: 'jambes', kind: 'hold', cue: 'Dos au mur, cuisses parallèles au sol.' },
  pont: { id: 'pont', name: 'Ponts fessiers', zone: 'fessiers', kind: 'reps', cue: 'Pousse dans les talons, serre en haut.' },
  jumping: { id: 'jumping', name: 'Jumping jacks', zone: 'cardio', kind: 'reps', cue: 'Bras et jambes s’écartent en rythme.' },
  burpees: { id: 'burpees', name: 'Burpees (version douce)', zone: 'cardio', kind: 'reps', cue: 'Mains au sol, pieds en arrière, retour, debout. Sans saut si tu veux.' },
  squat_saute: { id: 'squat_saute', name: 'Squats sautés', zone: 'cardio', kind: 'reps', cue: 'Réception douce, genoux souples.' },
  fentes: { id: 'fentes', name: 'Fentes alternées', zone: 'jambes', kind: 'reps', perSide: true, cue: 'Grand pas, genou arrière vers le sol.' },
};

export interface Block {
  exerciseId: string;
  sets: number;
  min: number;
  max: number;
  /** repos en secondes après chaque série */
  rest: number;
  /** remplacé par cet exercice si tu as une kettlebell */
  kettlebellAlt?: string;
}

export interface SessionTemplate {
  id: 'A' | 'B' | 'C';
  name: string;
  emoji: string;
  pitch: string;
  minutes: number;
  circuit?: boolean;
  blocks: Block[];
}

export const WARMUP = [
  '1 min de marche sur place ou jumping jacks',
  '10 grands cercles de bras dans chaque sens',
  '10 squats lents',
  '10 fentes alternées',
  '20 s de planche',
];

export const SESSIONS: SessionTemplate[] = [
  {
    id: 'A', name: 'Pousse & jambes', emoji: '🚀', minutes: 32,
    pitch: 'Pectoraux, épaules, cuisses, gainage. La séance « je me sens fort ».',
    blocks: [
      { exerciseId: 'squat_goblet', sets: 3, min: 10, max: 20, rest: 75, kettlebellAlt: 'goblet_kb' },
      { exerciseId: 'pompes', sets: 3, min: 6, max: 12, rest: 90 },
      { exerciseId: 'rdl', sets: 3, min: 10, max: 20, rest: 75, kettlebellAlt: 'swing' },
      { exerciseId: 'developpe', sets: 3, min: 8, max: 15, rest: 75 },
      { exerciseId: 'planche', sets: 3, min: 20, max: 45, rest: 45 },
    ],
  },
  {
    id: 'B', name: 'Tirage & fessiers', emoji: '🍑', minutes: 33,
    pitch: 'Dos, bras, fessiers, gainage. Équilibre la séance A.',
    blocks: [
      { exerciseId: 'fente_arriere', sets: 3, min: 8, max: 15, rest: 75 },
      { exerciseId: 'rowing_1bras', sets: 3, min: 10, max: 20, rest: 60 },
      { exerciseId: 'pont_1jambe', sets: 3, min: 8, max: 15, rest: 60 },
      { exerciseId: 'elevations', sets: 2, min: 12, max: 20, rest: 45 },
      { exerciseId: 'curl', sets: 2, min: 10, max: 20, rest: 45 },
      { exerciseId: 'dead_bug', sets: 3, min: 6, max: 12, rest: 45 },
    ],
  },
  {
    id: 'C', name: 'Circuit qui pique', emoji: '⚡', minutes: 28, circuit: true,
    pitch: '3 tours enchaînés, 30 s entre les exos, 2 min entre les tours. Ça fait transpirer.',
    blocks: [
      { exerciseId: 'bulgare', sets: 3, min: 6, max: 12, rest: 30 },
      { exerciseId: 'dips_chaise', sets: 3, min: 6, max: 15, rest: 30 },
      { exerciseId: 'rowing_2bras', sets: 3, min: 10, max: 20, rest: 30, kettlebellAlt: 'swing' },
      { exerciseId: 'mountain', sets: 3, min: 20, max: 40, rest: 30 },
      { exerciseId: 'gainage_lat', sets: 3, min: 15, max: 30, rest: 120 },
    ],
  },
];

export function blockExercise(block: Block, hasKettlebell: boolean): Exercise {
  const id = hasKettlebell && block.kettlebellAlt ? block.kettlebellAlt : block.exerciseId;
  return EXERCISES[id];
}

// ---------- Minis du jour ----------

export interface MiniDef {
  exerciseId: string;
  amount: number;
  emoji: string;
}

export const MINIS: MiniDef[] = [
  { exerciseId: 'pompes', amount: 10, emoji: '💪' },
  { exerciseId: 'squat', amount: 15, emoji: '🦵' },
  { exerciseId: 'planche', amount: 30, emoji: '🧱' },
  { exerciseId: 'fentes', amount: 8, emoji: '🦵' },
  { exerciseId: 'pont', amount: 20, emoji: '🍑' },
  { exerciseId: 'chaise_mur', amount: 40, emoji: '🪑' },
  { exerciseId: 'dips_chaise', amount: 10, emoji: '💪' },
  { exerciseId: 'mountain', amount: 30, emoji: '⛰️' },
  { exerciseId: 'burpees', amount: 5, emoji: '🔥' },
  { exerciseId: 'jumping', amount: 40, emoji: '⭐' },
  { exerciseId: 'squat_saute', amount: 10, emoji: '🐸' },
  { exerciseId: 'dead_bug', amount: 8, emoji: '🪲' },
  { exerciseId: 'gainage_lat', amount: 20, emoji: '🧱' },
  { exerciseId: 'curl', amount: 15, emoji: '💪' },
];

// ---------- Course ----------

export type RunKind = 'facile' | 'fun' | 'chrono';

export interface RunWorkout {
  id: string;
  kind: RunKind;
  name: string;
  emoji: string;
  steps: string[];
  minutes: number;
}

/** Séances « fun » en rotation : un peu d'intensité, jamais plus d'une par semaine. */
export const RUN_FUN: RunWorkout[] = [
  {
    id: 'fartlek', kind: 'fun', name: 'Fartlek 1-2', emoji: '🎲', minutes: 33,
    steps: ['10 min facile', '6 × (1 min vite + 2 min lent)', '5 min très tranquille'],
  },
  {
    id: 'progressif', kind: 'fun', name: 'Course en 3 vitesses', emoji: '📈', minutes: 30,
    steps: ['10 min tranquille', '10 min un peu plus vite', '10 min à l’allure où parler devient dur'],
  },
  {
    id: 'cotes', kind: 'fun', name: 'Côtes courtes', emoji: '⛰️', minutes: 30,
    steps: ['10 min facile jusqu’à une côte', '6 × 30 s en montée, retour en marchant', '10 min facile'],
  },
  {
    id: 'pyramide', kind: 'fun', name: 'Pyramide', emoji: '🔺', minutes: 32,
    steps: ['10 min facile', 'Vite 1, 2, 3, 2, 1 min avec moitié de récup en trottinant', '8 min tranquille'],
  },
];

export const RUN_CHRONO: RunWorkout = {
  id: 'chrono5', kind: 'chrono', name: 'Défi 5 km', emoji: '⏱️', minutes: 35,
  steps: ['10 min d’échauffement tranquille', '5 km au mieux, départ prudent', 'Marche 5 min'],
};

/** Objectif principal course : 5 km en moins de 30 min, puis 8 km facile. */
export const RUN_GOALS = [
  { id: '5k30', label: '5 km en moins de 30 min' },
  { id: '8k', label: 'Courir 8 km sans t’arrêter' },
];
