# Feuille de route — RSA Overlay

Outil façon Ganymede (overlay desktop) pour suivre la progression du **Rush
Sylvestre** sur un personnage déjà niveau max/équipé, en regroupant les
étapes qui partagent un même donjon/zone.

Sources de contenu : [dofusyelle.com/rush-sylvestre](https://dofusyelle.com/rush-sylvestre.html)
et [tougli.barbofus.com/guide/rsa-rush-sylvestre-accelere](https://tougli.barbofus.com/guide/rsa-rush-sylvestre-accelere).

Légende : `[x]` fait · `[~]` en cours · `[ ]` pas commencé

## Phase 0 — Scaffolding ✅ (2026-11-28)

- [x] Dépendances système installées (Rust via rustup, libwebkit2gtk-4.1-dev,
      libssl-dev, libayatana-appindicator3-dev, librsvg2-dev, libxdo-dev)
- [x] Projet Tauri v2 + Svelte/TS scaffoldé (`npm create tauri-app`)
- [x] Renommage (rsa-overlay partout : package.json, Cargo.toml, tauri.conf.json)
- [x] Fenêtre configurée en mode overlay de base (sans bordure, toujours
      au-dessus, transparence activée) — vérifié visuellement par-dessus
      Dofus en jeu
- [x] Dépôt git initialisé
- [ ] Premier commit (à faire juste après ce fichier)

## Phase 1 — Modèle de données + MVP checklist ✅ (2026-11-28)

- [x] Schéma de données défini dans `src/lib/types.ts` (`Step`, `PreparationItem`,
      `ProgressState`)
- [x] Récupérer le contenu brut des guides :
  - [x] Google Sheet citée par Dofusyelle essayée → inaccessible (HTTP 401,
        pas partagée publiquement), abandonnée
  - [x] Extraction DOM assistée (navigateur, accessibility tree via
        read_page) de dofusyelle.com : onglets Route (58 étapes) et
        Préparation (21 items) entièrement extraits
  - [ ] Relecture manuelle de validation — **pas encore faite**, à prévoir
        avant de se fier à 100% à la route pour de vrai (les guides ont des
        choix volontaires non évidents à partir des seules données brutes).
        `related_quests`/`related_achievements` par étape laissés vides
        (présents dans le DOM source mais extraction non prioritaire pour
        la Phase 1, l'unité trackée étant l'étape/groupe)
  - [ ] Onglets Donjons (saves, 40) et Ressources (531) — pas extraits,
        prévu en Phase 2/3. Note technique : les 4 onglets sont tous montés
        simultanément dans le DOM de dofusyelle (juste masqués par CSS),
        donc ré-extraction facile sans navigation supplémentaire
- [x] Données chargées en JSON statique : `src/lib/data/route.json`,
      `src/lib/data/preparation.json`
- [x] UI Svelte minimale : onglets Route/Préparation, groupes avec badges
      (zone, nb quêtes, nb donjons, tags type "Aide nécessaire"), détails
      dépliables (notes, donjons liés), cases à cocher
- [x] Persistance locale via `@tauri-apps/plugin-store`
      (`src/lib/persistence.ts`) → fichier
      `~/.local/share/com.benoit.rsaoverlay/progress.json`
- [x] Cycle cocher → sauvegarder vérifié en conditions réelles (overlay
      affiché par-dessus Dofus, clic sur case à cocher → fichier
      `progress.json` créé avec les bonnes clés `route:<id>`)

## Phase 2 — Vue regroupement par donjon ✅ (2026-11-28, partiel)

- [x] Onglet « Donjons » : 81 donjons uniques dérivés des 58 étapes de la
      route (`src/lib/dungeonGroups.ts`), triés avec les donjons partagés
      en premier. 6 donjons sont réellement partagés entre 2-3 étapes
      (ex: Académie des Gobs utilisé étape 10 ET étape 57) — confirmé en
      conditions réelles par l'utilisateur
- [x] Case à cocher indépendante par donjon (clé `dungeon:<path>`, dans le
      même store de progression que les étapes) + rappel visuel « déjà
      fait » dans le détail de chaque étape de la Route qui référence ce
      donjon
- [ ] Marqueurs pour les saves de donjon à garder (onglet « Saves de
      donjons » de Dofusyelle, 40 entrées) — nécessite une extraction de
      données supplémentaire, pas encore faite (voir note Phase 1 : les 4
      onglets sont déjà dans le DOM, extraction facile le moment venu)

## Phase 3 — Ressources

- [ ] Onglet Ressources : liste agrégée des objets à looter/acheter,
      cochables, quantité par personnage si plusieurs persos

## Phase 4 — Confort overlay (en cours, 2026-11-28)

- [ ] Raccourci clavier global pour basculer le mode click-through
- [ ] Raccourci pour afficher/masquer l'overlay
- [x] Repositionnement/redimensionnement mémorisé entre sessions
      (`src/lib/windowState.ts`, débounce 400ms sur les événements
      move/resize). **Bug trouvé et corrigé en route** : la permission
      `core:window:allow-start-dragging` manquait dans
      `capabilities/default.json`, ce qui spammait des erreurs
      `window.start_dragging not allowed` en boucle et faisait dériver la
      fenêtre de façon erratique (vue une fois à (1162,3014), hors zone
      normale). Toujours vérifier les logs `tauri dev` après un ajout
      touchant au drag/resize de fenêtre
- [x] Recherche/filtre texte (accent-insensible, `src/lib/search.ts`) sur
      Route/Préparation/Donjons — **affichage non re-vérifié visuellement
      après la correction du bug ci-dessus** (une tentative de clic natif
      via xdotool n'a pas atteint le champ), à confirmer manuellement
- [ ] Export/import JSON de la progression (sauvegarde manuelle)

Note process : un clic natif mal calibré (`xdotool`) a une fois cliqué
dans Dofus au lieu de l'overlay (setup multi-écrans), sans dégât confirmé
par l'utilisateur. Pour toute vérification nécessitant un clic précis sur
l'app native (pas juste un screenshot en lecture seule), privilégier une
confirmation manuelle rapide par l'utilisateur plutôt que de re-deviner
des coordonnées à l'aveugle.

## Idées pour plus tard (hors scope immédiat)

- [ ] Coordonnées de carte (x,y) par étape façon Ganymede
- [ ] Mode multi-personnages (compteur comme sur Dofusyelle)

## Décisions prises (pour mémoire)

- Stack : **Tauri v2 + Svelte/TS**, pas Electron (empreinte plus légère,
  support natif overlay transparent/always-on-top sur Linux X11) ; pas
  d'Unity (c'est ce que fait l'appli Ganymede officielle mais son dépôt est
  à l'arrêt depuis ~2 ans, repartir dessus n'aurait rien apporté).
- Pas de lecture mémoire/pixels du jeu, pas d'automatisation : progression
  cochée manuellement. Catégorie d'outil la plus tolérée vis-à-vis des CGU
  d'Ankama (même principe que Ganymede/Dofusyelle/Tougli).
- Usage strictement local/mono-machine : pas de compte, pas de sync cloud,
  stockage dans un fichier local.
- Linux Mint 22.3 (base Ubuntu 24.04 "noble"), session X11 confirmée
  (`$XDG_SESSION_TYPE`).
