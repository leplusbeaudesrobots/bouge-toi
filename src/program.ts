/**
 * Programme débutant, matériel maison : haltères, tapis, chaises (+ kettlebell en option).
 *
 * Principes appliqués :
 * - Full body 2 à 3 fois par semaine : chaque zone travaillée au moins 2 fois (Schoenfeld 2016).
 * - Double progression : on monte les répétitions dans la fourchette, puis la charge ou la variante.
 * - Charges légères (6 kg) : fourchettes hautes et exercices sur une jambe pour garder du défi.
 * - Renfo = meilleure prévention des blessures connue (Lauersen 2014 et 2018), mollets inclus pour la course.
 */

export type Zone = 'pousse' | 'tire' | 'jambes' | 'fessiers' | 'mollets' | 'gainage' | 'cardio';

export const ZONES: Record<Zone, { label: string; emoji: string }> = {
  pousse: { label: 'Haut : pousser', emoji: '💪' },
  tire: { label: 'Haut : tirer', emoji: '🪝' },
  jambes: { label: 'Cuisses', emoji: '🦵' },
  fessiers: { label: 'Fessiers', emoji: '🍑' },
  mollets: { label: 'Mollets', emoji: '🦶' },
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
  /** muscles principaux, en clair */
  muscles: string;
  /** mise en place */
  setup: string;
  /** le mouvement, étape par étape */
  steps: string[];
  /** où ça doit chauffer */
  feel: string;
  /** erreurs fréquentes */
  mistakes: string[];
  /** respiration ou rythme */
  breath?: string;
  /** recherche YouTube (vidéos de démonstration) */
  video: string;
}

const R_STD = 'Souffle en poussant ou en remontant, inspire en descendant.';

