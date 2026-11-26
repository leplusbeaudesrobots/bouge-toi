# Bouge-toi

App Android perso pour se remettre au sport sans culpabiliser. Dans la même famille que Pilules de bonheur.

## Ce qu'elle fait

| Écran | Contenu |
|---|---|
| Aujourd'hui | Mini du jour tiré au sort (2 min, 1 relance), niveau et XP, série et jokers, semaine en cours, prochaine séance et prochaine course |
| Séance | 3 séances full body A, B, C en rotation, échauffement, objectif par série (double progression), minuteur de repos, records en direct |
| Course | Objectif du moment, sortie conseillée (alternance facile et fun), saisie manuelle, courbes. Natation en veille avec la « pause eau » |
| Progrès | Totaux, courbe par exercice, records, zones travaillées sur 4 semaines, collection de 30 badges, historique (appui long pour supprimer) |

Rappel à 20h seulement si rien n'a été fait dans la journée, et une relance douce 1h30 plus tard.

## Le programme

| Séance | Exercices | Zones |
|---|---|---|
| A · Pousse & jambes | Squat goblet, pompes, soulevé de terre jambes tendues, développé épaules assis, planche | Haut (pousser), jambes, fessiers, gainage |
| B · Tirage & fessiers | Fente arrière, rowing un bras sur chaise, pont fessier une jambe, élévations latérales, curl, dead bug | Haut (tirer), jambes, fessiers, gainage |
| C · Circuit qui pique | Squat bulgare, dips sur chaise, rowing penché, mountain climbers, gainage latéral (3 tours) | Tout le corps + cardio |

Avec une kettlebell : swing à la place du soulevé de terre (A) et du rowing penché (C), goblet kettlebell en A.

Règles de jeu : un jour sans rien consomme un joker (2 au départ, +1 tous les 7 jours actifs, 3 max). Plus de joker : la série repart, le record reste. Objectif hebdo réglable (2 par défaut).

## Sources

- Lally et al. 2009 (UCL) : une habitude met en moyenne 66 jours, rater un jour isolé ne la casse pas.
- Méta-analyse BJSM 2025 sur les « exercise snacks » : efforts courts, suivis à plus de 80 %.
- Schoenfeld 2016 : au moins 2 fois par semaine par muscle.
- Frandsen et al. (BJSM) : risque de blessure quand une sortie dépasse nettement la plus longue récente, d'où +10 % max.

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

- Widget écran d'accueil avec le mini du jour
- Export et import de l'historique
- Programme qui évolue après 8 semaines (nouvelles variantes)
