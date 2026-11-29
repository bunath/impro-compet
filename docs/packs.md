# Packs de ressources

Les packs vivent dans le repo, dossier `packs/`, et sont téléchargés par l'application
(`https://raw.githubusercontent.com/bunath/impro-compet/main/packs/`, voir `src/lib/config.ts`).
**Le repo doit être public.** GitHub met les fichiers en cache environ 5 minutes.

- `packs/index.json` : liste des packs `[{ id, name, description, version }]` (écran « Autre pack »).
- `packs/<id>.json` : le pack complet (`ResourcePack`, voir `src/lib/types.ts`).
- `packs/base.json` : pack de base (23 catégories du bréviaire du match d'improvisation, version scolaire LIDY). Téléchargé au 1er lancement, puis mis à jour en silence à chaque ouverture
  si sa `version` est plus grande que celle déjà installée. Un pack identique est embarqué dans l'app
  (`src/lib/basePack.ts`) pour le premier lancement hors-ligne.

## Ajouter ou modifier un pack

1. Créer / éditer `packs/mon-pack.json` (l'`id` doit être égal au nom du fichier).
2. Augmenter `version` à chaque modification.
3. Ajouter / mettre à jour l'entrée dans `packs/index.json`.
4. Commit + push sur `main` : les applications récupèrent la nouveauté à la prochaine ouverture.

Pour que le pack embarqué reste cohérent avec `packs/base.json`, mets-le à jour dans `src/lib/basePack.ts`
quand tu publies une nouvelle version du pack de base.