export const EXERCISES: Record<string, Exercise> = {
  // ---------- Pompes ----------
  pompes_inclinees: {
    id: 'pompes_inclinees', name: 'Pompes inclinées (mains sur chaise)', zone: 'pousse', kind: 'reps',
    muscles: 'Pectoraux, triceps, avant des épaules',
    setup: 'Chaise calée contre un mur pour qu’elle ne glisse pas. Mains sur l’assise, un peu plus larges que les épaules, pieds en arrière.',
    steps: ['Corps droit de la tête aux talons, fesses et ventre serrés.', 'Descends la poitrine vers le bord de la chaise, coudes à 45° du corps.', 'Pousse fort pour revenir bras tendus.'],
    feel: 'Pecs et arrière des bras.',
    mistakes: ['Fesses en l’air ou ventre qui tombe', 'Coudes écartés à 90° (épaules qui souffrent)'],
    breath: R_STD,
    video: 'pompes inclinées chaise technique débutant',
  },
  pompes: {
    id: 'pompes', name: 'Pompes', zone: 'pousse', kind: 'reps',
    muscles: 'Pectoraux, triceps, avant des épaules, gainage',
    setup: 'Mains au sol un peu plus larges que les épaules, doigts vers l’avant, pieds joints ou légèrement écartés.',
    steps: ['Serre fesses et abdos : ton corps est une planche.', 'Descends en 2 s, coudes à 45°, jusqu’à frôler le sol avec la poitrine.', 'Pousse le sol loin de toi pour remonter, sans casser la ligne.'],
    feel: 'Pecs, triceps, et le ventre qui travaille pour rester droit.',
    mistakes: ['Bassin qui s’affaisse', 'Demi-amplitude (descends vraiment)', 'Tête qui pique vers le sol : regarde un peu devant tes mains'],
    breath: R_STD,
    video: 'pompes technique parfaite débutant',
  },
  pompes_tempo: {
    id: 'pompes_tempo', name: 'Pompes tempo (3 s en descente)', zone: 'pousse', kind: 'reps',
    muscles: 'Pectoraux, triceps, épaules',
    setup: 'Comme une pompe classique.',
    steps: ['Descends en comptant 3 secondes, contrôle total.', 'Pause 1 s en bas sans te poser.', 'Remonte normalement.'],
    feel: 'Ça brûle plus vite : c’est le but, plus de travail sans plus de poids.',
    mistakes: ['Accélérer à la fin de la descente', 'Retenir sa respiration'],
    breath: R_STD,
    video: 'tempo push ups 3 seconds eccentric',
  },
  pompes_declinees: {
    id: 'pompes_declinees', name: 'Pompes déclinées (pieds sur chaise)', zone: 'pousse', kind: 'reps',
    muscles: 'Haut des pectoraux, épaules, triceps',
    setup: 'Pieds sur une chaise stable, mains au sol.',
    steps: ['Corps gainé, le bassin ne doit pas monter en V.', 'Descends le front vers le sol entre les mains.', 'Pousse pour remonter.'],
    feel: 'Haut des pecs et épaules, plus dur que la pompe classique.',
    mistakes: ['Cambrer le bas du dos', 'Chaise qui bouge : cale-la contre un mur'],
    breath: R_STD,
    video: 'pompes déclinées pieds surélevés technique',
  },
  pompes_archer: {
    id: 'pompes_archer', name: 'Pompes archer', zone: 'pousse', kind: 'reps', perSide: true,
    muscles: 'Pectoraux, triceps, épaules (un côté à la fois)',
    setup: 'Mains très écartées, doigts vers l’extérieur.',
    steps: ['Descends vers une main en pliant ce bras, l’autre reste presque tendu.', 'Remonte, puis fais l’autre côté.', 'Compte une répétition par côté.'],
    feel: 'Le bras plié travaille presque seul : préparation à la pompe sur un bras.',
    mistakes: ['Tourner les hanches', 'Aller trop vite'],
    breath: R_STD,
    video: 'archer push up tutorial beginner',
  },
  // ---------- Squat ----------
  squat_goblet: {
    id: 'squat_goblet', name: 'Squat goblet', zone: 'jambes', kind: 'reps', load: 'dumbbells',
    muscles: 'Cuisses (quadriceps), fessiers, gainage',
    setup: 'Pieds largeur d’épaules, pointes légèrement ouvertes. Un ou deux haltères tenus verticalement contre la poitrine, coudes vers le bas.',
    steps: ['Pousse les fesses en arrière et plie les genoux comme pour t’asseoir.', 'Descends au moins cuisses parallèles au sol, genoux dans l’axe des pieds.', 'Pousse dans tout le pied pour remonter, poitrine fière.'],
    feel: 'Devant des cuisses et fessiers.',
    mistakes: ['Talons qui décollent', 'Genoux qui rentrent vers l’intérieur', 'Dos qui s’arrondit en bas'],
    breath: 'Inspire en haut, bloque légèrement en descendant, souffle en remontant.',
    video: 'goblet squat haltère technique',
  },
  squat_goblet_pause: {
    id: 'squat_goblet_pause', name: 'Squat goblet avec pause', zone: 'jambes', kind: 'reps', load: 'dumbbells',
    muscles: 'Cuisses, fessiers',
    setup: 'Comme le squat goblet.',
    steps: ['Descends en 3 s.', 'Tiens 2 s tout en bas, sans te relâcher.', 'Remonte en explosant.'],
    feel: 'Les cuisses brûlent beaucoup plus avec la même charge.',
    mistakes: ['Rebondir en bas au lieu de tenir', 'Se relâcher pendant la pause'],
    video: 'pause goblet squat technique',
  },
  goblet_kb: {
    id: 'goblet_kb', name: 'Squat goblet kettlebell', zone: 'jambes', kind: 'reps', load: 'kettlebell',
    muscles: 'Cuisses, fessiers, gainage',
    setup: 'Kettlebell tenue par les cornes, contre la poitrine.',
    steps: ['Descends entre tes genoux, coudes qui frôlent l’intérieur des cuisses.', 'Poitrine haute, dos plat.', 'Remonte en poussant dans le sol.'],
    feel: 'Cuisses et fessiers.',
    mistakes: ['Kettlebell qui s’éloigne du corps', 'Talons qui décollent'],
    video: 'kettlebell goblet squat technique',
  },
  // ---------- Charnière de hanche ----------
  rdl: {
    id: 'rdl', name: 'Soulevé de terre jambes tendues', zone: 'fessiers', kind: 'reps', load: 'dumbbells',
    muscles: 'Ischios (arrière des cuisses), fessiers, bas du dos',
    setup: 'Debout, pieds largeur de hanches, un haltère dans chaque main devant les cuisses. Genoux très légèrement fléchis, et ils ne bougent plus.',
    steps: ['Pousse les fesses loin derrière toi, le buste se penche tout seul.', 'Les haltères glissent le long des cuisses jusqu’au milieu des tibias.', 'Dos plat tout du long. Remonte en serrant les fesses.'],
    feel: 'Ça doit tirer derrière les cuisses, pas dans le bas du dos. Dos sensible : commence sans charge et ne descends que jusqu’aux genoux.',
    mistakes: ['Dos rond', 'Plier les genoux comme un squat', 'Haltères qui s’éloignent des jambes'],
    breath: 'Inspire en descendant, souffle en remontant.',
    video: 'romanian deadlift haltères technique débutant',
  },
  rdl_1jambe: {
    id: 'rdl_1jambe', name: 'Soulevé de terre sur une jambe', zone: 'fessiers', kind: 'reps', perSide: true, load: 'dumbbells',
    muscles: 'Ischios, fessiers, équilibre de la cheville',
    setup: 'Un haltère dans la main opposée à la jambe d’appui. Une main sur une chaise au début si l’équilibre est dur.',
    steps: ['La jambe libre part en arrière pendant que le buste descend, comme une balance.', 'Hanches bien de face (le bassin ne s’ouvre pas).', 'Remonte en poussant dans le talon d’appui.'],
    feel: 'Arrière de la cuisse et fesse de la jambe d’appui.',
    mistakes: ['Hanche qui s’ouvre vers le plafond', 'Dos rond'],
    video: 'single leg romanian deadlift dumbbell technique',
  },
  swing: {
    id: 'swing', name: 'Kettlebell swing', zone: 'fessiers', kind: 'reps', load: 'kettlebell',
    muscles: 'Fessiers, ischios, gainage, cardio',
    setup: 'Kettlebell 30 cm devant toi, pieds un peu plus larges que les hanches.',
    steps: ['Penche-toi (dos plat), attrape la kettlebell et lance-la entre tes jambes comme une passe au rugby.', 'Claque les hanches vers l’avant en serrant les fesses : c’est ça qui envoie la kettlebell, pas les bras.', 'Elle monte à hauteur de poitrine, flotte, redescend entre les cuisses.'],
    feel: 'Fessiers et arrière des cuisses, le souffle qui monte.',
    mistakes: ['Faire un squat au lieu de pencher les hanches', 'Lever avec les bras', 'Se pencher en arrière en haut'],
    breath: 'Souffle fort à chaque claquement de hanches.',
    video: 'kettlebell swing technique débutant',
  },
  // ---------- Épaules ----------
  developpe_assis: {
    id: 'developpe_assis', name: 'Développé épaules assis', zone: 'pousse', kind: 'reps', load: 'dumbbells',
    muscles: 'Épaules, triceps',
    setup: 'Assis au bord d’une chaise, dos droit, pieds bien posés. Haltères à hauteur d’oreilles, paumes vers l’avant.',
    steps: ['Serre le ventre pour ne pas cambrer.', 'Pousse les haltères au-dessus de la tête jusqu’à bras presque tendus.', 'Redescends lentement à hauteur d’oreilles.'],
    feel: 'Épaules et arrière des bras.',
    mistakes: ['Cambrer fort le bas du dos', 'Descendre trop bas trop vite', 'Hausser les épaules : si la nuque tire, allège ou passe en pompes inclinées ce jour-là'],
    breath: R_STD,
    video: 'développé haltères assis épaules technique',
  },
  developpe_debout: {
    id: 'developpe_debout', name: 'Développé épaules debout', zone: 'pousse', kind: 'reps', load: 'dumbbells',
    muscles: 'Épaules, triceps, gainage',
    setup: 'Debout, pieds largeur de hanches, fesses serrées.',
    steps: ['Haltères à hauteur d’épaules.', 'Pousse au-dessus de la tête, les biceps finissent près des oreilles.', 'Redescends contrôlé.'],
    feel: 'Épaules, et le ventre qui empêche de cambrer.',
    mistakes: ['Pencher le buste en arrière', 'Donner de l’élan avec les jambes'],
    breath: R_STD,
    video: 'standing dumbbell shoulder press form',
  },
  pompes_pike: {
    id: 'pompes_pike', name: 'Pompes piquées (pike)', zone: 'pousse', kind: 'reps',
    muscles: 'Épaules, triceps',
    setup: 'Position de pompe, puis monte les fesses pour faire un V à l’envers.',
    steps: ['Plie les coudes et descends le haut du crâne vers le sol devant tes mains.', 'Pousse pour revenir en V.', 'Plus tes pieds sont proches des mains, plus c’est dur.'],
    feel: 'Épaules surtout.',
    mistakes: ['Descendre le front pile entre les mains (vise un peu devant)', 'Coudes trop ouverts'],
    video: 'pike push up tutorial débutant',
  },
  elevations: {
    id: 'elevations', name: 'Élévations latérales', zone: 'pousse', kind: 'reps', load: 'dumbbells',
    muscles: 'Côté des épaules',
    setup: 'Debout, un haltère dans chaque main le long du corps, buste très légèrement penché.',
    steps: ['Coudes un poil fléchis, monte les bras sur les côtés jusqu’à hauteur d’épaules.', 'Imagine verser une carafe : petits doigts à peine plus hauts.', 'Redescends en 2 s.'],
    feel: 'Le côté des épaules qui brûle. 6 kg c’est déjà costaud ici.',
    mistakes: ['Hausser les épaules vers les oreilles', 'Balancer le corps pour monter'],
    video: 'élévations latérales haltères technique',
  },
  // ---------- Mollets ----------
  mollets_2: {
    id: 'mollets_2', name: 'Montées sur pointes', zone: 'mollets', kind: 'reps',
    muscles: 'Mollets, tendon d’Achille',
    setup: 'Avant des pieds sur une marche ou un livre épais, talons dans le vide. Une main au mur pour l’équilibre.',
    steps: ['Descends les talons le plus bas possible, en 2 s.', 'Monte le plus haut possible sur les pointes.', 'Tiens 1 s en haut.'],
    feel: 'Mollets. Indispensable pour la course : c’est eux qui encaissent chaque foulée.',
    mistakes: ['Rebondir', 'Petite amplitude'],
    video: 'calf raise marche technique',
  },
  mollets_1jambe: {
    id: 'mollets_1jambe', name: 'Montées sur pointes une jambe', zone: 'mollets', kind: 'reps', perSide: true,
    muscles: 'Mollets, tendon d’Achille',
    setup: 'Sur une marche, un seul pied en appui, main au mur.',
    steps: ['Talon en bas, lentement.', 'Monte au maximum sur la pointe.', 'Pause 1 s, redescends en 2 s.'],
    feel: 'Le mollet de la jambe d’appui. Repère : environ 20 à 25 d’affilée par jambe, c’est un bon niveau de coureur.',
    mistakes: ['Pousser avec la main', 'Plier le genou pour tricher'],
    video: 'single leg calf raise runners',
  },
  mollets_1jambe_haltere: {
    id: 'mollets_1jambe_haltere', name: 'Montées sur pointes une jambe lestées', zone: 'mollets', kind: 'reps', perSide: true, load: 'dumbbells',
    muscles: 'Mollets, tendon d’Achille',
    setup: 'Comme la version une jambe, un haltère dans la main du même côté.',
    steps: ['Descente lente, montée au max, pause en haut.'],
    feel: 'La charge renforce aussi le tendon, utile contre les douleurs d’Achille.',
    mistakes: ['Aller vite', 'Perdre l’amplitude avec le poids'],
    video: 'weighted single leg calf raise',
  },
  // ---------- Gainage ----------
  planche_genoux: {
    id: 'planche_genoux', name: 'Planche sur les genoux', zone: 'gainage', kind: 'hold',
    muscles: 'Abdos profonds, épaules',
    setup: 'Avant-bras au sol, coudes sous les épaules, genoux au sol.',
    steps: ['Ligne droite des genoux à la tête.', 'Rentre le nombril et serre les fesses.', 'Tiens en respirant.'],
    feel: 'Le ventre.',
    mistakes: ['Fesses en l’air', 'Bloquer la respiration'],
    video: 'planche genoux débutant gainage',
  },
  planche: {
    id: 'planche', name: 'Planche', zone: 'gainage', kind: 'hold',
    muscles: 'Abdos profonds, épaules, fessiers',
    setup: 'Sur les avant-bras et la pointe des pieds, coudes sous les épaules.',
    steps: ['Corps aligné comme une planche, regard vers le sol.', 'Serre les fesses, rentre le nombril, pousse le sol avec les avant-bras.', 'Respire calmement, ça doit trembler un peu.'],
    feel: 'Tout le ventre. Si c’est le bas du dos qui chauffe, remonte un peu les fesses et serre-les plus fort.',
    mistakes: ['Ventre qui tombe (bas du dos creusé)', 'Fesses trop hautes'],
    breath: 'Respire normalement, ne bloque pas.',
    video: 'gainage planche technique erreurs',
  },
  planche_pied_leve: {
    id: 'planche_pied_leve', name: 'Planche pied levé', zone: 'gainage', kind: 'hold',
    muscles: 'Abdos profonds, fessiers',
    setup: 'Position de planche.',
    steps: ['Lève un pied de 10 cm pendant 5 s, repose, change.', 'Le bassin ne doit pas tourner.'],
    feel: 'Ventre et fessiers, plus dur que la planche simple.',
    mistakes: ['Hanches qui basculent'],
    video: 'plank leg lift technique',
  },
  planche_epaules: {
    id: 'planche_epaules', name: 'Planche haute, touches d’épaules', zone: 'gainage', kind: 'hold',
    muscles: 'Abdos, obliques, épaules',
    setup: 'Position haute de pompe, pieds un peu écartés.',
    steps: ['Touche l’épaule gauche avec la main droite, repose, change.', 'Lentement, les hanches ne bougent pas.'],
    feel: 'Ventre et épaules qui stabilisent.',
    mistakes: ['Balancer les hanches', 'Aller trop vite'],
    video: 'plank shoulder taps form',
  },
  dead_bug: {
    id: 'dead_bug', name: 'Dead bug', zone: 'gainage', kind: 'reps', perSide: true,
    muscles: 'Abdos profonds, coordination',
    setup: 'Sur le dos, bras tendus vers le plafond, genoux pliés à 90° au-dessus des hanches (comme un insecte retourné).',
    steps: ['Plaque le bas du dos au sol, c’est la règle d’or.', 'Allonge lentement le bras droit derrière la tête et la jambe gauche vers le sol, sans toucher.', 'Reviens, puis l’autre côté.'],
    feel: 'Le bas du ventre. Si le dos décolle, réduis l’amplitude.',
    mistakes: ['Bas du dos qui se creuse', 'Aller vite'],
    breath: 'Souffle longuement pendant que tu allonges.',
    video: 'dead bug exercice technique',
  },
  dead_bug_haltere: {
    id: 'dead_bug_haltere', name: 'Dead bug avec haltère', zone: 'gainage', kind: 'reps', perSide: true,
    muscles: 'Abdos profonds',
    setup: 'Comme le dead bug, un haltère tenu à deux mains bras tendus au-dessus de la poitrine.',
    steps: ['Les bras restent fixes, seules les jambes s’allongent en alternance.', 'Dos plaqué au sol.'],
    feel: 'Ventre.',
    mistakes: ['Dos qui décolle'],
    video: 'weighted dead bug',
  },
  hollow: {
    id: 'hollow', name: 'Hollow hold (banane)', zone: 'gainage', kind: 'hold',
    muscles: 'Abdos',
    setup: 'Sur le dos, bas du dos plaqué au sol.',
    steps: ['Décolle épaules et jambes tendues de quelques centimètres, bras le long du corps ou au-dessus de la tête.', 'Forme une banane et tiens.'],
    feel: 'Tout le ventre, intense.',
    mistakes: ['Dos qui décolle : plie les genoux pour simplifier'],
    video: 'hollow hold tutorial débutant',
  },
  gainage_lat_genoux: {
    id: 'gainage_lat_genoux', name: 'Gainage latéral sur les genoux', zone: 'gainage', kind: 'hold', perSide: true,
    muscles: 'Obliques, fessier moyen',
    setup: 'Sur le côté, avant-bras au sol sous l’épaule, genoux pliés.',
    steps: ['Monte la hanche pour aligner genoux, hanches et épaules.', 'Tiens, puis change de côté.'],
    feel: 'Côté du ventre.',
    mistakes: ['Hanche qui retombe'],
    video: 'gainage latéral genoux débutant',
  },
  gainage_lat: {
    id: 'gainage_lat', name: 'Gainage latéral', zone: 'gainage', kind: 'hold', perSide: true,
    muscles: 'Obliques, fessier moyen (stabilité en course)',
    setup: 'Sur le côté, avant-bras au sol, coude sous l’épaule, pieds empilés ou l’un devant l’autre.',
    steps: ['Monte la hanche : corps droit des pieds à la tête.', 'Pousse le sol avec l’avant-bras.', 'Tiens, puis l’autre côté.'],
    feel: 'Côté du ventre et de la hanche.',
    mistakes: ['Hanche qui tombe', 'Buste qui part vers l’avant'],
    video: 'gainage latéral technique',
  },
  // ---------- Tirage ----------
  rowing_1bras: {
    id: 'rowing_1bras', name: 'Rowing un bras sur chaise', zone: 'tire', kind: 'reps', perSide: true, load: 'dumbbells',
    muscles: 'Dos (grands dorsaux), arrière des épaules, biceps',
    setup: 'Main et genou du même côté sur une chaise, l’autre pied au sol. Dos plat, parallèle au sol. Haltère dans la main libre, bras tendu.',
    steps: ['Tire le coude vers ta hanche (pas vers le plafond).', 'Serre l’omoplate en haut 1 s.', 'Redescends bras tendu en 2 s.'],
    feel: 'Le dos sous l’aisselle. Si ce sont surtout les biceps, pense « coude », pas « main ».',
    mistakes: ['Tourner le buste pour monter', 'Dos rond', 'Tirer vers l’épaule'],
    breath: 'Souffle en tirant.',
    video: 'rowing haltère un bras banc technique',
  },
  rowing_1bras_pause: {
    id: 'rowing_1bras_pause', name: 'Rowing un bras, pause 2 s', zone: 'tire', kind: 'reps', perSide: true, load: 'dumbbells',
    muscles: 'Dos, biceps',
    setup: 'Comme le rowing un bras.',
    steps: ['Tire, tiens 2 s en haut omoplate serrée, redescends en 3 s.'],
    feel: 'Le dos travaille beaucoup plus avec la même charge.',
    mistakes: ['Raccourcir la pause'],
    video: 'paused dumbbell row',
  },
  rowing_2bras: {
    id: 'rowing_2bras', name: 'Rowing penché deux bras', zone: 'tire', kind: 'reps', load: 'dumbbells',
    muscles: 'Dos, arrière des épaules, biceps',
    setup: 'Debout, genoux fléchis, buste penché à 45° (comme le haut d’un soulevé de terre). Haltères bras tendus.',
    steps: ['Dos plat, tire les coudes vers l’arrière et le haut.', 'Serre les omoplates.', 'Redescends contrôlé.'],
    feel: 'Milieu du dos.',
    mistakes: ['Se redresser en tirant', 'Dos rond'],
    breath: 'Souffle en tirant.',
    video: 'bent over dumbbell row technique',
  },
  curl: {
    id: 'curl', name: 'Curl biceps', zone: 'tire', kind: 'reps', load: 'dumbbells',
    muscles: 'Biceps, avant-bras',
    setup: 'Debout, haltères le long du corps, paumes vers l’avant.',
    steps: ['Coudes collés au corps, plie les bras pour monter les haltères vers les épaules.', 'Serre en haut.', 'Redescends en 2 s jusqu’à bras tendus.'],
    feel: 'Biceps.',
    mistakes: ['Donner de l’élan avec le dos', 'Coudes qui avancent'],
    video: 'curl biceps haltères technique',
  },
  curl_marteau: {
    id: 'curl_marteau', name: 'Curl marteau tempo', zone: 'tire', kind: 'reps', load: 'dumbbells',
    muscles: 'Biceps, avant-bras',
    setup: 'Haltères tenus comme des marteaux (paumes face à face).',
    steps: ['Monte en 1 s, redescends en 3 s.'],
    feel: 'Biceps et avant-bras.',
    mistakes: ['Balancer'],
    video: 'hammer curl tempo',
  },
  // ---------- Fentes ----------
  fente_arriere: {
    id: 'fente_arriere', name: 'Fente arrière', zone: 'jambes', kind: 'reps', perSide: true, load: 'dumbbells',
    muscles: 'Cuisses, fessiers, équilibre',
    setup: 'Debout, haltères le long du corps (ou sans au début, une main sur une chaise).',
    steps: ['Fais un grand pas en arrière.', 'Descends le genou arrière vers le sol, sans le cogner. Le genou avant reste au-dessus du pied.', 'Pousse dans le talon avant pour revenir debout.'],
    feel: 'Cuisse et fesse de la jambe avant.',
    mistakes: ['Pas trop court (genou avant qui part loin devant)', 'Buste qui s’effondre vers l’avant'],
    video: 'fente arrière haltères technique',
  },
  fente_deficit: {
    id: 'fente_deficit', name: 'Fente arrière en déficit', zone: 'jambes', kind: 'reps', perSide: true, load: 'dumbbells',
    muscles: 'Fessiers, cuisses',
    setup: 'Pied avant sur un gros livre ou une marche basse (5 à 10 cm).',
    steps: ['Pas en arrière depuis la marche, descends plus bas que d’habitude.', 'Remonte en poussant dans le talon avant.'],
    feel: 'Fessiers surtout, grâce à l’amplitude en plus.',
    mistakes: ['Support instable'],
    video: 'deficit reverse lunge',
  },
  fente_split: {
    id: 'fente_split', name: 'Fente statique', zone: 'jambes', kind: 'reps', perSide: true, load: 'dumbbells',
    muscles: 'Cuisses, fessiers',
    setup: 'Un grand pas d’écart, pied arrière sur la pointe. Les pieds ne bougent plus.',
    steps: ['Descends droit, genou arrière vers le sol.', 'Remonte sans tendre complètement.', 'Toutes les reps d’un côté, puis l’autre.'],
    feel: 'Cuisse avant.',
    mistakes: ['Pieds sur une même ligne (équilibre dur) : écarte-les comme sur des rails'],
    video: 'split squat technique débutant',
  },
  bulgare: {
    id: 'bulgare', name: 'Squat bulgare (pied sur chaise)', zone: 'jambes', kind: 'reps', perSide: true, load: 'dumbbells',
    muscles: 'Cuisses, fessiers',
    setup: 'Dos à une chaise, le dessus du pied arrière posé sur l’assise. Pied avant assez loin pour que le genou reste au-dessus.',
    steps: ['Descends droit, comme un ascenseur.', 'Genou arrière vers le sol, buste légèrement penché.', 'Remonte en poussant dans le pied avant.'],
    feel: 'Cuisse et fesse de la jambe avant, ça brûle vite : c’est le roi des exercices à la maison.',
    mistakes: ['Pousser avec la jambe arrière', 'Pied avant trop près'],
    video: 'squat bulgare technique débutant',
  },
  // ---------- Fessiers ----------
  pont: {
    id: 'pont', name: 'Pont fessier', zone: 'fessiers', kind: 'reps',
    muscles: 'Fessiers, ischios',
    setup: 'Sur le dos, genoux pliés, pieds à plat près des fesses, bras au sol.',
    steps: ['Pousse dans les talons et monte le bassin.', 'En haut, ligne genoux, hanches, épaules. Serre fort les fesses 1 s.', 'Redescends sans poser complètement.'],
    feel: 'Les fessiers. Si ce sont les ischios qui crampent, rapproche les pieds.',
    mistakes: ['Cambrer avec le bas du dos au lieu de serrer les fesses'],
    video: 'pont fessier technique',
  },
  pont_1jambe: {
    id: 'pont_1jambe', name: 'Pont fessier une jambe', zone: 'fessiers', kind: 'reps', perSide: true,
    muscles: 'Fessiers, ischios, stabilité du bassin',
    setup: 'Comme le pont, une jambe tendue en l’air ou genou ramené vers la poitrine.',
    steps: ['Pousse dans le talon d’appui pour monter.', 'Le bassin reste bien horizontal.', 'Serre 1 s en haut.'],
    feel: 'La fesse de la jambe au sol.',
    mistakes: ['Bassin qui penche d’un côté'],
    video: 'single leg glute bridge form',
  },
  hip_thrust_1jambe: {
    id: 'hip_thrust_1jambe', name: 'Hip thrust une jambe (épaules sur canapé)', zone: 'fessiers', kind: 'reps', perSide: true,
    muscles: 'Fessiers',
    setup: 'Haut du dos appuyé contre un canapé ou une chaise calée au mur. Un pied au sol, l’autre en l’air.',
    steps: ['Descends les fesses vers le sol.', 'Monte jusqu’à ce que le buste soit parallèle au sol, menton rentré.', 'Serre 1 s.'],
    feel: 'Fessier, très fort.',
    mistakes: ['Support qui glisse', 'Cambrer en haut'],
    video: 'single leg hip thrust couch',
  },
  // ---------- Dips ----------
  dips_genoux: {
    id: 'dips_genoux', name: 'Dips sur chaise, genoux pliés', zone: 'pousse', kind: 'reps',
    muscles: 'Triceps, pectoraux',
    setup: 'Chaise stable calée contre un mur. Mains au bord de l’assise, doigts vers l’avant, pieds au sol genoux pliés.',
    steps: ['Plie les coudes vers l’arrière pour descendre, dos près de la chaise.', 'Stop quand les bras font 90°.', 'Pousse pour remonter.'],
    feel: 'Arrière des bras.',
    mistakes: ['Descendre trop bas (épaules qui piquent)', 'Coudes qui s’écartent'],
    video: 'dips chaise triceps débutant',
  },
  dips_chaise: {
    id: 'dips_chaise', name: 'Dips sur chaise, jambes tendues', zone: 'pousse', kind: 'reps',
    muscles: 'Triceps, pectoraux',
    setup: 'Comme la version genoux pliés, jambes tendues, talons au sol.',
    steps: ['Descends à 90° de coude.', 'Remonte en poussant.'],
    feel: 'Triceps.',
    mistakes: ['Épaules qui remontent aux oreilles', 'Aller trop bas'],
    video: 'bench dips straight legs form',
  },
  // ---------- Dos et posture ----------
  ytw: {
    id: 'ytw', name: 'Y-T-W allongé', zone: 'tire', kind: 'reps',
    muscles: 'Haut du dos, arrière des épaules, trapèzes bas (posture)',
    setup: 'Allongé sur le ventre, front posé sur une serviette roulée, bras au sol devant toi.',
    steps: ['Pouces vers le plafond, décolle les bras en Y (vers l’avant, en diagonale), 2 s en haut.', 'Puis en T (bras sur les côtés), puis en W (coudes pliés qui reculent vers les côtes).', 'Y + T + W = 1 répétition. Mouvement petit et lent, nuque longue.'],
    feel: 'Entre les omoplates. C’est l’antidote aux épaules qui s’enroulent devant l’écran.',
    mistakes: ['Lever la tête pour regarder devant (garde le regard au sol)', 'Hausser les épaules vers les oreilles', 'Aller trop vite'],
    breath: 'Souffle en montant les bras.',
    video: 'Y T W exercise prone posture',
  },
  ytw_haltere: {
    id: 'ytw_haltere', name: 'Y-T-W penché avec haltères', zone: 'tire', kind: 'reps', load: 'dumbbells',
    muscles: 'Haut du dos, arrière des épaules',
    setup: 'Buste penché à 45°, dos plat, un haltère léger dans chaque main (commence très léger).',
    steps: ['Mêmes trois positions Y, T, W que la version allongée.', 'Pause 1 s en haut de chaque.'],
    feel: 'Entre les omoplates, ça brûle vite.',
    mistakes: ['Charge trop lourde : on triche avec le dos', 'Nuque cassée vers le haut'],
    video: 'bent over YTW dumbbell',
  },
  bird_dog: {
    id: 'bird_dog', name: 'Bird dog', zone: 'gainage', kind: 'reps', perSide: true,
    muscles: 'Muscles profonds du dos et du ventre, fessiers',
    setup: 'À quatre pattes, mains sous les épaules, genoux sous les hanches, dos plat (imagine un verre d’eau posé sur tes reins).',
    steps: ['Tends le bras droit devant et la jambe gauche derrière, à l’horizontale.', 'Tiens 5 s sans que le bassin bouge.', 'Reviens doucement, puis l’autre côté.'],
    feel: 'Bas du dos et fessiers, sans douleur. Un classique des kinés pour le bas du dos.',
    mistakes: ['Lever la jambe trop haut (le dos se creuse)', 'Bassin qui tourne'],
    breath: 'Respire calmement pendant la tenue.',
    video: 'bird dog exercice lombaires',
  },
  open_book: {
    id: 'open_book', name: 'Livre ouvert (rotation du haut du dos)', zone: 'gainage', kind: 'reps', perSide: true,
    muscles: 'Mobilité du haut du dos, pectoraux',
    setup: 'Allongé sur le côté, genoux pliés à 90° l’un sur l’autre, bras tendus devant toi paume contre paume.',
    steps: ['Ouvre le bras du dessus comme une page qui tourne, en suivant ta main des yeux.', 'Laisse le haut du dos pivoter, les genoux restent collés.', 'Reviens lentement. 5 à 8 par côté.'],
    feel: 'Une ouverture agréable dans la poitrine et le haut du dos. Jamais de douleur vive.',
    mistakes: ['Genoux qui se décollent', 'Forcer l’amplitude'],
    video: 'open book thoracic rotation',
  },
  menton: {
    id: 'menton', name: 'Menton rentré contre le mur', zone: 'gainage', kind: 'reps',
    muscles: 'Muscles profonds de la nuque (posture)',
    setup: 'Debout dos au mur, talons à 5 cm, arrière du crâne contre le mur.',
    steps: ['Rentre le menton comme pour faire un double menton, l’arrière du crâne glisse vers le haut du mur.', 'Tiens 3 s, relâche.', 'Mouvement petit, sans forcer.'],
    feel: 'Un étirement doux à la base du crâne. À valider avec ton kiné si ta nuque est sensible en ce moment.',
    mistakes: ['Baisser la tête au lieu de la reculer', 'Forcer'],
    video: 'chin tuck exercise wall posture',
  },
  // ---------- Cardio ----------
  mountain: {
    id: 'mountain', name: 'Mountain climbers', zone: 'cardio', kind: 'hold',
    muscles: 'Cardio, gainage, épaules',
    setup: 'Position haute de pompe (mains sur une chaise pour simplifier).',
    steps: ['Ramène un genou vers la poitrine, puis l’autre, en alternance.', 'Hanches basses, rythme régulier plutôt que rapide.'],
    feel: 'Souffle et ventre.',
    mistakes: ['Fesses en l’air', 'Courir sur place sans amplitude'],
    video: 'mountain climbers technique débutant',
  },
  jumping: {
    id: 'jumping', name: 'Jumping jacks', zone: 'cardio', kind: 'reps',
    muscles: 'Cardio, mollets',
    setup: 'Debout, bras le long du corps.',
    steps: ['Saute en écartant les pieds et en montant les bras au-dessus de la tête.', 'Reviens pieds joints, bras le long.', 'Version sans saut : écarte une jambe à la fois.'],
    feel: 'Le cœur qui accélère.',
    mistakes: ['Atterrir talons tendus : reste souple sur l’avant du pied'],
    video: 'jumping jacks low impact',
  },
  burpees: {
    id: 'burpees', name: 'Burpees (version douce)', zone: 'cardio', kind: 'reps',
    muscles: 'Tout le corps, cardio',
    setup: 'Debout.',
    steps: ['Accroupis-toi, mains au sol.', 'Recule les pieds un par un en position de planche.', 'Ramène les pieds, relève-toi. Ajoute un petit saut quand tu veux.'],
    feel: 'Tout, surtout le souffle.',
    mistakes: ['Dos qui s’effondre en planche'],
    video: 'burpee débutant sans saut',
  },
  squat: {
    id: 'squat', name: 'Squats', zone: 'jambes', kind: 'reps',
    muscles: 'Cuisses, fessiers',
    setup: 'Pieds largeur d’épaules, bras devant pour l’équilibre.',
    steps: ['Fesses en arrière, descends cuisses parallèles.', 'Talons au sol, genoux dans l’axe.', 'Remonte.'],
    feel: 'Cuisses.',
    mistakes: ['Talons qui décollent'],
    video: 'squat poids du corps technique',
  },
  squat_saute: {
    id: 'squat_saute', name: 'Squats sautés', zone: 'cardio', kind: 'reps',
    muscles: 'Cuisses, explosivité',
    setup: 'Comme un squat.',
    steps: ['Descends à mi-hauteur, saute.', 'Atterris doucement sur l’avant du pied, genoux souples, enchaîne.'],
    feel: 'Cuisses et souffle.',
    mistakes: ['Réception jambes tendues et bruyante'],
    video: 'jump squat technique réception',
  },
  chaise_mur: {
    id: 'chaise_mur', name: 'Chaise contre le mur', zone: 'jambes', kind: 'hold',
    muscles: 'Cuisses',
    setup: 'Dos plaqué au mur, glisse jusqu’à cuisses parallèles au sol.',
    steps: ['Genoux au-dessus des chevilles.', 'Tiens en respirant.'],
    feel: 'Les cuisses qui brûlent.',
    mistakes: ['Mains sur les cuisses (interdit !)'],
    video: 'wall sit chaise exercice',
  },
  fentes: {
    id: 'fentes', name: 'Fentes alternées', zone: 'jambes', kind: 'reps', perSide: true,
    muscles: 'Cuisses, fessiers',
    setup: 'Debout.',
    steps: ['Grand pas en avant, genou arrière vers le sol.', 'Reviens et change de jambe.'],
    feel: 'Cuisses et fessiers.',
    mistakes: ['Genou avant qui rentre vers l’intérieur'],
    video: 'fentes avant alternées technique',
  },
};

