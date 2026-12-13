# Impro Régie

Régie de match d'improvisation : écran de contrôle + vue spectateur sur 2ᵉ écran. Tauri 2 + React + TypeScript, pnpm.

## Démarrer

Prérequis : Node 22+, Rust stable, [dépendances système Tauri](https://v2.tauri.app/start/prerequisites/).

```bash
corepack enable pnpm
pnpm install
pnpm format          # une fois, avant le premier commit
pnpm tauri icon src-tauri/icons/app-icon.png   # génère le jeu d'icônes complet
pnpm tauri dev       # ouvre l'app + la console DevTools ; les logs JS et Rust s'affichent aussi dans le terminal
```

| Commande                                            | Rôle                                    |
| --------------------------------------------------- | --------------------------------------- |
| `pnpm tauri dev`                                    | Dev (DevTools ouvertes automatiquement) |
| `pnpm tauri build`                                  | Installeurs                             |
| `pnpm lint` / `typecheck` / `test` / `format:check` | Vérifs CI                               |

## Utilisation en match

- **Lancer le match** (barre du haut) : ouvre l'écran spectateur et lance l'intro (vidéo, nom du match, « C’est parti ! »).
- **Carte d'improvisation** (option) : choisir une catégorie l'affiche au public jusqu'au lancement du chrono. Nature (comparée : une équipe commence, à choisir ; mixte : les deux équipes ensemble), titre et nombre de joueurs se règlent dans le panneau « Improvisation ».
- **Caucus** : bouton dédié, 20 secondes en un clic.
- **Raccourcis clavier** (aide : touche `?`) : `Espace` play/pause, `C` caucus, `1`–`4` points et fautes (`Maj` pour retirer),
  `H` mi-temps, `S` mode surprise, `K` carte, `Alt+1…9` messages prédéfinis, `Échap` masquer le message.
- **Logo et couleur par équipe** : optionnels, dans la préparation.

## Configuration

- Packs de ressources : dossier `packs/` du repo (voir `docs/packs.md`), URL dans `src/lib/config.ts`. Le repo doit être public.
- Auto-update : `pnpm tauri signer generate`, clé publique et endpoint (`https://github.com/bunath/impro-compet/releases/latest/download/latest.json`) dans `src-tauri/tauri.release.conf.json`, clé privée dans les secrets GitHub `TAURI_SIGNING_PRIVATE_KEY(_PASSWORD)`.
  Publier = pousser un tag `vX.Y.Z`.

Voir `docs/architecture.md`, `docs/packs.md` et `docs/web-spectator.md` (vue spectateur dans un navigateur, prévue).

## Versions

Version actuelle : **1.0.1**. Notes de version : dossier [`release-notes/`](release-notes/) · historique : [`CHANGELOG.md`](CHANGELOG.md) · publication : [`docs/release.md`](docs/release.md).
