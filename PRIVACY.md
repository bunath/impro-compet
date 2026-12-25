# Politique de confidentialité — Impro Régie

**Application concernée :** Impro Régie (nom du produit : `ImproRegie`), application de bureau pour la régie de matchs d'improvisation théâtrale.
**Version de l'application :** 1.0.2
**Éditeur / responsable du traitement :** BUBBE Nathanaël — nathanael.bubbe@outlook.fr
**Dernière mise à jour de cette politique :** 25 décembre 2026

Cette politique décrit ce que fait réellement l'application, telle qu'elle est écrite dans son code source (dépôt public `bunath/impro-compet`, version 1.0.2). Elle ne décrit aucune collecte qui n'existe pas dans le code.

---

## 1. Principe général : tout se passe sur votre ordinateur

Impro Régie fonctionne **à 100 % en local**. Il n'y a ni compte utilisateur, ni serveur, ni base de données en ligne rattachés à l'application. Les données que vous saisissez restent sur le poste où l'application est installée. L'application ne vend, ne partage et ne transmet aucune de vos données à des fins publicitaires ou statistiques.

## 2. Données stockées localement

Quand vous utilisez l'application, les informations suivantes sont enregistrées **uniquement dans le stockage local de l'application, sur votre ordinateur** (stockage local de la fenêtre intégrée) :