// ---------- Échelles de variantes (de la plus facile à la plus dure) ----------

export const LADDERS: Record<string, string[]> = {
  pompes: ['pompes_inclinees', 'pompes', 'pompes_tempo', 'pompes_declinees', 'pompes_archer'],
  squat: ['squat_goblet', 'squat_goblet_pause'],
  charniere: ['rdl', 'rdl_1jambe'],
  epaules: ['developpe_assis', 'developpe_debout', 'pompes_pike'],
  mollets: ['mollets_2', 'mollets_1jambe', 'mollets_1jambe_haltere'],
  planche: ['planche_genoux', 'planche', 'planche_pied_leve', 'planche_epaules'],
  fente: ['fente_arriere', 'fente_deficit'],
  rowing1: ['rowing_1bras', 'rowing_1bras_pause'],
  pont: ['pont', 'pont_1jambe', 'hip_thrust_1jambe'],
  hautdos: ['ytw', 'ytw_haltere'],
  elevations: ['elevations'],
  curl: ['curl', 'curl_marteau'],
  deadbug: ['dead_bug', 'dead_bug_haltere', 'hollow'],
  bulgare: ['fente_split', 'bulgare'],
  dips: ['dips_genoux', 'dips_chaise'],
  rowing2: ['rowing_2bras'],
  mountain: ['mountain'],
  lateral: ['gainage_lat_genoux', 'gainage_lat'],
};

