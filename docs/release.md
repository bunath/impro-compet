# Publier une version

1. **Notes** : créer `release-notes/X.Y.Z.md` (voir `release-notes/README.md`) et ajouter l'entrée dans `CHANGELOG.md`.
2. **Numéro** : mettre `X.Y.Z` dans `package.json`, `src-tauri/tauri.conf.json` et `src-tauri/Cargo.toml` (même valeur).
3. Vérifier que la CI est verte sur `main`.
4. Mises à jour automatiques : clé publique et dépôt dans `src-tauri/tauri.release.conf.json`,
   secrets GitHub `TAURI_SIGNING_PRIVATE_KEY` (+ `_PASSWORD`).
5. Créer et pousser le tag : `git tag vX.Y.Z && git push origin vX.Y.Z`.

Le workflow « Release » :

- refuse de continuer si `package.json` ou `tauri.conf.json` n'ont pas la version du tag ;
- construit les notes depuis `release-notes/X.Y.Z.md` (à défaut : liste des commits depuis le tag précédent) ;
- construit Windows / macOS / Linux, publie la release GitHub avec ces notes et le fichier `latest.json` des mises à jour.

Dans l'application, l'accueil affiche la version installée, un bouton « Rechercher », les notes de version
(celles de la mise à jour disponible, issues de la release, et celles des versions embarquées) et un réglage
« mises à jour automatiques ».

Pour un simple test d'installeurs sans signature : workflow « Build manuel » (Actions).

## MSIX (Microsoft Store)

Le workflow « Release » construit aussi un `.msix` (job `msix`, après le job `release`) et le
publie dans la release GitHub, à côté du `.exe` et du `.msi`. Le MSIX est destiné au Microsoft
Store, qui le signe à la soumission : il est donc produit non signé, sans aucun certificat.

- Build sans la config de release : la mise à jour intégrée est désactivée (le Store met à jour
  l'app) et l'écran d'accueil l'indique (`VITE_MSIX_STORE_BUILD=1`).
- Identité du package : définir les variables de dépôt `MSIX_IDENTITY_NAME` et
  `MSIX_PUBLISHER` avec les valeurs de Partner Center (Product identity :
  Package/Identity/Name et Package/Identity/Publisher). Sans elles, le job échoue.
- Visuels : les tuiles sont générées depuis `src-tauri/icons/app-icon.png` (1024x1024).
- Le MSIX ne remplace pas le `.exe` : les deux sont publiés dans la même release.
