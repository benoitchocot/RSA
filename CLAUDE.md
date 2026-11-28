# RSA Overlay

Overlay desktop façon Ganymede pour accélérer un **Rush Sylvestre** (Dofus)
sur un personnage déjà niveau max/équipé : checklist des étapes de quêtes
regroupées par zone/donjon, pas un guide de leveling.

État d'avancement et prochaines étapes : voir `ROADMAP.md` — à relire en
premier dans toute nouvelle session sur ce projet.

## Stack

- Tauri v2 (backend Rust, `src-tauri/`) + Svelte/TS (frontend, `src/`)
- Build : `npm run tauri dev` (dev avec hot-reload), `npm run tauri build`
  (binaire release). Nécessite d'avoir sourcé `~/.cargo/env` si `cargo`
  n'est pas dans le PATH de la session.
- Stockage de la progression : fichier local (pas de backend, pas de compte,
  usage mono-machine volontaire).

## Contraintes de conception à respecter

- **Pas d'automatisation du jeu, pas de lecture mémoire/pixels de Dofus.**
  La progression est cochée manuellement par l'utilisateur. C'est un choix
  assumé (cf. CGU Ankama qui interdisent les outils tiers en général — rester
  dans la catégorie « overlay d'affichage passif », comme Ganymede/Dofusyelle).
- Usage personnel, une seule machine (Linux Mint, session X11) : pas de
  sync cloud, pas de compte à créer.
- Les données de quêtes viennent de deux guides communautaires (voir
  `ROADMAP.md` pour les URLs) : le contenu brut n'est pas encore importé,
  c'est l'objet de la Phase 1.

## Données et persistance

- Données de route : `src/lib/data/route.json` (58 étapes) et
  `src/lib/data/preparation.json` (21 items), extraites du guide
  dofusyelle.com (Route + Préparation uniquement — Donjons/Ressources pas
  encore faits, voir ROADMAP.md Phase 2/3). **Pas encore relu/validé
  manuellement.**
- Progression utilisateur persistée via `@tauri-apps/plugin-store`
  (`src/lib/persistence.ts`), fichier réel :
  `~/.local/share/com.benoit.rsaoverlay/progress.json`. Clé de done :
  `"<route|preparation>:<id>"`.

## Fenêtre overlay

Configurée dans `src-tauri/tauri.conf.json` : `decorations: false`,
`alwaysOnTop: true`, `transparent: true`. Vérifié manuellement que la
fenêtre s'affiche bien par-dessus le client Dofus sous Cinnamon/X11.