/** Point de départ, calé sur ton niveau (10 pompes, débutant). */
export const DEFAULT_VARIANT: Record<string, string> = {
  pompes: 'pompes',
  squat: 'squat_goblet',
  charniere: 'rdl',
  epaules: 'developpe_assis',
  mollets: 'mollets_2',
  planche: 'planche',
  fente: 'fente_arriere',
  rowing1: 'rowing_1bras',
  pont: 'pont_1jambe',
  hautdos: 'ytw',
  elevations: 'elevations',
  curl: 'curl',
  deadbug: 'dead_bug',
  bulgare: 'bulgare',
  dips: 'dips_genoux',
  rowing2: 'rowing_2bras',
  mountain: 'mountain',
  lateral: 'gainage_lat',
};

export function ladderOf(exerciseId: string): string | null {
  for (const [k, ids] of Object.entries(LADDERS)) if (ids.includes(exerciseId)) return k;
  return null;
}

/** Repos entre deux exercices (le temps de s'installer pour le suivant). */
export const TRANSITION_REST = 60;
/** Circuit : repos à la fin d'un tour complet. */
export const ROUND_REST = 120;

export interface Block {
  ladder: string;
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
  cooldown: string[];
}

export const WARMUP = [
  '1 min de marche sur place ou jumping jacks doux',
  '10 grands cercles de bras dans chaque sens',
  '5 livres ouverts par côté (rotation du haut du dos)',
  '10 balancements de jambe avant-arrière par côté',
  '10 squats lents, amplitude complète',
  '10 fentes alternées',
  '5 bird dogs par côté',
];

