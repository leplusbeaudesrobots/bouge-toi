const pick = <T,>(list: T[], seed: number): T => list[Math.abs(seed) % list.length];

const RAPPELS = [
  { title: 'Petit mini ce soir ? 🍬', body: '2 minutes, un exercice tiré au sort. C’est tout.' },
  { title: 'Ton corps te fait coucou 👋', body: 'Un mini du jour et la série continue.' },
  { title: 'Une pilule de sport ?', body: '10 pompes ou 30 s de planche, et c’est gagné pour aujourd’hui.' },
  { title: 'Défi surprise dispo 🎲', body: 'Ouvre pour voir ce que le hasard t’a réservé.' },
  { title: 'Ton mini t’attend ✨', body: 'Il est vraiment petit. Promis.' },
];

const RELANCES = [
  { title: 'Toujours partant ?', body: 'Si tu as 2 min, le mini t’attend. Sinon, un joker veille sur ta série.' },
  { title: 'Avant le dodo ? 🦉', body: '15 squats en pyjama, ça compte.' },
  { title: 'Même tout petit, ça compte', body: 'Un mini et tu dors avec ta série au chaud.' },
];

export const rappel = (seed: number) => pick(RAPPELS, seed);
export const relance = (seed: number) => pick(RELANCES, seed);

const BRAVO_MINI = ['Et voilà, journée validée ✨', 'Petit mais costaud 💪', 'Mini fait, maxi fierté', 'Coché ! Le reste est du bonus', 'Ton futur toi te remercie'];
const BRAVO_SEANCE = ['Séance pliée, respect 🔥', 'Tu viens de faire le plus dur : commencer', 'Machine ! 🏋️', 'Allez, étire-toi, tu l’as mérité'];
const BRAVO_COURSE = ['Kilomètres en banque 👟', 'Belle sortie !', 'Le bitume s’en souviendra', 'Respire, savoure'];

export const bravo = (type: 'mini' | 'muscu' | 'course' | 'natation', seed: number) =>
  pick(type === 'mini' ? BRAVO_MINI : type === 'muscu' ? BRAVO_SEANCE : BRAVO_COURSE, seed);

/** Accueil : jamais culpabilisant, même après une pause. */
export function accueil(gapDays: number, todayActive: boolean, seed: number): string {
  if (todayActive) return pick(['Bien joué aujourd’hui.', 'Tu as bougé aujourd’hui. Ça compte.', 'C’est dans la boîte.'], seed);
  if (gapDays >= 4) return 'Ça fait plaisir de te revoir. On reprend tout doux.';
  if (gapDays >= 2) return 'Petite pause, ça arrive. On repart avec un mini ?';
  return pick(['Un mini et la journée est gagnée.', 'Voyons ce que le hasard te propose.', '2 minutes, ça te dit ?'], seed);
}
