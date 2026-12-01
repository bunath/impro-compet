# Notes de version

Un fichier par version : `release-notes/<version>.md` (ex. `1.0.0.md`, `1.1.0.md`), au format Markdown simple
(titres `##` / `###`, listes `-`, **gras**, `code`).

- **À la release** : le workflow « Release » lit `release-notes/<version du tag>.md` et en fait le texte de la release GitHub
  (et donc les notes affichées dans la fenêtre de mise à jour). Sans fichier, il génère la liste des commits depuis le tag précédent.
- **Dans l'application** : tous les fichiers de ce dossier sont embarqués et consultables depuis l'accueil (« Notes de version »).
- Ce README n'est pas une version : seuls les fichiers nommés `X.Y.Z.md` comptent.