export const SESSIONS: SessionTemplate[] = [
  {
    id: 'A', name: 'Pousse & jambes', emoji: '🚀', minutes: 35,
    pitch: 'Pectoraux, épaules, cuisses, mollets, gainage. La séance « je me sens fort ».',
    blocks: [
      { ladder: 'squat', sets: 3, min: 10, max: 20, rest: 90, kettlebellAlt: 'goblet_kb' },
      { ladder: 'pompes', sets: 3, min: 6, max: 12, rest: 90 },
      { ladder: 'charniere', sets: 3, min: 10, max: 20, rest: 90, kettlebellAlt: 'swing' },
      { ladder: 'epaules', sets: 3, min: 8, max: 15, rest: 75 },
      { ladder: 'mollets', sets: 2, min: 12, max: 25, rest: 45 },
      { ladder: 'planche', sets: 3, min: 20, max: 45, rest: 45 },
    ],
    cooldown: ['Étirement des pecs contre un encadrement de porte, 30 s par côté', 'Quadriceps debout (talon vers la fesse), 30 s par côté', 'Mollets contre le mur, 30 s par côté', '5 grandes respirations allongé'],
  },
  {
    id: 'B', name: 'Tirage & fessiers', emoji: '🍑', minutes: 33,
    pitch: 'Dos, posture, fessiers, gainage. Le contrepoids de la séance A et de tes heures devant l’écran.',
    blocks: [
      { ladder: 'fente', sets: 3, min: 8, max: 15, rest: 75 },
      { ladder: 'rowing1', sets: 3, min: 10, max: 20, rest: 60 },
      { ladder: 'pont', sets: 3, min: 8, max: 15, rest: 60 },
      { ladder: 'hautdos', sets: 2, min: 6, max: 12, rest: 45 },
      { ladder: 'curl', sets: 2, min: 10, max: 20, rest: 45 },
      { ladder: 'deadbug', sets: 3, min: 6, max: 12, rest: 45 },
    ],
    cooldown: ['Ischios assis jambes tendues, 30 s', 'Fessier en figure 4 sur le dos, 30 s par côté', 'Posture de l’enfant (fesses sur talons, bras devant), 45 s', '5 grandes respirations'],
  },
  {
    id: 'C', name: 'Circuit qui pique', emoji: '⚡', minutes: 28, circuit: true,
    pitch: 'Les exos s’enchaînent : 30 s de pause entre chaque, 2 min entre les tours. Ça fait transpirer.',
    blocks: [
      { ladder: 'bulgare', sets: 3, min: 6, max: 12, rest: 30 },
      { ladder: 'dips', sets: 3, min: 6, max: 15, rest: 30 },
      { ladder: 'rowing2', sets: 3, min: 10, max: 20, rest: 30 },
      { ladder: 'mountain', sets: 3, min: 20, max: 40, rest: 30, kettlebellAlt: 'swing' },
      { ladder: 'lateral', sets: 3, min: 15, max: 30, rest: 30 },
    ],
    cooldown: ['Fléchisseurs de hanche en fente basse, 30 s par côté', 'Triceps bras derrière la tête, 20 s par côté', 'Torsion allongée, 30 s par côté', 'Marche tranquille 1 min'],
  },
];

