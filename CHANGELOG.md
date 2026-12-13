# Changelog

Le format suit [Keep a Changelog](https://keepachangelog.com/fr/1.1.0/) et le versionnage [SemVer](https://semver.org/lang/fr/).

## [1.0.2] — 2026-12-13

Détail complet dans [`release-notes/1.0.2.md`](release-notes/1.0.2.md).

### Corrigé

- Republication du correctif de la 1.0.1 : le tag `v1.0.1` avait été poussé depuis un `main` local pas à jour, il pointait sur l'ancien commit sans le correctif de l'endpoint de mise à jour. La 1.0.2 reprend exactement le même correctif, avec le bon tag.

## [1.0.1] — 2026-12-13

Détail complet dans [`release-notes/1.0.1.md`](release-notes/1.0.1.md).

### Corrigé

- Vérification des mises à jour in-app : l'endpoint de l'updater pointait encore vers le placeholder `github.com/OWNER/REPO` (404). Il pointe désormais vers `github.com/bunath/impro-compet`.

## [1.0.0] — 2026-12-01

Première version stable. Détail complet dans [`release-notes/1.0.0.md`](release-notes/1.0.0.md).

### Ajouté

- Régie de match : chrono (dont caucus 20 s), mi-temps, points, fautes avec pénalité automatique à la 3ᵉ, catégories, messages spéciaux, mode surprise, aperçu live.
- Panneau « Improvisation » : nature comparée (équipe qui commence) ou mixte (ensemble), titre, nombre de joueurs.
- Carte d'improvisation optionnelle affichée au public jusqu'au lancement du chrono.
- Écran public sur fenêtre séparée (plein écran), synchronisé en temps réel, avec animations avancées.
- Bouton « Lancer le match » : intro vidéo + nom du match + « C'est parti ! » côté public.
- Raccourcis clavier avec aide intégrée (`?`).
- Préparation du match : équipes (couleur et logo optionnels), catégories, temps, mi-temps, messages.
- Pack de base (23 catégories du bréviaire LIDY) et packs téléchargés depuis GitHub, avec cache hors-ligne.
- Export / import JSON, confirmation à la fermeture, reprise après plantage.
- Vidéo de démarrage (palet 3D).
- Mises à jour de l'application depuis l'accueil : bouton, notes de version, installation automatique désactivable (jamais en préparation ni en match).
- CI (lint, typecheck, tests, format, génération du lockfile), workflows de build et de release (notes lues dans `release-notes/`).

## [0.1.0] — 2026-11-26

- Prototype initial.
