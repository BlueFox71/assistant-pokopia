# CLAUDE.md

## Le Grenier — rapport de mise à jour

Ce projet est distribué par **Le Grenier** (launcher `BlueFox71/le-grenier`). La section
« Actualités » de sa fiche affiche les **notes des releases GitHub** de ce dépôt : une
release sans notes n'y apparaît pas.

**Format de version : `1.XX`** (deux nombres) — tag `v1.11`, marqueur `1.11`, exe
`Assistant-Pokopia-1.11.exe`. `package.json`, `src-tauri/tauri.conf.json` et
`src-tauri/Cargo.toml` imposent du semver : ils portent `1.11.0`, troisième nombre
toujours à 0, jamais montré à l'utilisateur. Chaque version incrémente le second nombre.

**Quand l'utilisateur dit « publier »**, commence par lui indiquer la version actuelle
(dernier tag) et celle qui va sortir.

**À chaque montée de version, réécris `RELEASE_NOTES.md`** et fais-le valider par
l'utilisateur **avant de pousser le tag** :

- première ligne `<!-- version: 1.XX -->`, égale à la nouvelle version publique ;
- puis le rapport en Markdown, **écrit pour le joueur** : ce qui change pour lui, pas le
  détail technique ;
- sections `### Nouveautés`, `### Améliorations`, `### Corrections` — seulement celles
  qui ont du contenu ;
- il couvre tout ce qui a changé depuis la release précédente
  (`git log v<précédente>..HEAD`), et remplace entièrement le rapport précédent.

Au push du tag, `release.yml` publie l'exe puis lance `scripts/publish-notes.mjs`, qui pose
le rapport comme notes de la release. Cette étape **échoue volontairement** si le marqueur
ne correspond pas à `package.json` (rapport oublié) : corriger le fichier, puis relancer en
local `GH_TOKEN=<jeton écriture> node scripts/publish-notes.mjs`.