export function blockExercise(block: Block, hasKettlebell: boolean, variants: Record<string, string> = {}): Exercise {
  if (hasKettlebell && block.kettlebellAlt) return EXERCISES[block.kettlebellAlt];
  const id = variants[block.ladder] ?? DEFAULT_VARIANT[block.ladder];
  return EXERCISES[id] ?? EXERCISES[DEFAULT_VARIANT[block.ladder]];
}

/** Phases : on apprend, on construit, on muscle. Basé sur le nombre de séances faites, pas sur le calendrier. */
export const PHASES = [
  { from: 0, name: 'Découverte', emoji: '🌱', desc: 'Une série de moins partout : on apprend les gestes sans se cramer.' },
  { from: 6, name: 'Construction', emoji: '🧱', desc: 'Le programme complet. Les répétitions montent, les records tombent.' },
  { from: 24, name: 'Costaud', emoji: '🦍', desc: 'Une série en plus sur les deux premiers exos de chaque séance.' },
];

export function phaseFor(muscuDone: number) {
  let p = PHASES[0];
  for (const x of PHASES) if (muscuDone >= x.from) p = x;
  return p;
}

/** Séries réelles selon la phase et le mode express. */
export function effectiveBlocks(session: SessionTemplate, muscuDone: number, express: boolean): Block[] {
  const phase = phaseFor(muscuDone);
  return session.blocks.map((b, i) => {
    let sets = b.sets;
    if (express) sets = 2;
    else if (phase.name === 'Découverte') sets = Math.max(2, b.sets - 1);
    else if (phase.name === 'Costaud' && i < 2) sets = b.sets + 1;
    return { ...b, sets };
  });
}

