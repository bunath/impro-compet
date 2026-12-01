# Architecture

```
src/
  app/          App + choix de fenêtre (régie / spectateur)
  pages/        un écran = une page (Splash, Download, Welcome, Packs, Setup, Console, Spectator)
  components/   ui/ (kit), splash/, console/ (régie), spectator/ (rendu 1920×1080)
  services/     packs (téléchargement), files (import/export), windows, updater
  store/        zustand : appStore (navigation), libraryStore (pack, config), matchStore (live), updateStore
  hooks/        useNow, useFitScale, useBusState (sync régie ↔ spectateur)
  lib/          logique pure et testée : clock, match (règle des fautes), exportMatch, bus, types, config
src-tauri/      Rust : plugins (http, fs, dialog, log, updater, process), capabilities
```

## Flux de données

- **100 % local** : configurations, pack et état du match sont sur l'ordinateur (localStorage via zustand `persist`).
  Pas de serveur, pas de compte.
- **Packs** : hébergés dans le repo GitHub (`packs/`), téléchargés à l'ouverture (`services/packs.ts`).
  Premier lancement hors-ligne : pack embarqué. Voir `docs/packs.md`.
- **Double écran** : la régie publie `LiveState` sur le bus (`lib/bus.ts`, événements Tauri) à chaque changement ;
  la fenêtre spectateur (`?view=spectator`) écoute et demande l'état à l'ouverture (`ready`).
  Les chronos transmettent `startedAt` + `remainingMs` : chaque fenêtre calcule l'affichage localement.
- **Mode surprise** : l'état contient les vrais points ; seul le rendu spectateur affiche « ? ».
- **Mises à jour de l'app** : vérification au lancement (build release), installation uniquement sur clic.

## Côté public (animations)

`SpectatorScreen` compose des sous-composants animés (framer-motion) : `ScoreDigit` (chiffres qui défilent + onde de lumière),
`TeamBlock` (fautes, bandeau « Pénalité »), `ClockDisplay` (pulse et rouge dans les 10 dernières secondes),
`ImproCard` (carte d'improvisation, option), `HalftimeView` (anneau de progression), `MessageBanner`,
`AmbientLights` (halos et faisceaux) et `IntroOverlay` (vidéo + nom du match + « C’est parti ! », déclenchée par `live.intro`).
Tout est piloté par `LiveState` + l'horloge `now` : aucun état caché côté spectateur.

## Vidéo de démarrage

`public/splash.mp4` est rendue par `tools/render_splash.py` (palet 3D, projecteurs, patinoire ; Python + numpy + OpenCV + ffmpeg).
Pour la régénérer : `python3 tools/render_splash.py` (≈ 6 min en 1080p). L'écran `SplashPage` la lit puis affiche « Bienvenue ».

## Modèle de données (src/lib/types.ts)

Team · Category · TimePreset · MessagePreset · ResourcePack · MatchConfig · LiveState · MatchExport.

## Prévu, NON codé en V1

- **Vue spectateur en réseau local via navigateur web** : `SpectatorScreen` est un rendu pur
  (`live` + `now`), il pourra être servi tel quel par un petit serveur HTTP/WebSocket local
  qui relaie le bus. Aucune dépendance Tauri dans ce composant.
