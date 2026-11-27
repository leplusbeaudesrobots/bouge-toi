# Bouge-toi

App Android perso pour se remettre au sport sans culpabiliser. Dans la même famille que Pilules de bonheur.

## Ce qu'elle fait

| Écran | Contenu |
|---|---|
| Aujourd'hui | Mini du jour tiré au sort (1 relance) avec sa fiche, niveau et XP, série et jokers, semaine en cours, bilan de la semaine dernière, prochaine séance et prochaine sortie |
| Séance | 3 séances full body A, B, C en rotation, phases (Découverte, Construction, Costaud), mode express 20 min, échauffement, objectif par série, minuteur de repos, variantes plus dures ou plus faciles, retour au calme |
| Course | Plan adaptatif en 26 étapes (3 blocs), échauffement, suivi sensation et douleur, conseils anti-blessure, courbes. Natation en veille avec la « pause eau » |
| Progrès | Totaux, courbe par exercice, records, zones travaillées sur 4 semaines, collection de badges, historique (appui long pour supprimer) |
| Widget | Mini du jour et série sur l'écran d'accueil, bouton « Fait ! » sans ouvrir l'appli |
| Réglages | 4 ambiances de couleurs (Terre cuite, Lagon, Encre, Électrique), rappel, objectif hebdo, haltères, kettlebell, pause eau, widget, sauvegarde |
| Corps | Cible de protéines selon ton poids, repères aliments, conseils dos |

Rappel à 20h seulement si rien n'a été fait dans la journée, et une relance douce 1h30 plus tard.

## Le programme muscu

| Séance | Exercices (variante de départ) | Zones |
|---|---|---|
| A · Pousse & jambes | Squat goblet, pompes, soulevé de terre jambes tendues, développé épaules assis, montées sur pointes, planche | Haut (pousser), cuisses, fessiers, mollets, gainage |
| B · Tirage & fessiers | Fente arrière, rowing un bras sur chaise, pont fessier une jambe, Y-T-W allongé, curl, dead bug | Haut (tirer, posture), cuisses, fessiers, gainage |
| C · Circuit qui pique | Squat bulgare, dips sur chaise, rowing penché, mountain climbers, gainage latéral (3 tours) | Tout le corps + cardio |

- Chaque exercice a une fiche : muscles, mise en place, mouvement pas à pas, respiration, sensations, erreurs fréquentes, recherche vidéo YouTube.
- Échelles de variantes (ex. pompes inclinées, pompes, tempo, déclinées, archer) : quand toutes les séries sont au max, l'appli propose de passer à la suivante.
- Phases selon le nombre de séances faites : 1 série de moins au début, 1 de plus à partir de la 24e séance sur les gros exos.
- Avec une kettlebell : swing et goblet kettlebell remplacent certains exercices.

## Le plan course

26 étapes en 3 blocs (Fondations, Construction, Objectifs), 1 ou 2 sorties par semaine. Le plan avance à chaque sortie, pas au calendrier :

| Situation | Effet |
|---|---|
| Sortie normale | Étape suivante |
| Douleur gênante (3-4/10) ou footing très dur | On refait la même étape |
| Douleur forte (5+/10) | On recule d'une étape et pause de 4 jours conseillée |
| Plus de 2 semaines sans courir | On recule de 2 étapes (4 après 4 semaines) |
| Sortie libre | Compte pour l'XP, ne fait pas bouger le plan |

Les footings ne dépassent jamais de plus de 10 % ta plus longue sortie des 6 dernières semaines. Une sortie allégée revient régulièrement.

Règles de jeu : un jour sans rien consomme un joker (2 au départ, +1 tous les 7 jours actifs, 3 max). Plus de joker : la série repart, le record reste. Objectif hebdo réglable (2 par défaut).

## Sources

- Lally et al. 2009 (UCL) : une habitude met en moyenne 66 jours, rater un jour isolé ne la casse pas.
- Méta-analyse BJSM 2025 sur les « exercise snacks » : efforts courts, suivis à plus de 80 %.
- Schoenfeld 2016 : au moins 2 fois par semaine par muscle.
- Lauersen 2014 et 2018 : le renforcement musculaire réduit fortement les blessures sportives (risque relatif autour de 0,3), les étirements non.
- Frandsen et al. (BJSM) : risque de blessure quand une sortie dépasse nettement la plus longue récente.
- Heiderscheit 2011 : +5 à 10 % de cadence réduit la charge sur genoux et hanches.

## Installer

Télécharge `bouge-toi.apk` depuis la release **apk-latest** du repo, puis ouvre-le sur le téléphone.
Chaque push reconstruit l'APK (GitHub Actions). Les mises à jour s'installent par-dessus sans perdre l'historique.

## Dev

```bash
npm install
npm test           # logique XP, série, records, progression
npm run typecheck
npx expo start --web
```

Stack : Expo SDK 58, expo-notifications, AsyncStorage. Toutes les données restent sur le téléphone.

## Parking (plus tard, peut-être)

- Vraies vidéos choisies une par une (aujourd'hui : recherche YouTube)
- Import automatique des courses depuis l'appli de running