export function videoUrl(ex: Exercise): string {
  return `https://www.youtube.com/results?search_query=${encodeURIComponent(ex.video)}`;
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
  { exerciseId: 'dips_genoux', amount: 10, emoji: '💪' },
  { exerciseId: 'mountain', amount: 30, emoji: '⛰️' },
  { exerciseId: 'burpees', amount: 5, emoji: '🔥' },
  { exerciseId: 'jumping', amount: 40, emoji: '⭐' },
  { exerciseId: 'squat_saute', amount: 10, emoji: '🐸' },
  { exerciseId: 'dead_bug', amount: 8, emoji: '🪲' },
  { exerciseId: 'gainage_lat', amount: 20, emoji: '🧱' },
  { exerciseId: 'curl', amount: 15, emoji: '💪' },
  { exerciseId: 'mollets_2', amount: 20, emoji: '🦶' },
  { exerciseId: 'ytw', amount: 8, emoji: '🪽' },
  { exerciseId: 'bird_dog', amount: 6, emoji: '🐕' },
  { exerciseId: 'open_book', amount: 6, emoji: '📖' },
];

// ---------- Course ----------

export type RunKind = 'facile' | 'fun' | 'chrono' | 'libre';

export interface RunStep {
  kind: Exclude<RunKind, 'libre'>;
  name: string;
  emoji: string;
  minutes: number;
  steps: string[];
  /** semaine allégée : on récupère pour mieux repartir */
  light?: boolean;
}

