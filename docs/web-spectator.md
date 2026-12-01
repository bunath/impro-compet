# Vue spectateur dans un navigateur (réseau local) — prévu, non codé en V1

Objectif : afficher l'écran public sur n'importe quel appareil du même réseau (TV, tablette, autre PC)
en ouvrant une adresse du type `http://192.168.x.x:PORT` dans un navigateur, sans installer l'application.

## Pourquoi c'est faisable sans réécriture

- `SpectatorScreen` (`src/components/spectator/`) est un **rendu pur** : il ne dépend que de `live` (état) et `now` (horloge).
  Aucun appel Tauri dans ce composant.
- La synchronisation passe par un seul canal (`src/lib/bus.ts`) : `{ type: 'state', state }` régie → spectateur,
  `{ type: 'ready' }` spectateur → régie.
- La page `SpectatorPage` choisit déjà sa source d'état (`useSpectatorState`) : il suffit d'y ajouter une source WebSocket.

## Architecture visée

1. **Côté Rust (Tauri)** : un petit serveur HTTP + WebSocket local (crate `axum` ou `tiny_http` + `tungstenite`) lancé
   à la demande depuis la régie (bouton « Partager l'écran public »).
   - Il sert les fichiers du build (`dist/`) avec la route `/?view=spectator`.
   - Il relaie chaque `LiveState` reçu de la régie à tous les clients WebSocket connectés.
2. **Côté régie** : `usePublishLive` envoie aussi l'état au serveur local (commande Tauri `publish_state`).
3. **Côté navigateur** : `useSpectatorState` se connecte à `ws://<ip>:<port>/ws` quand l'application n'est pas dans Tauri.
   Reconnexion automatique ; en attendant, écran « En attente de la régie… ».
4. **Affichage de l'adresse** : la régie montre l'URL et un QR code à scanner.

## Points d'attention

- **Sécurité** : écoute limitée au réseau local, jeton aléatoire dans l'URL pour empêcher un autre appareil de lire/écrire.
  Le navigateur n'a que des droits de lecture (la régie reste seule maître de l'état).
- **Pare-feu** : Windows/macOS demanderont d'autoriser l'application sur le réseau privé.
- **Vidéo de l'intro** : `public/splash.mp4` est servie par le même serveur ; prévoir une lecture silencieuse (autoplay muet).
- **Horloge** : les chronos transmettent `startedAt` ; un appareil dont l'horloge est décalée afficherait un temps faux.
  Solution : envoyer l'heure de la régie avec chaque état et appliquer le décalage côté spectateur.
- **Version « web » hébergée** (GitHub Pages) : non prévue (l'application est 100 % locale). Elle ne servirait qu'à la vue
  spectateur seule, et demanderait un relais (WebSocket public) — hors périmètre.