- **Configuration du match :** nom du match, noms des deux équipes, leurs couleurs, et leurs logos si vous en ajoutez un (l'image choisie est réduite à 256 px maximum et conservée sous forme d'image intégrée à la configuration).
- **État du match en direct :** scores, fautes, chronomètres (temps restant, heure de démarrage), mi-temps, messages affichés au public, mode surprise, et informations de la carte d'improvisation en cours (nature comparée ou mixte, équipe qui commence, titre, nombre de joueurs, durée annoncée).
- **Packs de ressources :** catégories d'improvisation, durées prédéfinies et messages prédéfinis, y compris les packs téléchargés (voir section 4) et vos configurations enregistrées.
- **Préférences :** premier lancement effectué ou non, et réglage des mises à jour automatiques (activé par défaut, désactivable dans l'application).

Ces données servent uniquement à faire fonctionner l'application (reprendre un match après un redémarrage ou un plantage, retrouver vos configurations) et à afficher l'écran spectateur. Elles ne quittent jamais votre ordinateur, sauf dans les deux cas décrits aux sections 3 et 4 (export choisi par vous, et requêtes vers GitHub).

## 3. Ce que l'application NE collecte PAS

L'application ne collecte, ne stocke et n'envoie **aucune** des données suivantes :

- Aucun compte, identifiant, adresse e-mail ou mot de passe.
- Aucun nom de joueur ou de joueuse : seuls les **noms des équipes** et le **nombre** de joueurs sont saisis.
- Aucune donnée de géolocalisation, aucune donnée issue de la caméra ou du microphone (l'application n'y accède pas).
- Aucun cookie, aucun identifiant publicitaire.
- Aucune mesure d'audience, aucune télémétrie, aucun rapport d'erreur envoyé en ligne : le code ne contient aucun outil d'analytics (pas de Sentry, PostHog, Google Analytics ou équivalent).
- Aucune donnée de mineurs au-delà de ce qui est décrit en section 2 : si des équipes de jeunes utilisent l'application, seuls les noms d'équipes (jamais les noms des enfants) sont enregistrés.

## 4. Connexions réseau : uniquement GitHub, pour les packs et les mises à jour

L'application ne se connecte à Internet que pour deux fonctions, toutes deux vers **GitHub** (qui appartient à Microsoft) :

### 4.1 Téléchargement des packs de ressources

À chaque ouverture de l'application, et quand vous ouvrez l'écran des packs, l'application demande la liste des packs puis, si besoin, télécharge le pack de base (ou le pack choisi) depuis :

- `https://raw.githubusercontent.com/bunath/impro-compet/main/packs/`

Il s'agit d'un simple téléchargement de fichiers publics (catégories, durées, messages). L'application n'envoie **aucune donnée personnelle** dans ces requêtes : ni identifiant, ni nom d'équipe, ni contenu de vos matchs. Comme pour toute requête web, GitHub peut enregistrer côté serveur les informations techniques de la connexion (adresse IP, type de navigateur / agent utilisateur, date et heure) ; ces journaux relèvent de la politique de confidentialité de GitHub (voir section 7). L'autorisation réseau de l'application est d'ailleurs limitée à cette seule adresse.

Si l'ordinateur est hors ligne, l'application continue de fonctionner avec le pack embarqué et les packs déjà téléchargés.

### 4.2 Vérification des mises à jour

Au lancement (si les mises à jour automatiques sont activées — c'est le réglage par défaut, modifiable dans l'application), l'application vérifie s'il existe une nouvelle version en interrogeant :

- `https://github.com/bunath/impro-compet/releases/latest/download/latest.json`

Cette requête ne contient **aucune donnée personnelle** : elle indique seulement à GitHub que quelqu'un demande le fichier de la dernière version. GitHub peut enregistrer les mêmes informations techniques de connexion que ci-dessus (adresse IP, agent utilisateur, date et heure).

Si une mise à jour est disponible, elle n'est **téléchargée et installée que si vous cliquez** pour l'installer (ou automatiquement uniquement depuis l'écran d'accueil, si vous avez laissé les mises à jour automatiques activées). L'installation ne se fait jamais pendant la préparation ou pendant un match.

## 5. Vue spectateur : aucune donnée ne circule sur le réseau

L'écran spectateur (le score et les chronos affichés au public) est une **seconde fenêtre de la même application, sur le même ordinateur**. La régie et l'écran spectateur se synchronisent par des événements internes à l'application ; rien ne transite par Internet ni par le réseau local.

La fonction « vue spectateur dans un navigateur sur le réseau local » (afficher l'écran public sur une TV ou une tablette via une adresse locale) est **prévue mais non implémentée** dans la version 1.0.2 : l'application n'ouvre aucun serveur web et n'établit aucune connexion WebSocket. Cette politique sera mise à jour si cette fonction est ajoutée.

Il n'existe pas non plus de version web hébergée de l'application (pas de site GitHub Pages).

## 6. Fichiers que vous créez vous-même

- **Export de match :** vous pouvez exporter un match au format JSON (configuration + état du match). Le fichier est enregistré **à l'emplacement que vous choisissez** sur votre ordinateur, via la fenêtre d'enregistrement. L'application ne l'envoie nulle part. Vous pouvez le partager vous-même si vous le souhaitez : à partir de ce moment, sa diffusion relève de votre responsabilité.
- **Import de match :** vous pouvez rouvrir un fichier JSON exporté précédemment. Le fichier est lu localement.
- **Journal de plantage (Windows uniquement) :** en cas de plantage de l'application, un fichier `impro-regie-crash.log` est écrit dans le dossier temporaire de Windows (`%TEMP%`). Il contient uniquement des informations techniques sur le plantage. Il n'est **jamais envoyé** à qui que ce soit et vous pouvez le supprimer à tout moment. Les journaux de fonctionnement normaux s'affichent uniquement dans la console de l'application et ne sont pas enregistrés dans un fichier.

## 7. Tiers

Le seul tiers avec lequel l'application communique est :

- **GitHub (Microsoft)** — hébergement du code source, des packs de ressources et des mises à jour (sections 4.1 et 4.2). Politique de confidentialité de GitHub : https://docs.github.com/fr/site-policy/privacy-policies/github-privacy-statement

Aucun autre service tiers (publicité, analytics, hébergement, messagerie) n'est utilisé par l'application.

## 8. Vos droits (RGPD)

Vos données étant stockées uniquement sur votre ordinateur, vous les contrôlez directement :

- **Accès :** vous pouvez consulter vos données à tout moment dans l'application (écrans de préparation et de régie) et dans les fichiers JSON que vous exportez.
- **Rectification :** vous pouvez modifier les noms d'équipes, les configurations et les réglages directement dans l'application.
- **Suppression :** pour effacer vos données, supprimez les configurations et les matchs dans l'application, puis désinstallez l'application et/ou effacez ses données locales. Supprimez également le fichier `impro-regie-crash.log` du dossier temporaire Windows si un plantage a eu lieu, et les fichiers JSON exportés que vous avez enregistrés. Aucune demande auprès de l'éditeur n'est nécessaire : l'éditeur ne détient aucune copie de vos données.
- **Portabilité :** l'export JSON (section 6) vous permet de récupérer vos matchs dans un format lisible et réutilisable.
- **Opposition aux mises à jour automatiques :** vous pouvez désactiver la vérification automatique des mises à jour dans l'application ; la vérification manuelle reste disponible.

Si vous contactez l'éditeur par e-mail (par exemple pour signaler un problème), votre message et votre adresse e-mail seront utilisés uniquement pour vous répondre et ne seront pas transmis à des tiers.

Si vous estimez que vos droits ne sont pas respectés, vous pouvez adresser une réclamation à la CNIL (https://www.cnil.fr) ou à l'autorité de protection des données de votre pays.

## 9. Modifications de cette politique

Cette politique sera mise à jour si l'application évolue (par exemple si la vue spectateur en réseau local est ajoutée, ou si un nouveau service en ligne est intégré). La date de dernière mise à jour figure en haut de ce document. Il est conseillé de consulter la version publiée avec l'application ou dans le dépôt du projet.

## 10. Contact

Pour toute question sur cette politique ou sur vos données :

- **Responsable :** BUBBE Nathanaël
- **E-mail :** nathanael.bubbe@outlook.fr
- **Projet :** https://github.com/bunath/impro-compet