export interface RunBloc {
  name: string;
  emoji: string;
  goal: string;
  steps: RunStep[];
}

const E = (minutes: number, light = false): RunStep => ({
  kind: 'facile',
  name: light ? 'Footing récup' : minutes >= 45 ? 'Sortie longue' : 'Footing tranquille',
  emoji: light ? '🛌' : minutes >= 45 ? '🛣️' : '🌿',
  minutes,
  light,
  steps: light
    ? [`${minutes} min très facile`, 'Plus courte exprès : c’est pendant la récupération que le corps se renforce']
    : [`${minutes} min à une allure où tu peux parler en phrases complètes`, 'Trop essoufflé ? Ralentis ou marche 1 min, c’est permis'],
});

export const RUN_PLAN: RunBloc[] = [
  {
    name: 'Fondations', emoji: '🧱', goal: 'Habituer tendons et articulations, sans chercher la vitesse',
    steps: [
      E(30),
      { kind: 'fun', name: 'Jeu d’allures 6 × 1 min', emoji: '🎲', minutes: 33, steps: ['10 min facile', '6 × (1 min vite mais contrôlé + 2 min lent)', '5 min très tranquille'] },
      E(30),
      { kind: 'fun', name: 'Accélérations courtes', emoji: '➡️', minutes: 32, steps: ['25 min facile', '6 × 20 s où tu accélères petit à petit, sans jamais sprinter', 'Récup 40 s en marchant entre chaque'] },
      E(33),
      { kind: 'fun', name: 'Côtes courtes', emoji: '⛰️', minutes: 30, steps: ['10 min facile jusqu’à une côte douce', '6 × 30 s en montée, buste droit, petits pas', 'Redescends en marchant, puis 10 min facile'] },
      E(25, true),
      { kind: 'fun', name: 'Jeu d’allures 8 × 1 min', emoji: '🎲', minutes: 36, steps: ['10 min facile', '8 × (1 min vite + 2 min lent)', '5 min tranquille'] },
    ],
  },
  {
    name: 'Construction', emoji: '🏗️', goal: 'Allonger doucement et goûter au rythme',
    steps: [
      E(35),
      { kind: 'fun', name: 'Course en 3 vitesses', emoji: '📈', minutes: 30, steps: ['10 min tranquille', '10 min un peu plus vite', '10 min à l’allure où parler devient difficile'] },
      E(35),
      { kind: 'fun', name: 'Pyramide', emoji: '🔺', minutes: 33, steps: ['10 min facile', 'Vite pendant 1, puis 2, 3, 2 et 1 min. Entre chaque, trottine la moitié du temps', '8 min tranquille'] },
      E(38),
      { kind: 'fun', name: 'Allure soutenue 2 × 6 min', emoji: '🎵', minutes: 32, steps: ['10 min facile', '2 × 6 min à une allure « dure mais tenable » : tu ne peux dire que des phrases courtes. 2 min de trot entre les deux', '8 min tranquille'] },
      E(28, true),
      { kind: 'chrono', name: 'Défi 5 km', emoji: '⏱️', minutes: 40, steps: ['10 min d’échauffement tranquille + 2 accélérations', '5 km au mieux, départ prudent les 2 premiers km', 'Marche 5 min'] },
      E(38),
    ],
  },
  {
    name: 'Objectifs', emoji: '🎯', goal: '5 km en moins de 30 min et 8 km sans t’arrêter',
    steps: [
      { kind: 'fun', name: 'Fractionné 5 × 2 min', emoji: '🔥', minutes: 35, steps: ['12 min facile', '5 × 2 min vite, 2 min trot entre', '5 min tranquille'] },
      E(40),
      { kind: 'fun', name: 'Allure soutenue 2 × 8 min', emoji: '🎵', minutes: 36, steps: ['10 min facile', '2 × 8 min « dur mais tenable », 2 min de trot entre les deux', '6 min tranquille'] },
      E(42),
      { kind: 'fun', name: 'Côtes 8 × 30 s', emoji: '⛰️', minutes: 33, steps: ['12 min facile', '8 × 30 s en montée, retour en marchant', '8 min facile'] },
      E(30, true),
      { kind: 'fun', name: 'Jeu d’allures 10 × 1 min', emoji: '🎲', minutes: 42, steps: ['10 min facile', '10 × (1 min vite + 2 min lent)', '2 min tranquille'] },
      E(46),
      { kind: 'chrono', name: 'Défi 5 km', emoji: '⏱️', minutes: 40, steps: ['10 min d’échauffement + 2 accélérations', '5 km au mieux', 'Marche 5 min'] },
    ],
  },
];

export const RUN_STEPS: { bloc: RunBloc; step: RunStep; index: number }[] = RUN_PLAN.flatMap((bloc) => bloc.steps.map((step) => ({ bloc, step }))).map(
  (x, index) => ({ ...x, index }),
);

/** Après le plan : on boucle sur le bloc « Objectifs » pour entretenir et progresser. */
export const RUN_LOOP_FROM = RUN_PLAN[0].steps.length + RUN_PLAN[1].steps.length;

export const RUN_WARMUP = [
  '3 min de marche rapide puis trot très lent',
  '10 montées de genoux et 10 talons-fesses',
  '10 balancements de jambe avant-arrière par côté',
  'Séance avec du rythme : 2 accélérations de 15 s avant de commencer',
];

export const RUN_TIPS = [
  { emoji: '🗣️', title: 'Test de la parole', text: 'En footing facile, tu dois pouvoir parler en phrases complètes. Si tu ne peux pas, ralentis.' },
  { emoji: '👣', title: 'Petits pas rapides', text: 'Augmenter ta cadence de 5 % (pas plus courts, plus nombreux) réduit la charge sur genoux et hanches.' },
  { emoji: '📏', title: 'Jamais +10 %', text: 'Ne dépasse pas ta plus longue sortie récente de plus de 10 %. Les gros bonds de distance, c’est là que viennent les blessures.' },
  { emoji: '🏋️', title: 'Le renfo protège', text: 'La muscu réduit fortement le risque de blessure. Tes séances A, B, C font partie de ton plan course.' },
  { emoji: '🚦', title: 'Douleur : la règle', text: '0 à 2 sur 10 : OK. 3 à 4 : on répète l’étape, plus doux. 5 ou plus, ou douleur qui boite : stop course quelques jours. Si ça dure plus d’une semaine, médecin ou kiné.' },
  { emoji: '😴', title: 'Le repos fait partie du plan', text: 'Au moins un jour entre deux sorties. Une sortie allégée revient régulièrement : c’est voulu.' },
];

export const RUN_GOALS = [
  { id: '5k30', label: '5 km en moins de 30 min' },
  { id: '8k', label: 'Courir 8 km sans t’arrêter' },
  { id: '10k', label: 'Courir 10 km' },
];
