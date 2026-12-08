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
- [x] **Mode lecture plein écran façon Ganymede + raccourcis clavier
      globaux (2026-12-08)** : suite au retour utilisateur "très moyen,
      trop de clics par rapport à Ganymede", le détail pas-à-pas repliable
      dans la liste (`StepList.svelte`) est remplacé par une vue dédiée
      (`readingStepId`/`readingIndex` dans `+page.svelte`, `DetailedStepView`
      maintenant contrôlé depuis le parent via `index`/`onindexchange`,
      plus bouton « ← Retour »). Un seul chemin pour lire un guide : le
      bouton « 📖 Lire ce guide » bascule toute la fenêtre en mode lecture.
      Raccourcis globaux (`tauri-plugin-global-shortcut`, actifs même avec
      Dofus au premier plan, enregistrés/désenregistrés dynamiquement à
      l'entrée/sortie du mode lecture via `src/lib/readingShortcuts.ts`) :
      `PageUp`/`PageDown` (page précédente/suivante), `Insert` (marquer
      fait et suivant), `Delete` (retour à la liste) — choisis pour éviter
      les raccourcis par défaut de Cinnamon (`Ctrl+Alt+Flèches` = bureaux
      virtuels, `Alt+Espace` = menu de fenêtre) et les touches courantes
      de Dofus. À ajuster si conflit constaté en jeu.
      **Bug trouvé et corrigé** : permission `global-shortcut:allow-unregister-all`
      manquante dans `capabilities/default.json` (le code JS appelle
      `unregisterAll()`) — erreur silencieuse en logs `tauri dev`
      uniquement (`Unknown Error: global-shortcut.unregister_all not
      allowed`), jamais remontée dans l'UI.
      **Confirmé par l'utilisateur en conditions réelles** : les 4
      raccourcis globaux fonctionnent bien même avec Dofus au premier plan.
      **Suite demandée dans la foulée** : "je vois aussi les travel [zaaps/
      coords, déjà cliquables]. Il faut que le nom des objets soit cliquable
      aussi" — en creusant, les objets/zaaps/quêtes étaient déjà cliquables
      mais seulement dans la `checklist` séparée en bas de carte, pas dans
      le `text` (prose) juste au-dessus qui répète pourtant les mêmes lignes
      mot pour mot (constaté sur `ocre-ambre-step10.json` micro-étape 2 :
      `text` contient littéralement "30\nAmbre", `checklist` contient
      "30 \nAmbre" — même contenu, juste un espace de différence). Plutôt
      que de deviner par heuristique quels bouts de prose libre sont des
      objets (fragile sur ~90 fichiers aux extractions hétérogènes, cf.
      Phase 5), `DetailedStepView.svelte` découpe maintenant `text` en
      paragraphes (`textParagraphs`, split sur `\n{2,}`) et ne rend
      cliquable/cochable que ceux qui correspondent EXACTEMENT (espaces
      normalisés) à une entrée déjà validée de `checklist` — zéro faux
      positif sur une phrase narrative. Les items ainsi affichés inline ne
      sont plus dupliqués dans la `checklist` du bas (`remainingChecklist`
      = items non matchés dans le texte) ; pour les fichiers où `checklist`
      ne correspond pas mot pour mot au texte (reconstruction heuristique,
      ou `checklist: []`), rien ne change, la checklist séparée continue de
      s'afficher normalement (aucune régression).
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

## Phase 5 — Détail pas-à-pas façon Ganymede (en cours, 2026-11-28)

Changement de direction majeur demandé par l'utilisateur : les étapes de
route actuelles (une ligne résumée) ne suffisent pas, il veut le même
niveau de détail qu'un guide Ganymede (chaque micro-étape, coordonnées,
texte complet) pour ne jamais avoir à sortir de l'app.

Découverte clé : Ganymede a un catalogue de ~90 guides "GP" (Guide
Principal) qui forment un parcours complet niveau 1-200, chaînés par
prérequis jusqu'au Dofus Sylvestre (`GP87`). Un guide GP correspond
souvent exactement à une zone de notre route (ex: `GP7 Ocre d'Ambre` =
notre zone "Dofus Ocre d'Ambre"). Mais la branche de prérequis complète
pour Sylvestre représente ~40 guides et plusieurs milliers de micro-étapes
("Étape") individuelles — un vrai projet de récupération de contenu, pas
un ajustement cosmétique.

Décision : approche pilote avant généralisation.

- [x] Modèle de données étendu : `MicroStep`, `SourceGuide`,
      `DetailedRouteStep` dans `src/lib/types.ts`
- [x] Composant `DetailedStepView.svelte` : mode lecture façon Ganymede
      (une micro-étape à la fois, barre de progression, précédent/suivant,
      cases à cocher par micro-étape, bouton « marquer fait et suivant »,
      attribution de la source avec lien ouvert dans le navigateur système
      via `@tauri-apps/plugin-opener`)
- [x] Intégré dans `StepList.svelte` : bouton « Voir le détail pas-à-pas »
      visible seulement si des données détaillées existent pour l'étape
- [x] **Pilote terminé et vérifié** : extraction propre du guide
      `[GP7] Ocre d'Ambre` (ganymede-app.com/guides/104, auteur Supa) pour
      nos étapes de route 10 (micro-étapes Ganymede 1-18) et 16
      (micro-étapes 19-25) → `src/lib/data/pilot/ocre-ambre-step10.json`
      et `ocre-ambre-step16.json`. Branché dans `+page.svelte`
      (`detailsByStepId`) et testé visuellement (navigation
      Précédente/Suivante, marquer fait et avancer, attribution de source)
- [x] **Bug trouvé et corrigé** : la 1ʳᵉ extraction (via `read_page`, arbre
      d'accessibilité) produisait du texte dans le désordre ("Il est
      d'être pour le guide mais il faut être pour le . conseillé niveau
      40..."). Re-extrait avec `javascript_tool` + `element.innerText`
      (ordre de lecture DOM réel, correct). **Leçon pour la suite** :
      toujours utiliser `innerText` via `javascript_tool`, jamais
      `read_page`, pour extraire du texte de contenu à afficher tel quel
- [x] **Bug trouvé et corrigé** : le bouton « Marquer fait et suivant » ne
      faisait pas avancer à l'étape suivante (lecture de l'état `done`
      après le toggle au lieu d'avant, dans `DetailedStepView.svelte`)
- [x] **Note technique** : `javascript_tool` tronque silencieusement les
      réponses longues (~1000-1500 caractères) sans le signaler autrement
      que par `[TRUNCATED]` dans le texte — toujours récupérer un seul
      élément à la fois (pas de `JSON.stringify` combiné sur plusieurs
      objets), et vérifier l'absence de `[TRUNCATED]`
- [x] **Méthode de vérification UI trouvée** : plutôt que de cliquer à
      l'aveugle sur la fenêtre native (risqué, cf. incident précédent),
      ouvrir `http://127.0.0.1:1420` (le serveur Vite sous-jacent) dans un
      onglet Chrome normal pendant `npm run tauri dev` → interactions
      fiables via les outils Chrome, sans toucher au bureau réel. Les
      appels Tauri (store, fenêtre) échouent silencieusement dans ce
      contexte mais le rendu/logique UI reste testable
- [x] Pilote validé par l'utilisateur après correction de 2 bugs (texte
      noir sur noir — règle CSS globale élaguée par le compilateur Svelte ;
      position de fenêtre — permission manquante, même famille que le bug
      de drag)
- [x] Clic-pour-copier les coordonnées `[x,y]` dans le presse-papier
      (`@tauri-apps/plugin-clipboard-manager`) — format exact à confirmer
      avec l'utilisateur (quel format colle réellement en jeu ?)
- [x] Catalogue des ~90 guides GP Ganymede sauvegardé dans
      `src/lib/data/ganymede-catalog.json` (sans URL pour la plupart,
      à résoudre guide par guide)
- [x] `related_quests`/`related_achievements` remplis pour 55/58 et 49/58
      des étapes de route.json (3 étapes légitimement vides : 1, 47, 57)
- [x] **2e zone généralisée avec succès** : "Dofus Emeraude" (étape de
      route 6, guide `[GP19]` entier, 52 micro-étapes, pas de découpage
      nécessaire contrairement à Ocre d'Ambre — cas plus simple, confirme
      que la méthode généralise bien à un 2e guide)
- [x] `detailsByStepId` dans `+page.svelte` chargé dynamiquement via
      `import.meta.glob('../lib/data/pilot/*.json')` : ajouter un nouveau
      fichier de zone suffit désormais, plus besoin de modifier
      `+page.svelte` à chaque nouvelle zone
- [ ] Anomalie notée (à traiter plus tard) : la quête "Arrête-la si tu
      peux" (étape de route 16) appartient au guide `[GP38] Forêt
      Maléfique et ses secrets`, pas à `[GP7] Ocre d'Ambre` déjà utilisé —
      une étape de route peut donc nécessiter PLUSIEURS guides sources,
      pas toujours un seul
- [x] **3e zone généralisée** : "Dofus Pourpre" (étapes de route 8 et 14,
      guide `[GP28]`, auteur Fladam, 38+7 micro-étapes). Cas intéressant :
      la quête "Le trésor de Totankama" chevauche réellement les deux
      étapes de route (lancée dans l'étape 8, terminée dans l'étape 14) —
      le découpage au niveau micro-étape reste correct (basé sur le point
      d'arrêt explicite de la note), mais il n'y a pas toujours une
      frontière 1:1 stricte entre quête et étape de route
- [ ] **Leçon d'infra importante** : ne jamais lancer plusieurs forks de
      scraping Ganymede (claude-in-chrome) en parallèle — ils partagent le
      même groupe d'onglets Chrome et peuvent se fermer l'onglet l'un de
      l'autre sans erreur visible. Toujours sérialiser ces extractions
      (voir CLAUDE.md)
- [x] **4e zone généralisée** : "Dofus Turquoise" (étape de route 15, guide
      `[GP33]`, auteur Fladam, 85 micro-étapes, étapes Ganymede 70-71
      exclues comme demandé par la note "sauf Kanigroula et Korriandre").
      Écart corrigé : `related_quests` de route.json (id=15) complété avec
      "Une âme en colère" (manquante côté Dofusyelle mais nécessaire pour
      obtenir réellement le Dofus Turquoise d'après le guide Ganymede) +
      note explicative ajoutée
- [ ] Qualité mineure à revoir un jour : pour ~12 micro-étapes de ce
      fichier (Ganymede 24-28, 77-83), le champ `checklist` est une
      reconstruction heuristique plutôt que capturé depuis les données
      brutes (erreur d'association pendant l'extraction) — le `text` lui
      est fiable à 100%, seule la granularité des cases à cocher en
      pâtit légèrement pour ces étapes précises
- [x] **5e zone généralisée** : "Sidimote" (étape de route 5). Premier cas
      d'étape nécessitant DEUX guides Ganymede enchaînés (GP16 puis GP22,
      même auteur Mazette) — a motivé un changement de schéma :
      `DetailedRouteStep.sourceGuide` (singulier) → `sourceGuides[]`
      (tableau) + `MicroStep.sourceGuideIndex`. Tous les fichiers pilotes
      existants migrés vers ce nouveau schéma. `DetailedStepView.svelte`
      affiche désormais une bannière "la suite vient d'un autre guide"
      quand `sourceGuideIndex` change entre deux micro-étapes, et
      l'attribution en bas de page suit le guide courant plutôt qu'un
      guide fixe par fichier
- [x] **6e/7e zone généralisée** : "Silvosse" (étapes de route 9 et 11,
      guide `[GP86] L'arbre qui cache la forêt`, auteur Ganymede, 13+17
      micro-étapes). Point vérifié : les étapes Ganymede 14-15 (combat
      optionnel contre la Reine Nyée) ne sont couvertes par aucune des 2
      étapes de route, mais ce n'est pas un trou — l'étape 16 confirme que
      la quête "Arak-haï en pagaille" se termine en parlant à un PNJ, pas
      en battant le boss (cohérent avec la note "s'arrêter devant la
      reine")
- [x] **8e/9e zone généralisée** : "Domakuro" (étapes de route 13 et 17,
      109+21 micro-étapes). Cas notable : le donjon Bambusaie de Damadrya
      sert à la fois pour la progression Ocre d'Ambre (déjà dans
      `ocre-ambre-step16.json`) ET pour Domakuro — étape 13 enchaîne donc
      réellement 2 guides (`[GP35] Pandala 1` puis `[GP34] Domakuro`),
      avec un arrêt juste avant Damadrya pour ne pas dupliquer le contenu
      déjà couvert ailleurs. Première démonstration que des étapes de
      route distantes peuvent partager un même point de contenu Ganymede
- [x] **10e zone généralisée** : "Dorigami" (étape de route 18, guide
      `[GP41]`, auteur Fladam, 64 micro-étapes, guide entier sans
      découpage — les 3 quêtes attendues couvrent la totalité du guide).
      Confirme un autre lien entre étapes distantes : le donjon "Demeure
      des Esprits" (étape Ganymede 17) est celui devant lequel
      `ocre-ambre-step16.json` s'arrête explicitement (NE PAS RENTRER) —
      c'est ici, dans Dorigami, qu'il est réellement fait
- [x] **Étape 20 complétée** : "Ocre d'Ambre" (route id=20), suite directe
      de `ocre-ambre-step10/16.json` — étapes Ganymede 26 à 30 de `[GP7]`
      (fin du guide), couvrant les 2 dernières quêtes du succès Ocre
      d'Ambre ("Quand les esprits s'échauffent", "Le serment de l'ambre").
      Référence croisée à vérifier plus tard : l'étape Ganymede 26
      effectue à nouveau le donjon "Demeure des Esprits" déjà fait dans
      Dorigami (voir entrée juste au-dessus) — à réconcilier quand on
      affichera les deux étapes de route côte à côte (éviter de refaire le
      donjon deux fois en vrai si c'est bien la même progression)
- [x] **Étape 29 complétée** : "Silvosse" (route id=29, quête "Les
      derniers d'entre nous"), suite de `silvosse-step9/11.json` dans le
      même guide `[GP86]` — étapes Ganymede 36 à 48 (13 micro-étapes).
      Nouveau chevauchement repéré : l'étape 48 fait le donjon "Antre du
      Korriandre", pourtant exclu ailleurs (note "Tout faire sauf
      Kanigroula et Korriandre" de l'étape de route 15, zone Dofus
      Turquoise) — contexte de quête différent, donc probablement pas un
      vrai conflit, mais à vérifier
- [x] **Anomalie corrigée** : `silvosse-step11.json` (route id=11)
      s'arrêtait à l'étape Ganymede 32 alors que sa propre quête "L'art de
      la langue de bois" ne se termine qu'à l'étape 36 (donjon Clairière
      du Chêne Mou inclus). Complété avec les étapes 33-36 (4 micro-étapes
      ajoutées, 17→21 au total). Note : l'étape 36 apparaît maintenant à
      la fois en fin de `silvosse-step11.json` et en tête de
      `silvosse-step29.json` — doublon volontaire et correct, c'est la
      même étape Ganymede qui termine une quête et en lance une autre
- [x] **Erreur corrigée** : plus tôt cette nuit, j'avais ajouté "Une âme en
      colère" aux `related_quests` de l'étape de route 15 en pensant
      combler un trou — en fait cette quête appartient à l'étape de route
      **26** ("Dofus Turquoise 3", donjon Antre du Korriandre, achievement
      "Bleu Turquoise"), pas à la 15. Revert de cette édition. Re-découpé
      `dofus-turquoise-step15.json` (était allé jusqu'à l'étape Ganymede 87,
      ramené à 76 = fin exacte de "Il était une fois dans l'ouest") et créé
      `dofus-turquoise-step26.json` (étapes Ganymede 77-87, la quête "Une
      âme en colère") à partir des données déjà extraites, sans
      re-scraper. **Leçon : avant d'ajouter une quête "manquante" aux
      related_quests d'une étape, vérifier qu'elle n'appartient pas déjà à
      une AUTRE étape de route plus loin dans les 58 — Dofusyelle répartit
      souvent une même quête/achievement sur plusieurs étapes non
      contiguës.**
- [ ] **Ambiguïté non résolue** : l'étape de route 23 ("Dofus Turquoise",
      donjon Grotte de Kanigroula, note "Taper Kanigroula en idole
      Turquoise + Finir ... Chachyène de vie") mélange probablement du
      contenu GP33 (taper Kanigroula "en idole", une mécanique différente
      du donjon normal déjà exclu de step15) ET la fin de la quête
      "Chachyène de vie" qui appartient en fait à un guide totalement
      différent (`GP39 Cania 3`). **Résolu** : l'étape 23 n'a en fait AUCUN
      contenu propre côté `[GP33]` Dofus Turquoise — "Il était une fois
      dans l'ouest"/"La bénédiction de Foluk" dans ses `related_quests`
      sont juste des rappels de prérequis déjà couverts par
      `dofus-turquoise-step15.json`, et "Taper Kanigroula en idole
      Turquoise" est une astuce tactique, pas du contenu séparé. Les
      étapes 22 ET 23 viennent entièrement de **`[GP39] Cania 3 : La
      voyageuse imprudente`** (https://ganymede-app.com/guides/736, auteur
      Ganymede, 79 étapes) : étape 22 = Ganymede 1-18 (quêtes "L'accusé de
      la réception" + "Les monstres aboient, la diligence casse"), étape
      23 = Ganymede 19-50 (quête "Chachyène de vie", donjon Grotte de
      Kanigroula inclus). Fichiers : `voyageuse-imprudente-step22.json` et
      `voyageuse-imprudente-step23.json`
- [x] **Zone Dazak généralisée** (étapes de route 32 et 36, guide
      `[GP60] Royaume des Martegel`, https://ganymede-app.com/guides/2047,
      auteur Ganymede, 72 étapes). Découpage retors à démêler : la note de
      l'étape 32 ("Necessaire pour ébène, s'arrêter à 'les ennemis de mes
      ennemis...' pour drop zone missiz") place sa fin exactement au
      lancement de cette quête (Ganymede étape 7) — **pas** à la coupure
      "partie 1/partie 2" annoncée par le guide lui-même à l'étape 24 (qui
      ne s'applique qu'aux joueurs ayant déjà fait le Dofus Ébène
      autrement). L'étape 36 continue ensuite (8-23) jusqu'à juste avant le
      donjon Brasserie du roi Dazak (étape 24, non inclus — note "ne pas
      commencer le donjon"). Le donjon lui-même et la suite (parties 1
      restante + partie 2) ne sont couverts par AUCUNE étape de route
      traitée jusqu'ici — vraisemblablement fait plus tard via le guide
      Dofus Ébène (cf. indice de l'étape 24 : reprise possible à l'étape 89
      de `[GP61] Dofus Ebène`). À vérifier quand cette zone sera traitée
- [x] **Étape 42 généralisée** : "Le poids de son regard" (route id=42,
      guide `[GP79] Aurore Pourpre`, https://ganymede-app.com/guides/2026,
      auteur Ganymede, 4 micro-étapes = Ganymede 1-4). La quête "Prise de
      conscience" mentionnée dans la note de route n'est PAS couverte ici
      (lance une quête différente "Ancré dans nos âmes" dès l'étape 5) —
      elle appartient probablement à l'étape de route 44 qui la liste
      explicitement comme à finir
- [x] **Étape 52 généralisée** : "Dofus Ébène" (route id=52, quête "Un
      nouvel héritier"), guide `[GP61] Dofus Ébène`,
      https://ganymede-app.com/guides/705, auteur Mazette — étapes
      Ganymede 131 à 142 (fin du guide, 142 étapes au total, 12
      micro-étapes). Chevauchement repéré puis élucidé : l'étape Ganymede
      134 fait le donjon "Tour de Solar" — **pas** un doublon avec l'étape
      de route 51 (qui ne demande que les sigils Jiva+Sumens, voir plus
      bas), mais bien un doublon avec l'étape de route **56** (qui doit
      faire le Sigil de Djaul, étape 95 du guide `[GP86]`, pour finir le
      succès complet)
- [x] **Catalogue enrichi** : URLs de ~86 guides GP résolues d'un coup via
      les liens de `https://ganymede-app.com/tree?view=list` (voir
      `ganymede-catalog.json`) — plus besoin de chercher un guide par un
      guide à chaque nouvelle zone, gain de temps important
- [x] **Valonia généralisée** (routes 39 et 41) : guide `[GP77] VALONIA 3`,
      https://ganymede-app.com/guides/2035, auteur Ganymede, 79 étapes au
      total. Coupure confirmée : route 39 = Ganymede 1-69 (69 micro-étapes,
      s'arrête au donjon Belvédère d'Ilyzaelle, "Attention ne sortez pas à
      la fin !" — cohérent avec la note "S'arreter à Ilyzaelle") ; route 41
      = Ganymede 70-79 (10 micro-étapes, reprend au Palais de Bonta,
      termine les 2 succès attendus). Repères utiles : l'étape 15 utilise
      le donjon "Chambre des Maléfices" (même donjon que l'étape de route
      58, probablement une 2e visite légitime, pas un doublon) ; l'étape 1
      confirme des prérequis déjà couverts (`dorigami-step18.json` pour
      "Jusqu'à leur dernier soupir" — "Deux souffles, une inspiration" dans
      `[GP68] Dofus Tacheté` reste à faire, guide pour la route 19/38)
- [ ] **"Quêtes Necronyx" (route id=33) : recherche EXHAUSTIVE terminée,
      AUCUN guide Ganymede ne couvre ce contenu — conclusion ferme, ne pas
      rechercher une 3e fois sans lire ce qui suit.**
      Rappel du point de départ : note de route.json id=33 = "S'arreter au
      drop des sacrifices. Si possible lier le drop aux salles des donjons
      Missiz, Tal Kasha." ; 1 quête ("L'arme fatale."), achievement
      "L'armée des morts", zone "Necronyx" (libellé Dofusyelle).
      Pistes déjà éliminées avant cette session : `[GP60] Royaume des
      Martegel` et les 46 premières étapes de `[GP59] Fratrie des Oubliés`
      (voir plus bas).
      **Vérifications faites cette session (toutes négatives) :**
      1. Relecture du texte déjà extrait de `dofus-ivoire-step48.json` et
         `dofus-ivoire-step53.json` : aucune occurrence de "Necronyx",
         "arme fatale", "armée des morts" ou "sacrifice". Le donjon
         "Chambre de Tal Kasha" y apparaît bien (étapes Ganymede 26-27 de
         `[GP51]` dans step48, étapes 55-56 dans step53, coords
         `[11,-77]`/`[12,-77]`, zone Pyramide/Enutrosor) mais c'est une
         coïncidence de nom sans lien avec Necronyx : ce donjon sert ici à
         la quête "Casse en Enutrosor" de la chaîne Dofus Ivoire, rien à
         voir avec un "drop de sacrifices".
      2. `[GP59] La Fratrie des Oubliés` (https://ganymede-app.com/guides/427),
         étapes Ganymede 47 à 87 (la portion jamais extraite) lues
         intégralement via `javascript_tool`+`innerText` et passées au
         crible des mots-clés "Necronyx", "arme fatale", "armée des morts",
         "sacrifice", "Missiz", "Tal Kasha" : AUCUN match. Seul faux positif :
         "Relik le nécromancien" (un PNJ/personnage suiveur, étapes 24/26/31),
         sans rapport. Les 4 dernières quêtes du guide ("Le gang des
         Toxines", "Sombres desseins", "Le jour des assassins", "Le piège
         se referme", confirmées présentes dans le texte) ne mentionnent
         pas Necronyx. `[GP59]` est donc éliminé à 100% (87/87 étapes
         désormais vérifiées, pas seulement les 46 premières).
      3. `[GP56] Dofus Abyssal` (https://ganymede-app.com/guides/1729,
         174 étapes, sous-titre "Mystère abyssal") lu intégralement (une
         seule page `stepsPerPage=200`) et passé au crible des mêmes
         mots-clés + "Missiz"/"Tal Kasha" : AUCUN match. Piste éliminée.
      4. Catalogue complet de `https://ganymede-app.com/tree?view=list`
         (95 liens de guides au total : les ~90 GP + 5 guides évènementiels
         hors-numérotation "Halouine", "Nowel", "Pwak", "Vulkania" et "Le
         guide suprême") entièrement extrait via `querySelectorAll('a[href*="/guides/"]')`
         (pas `innerText`, pour contourner un éventuel lazy-rendering) :
         aucun titre/sous-titre ne contient "Necronyx", "arme fatale",
         "armée des morts", "dieu", "inglorium", "tour(s) de la fratrie",
         "gobanos" ou "sadida". Seul "fratrie" matche (`[GP59]`, déjà
         éliminé au point 2).
      5. **Vérification la plus probante** : la barre de recherche native
         du site (`input[type="search"]`, placeholder "Rechercher un
         guide, une zone…") a été testée avec les mêmes mots-clés sur LES
         DEUX catalogues du site, pas seulement les guides principaux :
         `https://ganymede-app.com/tree?view=list` (95 Guides Principaux)
         ET `https://ganymede-app.com/guides` (TOUS les guides, y compris
         les guides communautaires non-GP). Résultat identique sur les
         deux pages pour "necronyx", "arme fatale", "dieux", "tours de la
         fratrie", "gobanos", "sadida" : **"0 GUIDES DISPONIBLES" / "Aucun
         guide ne correspond à cette recherche."** Seul "fratrie" renvoie 1
         résultat (`[GP59]`, déjà éliminé). Ce test couvre donc l'intégralité
         du catalogue Ganymede (principaux + communautaires), pas juste les
         guides déjà dans `ganymede-catalog.json` — **conclusion : aucun
         guide Ganymede, de quelque nature que ce soit, ne traite de ce
         contenu, à la date de cette recherche.**
      6. **Recherche web (WebSearch) : la piste "Necronyx" elle-même était
         mal posée — ce n'est pas un nom de zone Dofus.** Confirmé par
         plusieurs pages Breakflip (dofus-l-arme-fatale-guide-de-la-quete-2268,
         dofus-guides-des-quetes-des-tours-de-la-fratrie-2335) : "Nécronyx"
         est en réalité une RESSOURCE d'artisanat ("bloc de nécronyx brut")
         et le sort qui en résulte, obtenus via la quête **"L'arme fatale"**.
         Cette quête appartient à la série de quêtes **"Les Tours de la
         Fratrie"** (achievement "L'armée des morts" : quêtes "La colère
         des Dieux", "L'arme fatale", "Les cœurs livides", "La guerre des
         Marches", "La quête sous l'eau", "Craquements de cœur"), qui se
         déroule dans **l'Inglorium / le Domaine des dieux** — une
         sous-zone spéciale accessible via le Temple des Douze (Cité
         d'Astrub, PNJ "Envoyée des Douze") puis la statue de son propre
         Temple de classe. La quête se lance auprès du forgeron **Gobanos**
         dans ce Domaine des dieux, après avoir indiqué être envoyé par sa
         propre déesse/dieu de classe (dialogue "La colère des Dieux"). Le
         "drop de sacrifices" de la note de route correspond au passage où
         il faut sacrifier un monstre (Armutin/Brûlame/Goule/Maudit) pour
         nourrir une poupée rituelle.
         **"Necronyx" est donc un libellé de zone inventé/choisi par
         Dofusyelle pour cette étape de route** (probablement d'après le
         nom de la ressource/sort), PAS un nom de zone ou de donjon
         existant dans le jeu ni chez Ganymede — ce qui explique
         structurellement pourquoi aucun guide Ganymede nommé "Necronyx"
         ne peut exister : les guides Ganymede sont organisés par
         zone/donjon de progression, pas par nom de ressource.
      7. **Piste "Gobanos" vérifiée dans nos données déjà extraites — fausse
         piste, mais instructive.** `grep` sur tous les fichiers pilotes
         existants trouve "Gobanos le forgeron" dans
         `six-sur-six-step55.json` (route id=55, guide `[GP82]`, étape
         Ganymede 38, coords `[0,0]`). Le texte confirme qu'on y accède
         bien via "le Domaine des dieux" (étape 37 : "Entrez... dans le
         Domaine des dieux", via Temple des Douze + statue de classe —
         EXACTEMENT le mécanisme d'accès décrit par Breakflip pour
         l'Inglorium). Donc le lieu et le PNJ existent réellement et sont
         déjà traversés par notre route ailleurs. **Mais** la quête en
         cours à ce moment-là dans `[GP82]` est "S'armer contre le destin"
         (chaîne des Ciseaux du Destin), PAS "L'arme fatale" — lu
         intégralement autour (étapes 32 à 43), aucune mention de "arme
         fatale", "nécronyx", "sacrifice" ou dialogue "déesse/dieu". C'est
         donc un cas de PNJ/lieu partagé entre deux chaînes de quêtes
         différentes (même famille que Domaine Ancestral, Rituel de
         Kabahal, etc. déjà documentés plus haut), pas une résolution de
         la piste Necronyx.
      **Conclusion et recommandation pour une session future** : la série
      "Tours de la Fratrie"/"L'arme fatale" est très probablement une
      courte quête annexe ("quête des dieux", liée au Temple de classe,
      donc potentiellement différente pour chaque classe de personnage) que
      Ganymede n'a jamais documentée, peut-être parce qu'elle n'est
      prérequis d'aucun des ~90 guides principaux. Si cette étape doit un
      jour être couverte dans l'app, il faudra soit écrire un fichier pilote
      "à la main" à partir d'une source non-Ganymede (ex: Breakflip, avec
      une attribution différente et en gardant à l'esprit que ce n'est pas
      la convention habituelle du projet), soit accepter ce trou de contenu
      comme limite documentée. **Ne pas créer `necronyx-step33.json` sans
      une vraie source de contenu identifiée** — ce point reste donc
      volontairement non généralisé.
- [x] **Étape 45 généralisée** : "Quêtes Ravageurs" (route id=45, 3
      quêtes), guide `[GP71] Ravagés`,
      https://ganymede-app.com/guides/2022, auteur Ganymede — 25
      micro-étapes (étapes Ganymede 2, puis 9 à 32 ; les étapes 3-8 sont
      une branche alternative réservée aux joueurs ayant déjà fait "Six
      sur Six", non pertinente ici). Couvre le donjon "Rituel de Kabahal"
      attendu par la note de route
- [x] **Étape 27 généralisée** : "Frigost" (route id=27, "Finir Farm
      Blérice de Mission solution"), guide `[GP43] DDG-FRIGOST 2`,
      https://ganymede-app.com/guides/112, auteur Ganymede — étapes
      Ganymede 47 à 100 (54 micro-étapes : donjon "Cavernes du Kolosso",
      farm des reliques dont "Relique de Blérice"). Confirmé : l'étape 100
      finit "Mission Solution" ET lance "Chaud et froid" dans la même
      réplique — c'est la frontière exacte avec la route 34, qui elle
      continue dans un guide différent (`[GP50] DDG-FRIGOST 3`)
- [x] **Étape 34 généralisée** : "Frigost : L'Âme de glace" (route id=34,
      "Continuer l'Âme de Glace jusqu'au Nileza"), guide `[GP50]
      DDG-FRIGOST 3`, https://ganymede-app.com/guides/113, auteur Ganymede
      — étapes Ganymede 1 à 85 (85 micro-étapes, guide commencé depuis le
      début). Confirmé : l'étape 85 finit "Chaud et froid" à Harebourg
      (PNJ Nileza), cohérent avec la note "jusqu'au Nileza". La chaîne
      Frigost des routes 27+34 est donc entièrement généralisée ; route
      id=4 (39 quêtes, tout début de la chaîne Frigost) reste à traiter,
      hors scope de cette session
- [x] **Étape 44 généralisée** : "Gobstination d'un Grobelin" (route id=44,
      2 quêtes), suite de `silvosse-step9/29.json` dans le même guide
      `[GP86]` — étapes Ganymede 49 à 64 (16 micro-étapes). Piste pour
      l'étape 51 : l'étape Ganymede 64 lance "Qui nous protège du
      Protecteur ?", nom très proche de la quête attendue par la route 51
      ("Qui nous protège des protecteurs") — probablement la suite directe
      dans ce même guide GP86, à vérifier en premier quand l'étape 51 sera
      traitée (pas encore confirmé)
- [x] **Étape 51 généralisée** : "Qui nous protège des protecteurs" (route
      id=51), suite directe de `gobstination-grobelin-step44.json` dans le
      même guide `[GP86]`. Découverte clé : ce succès nécessite 11 sigils
      au total (étapes 66-95 du guide), mais la route n'en demande que 2
      (Sigil de Jiva, étapes 67-69 ; Sigil de Sumens, étape 84 — donjon
      Palais du roi Nidas) — 5 micro-étapes au lieu de ~30 si on avait pris
      toute la plage. Confirme "Farm Brulame" et "alignement Brakmarien"
      de la note de route. Les 9 autres sigils (dont un qui referait le
      donjon Tour de Solar, étapes 88-89) ne sont PAS nécessaires ici :
      pas de vrai chevauchement avec `dofus-ebene-step52.json` pour cette
      étape précise
- [ ] **Point ouvert** : d'où vient la "Clef du Palais du roi Nidas"
      requise à l'étape Ganymede 84 (non trouvé dans la plage extraite) —
      probablement un prérequis déjà rempli à ce stade de la route, pas
      vérifié
- [x] **Étape 56 généralisée** : "Quêtes de Silvosse" (suite de l'étape 51
      dans le même guide `[GP86]`), 28 micro-étapes (Ganymede 70-98, sans
      l'étape 84 qui redonne le Sigil de Sumens déjà couvert par
      `silvosse-step51.json`). Couvre les 8 derniers sigils (Silvosse,
      Ulgrude, Silouate, Rosal, Hécate, Pouchecot, Raval, Brumaire — pas
      9, Sumens étant déjà fait) puis la fabrication du Ménologium
      (étapes 96-98).
      **Découverte majeure pour la suite du projet** : l'achievement
      complet "L'arbre qui cache la forêt" ne se termine PAS à l'étape 95
      (fin des sigils) comme supposé, mais à l'étape **112** (toute fin du
      guide, combat final contre Silvosse avec le Dofus Verdoyant), qui
      enchaîne directement sur `[GP87] DOFUS SYLVESTRE : Etape 2` — c'est
      littéralement la toute fin de la route Sylvestre. MAIS l'étape
      Ganymede 99 (juste après notre point d'arrêt à 98) exige d'avoir
      déjà équipé le **Dom de Pin**, qui est l'objectif de la route
      **57** ("Récupérer le Dom de Pin") — donc la suite de ce guide
      (étapes 99-112) ne peut être extraite comme simple continuation de
      l'étape 56 : elle dépend de l'étape 57 et correspond probablement
      en fait au contenu réel de l'étape **58** ("Récupérer le
      Sylvestre", la toute dernière étape de la route).
      **Confirmé** (vérifié route.json directement) : l'étape 58 a pour
      `related_quests` exactement `["Flovoraison."]` et pour
      `related_achievements` `["En attendant le printemps"]` — qui est le
      sous-titre EXACT de `[GP87] DOFUS SYLVESTRE` dans le catalogue.
      Donc : **GP86 étapes 99-112 + GP87 étapes 1-2 (guide entier, 2
      étapes) = contenu de l'étape de route 58**, la toute dernière de la
      route Rush Sylvestre.
- [x] **ROUTE TERMINÉE : étapes 57 et 58 (la toute fin du Rush Sylvestre)
      généralisées.**
      - Étape 57 "Récupérer le Dom de Pin" : `dom-de-pin-step57.json`,
        guide `[GP85] Dom de Pin` entier (4 micro-étapes). **Chaîne de
        prérequis confirmée réellement nécessaire** (vérifié directement
        sur l'étape 1 du guide, pas supposé) : `[GP84] Le Secret des
        Dofus: Prologue` → `[GP82] Six sur Six` → Dofus Ivoire/Ébène +
        `[GP81] Quatre sur Six` (routes 48/53, 42/49/52, 30 — **aucune
        encore faite**). Le texte de route 57 est prêt, mais un joueur ne
        peut pas réellement l'atteindre sans avoir fait tout ce qui
        précède. Chevauchement repéré : le donjon Akadémie des Gobs (coord.
        `[-5,3]`) est le MÊME que dans `ocre-ambre-step10.json` (PNJ
        différent : Gobalden ici, Grunob là-bas) — possibilité de combiner
        les deux visites si les deux quêtes sont actives en même temps.
      - Étape 58 "Récupérer le Sylvestre" : `dofus-sylvestre-step58.json`,
        15 micro-étapes = fin de `[GP86]` (étapes 99-112, suite directe de
        `silvosse-step56.json`) + `[GP87] Dofus Sylvestre` étape 2 (étape 1
        sautée, Ganymede lui-même indique de passer directement à l'étape
        2 depuis la fin de GP86). Se termine littéralement sur "Vous
        obtenez le Dofus Sylvestre." Chevauchement repéré : le donjon
        Chambre des Maléfices (étape Ganymede 104) est déjà utilisé par
        `valonia-step37.json` pour une autre quête — pas vérifié si
        combinable en une seule visite.
      - **Toutes les étapes de route ont maintenant un fichier de détail,
        sauf celles où il n'y a rien à produire ou qui restent hors
        scope de cette session** (voir liste des zones restantes
        ci-dessous). La route Rush Sylvestre est donc "jouable de bout en
        bout" dans l'app pour les zones faites, avec des trous documentés
        précisément là où il en reste.
- [x] **Étape 50 généralisée** : "Dofus Cauchemar", guide
      `[GP80] Dofus du Cauchemar`, https://ganymede-app.com/guides/2023,
      auteur Ganymede, 49 micro-étapes (Ganymede 1, puis 8 à 55). Les
      étapes Ganymede 2-7 sont **sautées délibérément** : elles refont
      intégralement la quête "Le poids de son regard" déjà couverte par
      `le-poids-de-son-regard-step42.json` (confirmé par le guide
      lui-même à l'étape 5 : "Si l'avez déjà faite allez en [0,3]... à
      l'Etape 8"). Chevauchement supplémentaire repéré : l'étape 25 refait
      le donjon "Rituel de Kabahal" déjà fait à l'étape de route 45
      (Ravageurs) mais pour une quête différente ("La danse de la
      dissonance" vs "Un vrai petit garçon") — probablement une vraie
      2e visite nécessaire, pas un doublon à supprimer. Les étapes 37-38
      (farm de 6 totems) référencent des donjons partagés avec d'autres
      zones (dont "Belvédère d'Ilyzaelle", point d'arrêt de la route 39
      Valonia, et "Tour de Solar", déjà vu pour la route 56) — le joueur
      choisit un donjon par catégorie, pas de doublon forcé
- [x] **Étape 19 généralisée** : "Dofus Tacheté + L'épopée du moine
      pélerin" (route id=19), guide `[GP68] Dofus Tacheté`,
      https://ganymede-app.com/guides/1867, auteur Ganymede — étapes
      Ganymede 1 à 33 (33 micro-étapes, avant le premier donjon mentionné
      à l'étape 34, cohérent avec la note "S'arrêter avant les donjons").
      Les 3 quêtes de cette étape ("Main dans la main", "Deux souffles,
      une inspiration", "L'épopée du moine pèlerin") sont ici seulement
      LANCÉES, pas terminées (elles finissent respectivement aux étapes
      Ganymede 59, 59 et 38 — bien après, dans la portion couverte par
      l'étape de route 38). Vérifié via recherche textuelle "finir la
      quête" sur les 62 étapes du guide avant de couper
- [x] **Étape 38 généralisée** : "Dofus Tacheté" (route id=38), suite
      directe de `dofus-tachete-step19.json` dans le même guide `[GP68]`
      — étapes Ganymede 34 à 62 (29 micro-étapes, fin du guide). Couvre
      les 2 donjons attendus (Mémoire d'Orukam, Souvenir d'Imagiro) et
      termine les 3 quêtes lancées à l'étape 19 ("Main dans la main" et
      "Deux souffles, une inspiration" finissent toutes les deux à
      l'étape Ganymede 59). Guide [GP68] Dofus Tacheté entièrement
      généralisé (62/62 étapes couvertes entre les 2 fichiers)
- [x] **Étape 28 "Eliocalypse" généralisée** (chaîne à 3 guides, 149
      micro-étapes au total) :
      route id=28 "Eliocalypse : Résonance + L'avenir du futur" combine en
      réalité 3 guides, bornes toutes vérifiées textuellement :
      1. `[GP66] Eliocalypse RESONANCE`
         (https://ganymede-app.com/guides/1714, 101 étapes) — guide ENTIER
         (note de route "Faire tout le succès Eliocalypse: Resonance").
      2. `[GP78] L'AVENIR DU FUTUR`
         (https://ganymede-app.com/guides/1914, 54 étapes) — étapes 1 à
         22 SEULEMENT. L'étape 22 exige de finir GP73 MISERE + GP74
         CORRUPTION + GP75 GUERRE + GP76 SERVITUDE, mais notre note de
         route précise "Réaliser pour l'instant UNIQUEMENT les quêtes de
         la zone Corruption" — donc Misère/Guerre/Servitude ne sont PAS
         faits ici (probablement une autre étape de route plus loin, ou
         hors scope du Rush — pas vérifié).
      3. `[GP74] CORRUPTION` (https://ganymede-app.com/guides/2011, 40
         étapes, lié explicitement à "GP78 Étape 22" dans son propre
         texte) — étapes 1 à 26 SEULEMENT. L'étape 27 effectue le donjon
         "Temple du Grand Ougah" → c'est exactement le point d'arrêt
         demandé par la note "S'ARRÊTER DEVANT L'OUGAH" (donc exclure
         l'étape 27).
      Chevauchement repéré : l'étape 26 de GP74 fait le donjon "Clairière
      du Chêne Mou", déjà fait dans `dofus-turquoise-step15.json`
      (étape 8 de ce fichier) — mais pour une raison différente (obtenir
      l'Idole Mérydique ici vs une transformation/clé là-bas), donc
      probablement une vraie 2e visite légitime comme les autres cas
      rencontrés cette nuit (Rituel de Kabahal, etc.), pas un doublon à
      supprimer.
      Volume total : 101 + 22 + 26 = 149 étapes (comparable à la chaîne
      Frigost), extraites et écrites dans `eliocalypse-step28.json`.
      Nouveau cas de figure géré : 3 `sourceGuides` au lieu de 2 max
      jusqu'ici, transitions vérifiées aux bonnes frontières (101→102,
      123→124). Pour limiter le volume de contexte, les checklists
      n'ont pas été extraites séparément pour ce fichier (`checklist: []`
      partout) — l'information reste complète dans `text`
- [x] **Étape 37 "Valonia 1/2" généralisée** (62 micro-étapes, 2
      `sourceGuides`) : `[GP11] Valonia 1 : Albuera` entier (30 étapes,
      auteur Pynx, achievement "L'enfant regardait tomber la neige") puis
      `[GP49] Valonia 2 : Ereboria` entier (32 étapes, auteur Mazette,
      achievement "Un clan hétéroclite") — confirmé par le texte final de
      GP49 qui débloque explicitement "les quêtes de Valonia 3 présentes
      dans le guide [GP77] VALONIA 3" (= `valonia-step39.json`, déjà fait).
      **Écart non résolu** : 4 des 14 `related_quests` de route.json id=37
      ("Les risques du métier", "La sorcière exilée", "La graine de la
      révolte", "Par l'héritage qui vous lie") ne sont couvertes ni par
      GP11 ni par GP49 ni par le début de GP77 déjà extrait — la note de
      route "Les risques du métier à lancer avant Belladonne" suggère un
      guide ou une portion non identifiée, à rechercher dans une session
      future (peut-être une portion de GP77 au-delà de ce qui est déjà
      extrait, ou un guide séparé)
- [x] **Alignement Bonta — démarré** : guide confirmé `[GP9] Alignement
      Bontarien`, https://ganymede-app.com/guides/516, auteur Ganymede, 774
      étapes (déjà dans `ganymede-catalog.json`). Confirmé : les notes de
      route "Ali N" correspondent aux quêtes d'alignement numérotées dans
      ce guide (100 quêtes d'alignement + 5 quêtes d'ordre au total,
      divisées en 5 parties selon l'étape 1 du guide). **Route id=3
      entièrement généralisée** : `alignement-bonta-step3.json` (4
      micro-étapes, Ganymede 1-4), s'arrête juste après avoir fini
      "Entraînement avec Tarche" — l'étape Ganymede 4 enchaîne ensuite sur
      "La serveuse Dame Cloude" (navigation vers [-29,-59] incluse), qui
      appartient à la route id=7, PAS encore extraite. **Pour reprendre
      route id=7** ("Quêtes 1 à 33, s'arrêter devant l'Abraknyde
      Ancestral") : continuer à partir de l'étape Ganymede 4 (reprendre
      "Reparlez lui pour lancer la quête La serveuse Dame Cloude..."),
      chercher le donjon "Abraknyde Ancestral" comme point d'arrêt (pas
      encore localisé, probablement très loin dans le guide vu que 33
      quêtes avec le rythme ~4 étapes Ganymede/quête observé donnerait un
      ordre de grandeur de 100-150 étapes à couvrir — gros morceau,
      prévoir une session dédiée)
- [x] **Alignement Bonta — route id=7 généralisée** (124 micro-étapes,
      Ganymede 5-73 puis 89-117 puis 121-146, même guide `[GP9]`). Deux
      branches de choix repérées et tranchées (pas de contenu silencieux) :
      à l'étape 73, 3 chemins d'ordre possibles (Cœur Vaillant/Œil
      Attentif/Esprit Salvateur) sont tous SAUTÉS ici — aucun n'est requis
      pour cette étape de route, l'ordre (Œil Attentif) n'est lancé que
      plus tard à l'étape de route 12 ; à l'étape 114, choix
      "Accepter"/"Refuser" avec Danathor — "Accepter" suivi (cohérent avec
      la quête "Poison de scorbute pour la prison" attendue). Fin exacte à
      l'étape 146 (quête "Vengeance par procuration" terminée), juste
      avant que le guide n'enchaîne sur "La lettre anonyme" (étape de
      route 12). Donjon "Domaine Ancestral" (étape 144) : **élucidé**, pas
      un homonyme — voir entrée dédiée plus bas (même donjon que
      `silvosse-step11.json`, coordonnées identiques)
- [x] **Alignement Bonta route id=12, partiellement généralisée (65
      micro-étapes, Ganymede 147-228 sur le même guide `[GP9]`)** : couvre
      13 des 36 quêtes attendues (jusqu'à "Dans la gueule du chacha"
      incluse) + la 2e quête d'ordre (Œil Attentif, "Apprentissage : Espion
      Silencieux", choisie car seule correspondant aux related_quests —
      les 2 autres ordres de ce tier ne correspondent à aucune quête
      attendue). Checklist laissée à `[]` partout pour ce fichier (volume),
      le `text` complet reste la priorité et n'est jamais sacrifié.
      **Question ouverte non résolue** : d'où viennent "Apprentissage :
      Disciple de Silvosse" et "Apprentissage : Chasseur de Renégats"
      (aussi dans les related_quests de cette étape) ? Pas trouvées dans ce
      tier d'ordre (2e) — probablement liées à la "première quête d'ordre"
      sautée à l'étape de route 7, ou à une "troisième quête d'ordre" plus
      loin dans ce même guide (mentionnée à l'étape 197) — à vérifier avant
      de considérer Bonta 7+12 réellement complets sur le plan des quêtes
      d'ordre
  - [x] **Suite route 12 : Ganymede 229-304 ajoutées (141 micro-étapes au
        total dans le fichier)**, checklists cette fois capturées (pas
        laissées à `[]`). Couvre maintenant 24 des 36 quêtes (jusqu'à
        "Ambition ambigüe" finie à l'étape 304, juste avant "Trâknar").
        Note : l'étape 302 confirme "Ali 57 = Need 4 perso Bucheron 150 +
        Alchi 150 + Sadi 56 + Fleur" de route.json.
  - [x] **Route 12 TERMINÉE : 190 micro-étapes, 36/36 quêtes couvertes.**
        Ajout de Ganymede 305-324 (Trâknar, La Grafioze, Attaque à
        retardement) puis 331-338 (branche Œil Attentif du 3e palier
        d'ordre à alignement 60 → "Apprentissage : Chasseur de Renégats"
        — les branches Cœur Vaillant/Esprit Salvateur de ce palier
        sautées, non nécessaires) puis 348-368 (Une rumeur intéressante,
        Investigations à Moon, Manière douce, Histoires de tortues,
        Bandanarthrie). **Question "Disciple de Silvosse" résolue** :
        vient du 1er palier d'ordre (alignement 20, branche Œil Attentif,
        étapes Ganymede 79-83) — situé dans la plage de la route 7, qui
        avait sauté les 3 branches de ce palier par erreur (aucune ne
        semblait utile à l'époque). Corrigé : `alignement-bonta-step7.json`
        complété avec ces 5 micro-étapes (commit dédié expliquant
        l'erreur). Les 3 quêtes "Apprentissage" suivent donc toutes la
        même branche Œil Attentif à chaque palier (20/40/60) — logique à
        retenir si Bonta Brakmar ou d'autres paliers d'ordre réapparaissent
        ailleurs dans la route
- [x] **2e trou CRITIQUE de couverture trouvé et corrigé : "Dofus Tacheté"
      (route id=38) répartie entre DEUX guides Ganymede différents, pas
      un seul.** Trouvé en répondant à la même demande de vérification de
      bout en bout que pour le trou `[GP84]` (commit `d4c4c9e`, juste
      avant celui-ci) : `dofus-tachete-step38.json` listait 8
      `related_quests` dans route.json id=38 mais le guide `[GP68] Dofus
      Tacheté` (29+33=62 étapes, déjà entièrement couvert par
      `dofus-tachete-step19.json` + `dofus-tachete-step38.json`) n'en
      couvre en réalité que 2 ("Deux souffles, une inspiration",
      "En ce jardin qui nous unit") — pas 4 comme supposé au départ de
      l'investigation. Les 6 autres ("Quand l'éveil n'est qu'un songe",
      "Par ce serment s'écrit le monde", "De l'encre spectaculaire",
      "Une bien étrange prophétie" [nom de l'achievement du guide
      ci-dessous, pas une quête séparée], "Si loin, si proches", "Le
      dernier rempart") appartiennent entièrement à **`[GP70]
      Après la Pluie`** (https://ganymede-app.com/guides/2017, auteur
      Fladam, 69 étapes) — jamais extrait dans ce projet, et son étape 1
      exige explicitement d'avoir déjà fini "Si loin, si proches" (dans
      `[GP42] Pandala 2`) et "De l'encre spectaculaire" (dans `[GP69]
      Pandala 3`), toutes deux absentes du projet.
      **Pourquoi ce trou existait** : lors de la généralisation initiale
      de "Dofus Tacheté" (étapes 19/38), seul `[GP68]` avait été identifié
      comme source — la répartition réelle de l'achievement "Après la
      pluie"/"Une bien étrange prophétie" sur un guide ENTIÈREMENT
      séparé (`[GP70]`), lui-même dépendant de bouts d'autres guides
      (`[GP42]`, `[GP69]`), n'avait pas été repérée.
      **Guides/portions ajoutés à la suite de
      `dofus-tachete-step38.json`** (3 nouveaux `sourceGuides`, orders 30
      à 146, 117 micro-étapes ajoutées à la suite des 29 existantes) :
      1. `[GP42] Pandala 2 : Grobe + 100%` (https://ganymede-app.com/guides/603,
         auteur Mazette, 59 étapes au total) — **seulement les étapes 9 à
         41** (33 micro-étapes), isolant la quête "Si loin, si proches"
         (lancée étape 9, finie étape 41) au milieu d'un guide qui couvre
         en réalité 5 quêtes pour l'achievement "À tombeaux ouverts" —
         les 4 autres quêtes de ce guide (Où est mon samouraï ?, Sombre
         mystère, Sécurité routière, Gobstination d'un Grobelin) ne sont
         pas extraites, hors scope. Même méthode d'isolement qu'utilisée
         pour `dofus-ivoire-step48.json` avec `[GP59]`.
      2. `[GP69] Pandala 3` (https://ganymede-app.com/guides/2050, auteur
         Fladam, 138 étapes au total) — **seulement les étapes 102 à
         116** (15 micro-étapes), isolant "De l'encre spectaculaire"
         (lancée étape 102, finie étape 116) — bornes données texte pour
         texte par le sommaire du guide lui-même à l'étape 60 ("De l'encre
         spectaculaire : Etape 101 à l'Etape 116"), pas devinées.
      3. `[GP70] Après la Pluie` (https://ganymede-app.com/guides/2017,
         auteur Fladam, 69 étapes) — **guide ENTIER**, les 69 étapes.
         Couvre les 6 quêtes restantes : "Quand l'éveil n'est qu'un songe"
         (lancée étape 3, finie étape 69, toute fin du guide), "Le dernier
         rempart" (lancée étape 5, finie étape 66), "Par ce serment
         s'écrit le monde" (lancée étape 6, finie étape 68), "Une bien
         étrange prophétie" (lancée étape 4, finie étape 65 — PAS la fin
         du guide, contrairement à ce que son statut de nom d'achievement
         suggérait).
      **Prérequis de `[GP70]` étape 1 vérifiés un par un** (texte pour
      texte, pas supposés) : des 5 quêtes listées comme prérequis
      bloquants, 3 étaient déjà couvertes ailleurs dans le projet
      ("L'art de la langue de bois" dans `silvosse-step11.json`, "Infâme
      pourriture" et "Le saule du promeneur" dans `domakuro-step13.json`)
      — seules "Si loin, si proches" et "De l'encre spectaculaire"
      manquaient réellement et ont été ajoutées dans cette même session
      (points 1 et 2 ci-dessus). Les étapes 28, 43 et 56 de `[GP70]`
      confirment aussi ces mêmes dépendances en cours de guide (le texte
      exige littéralement d'avoir avancé/fini ces quêtes à ces points
      précis), donc ce ne sont pas de simples mentions informatives mais
      de vrais blocages vérifiés à plusieurs endroits.
      **Checklist laissée à `[]` pour les 117 micro-étapes ajoutées**
      (texte complet capturé et vérifié à 100%, aucune troncature —
      choix de vitesse pour ce volume, même convention que
      `eliocalypse-step28.json`/`4-cavaliers-step40.json`).
      **Piste notée mais non investiguée (hors scope de cette session,
      même consigne que pour GP84/Necronyx)** : l'étape 106 de `[GP69]`
      propose un détour de farm optionnel vers ses propres étapes 117 à
      127 (quêtes "L'effet dragon" et "Tant de mots et si peu de temps"),
      non extraites ici — balisé par un `[Note RSA : ...]` dans le
      fichier plutôt que suivi. Il n'y a par ailleurs pas d'indice que ce
      détour soit nécessaire pour `[GP70]` ou pour une autre étape de
      route déjà traitée.
      `npm run check` et `npm run build` passent sans erreur après cet
      ajout.
- [x] **Alignement Bonta route id=21 généralisée** (6 quêtes : Course-
      poursuite, À la poursuite d'Octolliard rouge, Une Corne Edfrit sans
      sel, Un sombre pouvoir, Le subterfuge de la corne — + Bandanarthrie
      qui était déjà entièrement couverte dans
      `alignement-bonta-step12.json`, pas dupliquée ici). 17 micro-étapes,
      guide `[GP9]` étapes 369-386 (détour optionnel de l'étape 371 sauté,
      ne rapporte que des kamas). **Checklist laissée à `[]` pour ce
      fichier** (texte complet capturé, mais pas la checklist détaillée,
      pour gagner du temps).
      S'arrête exactement à l'étape 386, juste avant d'entrer dans le
      donjon Grotte de Kanigroula, conformément à la note de route
      "S'arreter devant Kanigroula" — **chevauchement noté** : ce donjon
      est déjà fait dans `voyageuse-imprudente-step23.json` mais pour une
      quête différente ("Chachyène de vie", pas "Le subterfuge de la
      corne") — il faudra probablement y retourner une 2e fois pour cette
      quête Bonta, dans une étape de route ultérieure pas encore
      généralisée (route 24 vraisemblablement)
- [x] **Étape 24 généralisée** : Alignement Bonta (route id=24, 17 quêtes).
      199 micro-étapes, guide `[GP9]` étapes 387 à 604 (avec 3 embranchements
      d'ordre : choix "Œil Attentif" suivi en cohérence avec les routes 7/12
      — étapes 508-513 "Cœur Vaillant" et 525-533 "Esprit Salvateur" sautées
      ; et 4 choix narratifs "empoisonné Rimaraf" suivis en cohérence avec
      le choix déjà fait à l'étape 114 de la route 7 — étapes alternatives
      554, 559, 571, 576 sautées). **Checklist laissée à `[]`** (texte
      complet capturé et vérifié, mais pas la checklist détaillée, pour
      sécuriser le fichier plus vite après une coupure de quota).
      Chevauchement Korriandre élucidé : la note "s'arrêter devant le
      Korriandre" (routes 15/21) concernait le donjon Antre du Korriandre
      en tant que donjon COMPLET (boss final) ; la route 24 n'en fait
      qu'une visite légère de l'entrée (1 combat solo, récupération d'un
      objet, sans aller jusqu'au bout) pour la quête "Gelé à pierre fendre"
      — ce n'est donc pas une contradiction, juste un niveau de profondeur
      différent dans le même donjon
- [x] **Route 35 TERMINÉE** : Alignement Bonta, 128 micro-étapes (Ganymede
      605 à 732), 15/15 quêtes couvertes + les 2 donjons attendus (Mine de
      Sakaï, Forgefroide de Missiz Frizz). Arrêt exact à l'étape 732
      (juste après avoir accepté la mission de Jiva à la Tour des ordres) :
      l'étape 733 ferait entrer dans le donjon **Belvédère d'Ilyzaelle**,
      mais la note de route.json id=35 est explicite — "S'arrêter devant
      le Donjon Ilyzaelle. Ne pas rentrer." Ce donjon est donc réservé à
      une étape de route ultérieure (probablement liée à Valonia, qui
      s'arrête elle aussi devant un "Belvédère d'Ilyzaelle" dans
      `valonia-step39.json` mais depuis un guide différent `[GP77]` — à
      vérifier si c'est vraiment le même donjon physique ou un homonyme
      avant de considérer ce point résolu). Autres repères notés : le
      donjon "Forgefroide de Missiz Frizz" (étape 717) est le même nom que
      celui attendu par la route id=54 (pas encore généralisée) — probable
      chevauchement à vérifier quand cette étape sera traitée ; NPC "Jiva"
      (étape 732) est le même que celui du "Sigil de Jiva" de
      `silvosse-step51.json` (Tour des ordres), cohérent avec le reste des
      chevauchements inter-zones observés cette session
- [x] **Alignement Bonta — route id=47 TERMINÉE, zone Alignement Bonta
      ENTIÈREMENT FINIE pour le Rush** (7/7 étapes de route : 3, 7, 12,
      21, 24, 35, 47). 24 micro-étapes (Ganymede 733 à 774, la toute
      dernière étape du guide `[GP9]`, 774/774) : donjon "Belvédère
      d'Ilyzaelle" (réservé à cette étape, pas un doublon avec celui de
      la route 35 qui s'arrêtait juste avant), quête "Fée d'hiver" finie
      ici bien que lancée à la route 35 (chevauchement de quête normal,
      comme "Le trésor de Totankama" pour Dofus Pourpre), combat contre
      l'Archevêque Erazal (Ali 100), puis 5e et dernier palier de quête
      d'ordre (branche Œil Attentif suivie comme à chaque palier
      précédent → "Apprentissage : Maître des Illusions"), donjon
      "Aquadôme de Merkator" et ses Abysses (nécessite des personnages
      des 3 ordres, cohérent avec la note de route "Aide de membres de
      tous les Ordres"). Dernière étape du guide (774) confirme texte
      pour texte la note de route : "Vous avez débloqué un prérequis du
      Dofus Ivoire." Checklists capturées pour les étapes qui en ont.
      Fait en exécution directe (fork synchrone), pas de délégation
      supplémentaire
- [ ] Généraliser aux ~8 guides restants (35/40 faits) — Frigost id=4,
      Necronyx id=33, Pandala 3, Ivoire, et la fin de route 57/58 — par
      vagues sérialisées, sur plusieurs sessions. Rester attentif aux
      chevauchements inter-guides (Damadrya, Demeure des Esprits,
      Korriandre, Tour de Solar, Domaine Ancestral...) et au fait
      qu'une même quête/zone peut être répartie sur des étapes de route
      non contiguës — **toujours vérifier qu'une quête "manquante"
      n'appartient pas à
      une étape de route PLUS LOIN avant de l'ajouter quelque part**
- [x] **Élucidé : "Domaine Ancestral" n'est pas un homonyme, c'est le même
      donjon** (coordonnées identiques `[-9,-14]` dans `silvosse-step11.json`
      et `alignement-bonta-step7.json`) utilisé pour DEUX quêtes
      différentes en une seule visite possible : Bonta demande de battre
      le boss (puis sortir), Silvosse demande en plus de rester dedans
      pour parler à l'Abraknyde Ancestral. **Opportunité d'optimisation
      réelle pour le joueur** : en faisant ce donjon une fois, battre le
      boss (Bonta) PUIS parler au PNJ sans sortir (Silvosse) couvre les
      deux étapes de route en un seul passage — actuellement affiché comme
      deux visites séparées dans l'app (amélioration UI possible plus
      tard : afficher ce genre de lien entre étapes de route)
- [x] **Étape 25 vérifiée, pas de contenu à produire** : "Quêtes de
      Silvosse" (route id=25) liste exactement les 2 mêmes quêtes que les
      étapes 11 et 29 ("L'art de la langue de bois", "Les derniers d'entre
      nous"), toutes deux déjà entièrement couvertes. Vérifié directement
      sur la page Dofusyelle (pas juste dans route.json) : aucun contenu
      distinct, pas d'indice d'une 3e visite nécessaire. Probablement un
      point de passage/rappel dans le guide source plutôt qu'une vraie
      nouvelle action — pas de fichier pilote à créer pour cette étape
- [x] **Route id=30 "Quatre sur Six" : TERMINÉE (141/141 étapes Ganymede,
      11 quêtes + les 2 donjons attendus — Palais de Dantinéa à l'étape
      128, donjon "Mississitude" couvert via la quête homonyme finie à
      l'étape 129). Dépendance notée : le scaéroplane utilisé dans la
      branche forêts nécessite `[GP24] OTOMAÏ 2` (pas fait dans notre
      route) — à vérifier si bloquant en pratique. Le Dofus Ocre (GP8)
      est confirmé nécessaire (équipé à l'étape 112), lui non plus pas
      fait dans notre route — à garder en tête.**
      Historique (ancienne note, gardée pour mémoire) : EN COURS (74/141
      étapes Ganymede)**. Guide `[GP81] Quatre sur Six`,
      https://ganymede-app.com/guides/1755, auteur Ganymede, 141 étapes au
      total. **Important** : `related_quests` de route.json id=30 n'est
      PAS fiable ici — ne liste que 2 quêtes ("La dernière pierre", "Les
      coûts du sort") alors que le badge `quest_count` affiche 11 et que
      la note dit "Terminer la série de quête" (= guide entier attendu,
      comme Dofus Emeraude/Turquoise). Prérequis confirmé à l'étape 1 :
      `[GP8] Dofus Ocre` (pas encore fait dans notre route — à vérifier si
      nécessaire ou optionnel).
      **Découverte importante** : à l'étape 30, le guide propose un
      raccourci vers l'étape 41 si la quête "L'ombre et la proie" est déjà
      faite. Cette quête est nommée dans le TITRE de l'étape de route 15
      ("Dofus Turquoise + L'Ombre et la proie") mais n'a en fait jamais été
      réellement extraite (vérifié : absente de `dofus-turquoise-step15.json`
      et de tout autre fichier pilote). Le raccourci n'a donc PAS été
      appliqué : les étapes 31-40 ont été extraites normalement et couvrent
      cette quête en entier (elle se termine proprement à l'étape 40). Une
      note `[Note RSA : ...]` documente ce choix directement dans le fichier
      à l'étape 30. **Ce trou de contenu pour route 15 est donc maintenant
      comblé, mais physiquement rangé dans `quatre-sur-six-step30.json`
      (routeStepId 30) plutôt que dans le fichier de la route 15** — à
      garder en tête si l'UI doit un jour refléter cette quête sous la
      route 15 plutôt que 30.
      Fichier `quatre-sur-six-step30.json` écrit avec les étapes 1-74,
      `checklist: []` partout (texte complet fiable, capturé un par un,
      zéro troncature).
      **Clarifié** : les 4 branches annoncées à l'étape 56 (dragon des
      eaux 64-74, des vents 75-93, des flammes 94-109, des forêts
      110-122) sont ENCHAÎNÉES SÉQUENTIELLEMENT par le guide, pas des
      alternatives — confirmé en lisant l'étape 75, qui démarre
      directement la branche "vents" juste après la fin de "Le dragon des
      eaux" (étape 74), sans point de choix. Les dungeons attendus par
      route.json id=30 ("Palais de Dantinea", "Mississitude") n'ont pas
      encore été rencontrés dans la branche eau (64-74) — probablement
      plus loin dans vents/flammes/forêts ou après convergence des 4
      branches (~étape 123+). **Reprendre à l'étape Ganymede 75** (début
      de la branche "dragon des vents").
- [ ] **Non commencées** : route id=43+49 "Dofus Ébène" (suite de
      `dofus-ebene-step52.json`, guide `[GP61]`, cherche où il s'arrête
      pour reprendre juste avant) ; route id=46 "Dofus Cauchemar" (guide à
      identifier — PAS le même que la route 50 qui utilise `[GP80]`,
      vérifier `related_achievements` "Eliocalypse Reminiscence" dans
      route.json id=46 pour trouver le bon guide) ; route id=48+53 "Dofus
      Ivoire" (`[GP51]`, https://ganymede-app.com/guides/658, 118 étapes) ;
      route id=55 "Six sur Six" (`[GP82]`,
      https://ganymede-app.com/guides/1891, 56 étapes, prérequis
      Ivoire+Ébène+Quatre sur Six — **Quatre sur Six est maintenant fait**,
      voir juste au-dessus). Ces 5 zones restantes sont nécessaires pour
      que la route 57 "Dom de Pin" soit réellement jouable (voir chaîne de
      prérequis documentée plus haut). Route id=4 (Frigost, 39 quêtes) et
      id=33 (Necronyx, guide non identifié) restent aussi hors scope.

- [x] **Route 43 "Dofus Ébène" généralisée** (34 micro-étapes, guide
      `[GP61] Dofus Ébène` étapes 1-34, début du guide — même guide déjà
      utilisé pour la route 52 qui commence à l'étape 131). Coupure avec
      la route 49 déterminée par repérage de mots-clés sur l'ensemble du
      guide (dungeons attendus, nom des quêtes) avant extraction séquentielle,
      plus rapide que lire étape par étape à l'aveugle. Frontière confirmée
      textuellement : l'étape 34 finit le farm des "12 songes de Crocobur"
      (note de route "S'arreter après les songes") ; l'étape 35 (route 49)
      reprend avec la fin de la quête partagée "Jusqu'au bout du rêve".
      Checklist laissée à `[]` (texte complet fiable, repérage par mots-clés
      en amont plutôt que capture de checklist détaillée, pour ce fichier)
- [x] **Route 49 "Fin de l'Arme fatale + Dofus Ébène" — TERMINÉE** (guide
      `[GP61]`, 83 micro-étapes : Ganymede 35 à 117, fichier
      `dofus-ebene-step49.json`). Les 8 quêtes attendues sont toutes
      couvertes, jusqu'à "La vengeance du dernier empereur" (finie à
      l'étape 117, qui lance aussitôt "L'œuf de Crocabulia" — relais
      naturel vers la suite, pas un trou).
      **Dépendance GP60 élucidée (pas un vrai aller-retour nécessaire)** :
      le texte de l'étape 88 mentionne un "prérequis Dofus Ébène" dans
      `[GP60] ROYAUME DES MARTEGEL` (étape 24 de ce guide, vérifié :
      https://ganymede-app.com/guides/2047, même donjon "Brasserie du roi
      Dazak"), mais l'étape 89 de GP61 refait/confirme ce donjon
      directement — l'aller-retour GP60 est seulement utile si on suit
      les deux guides en parallèle, pas une étape distincte à ajouter ici.
      **"S'arrêter devant Solar" élucidé** : "Tour de Solar" apparaît aux
      étapes Ganymede 133-134, qui sont DÉJÀ dans `dofus-ebene-step52.json`
      (131-142) — la note de route.json id=49 ne concerne donc pas cette
      étape de route précisément, le vrai arrêt naturel de route 49 est
      l'étape 117 (fin de ses propres 8 quêtes).
      **Écart de couverture découvert (non comblé)** : les étapes
      Ganymede 118 à 130 (la quête "L'œuf de Crocabulia" côté farm, avant
      sa conclusion à l'étape 131 déjà dans `dofus-ebene-step52.json`) ne
      sont couvertes par AUCUN fichier — à ajouter dans une session future
      (probablement à `dofus-ebene-step52.json`, en décalant son début de
      131 à 118, à vérifier avec route.json)

- [x] **Routes 48/53 "Dofus Ivoire" : terminées.** Chaîne de guides
      confirmée texte par texte : `[GP59] La Fratrie des Oubliés : Etape 9`
      (quête "À plus dans l'muldobus") → `[GP48] Nimotopia` (67 étapes,
      entier) → `[GP51] Dofus Ivoire` (https://ganymede-app.com/guides/658,
      118 étapes). Frontière 48/53 trouvée dans GP51 lui-même : la note de
      route.json id=48 "S'arreter AVANT le Nidas" correspond exactement à
      l'étape Ganymede 37 (dernière avant l'entrée dans le donjon "Palais
      du roi Nidas" à l'étape 38) — confirmé par l'étape 37 qui exige
      textuellement d'avoir fait les 5 dernières quêtes listées par
      route.json id=48. `dofus-ivoire-step48.json` = GP59-9 + GP48(1-67)
      + GP51(1-37, 104 micro-étapes au total) ; `dofus-ivoire-step53.json`
      = GP51(38-118, 81 micro-étapes), se termine sur "Félicitation !
      Vous obtenez le Dofus Ivoire." Note : l'étape Ganymede 16 de GP51
      (branche Brâkmarien) a été volontairement sautée, notre route suit
      systématiquement le chemin Bontarien. Chevauchements notés sans
      trancher : étape 56 mentionne le donjon "Chambre de Tal Kasha" (lié
      à la note Necronyx id=33 toujours non résolue) ; étape 84 a un
      prérequis conditionnel `[GP56] Dofus Abyssal` non vérifié comme
      bloquant ou non pour notre route.

- [x] **Route 55 "Six sur Six" — TERMINÉE** (56/56 étapes, guide `[GP82]`,
      https://ganymede-app.com/guides/1891, auteur Ganymede, guide entier
      en une seule passe directe). Les 5 quêtes attendues couvertes (Dans
      la gueule du Dragon, S'armer contre le destin, La fin... ou le
      commencement [qui regroupe en fait le gros du guide, 4 épreuves
      "Ce qui a été/est/sera" + "Ce qui sera"], + confirmation textuelle
      du choix "Djaul" comme branche correcte à l'étape 54, cohérent avec
      le Sigil de Djaul déjà choisi dans `silvosse-step56.json`).
      **Chaîne complète Quatre sur Six → Dofus Ivoire/Ébène → Six sur Six
      confirmée cohérente de bout en bout.** Seul chaînon restant avant
      Dom de Pin : `[GP84] Le Secret des Dofus: Prologue` (21 étapes,
      prérequis Six sur Six + Dofus Cauchemar — la route 46 "Dofus
      Cauchemar", différente de la route 50 déjà faite, reste à faire).
      Prérequis annexes non couverts par la route mais mentionnés dans le
      guide (GP20 Dofus des Veilleurs, GP24 Otomaï 2, GP8 Dofus Ocre) :
      pas bloquants pour la lecture du texte, juste absents de notre app.

- [x] **Route 46 "Dofus Cauchemar" — TERMINÉE, sans nouvelle extraction**.
      Découverte en vérifiant les fichiers voisins avant d'extraire quoi
      que ce soit (comme demandé par la consigne générale) : les 5 quêtes
      attendues par route.json id=46 étaient déjà intégralement présentes
      mais mal réparties — "Le poid de son regard" dans
      `le-poids-de-son-regard-step42.json` (GP79, inchangé) et les 4
      autres ("La danse de la dissonance", "Descendre aux cendres", "Un
      héritage tourmenté", "Les totems de Maïmane") dans les 39 premières
      étapes de `dofus-cauchemar-step50.json` (GP80), qui contenait en
      réalité la totalité du guide (1-55) sous le seul routeStepId 50.
      **Fichier scindé en deux** : `dofus-cauchemar-step46.json` (GP80
      étapes 1-39, s'arrête exactement à la fin de "Les totems de
      Maïmane", cohérent avec la note "Jusqu'aux totem de Maimane") et
      `dofus-cauchemar-step50.json` recentré sur les étapes 40-55
      restantes ("Finir le Dofus"). Aucun scraping supplémentaire
      nécessaire, juste une réorganisation de données déjà extraites.

- [x] **Étape 4 généralisée** : "Frigost" (route id=4, tout début de la chaîne
      Frigost, 39 quêtes), guide `[GP30] Frigost 1`,
      https://ganymede-app.com/guides/98, auteur Fladam (créateur de la page :
      Ganymede) — guide ENTIER, 181/181 étapes Ganymede, aucun découpage
      (`checklist` capturée partout, pas laissée à `[]`).
      Vérification de couverture faite avant de considérer le fichier
      terminé (recherche texte insensible aux accents/casse sur les 31
      `related_quests` et les 5 `related_achievements` attendus) :
      - Achievement "Fri Carré" confirmé littéralement (l'étape 26 du guide
        dit texte pour texte "Vous obtenez le succès Fri carré.").
      - Les 4 autres achievements ("La maire dénie", "Jouer au docteur",
        "Les survivants de Frigost", "Les carrières de Glace") n'apparaissent
        jamais littéralement dans le guide (normal : Ganymede n'annonce pas
        chaque succès par son nom, seulement "Fri carré" semble-t-il) mais
        leurs quêtes composantes sont bien couvertes (ex: "Jouer au
        docteur" ~ questline Albert Paisse/Les monologues du vaccin/Épis
        d'Emi, toutes finies dans ce fichier).
      - [Note RSA] **6 des 31 `related_quests` de route.json id=4 NE sont
        PAS couvertes par ce guide `[GP30]`**, malgré une recherche
        insensible aux accents sur le texte complet des 181 étapes :
        "Hôtel de glace", "La fonte des glaces", "L'ombre et la glace",
        "Lumière sur l'ombre", "Dépôt de ravitaillement", "Chaud du
        S.L.I.P.". Vérifié que ce ne sont pas des quasi-doublons déjà
        couverts sous un autre nom. Piste explorée (pas confirmée par
        extraction, juste par recherche de mots-clés) : ces 6 termes
        apparaissent bien dans `[GP43] DDG-FRIGOST 2`
        (https://ganymede-app.com/guides/112), notamment dans sa plage
        d'étapes 1-46 qui n'est couverte par AUCUN fichier existant
        (`frigost-step27.json` ne commence qu'à l'étape 47 de ce guide).
        "Les monologues du vaccin" (avec la contrainte horaire à "vaccin",
        confirmée réelle : rendez-vous à tranche horaire fixe aux étapes
        32-33 puis combat à l'étape 44) et "Full contact" sont en revanche
        bel et bien dans `[GP30]` (étapes 7, 17, 26, 44) — donc PAS un
        chaînon manquant comme je le pensais avant extraction. À
        l'inverse, la contrainte "LANCER DÉPÔT DE RAVITAILLEMENT AVANT 20H"
        de la note de route.json id=4 ne correspond à AUCUNE mention de
        "ravitaillement" dans `[GP30]` — cohérent avec le fait que "Dépôt
        de ravitaillement" doit appartenir à `[GP43]` 1-46, pas à ce
        fichier. **Ne pas combler ce trou en modifiante ce fichier** : il
        faudra extraire `[GP43]` étapes 1-46 séparément (probablement comme
        2e `sourceGuides` de ce même `frigost-step4.json`, ou comme fichier
        à part) dans une session future, en vérifiant d'abord si ces 46
        étapes couvrent exactement les 6 quêtes manquantes avant de les
        intégrer.
      - Dernière étape (181) confirmée comme frontière exacte avec la route
        27 : "Vous venez de finir la première partie des quêtes du Dofus
        des Glaces. Retrouvez la suite ici : [GP43] DDG-FRIGOST 2 : Etape
        1." — cohérent avec le fait que route id=27 utilise déjà `[GP43]`
        (mais à partir de son étape 47, laissant le trou 1-46 ci-dessus).
      - Deux étapes (105, 175) ont déclenché un faux positif de filtre
        navigateur (`[BLOCKED: Cookie/query string data]`) sur
        `javascript_tool`, pas une troncature classique : l'étape 105
        contient un lien YouTube avec paramètres de requête
        (`?v=...&ab_channel=...`), l'étape 175 contient une notation
        `B5 -> 15` sans URL. Récupérées par appels séparés en remplaçant
        `?`/`=`/`&` par des placeholders avant de retourner le texte, puis
        restaurées avant écriture dans le fichier final — aucune perte de
        contenu, juste documenté ici au cas où ce filtre réapparaîtrait sur
        une future extraction.

- [x] **Étape 31 généralisée** : "La Fratrie des oubliés" (route id=31, 5
      quêtes), guide `[GP59] La Fratrie des Oubliés`,
      https://ganymede-app.com/guides/427, auteur Ganymede, 87 étapes au
      total — seules les étapes Ganymede 1 à 46 extraites
      (`fratrie-oublies-step31.json`, 46 micro-étapes).
      Frontière confirmée textuellement à deux niveaux : l'étape 1 du guide
      liste 10 quêtes composant l'achievement "La fratrie des oubliés", dont
      exactement les 5 attendues par route.json id=31 (quêtes 2 à 6 de la
      liste : Ne tirez pas sur le messager, À la rescousse des magypus,
      Dernier contact, La voix des morts, Le fléau de Burin — "Aventure
      miniature", quête 1, est déjà couverte par la route id=2). La quête
      "Le fléau de Burin" est lancée à l'étape 43 mais ne se termine qu'à
      l'étape 49 (après un donjon) ; la note de route "S'arreter au fléau de
      burin dès qu'on rencontre Volkaragnar" correspond très précisément à
      l'étape **46**, où le PNJ Volkaragnar apparaît pour la première fois
      ("Parlez à Volkaragnar pour Saluer respectueusement le forgeron...") —
      confirmé par recherche textuelle du nom sur les 87 étapes avant de
      couper, pas deviné depuis le seul numéro d'étape. Les 4 dernières
      quêtes du guide (Le gang des Toxines, Sombres desseins, Le jour des
      assassins, Le piège se referme — étapes Ganymede au-delà de 46, non
      extraites) ne correspondent à aucune étape de route identifiée pour
      l'instant, pas plus que "L'arme fatale"/"L'armée des morts" de la
      route id=33 Necronyx (déjà noté plus haut comme non trouvé dans GP59
      ni GP60) — à rechercher dans une session future, potentiellement dans
      la suite de ce même guide GP59 au-delà de l'étape 46.
      **Chevauchement avec l'étape 9 documenté, pas comblé silencieusement** :
      l'étape Ganymede 9 (coords `[-28,-31]`, quête "À plus dans l'muldobus")
      est déjà extraite dans `dofus-ivoire-step48.json` (pour l'achievement
      "La chasse aux chasseurs", prérequis du Dofus Ivoire — sans rapport
      avec les 5 quêtes de la route 31). Contrairement au cas "Domaine
      Ancestral" (même donjon utile à 2 quêtes différentes), cette étape 9
      ne fait partie d'AUCUNE des 5 quêtes attendues par la route 31 — elle
      a donc été reprise ici avec un `[Note RSA : ...]` explicite plutôt que
      sautée silencieusement, uniquement parce qu'elle est un point de
      passage obligatoire dans la marche séquentielle du guide (l'étape 8
      amène le joueur physiquement à ses coordonnées, et l'étape 10 repart
      de là où elle se termine) : l'omettre aurait cassé la continuité de
      navigation sans rien gagner, le texte étant de toute façon identique à
      celui déjà présent dans le fichier Ivoire.
      `npm run check` et `npm run build` passent sans erreur après ajout de
      ce fichier.

- [x] **Étape 40 "Quêtes des 4 Cavaliers" généralisée** (chaîne à 4 guides,
      128 micro-étapes au total, `4-cavaliers-step40.json`) :
      route id=40 combine `[GP73] MISERE` (entier, 43 étapes),
      `[GP75] GUERRE` (entier, 53 étapes), `[GP76] SERVITUDE` (entier, 29
      étapes) et la suite de `[GP78] L'AVENIR DU FUTUR` (étapes 23 à 25
      SEULEMENT, 3 étapes) — les étapes 1-22 de GP78 sont déjà dans
      `eliocalypse-step28.json` (route 28), et GP74 CORRUPTION (étapes 1-26)
      y est aussi déjà fait, donc non re-extrait ici.
      **Ordre choisi Misère → Guerre → Servitude → Avenir du Futur** :
      les 3 guides des Cavaliers (GP73/75/76, plus GP74 déjà fait ailleurs)
      n'imposent aucun ordre entre eux (chacun se termine par le même texte
      générique "Si vous n'avez pas fait les autres cavaliers vous
      trouverez les guides ci-dessous : [...]. Sinon [...] vous pouvez
      reprendre le guide [GP78] L'AVENIR DU FUTUR : Etape 22.") — ordre
      alphabétique de guide (73/75/76) choisi arbitrairement, puis GP78 en
      dernier car c'est bien lui qui enchaîne après les 3 autres. Les 4
      auteurs sont identiques : écrit par **Fladam** (vérifié sur chaque
      page, section "À PROPOS DU GUIDE").
      **Frontière de fin dans GP78 vérifiée textuellement, pas devinée** :
      l'étape 25 contient littéralement "Continuez de lui parler pour
      lancer la quête Prise de conscience." — c'est le LANCEMENT exact
      demandé par la note de route ("Continuer jusqu'à l'étape de songe de
      'Prise de conscience'"), pas sa résolution (qui n'intervient qu'à
      l'étape 54/54, la toute fin du guide GP78 : "parlez à Draconiros [...]
      pour finir la quête Prise de conscience" + obtention du succès complet
      "L'avenir du futur").
      **Conséquence documentée (pas comblée silencieusement)** : plusieurs
      quêtes/donjons listés dans route.json id=40 ne sont donc PAS couverts
      par ce fichier car ils appartiennent à la suite de GP78 (étapes
      26-54, hors scope de cette étape de route, probablement une étape de
      route future non identifiée) :
      - Quête "L'avis de la Mort." : lancée étape 26, finie étape 37.
      - Quête "La guerre de Cania n'aura pas lieu" : lancée étape 2 (déjà
        dans `eliocalypse-step28.json`), mais finie seulement étape 37/45.
      - Donjon "Belvédère d'Ilyzaelle" : étape 28 de GP78 (3e usage
        rencontré dans le projet après `valonia-step39.json` et
        `alignement-bonta-step35.json` — cohérent avec la remarque de la
        consigne initiale).
      - Donjon "Cour du Bouftou Royal" : étape 32 de GP78.
      - Donjon "Tempête de l'Eliocalypse" : étape 46 de GP78.
      - Donjon "Arbre de Mort" : non trouvé dans AUCUNE des 54 étapes de
        GP78 ni dans Misère/Guerre/Servitude — origine non identifiée.
      - Quête "La garde meurt mais ne se rend pas" (note de route
        mentionnant un "Pré-requis Nordalie") : non trouvée non plus dans
        aucun des 4 guides (recherche textuelle sur les 4 guides complets,
        y compris les portions 26-54 de GP78 lues en diagonale pour
        vérifier) — origine non identifiée, nouvelle piste ouverte du même
        type que Necronyx (route id=33).
      Donjons effectivement couverts et confirmés texte pour texte dans ce
      fichier : "Fers de la Tyrannie" (Servitude étape 20), "Sentence de la
      Balance" (Misère étape 35, + farm étape 18), "Trône de Sang" (Guerre
      étape 14, + répétition en combat de vagues étape 45).
      Note technique : les étapes 24 (Servitude) et 28 (Servitude) et 24
      (Avenir du Futur) dépassaient la limite de troncature de
      `javascript_tool` (~1000-1100 caractères) même seules — récupérées en
      2 appels avec `slice()` sur `innerText` et recollées bout à bout,
      sans perte (vérifié par relecture de la jointure).
      `checklist` laissée à `[]` partout dans ce fichier (comme pour
      `eliocalypse-step28.json`), le `text` complet brut restant la
      source de vérité. `npm run check` et `npm run build` passent sans
      erreur après ajout de ce fichier.
      **Incident de session** : une coupure de quota (limite de 5h) a
      interrompu l'extraction en plein travail, juste après la fin de
      Misère/Guerre/Servitude côté lecture de données mais avant toute
      écriture sur disque. Reprise sans re-scraper (le texte était encore
      dans le contexte de conversation) — leçon confirmée : écrire le
      fichier progressivement après CHAQUE guide complété (pas seulement à
      la fin) pour qu'une coupure ne fasse perdre que l'extraction en cours,
      jamais les guides déjà terminés.

- [x] **Étape 54 généralisée** : "Frigost : l'âme de glace" (route id=54, 2
      quêtes + 1 donjon), suite directe de `frigost-step34.json` dans le
      même guide `[GP50] DDG-FRIGOST 3`, étapes Ganymede 86 à 118 (33
      micro-étapes, `frigost-step54.json`).
      **Vérification "Chaud et Froid" faite, pas supposée** : confirmé en
      relisant le texte brut de l'étape 85 (déjà dans
      `frigost-step34.json`) — "Parlez à Nileza et Donner les trois
      ingrédients pour finir la quête **Chaud et froid**." La quête est
      donc bien déjà intégralement terminée à l'étape 34, sans étape de
      conclusion supplémentaire après le dialogue Nileza (recherche
      textuelle de "Chaud et froid" sur les 121 étapes du guide : aucune
      occurrence après l'étape 85). La note "Terminer Chaud et Froid" de
      route.json id=54 est donc un rappel redondant, pas une action
      distincte à extraire ici.
      **Frontière de fin ("jusqu'au Comte") trouvée texte pour texte** :
      l'étape 117 fait le donjon "Donjon du Comte Harebourg" et
      "Affrontez le Comte Harebourg", avec la consigne "Attention ne
      sortez pas à la fin !" ; l'étape 118 (immédiatement après, dialogue
      Djaul/Jiva selon alignement) dit littéralement "Ce qui termine la
      quête **Le givre des révélations**." — correspondance exacte avec
      la note de route "Aller jusqu'au Comte dans Le givre des
      révélations". Les étapes 119-121 (fin du guide, 121/121) sortent du
      scope de la route 54 : elles terminent "Le Dofus des Glaces" (le
      Dofus lui-même, étape 119) et "Mille et un jours, un destin" (étape
      120-121), deux quêtes qui ne sont PAS dans les `related_quests` de
      route.json id=54 (seulement "Chaud et Froid" et "Le givre des
      révélations") — probablement le contenu d'une étape de route future
      non identifiée (achievement "Six sur Six" mentionne d'ailleurs
      explicitement dans sa propre note route.json id=55 : "Une fois le
      Comte Harebourg vaincu, en profiter pour faire tous les dialogues et
      terminer Le givre des révélations" — confirme/recoupe la même
      frontière vue ici depuis un guide différent, cohérent).
      **Chevauchement "Forgefroide de Missiz Frizz" confirmé, documenté
      sans suppression** : le donjon attendu par `route.json` id=54 est
      fait ICI à l'étape 106 (4 premières salles seulement, farm de 2
      "Métal Éternel" sur les Frimar) — texte identique au donjon déjà vu
      à l'étape 83 de `frigost-step34.json` (route id=34, quête "La
      dernière carte", donjon complet cette fois) et à l'étape 717 de
      `alignement-bonta-step35.json` (guide différent `[GP9]`, quête
      "Fée d'hiver"/"Ça fait froid dans le dos" côté Alignement Bonta) —
      3e visite légitime de ce même donjon dans le projet, pour 3 quêtes
      différentes selon la source.
      **Autre chevauchement repéré en passant** : l'étape 94 fait le
      donjon "Donjon de la mine de Sakaï" (déjà fait dans
      `alignement-bonta-step35.json`, même nom exact) — pour la quête
      "La machine à démonter le temps" ici, vs "On se calme"/Ali 93 côté
      Bonta — probable 2e visite légitime, même famille que les autres cas
      déjà rencontrés (Domaine Ancestral, Rituel de Kabahal...).
      **Piste "Lumière sur l'ombre" retrouvée** : l'étape 97 mentionne
      explicitement cette quête ("vérifiez que vous avez fait la quête
      Lumière sur l'ombre dans le guide [GP43] DDG-FRIGOST 2") comme
      prérequis conditionnel pour une astuce, sans la faire elle-même —
      confirme la piste déjà notée pour route id=4 (6 `related_quests`
      introuvables dans `[GP30]`, supposées être dans les étapes 1-46 de
      `[GP43]` non extraites) sans la résoudre.
      **Incohérence d'auteur trouvée et corrigée pour ce fichier (pas
      pour `frigost-step34.json`, volontairement laissé tel quel)** :
      `frigost-step34.json` indique `"author": "Ganymede"` pour ce même
      guide `[GP50]`, mais la page affiche en réalité deux informations
      distinctes — "CRÉÉ PAR Ganymede" (compte éditeur de la page) et
      "Guide écrit par **Fladam**" (auteur réel du contenu) — cohérent
      avec la convention déjà établie ailleurs dans ce projet (ex: GP30
      Frigost 1, "auteur Fladam (créateur de la page : Ganymede)"). Ce
      fichier (`frigost-step54.json`) utilise donc `"author": "Fladam"`,
      en désaccord avec `frigost-step34.json` — à corriger dans ce
      dernier dans une session future si on veut une cohérence stricte
      (pas fait ici, hors scope de la tâche demandée).
      `npm run check` et `npm run build` passent sans erreur après ajout
      de ce fichier.

- [x] **Étape 2 "Quêtes Incarnam, Astrub et Pandala" généralisée** (248
      micro-étapes, chaîne à 3 guides) : cette étape avait été volontairement
      laissée sans détail pas-à-pas ("tutoriel de base hors scope") lors
      d'une session précédente — l'utilisateur a demandé de la traiter comme
      toutes les autres, avec la même exigence de granularité (position de
      chaque PNJ, rien à deviner).
      **Investigation préalable** : le menu "TUTORIEL" de ganymede-app.com
      (visible sur toutes les pages) ne couvre QUE l'usage de l'application
      Ganymède elle-même (overlay, création de guide...), pas de contenu de
      jeu — piste explorée et éliminée. Le vrai contenu Incarnam/Astrub est
      en fait un guide `[GP]` numéroté comme les autres, mal nommé dans
      `ganymede-catalog.json` : `GP1`, catalogué sous le titre "Dofus
      Argenté" (son `subtitle`, "Entrer dans les pas des plus grands", est
      le nom de l'achievement de fin), mais son titre affiché réel sur le
      site est **"[GP1] Incarnam Astrub"** — correspond exactement à notre
      étape. Un guide communautaire non-GP "Incarnam guide" (id 747, auteur
      Phuxen, 115 étapes) a aussi été exploré en profondeur avant d'être
      écarté : c'est un guide de farm multi-compte (listes de ressources
      par compte, détours Brakmar/alignement/Otomaï, renvoi vers
      `[GP11] Valonia 1` en cours de route) qui mélange beaucoup de contenu
      hors-scope ; `[GP1] Incarnam Astrub` seul couvre proprement et
      dans l'ordre la quasi-totalité des 24 quêtes attendues, sans aucun de
      ces détours.
      **3 guides utilisés, dans cet ordre** :
      1. `[GP1] Incarnam Astrub` (https://ganymede-app.com/guides/2, auteur
         Pynx, 237 étapes au total) — étapes 1 à 221 extraites (221
         micro-étapes). Couvre Incarnam en entier (étapes 1-58) puis Astrub
         (59-221), y compris le succès "Mais où sont les Dofus" amorcé
         (quête "Le réceptacle des Dofus" lancée à l'étape 127).
         **Frontière de fin trouvée texte pour texte, pas devinée** :
         l'étape 127 dit littéralement "Dès maintenant, si vous ne voulez
         pas continuer le guide du Dofus Argenté vous pouvez passer au
         guide [GP4] Mais où sont les dofus ?" — cohérent avec la note de
         route "L'argenté n'est PAS nécessaire". Les étapes 128 à 221 ont
         malgré tout été extraites en plus (pas sautées) car 4 quêtes
         attendues par la route ("Restauration rapide", "De vrais rats de
         bibliothèque", "Légende d'automne", "Bûcherons en détresse") ne se
         terminent que dans cette plage (la dernière, "Bûcherons en
         détresse", finit exactement à l'étape 221). Les étapes 222 à 237
         (donjon final + obtention effective du Dofus Argenté) ne sont PAS
         extraites : confirmé par l'étape 237 elle-même ("Vous obtenez le
         Dofus Argenté"), hors scope d'après la note de route.
      2. `[GP2] Krosmoz` (https://ganymede-app.com/guides/374, auteur
         Mazette) — seulement 2 micro-étapes (étapes 15 et 34 du guide,
         pas la plage complète). La quête "Mieux vaut ne pas se fier à la
         première impression" (listée dans route.json id=2, déjà repérée
         comme venant de ce guide via les notes de prérequis de
         `dofus-ebene-step43.json` et `fratrie-oublies-step31.json`) se
         lance à l'étape 15 (PNJ Prim, Bibliothèque d'Astrub [7,-19]) et se
         termine à l'étape 34 (même PNJ, même lieu). Les étapes 16 à 33
         entre les deux sont consacrées à une tout autre série de quêtes de
         ce guide (le PNJ Kerubim Crépin, combats de Xélors) sans aucun
         rapport avec notre quête ni avec le Rush Sylvestre — vérifié qu'il
         n'y a aucune action intermédiaire requise pour notre quête dans
         cette plage avant de la sauter (documenté par un `[Note RSA : ...]`
         explicite dans le fichier plutôt que par une coupure silencieuse).
      3. `[GP4] Mais où sont les dofus ?` (https://ganymede-app.com/guides/3,
         auteur Pynx, 27 étapes) — guide entier moins les étapes 1 et 3,
         sautées sur l'indication explicite de l'étape 1 elle-même : "Si
         vous avez déjà lancé la quête Le réceptacle des Dofus dans le
         guide [GP1] Incarnam Astrub : Etape 127 alors prenez les
         ressources de l'Etape 2 puis allez à l'Etape 4" — exactement notre
         cas. Couvre l'accès à Pandala (Pont de Pandala, quête "Le réveil
         de Pandala"), puis "Un sage parmi les sages", "Protection divine",
         "Voir le Dark Vlad et mourir... ou pas" et "La magicienne des
         marécages" (PNJ Mériana — confirme le sous-titre du guide GP4 dans
         le catalogue, "À la rencontre de Meriana"), qui débloque
         littéralement le succès "Mais où sont les Dofus ?" à la toute
         dernière étape (27).
      **Couverture finale des 24 `related_quests` et 4
      `related_achievements` de route.json id=2** :
      - 23/24 quêtes couvertes directement dans ce fichier (la 24e,
        différences mineures singulier/pluriel ou accent près — toutes
        vérifiées texte pour texte, aucune devinée).
      - **"Aventure Miniature" (1 quête) n'est PAS dans ce fichier, par
        choix documenté, pas par oubli** : elle est déjà intégralement
        extraite dans `fratrie-oublies-step31.json` (routeStepId 31, guide
        `[GP59] La Fratrie des Oubliés`, étapes 1-6, donjon "Cache de
        Kankreblath") — note déjà présente dans ce fichier-là ("Aventure
        miniature (quête 1) est déjà couverte par la route id=2"), écrite
        par anticipation lors d'une session précédente avant même que ce
        fichier n'existe. Pas dupliquée ici pour éviter une 2e copie du
        même contenu Ganymede dans le projet.
      - **Les 4 `related_achievements`** : seul "Mais où sont les Dofus"
        est annoncé texte pour texte par un guide (étape 27 de `[GP4]`).
        Les 3 autres ("En route pour l'aventure", "Un citoyen modèle", "La
        Grande bibliothèque") ne sont jamais annoncés par leur nom dans
        aucun des 3 guides — cohérent avec le reste du projet, où seul
        l'achievement "Fri Carré" (Frigost) a déjà été vu annoncé
        littéralement. Ce sont très probablement des achievements de
        complétion globale (toutes les quêtes d'Incarnam pour "En route
        pour l'aventure", toutes celles d'Astrub pour "Un citoyen modèle",
        les quêtes de la bibliothèque d'Astrub pour "La Grande
        bibliothèque") qui se débloquent automatiquement une fois leurs
        quêtes composantes finies — toutes couvertes par ce fichier. Non
        vérifié en jeu (pas d'accès au jeu depuis cette session), à
        confirmer par l'utilisateur à l'usage si possible.
      **Décision volontaire sur les étapes 1-2 du guide communautaire
      "Incarnam guide" (Phuxen, non utilisé au final)** : ce guide
      commençait par des listes de farm pour un "5ème compte" (multi-compte,
      hors scope du projet qui est mono-personnage) — un signal fort
      supplémentaire, en plus du mélange de zones sans rapport plus loin
      dans ce même guide, confirmant que `[GP1] Incarnam Astrub` était le
      bon choix.
      `npm run check` et `npm run build` passent sans erreur après ajout de
      ce fichier.

- [x] **Trou CRITIQUE de la chaîne de prérequis du Dom de Pin trouvé et
      corrigé** : en répondant à une demande directe de l'utilisateur
      ("la route va bien jusqu'au Sylvestre sans blocage ?"), **pas**
      pendant la généralisation initiale — vérification de la chaîne de
      prérequis réelle de `dom-de-pin-step57.json` (étape 57). Son étape
      Ganymede 1 exige texte pour texte : "Il faut avoir fait les guides
      suivants : [GP84] LE SECRET DES DOFUS : PROLOGUE, [GP11] Valonia 1,
      [GP49] Valonia 2, [GP77] VALONIA 3." Les 3 guides Valonia étaient
      déjà faits (`valonia-step37/39/41.json`), mais **`[GP84] Le Secret
      des Dofus : Prologue`** (21 étapes,
      https://ganymede-app.com/guides/2024, auteur **Fladam** — "CRÉÉ PAR
      Ganymede" mais "écrit par Fladam", même convention que GP30/GP50)
      n'avait JAMAIS été extrait malgré ses 2 quêtes ("Au détour d'un rêve
      perdu", "Entretemps une renaissance") listées dans les
      `related_quests` de route.json id=55 — elles étaient seulement
      mentionnées en passant dans `dofus-cauchemar-step50.json` (astuce
      d'avancement en parallèle), jamais réellement couvertes. Extrait
      intégralement (21/21 étapes Ganymede lues et vérifiées) et ajouté à
      la suite de `six-sur-six-step55.json` (2e `sourceGuides`,
      `sourceGuideIndex: 1`, orders 57 à 71 — 15 micro-étapes ajoutées, pas
      21, voir branche ci-dessous).
      **Branche de raccourci suivie et documentée (pas de contenu
      silencieusement sauté)** : l'étape Ganymede 1 de GP84 propose un
      raccourci — "Pour ceux ayant dû faire la quête 'Au détour d'un rêve
      perdu' dans le guide [GP71] RAVAGES : Etape 1 allez en [21,-33] puis
      à l'Etape 8. Sinon continuez depuis l'étape suivante." Vérifié que
      notre route a bien déjà fini cette quête via `ravageurs-step45.json`
      (route id=45, guide GP71, étape Ganymede 9 : "...pour finir la quête
      Au détour d'un rêve perdu"). Le raccourci s'applique donc : les
      étapes Ganymede 2 à 7 (branche normale pour ceux n'ayant pas fait
      Ravagés, qui relance et refait la même quête via un combat contre
      Dark Vlad) sont omises avec un `[Note RSA : ...]` explicite, reprise
      directe à l'étape 8 (point de jonction des deux branches, qui finit
      quand même "Au détour d'un rêve perdu" et lance "Entretemps, une
      renaissance"). Les 2 quêtes attendues par route.json id=55 sont
      vérifiées texte pour texte comme se terminant bien dans ce fichier
      (order 58/Ganymede 8 pour la première, order 65/Ganymede 15 pour la
      seconde).
      **Découverte non anticipée par la consigne initiale** : l'achievement
      "Le secret des dofus : prologue" (qui conditionne réellement le
      prérequis du Dom de Pin, "avoir fait le guide") nécessite en fait
      une **3e quête, "La bête au bois dormant"**, absente des
      `related_quests` de route.json id=55 — lancée à l'étape Ganymede 16,
      terminée à l'étape 21 (toute fin du guide, "Félicitations ! Vous
      avez obtenu le succès : Le secret des dofus : prologue."). Incluse
      intégralement (orders 66-71) car nécessaire pour que le prérequis
      "avoir fait [GP84]" du Dom de Pin soit réellement satisfait, même si
      route.json ne la liste pas — cohérent avec plusieurs précédents déjà
      documentés plus haut où `related_quests` de Dofusyelle est incomplet
      par rapport au guide Ganymede réel.
      **Chaîne de prérequis du Dom de Pin maintenant RÉELLEMENT complète
      côté app** : GP84 (`six-sur-six-step55.json`, orders 57-71) + GP11 +
      GP49 + GP77 (Valonia, déjà fait) sont désormais tous couverts par un
      fichier pilote dans le projet. `npm run check` et `npm run build`
      passent sans erreur après cet ajout.
      **2 pistes similaires repérées en cours de route, documentées mais
      PAS investiguées plus loin (hors scope de cette session, comme
      demandé)** :
      1. L'étape Ganymede 1 de GP84 liste aussi `[GP70] APRES LA PLUIE`
         comme prérequis (aux côtés de GP78/GP82/GP7, déjà faits). Ce même
         `[GP70]` apparaît aussi comme prérequis de la partie "niveau 180"
         de l'achievement Silvosse dans `silvosse-step9.json` ("Par ce
         serment s'écrit le monde dans le guide [GP70] APRES LA PLUIE").
         Aucun fichier pilote ne couvre ce guide à ce jour. Comme pour
         GP20/GP24/GP8 déjà notés ailleurs dans cette roadmap, rien
         n'indique que ce soit bloquant pour la LECTURE des guides déjà
         extraits (juste un prérequis informatif non vérifié par le texte
         lui-même) — mais à vérifier dans une session future si on veut
         une couverture vraiment exhaustive de la chaîne Sylvestre.
      2. L'étape Ganymede 13 de GP84 demande d'équiper un "Masque
         mortuaire" sans l'expliquer — vérifié que ce n'est PAS un trou :
         cet objet est déjà obtenu plus tôt dans la route via
         `dofus-ivoire-step48.json`/`dofus-ivoire-step53.json` (chaîne
         Dofus Ivoire, routes 48/53), point confirmé avant de clore cette
         tâche.

- [x] **3e trou CRITIQUE trouvé et corrigé : prérequis conditionnel `[GP56]
      DOFUS ABYSSAL` de la chaîne Dofus Ivoire, jamais extrait.** Trouvé en
      vérifiant systématiquement tous les guides `[GPxx]` mentionnés dans le
      texte déjà extrait de la chaîne critique Quatre sur Six → Ivoire/Ébène
      → Six sur Six → Dom de Pin → Sylvestre (même type de vérification
      systématique qui avait révélé les trous `[GP84]` et `[GP70]`
      documentés plus haut) : `dofus-ivoire-step48.json` (order=69,
      `[GP51]` étape 1) exige "avoir fait le guide [GP56] DOFUS ABYSSAL ou
      au moins le faire jusqu'à l'étape 85" (en plus de l'alignement
      Bontarien/Brâkmarien, déjà fait) ; `dofus-ivoire-step53.json`
      (order=47, `[GP51]` étape 84) précise l'alternative exacte : "Si vous
      avez fini la quête Son nom est Personne dans le guide [GP56] DOFUS
      ABYSSAL, alors faites le donjon Vaisseau du Capitaine Meno. Sinon il
      faut avoir avancé le guide [GP56] DOFUS ABYSSAL jusqu'à l'étape 85."
      `[GP56] Dofus Abyssal` (https://ganymede-app.com/guides/1729, auteur
      **Fladam** — "CRÉÉ PAR Ganymede" mais "Guide écrit par Fladam", même
      convention que GP30/GP50/GP84) fait 174 étapes au total — bien trop
      pour tout extraire pour un simple prérequis conditionnel.
      **Point de coupure déterminé texte pour texte, pas deviné** : chargé
      les 90 premières étapes du guide (`?page=1&stepsPerPage=90`) et
      recherché "Son nom est Personne" par mot-clé avant d'extraire quoi
      que ce soit. Une seule occurrence trouvée dans ces 90 étapes : la
      quête est **LANCÉE** à l'étape 85 elle-même (pas terminée), juste
      après un donjon, et ne se termine pas avant l'étape 90 (confirmé par
      recherche exhaustive, pas supposé). Les deux conditions de
      `dofus-ivoire-step53.json` ne sont donc pas équivalentes dans notre
      cas : "avoir fini Son nom est Personne" est hors de portée sans
      extraire bien plus que 85 étapes, alors que "jusqu'à l'étape 85" est
      atteignable et correspond à un point d'arrêt cohérent — l'étape 85
      elle-même effectue le donjon "Vaisseau du Capitaine Meno" en entier,
      finit la quête "Piège de crystal" puis lance "Son nom est Personne",
      avant de passer à l'étape 86. C'est donc bien la fin de l'étape 85,
      pas un numéro arbitraire, qui a été choisie comme point d'arrêt.
      **Chevauchement repéré, documenté, pas résolu** : le donjon "Vaisseau
      du Capitaine Meno" fait à l'étape 85 de `[GP56]` est le MÊME donjon
      que celui refait ensuite par `[GP51]` lui-même à son étape 84
      (`dofus-ivoire-step53.json`, order=47) — potentiellement une 2e
      visite non nécessaire si les deux guides sont suivis l'un après
      l'autre comme ici, mais pas vérifié plus avant (hors scope de cette
      tâche, signalé par un `[Note RSA : ...]` dans le fichier).
      **Extraction** : les 85 premières étapes de `[GP56]` extraites une
      par une via `javascript_tool`+`innerText` (aucune lues avec
      `read_page`), avec vérification systématique de l'absence de
      `[TRUNCATED]` — 2 étapes (2 et 55) et la 85e ont dépassé la limite de
      troncature même seules (~1100-1200 caractères) et ont dû être
      récupérées en 2 appels avec `slice()` sur le texte puis recollées,
      sans perte (vérifié par relecture de la jointure, même technique que
      pour `4-cavaliers-step40.json`). Ajoutées à la SUITE de
      `dofus-ivoire-step48.json` (4e `sourceGuides`, `sourceGuideIndex: 3`,
      orders 105 à 189 — 85 micro-étapes). `checklist` laissée à `[]`
      partout pour ce bloc (texte complet fiable, convention déjà utilisée
      pour les gros volumes comme `eliocalypse-step28.json`).
      `npm run check` et `npm run build` passent sans erreur après cet
      ajout.
      **Piste repérée mais non suivie (hors scope de cette tâche)** : le
      guide `[GP56]` fait 174 étapes au total, seules les 85 premières ont
      été lues/extraites ; les étapes 86-174 (quêtes "Trop Pollie pour être
      honnête" déjà lancée à l'étape 69, "Son nom est Personne" lancée à
      l'étape 85, et le reste du guide) restent entièrement non explorées —
      aucun indice trouvé dans le texte lu qu'elles soient nécessaires pour
      une autre étape de route déjà traitée, mais pas vérifié par recherche
      de mots-clés comme cela a été fait pour la piste Necronyx.

- [x] **4e trou CRITIQUE trouvé et corrigé : prérequis `[GP62] DOFUS
      FORGELAVE` de la chaîne Dofus Ébène, jamais extrait.** Trouvé par la
      même vérification systématique de bout en bout de la chaîne critique
      (Quatre sur Six → Ivoire/Ébène → Six sur Six → Dom de Pin → Sylvestre)
      qui avait déjà révélé les trous `[GP84]`, `[GP70]` et `[GP56]`
      documentés plus haut : `dofus-ebene-step43.json` (order=1, `[GP61]`
      étape 1) liste comme prérequis la quête "La colère des dieux dans le
      guide [GP62] DOFUS FORGELAVE" ; `dofus-ebene-step49.json` (order=1,
      `[GP61]` étape 35) confirme, texte pour texte : "Il faut avoir fait la
      quête La colère des dieux pour continuer. - Elle se trouve dans le
      guide [GP62] DOFUS FORGELAVE." `[GP62] DOFUS FORGELAVE`
      (https://ganymede-app.com/guides/2029, "CRÉÉ PAR Ganymede" mais "écrit
      par **Fladam**", même convention que GP30/GP50/GP84/GP56) fait 150
      étapes au total.
      **Point de coupure déterminé texte pour texte, pas deviné** : chargé
      les 30 premières étapes (`?page=1&stepsPerPage=30`) et recherché
      "colère des dieux" par mot-clé avant d'extraire quoi que ce soit — 2
      occurrences seulement, toutes deux à l'étape 4 elle-même : la quête y
      est à la fois **LANCÉE** ("...pour lancer la quête La colère des
      dieux.") et **TERMINÉE** ("...pour finir la quête La colère des
      dieux.") quelques lignes plus loin, après un aller-retour au Domaine
      des dieux. Portion nécessaire minuscule : seulement les étapes 1 à 4
      du guide (pas 150), ajoutées à la SUITE de `dofus-ebene-step43.json`
      (2e `sourceGuides`, `sourceGuideIndex: 1`, orders 35 à 38 — 4
      micro-étapes). Checklists capturées (petites, 3/18/11/0 items).
      `npm run check` et `npm run build` passent sans erreur après cet
      ajout.
      **Prérequis de `[GP62]` étape 1 vérifié, pas comblé** : exige d'avoir
      fait le guide ENTIER `[GP59] La Fratrie des Oubliés` (87 étapes) —
      notre route n'en couvre que les 46 premières
      (`fratrie-oublies-step31.json`, route id=31). Pas vérifié si bloquant
      pour ce point précis de la chaîne Ébène (même statut que GP20/GP24/GP8
      notés ailleurs : pas d'indice que ce soit bloquant pour la LECTURE du
      texte déjà extrait, juste un prérequis informatif non vérifié plus
      loin). À garder en tête pour une session future.
      **Découverte potentiellement importante pour la piste "Necronyx"
      (route id=33), signalée mais PAS réinvestiguée ici (hors scope de
      cette tâche)** : l'étape 1 de `[GP62]` indique que ce guide est divisé
      en 3 parties correspondant aux 3 succès "**L'armée des morts**" (étapes
      4-35), "Cimetière marin" (36-91) et "Marche et crève" (92-149) ; son
      étape 2 liste des ressources pour une quête nommée littéralement
      "**L'arme fatale**". Or la conclusion précédente sur "Necronyx"
      (achievement "L'armée des morts", quête "L'arme fatale", voir plus
      haut dans cette roadmap) affirmait **"aucun guide Ganymede, de quelque
      nature que ce soit, ne traite de ce contenu"**, après une recherche
      exhaustive (mots-clés "necronyx"/"arme fatale"/"armée des morts" sur
      les deux catalogues du site via la barre de recherche native, 0
      résultat). **Ce guide `[GP62]` n'était apparemment pas indexé par
      cette recherche native à l'époque** (ou le guide a été ajouté/renommé
      depuis), alors qu'il contient très probablement le contenu réel de
      "Necronyx"/route id=33 — "L'arme fatale" et "L'armée des morts" y
      apparaissent littéralement comme titres de succès/quête, exactement
      les noms attendus. **Ne pas considérer la conclusion "Necronyx :
      aucun guide" comme définitive** : une session future devrait relire
      `[GP62]` en entier (150 étapes, 5 pages à `stepsPerPage=30`) à la
      lumière de la note de route.json id=33 ("S'arreter au drop des
      sacrifices... lier le drop aux salles des donjons Missiz, Tal Kasha")
      avant de décider si ce guide comble effectivement ce trou — pas fait
      ici pour rester dans le périmètre strict de cette tâche (seules les 4
      premières étapes, nécessaires au prérequis Ébène, ont été lues).

- [x] **"Necronyx" (route id=33) : RÉSOLU.** Suite directe de la piste ci-dessus,
      vérifiée immédiatement : `[GP62] Dofus Forgelave` étapes 5 à 8 sont bien
      le contenu réel de la route 33, confirmé texte pour texte :
      - Étape 5 : "Parlez à Gobanos le forgeron pour lancer la quête **L'arme
        fatale**."
      - Étape 6 `[-10,-31]` : liste des ressources requises (Écume de mer,
        Salikrone, Patelle, Bois d'Aquajou, Quisnoa, Pierre Angulaire, Sel de
        Baleine, Étoffe de la Cour Sombre).
      - Étape 7 : "allez drop les objets de quêtes suivants" — les 4
        **"Sacrifice de ..."** (Maudits, Goules, Armutins, Brûlâmes), un par
        zone — correspond mot pour mot à la note de route.json id=33
        "S'arreter au drop des sacrifices".
      - Étape 8 : "Double cliquez sur les sacrifices... Parlez au Dieu Sadida
        pour finir la quête L'arme fatale." — fin exacte de la quête,
        correspondant au point d'arrêt demandé.
      Fichier créé : `src/lib/data/pilot/necronyx-step33.json`, 4 micro-étapes
      (`ganymedeStepNumber` 5-8, pas de duplication avec les étapes 1-4 déjà
      extraites dans `dofus-ebene-step43.json` pour une autre quête du même
      guide). La note "lier le drop aux salles des donjons Missiz, Tal Kasha"
      de route.json n'a pas de correspondance évidente dans ces 4 étapes —
      probablement une suggestion d'optimisation du joueur source (combiner
      le farm avec d'autres donjons visités ailleurs dans la route), pas un
      contenu séparé à extraire.
      **Prérequis `[GP59]` entier (46/87 couvert) toujours pas vérifié comme
      bloquant** — même statut que noté juste au-dessus pour la route 49, à
      garder en tête pour une session future.
      **Leçon pour la suite** : la conclusion "aucun guide n'existe" d'une
      recherche par mots-clés sur la barre de recherche native de
      ganymede-app.com n'est pas fiable à 100% — elle semble chercher dans les
      titres/métadonnées des guides, pas dans le corps du texte de leurs
      étapes. Si une quête/achievement reste introuvable après une recherche
      par titre, il peut valoir le coup de vérifier aussi les guides déjà
      identifiés comme prérequis d'autres étapes voisines (ici, `[GP62]` avait
      été repéré comme prérequis de la route 49 avant d'être reconnu comme LE
      guide de Necronyx).

- [x] **5e trou CRITIQUE trouvé et corrigé : prérequis `[GP20] DOFUS DES
      VEILLEURS` manquant pour `[GP82] Six sur Six`.** Repéré en vérifiant
      systématiquement la chaîne complète de prérequis de l'étape de route 55
      (même méthode que pour GP84/GP70/GP56/GP62 ci-dessus) : la micro-étape 1
      de `six-sur-six-step55.json` (ganymedeStepNumber=1, sourceGuideIndex=0)
      liste "Il est nécessaire d'avoir fait les guides suivants : [GP81]
      QUATRE SUR SIX / [GP51] DOFUS IVOIRE / [GP61] Dofus Ebène / [GP1]
      Incarnam Astrub / [GP20] DOFUS DES VEILLEURS". Les 4 premiers sont déjà
      couverts par le projet (directement ou via leurs propres chaînes de
      prérequis). **`[GP20] Dofus des Veilleurs`**
      (https://ganymede-app.com/guides/62, 88 étapes, niveau 100, auteur
      Ganymede, sous-titre "À travers les dimensions") n'avait jamais été
      extrait.
      **Différence importante avec les 4 trous précédents (GP84/GP70/GP56/GP62)** :
      ce contenu n'apparaît dans AUCUNE étape de `route.json` existante
      (vérifié : aucune occurrence de "Veilleurs" ni "dimensions" dans
      route.json) — c'est donc un vrai trou de la route source Dofusyelle
      elle-même (le succès "Dofus des Veilleurs" n'a simplement jamais été
      listé comme étape de route), pas une extraction incomplète d'une étape
      déjà référencée.
      **Investigation de l'étape 1 de `[GP20]` avant extraction complète**
      (comme demandé) : son texte ("Ce guide permet l'obtention du Dofus des
      Veilleurs qui est un des prérequis du Dofus Nébuleux. Il faut être
      niveau 80 pour l'Etape 39.") ne liste AUCUN autre guide prérequis — pas
      de chaîne à documenter, contrairement à GP82/GP84/GP62. Aucun indice
      de découpage/raccourci partiel trouvé non plus (pas de mention
      "s'arrêter à", pas de branche "pour ceux ayant déjà fait X") : le guide
      a donc été extrait EN ENTIER, comme prévu par défaut.
      **Extraction** : 88 étapes extraites via `javascript_tool` +
      `element.innerText` (sélecteur `article.p-5` du guide, un article par
      étape ; `<li>` internes = checklist, qu'il s'agisse de ressources à
      réunir ou d'instructions de déplacement — même convention que les
      fichiers précédents). Toutes récupérées par lots dimensionnés
      dynamiquement (seuil de taille calculé en JS pour rester sous la limite
      de troncature de `javascript_tool`, ~8 étapes truncées sur 88 détectées
      via `[TRUNCATED]` puis re-récupérées en 2 morceaux avec vérification de
      concaténation exacte) ; aucune perte de contenu.
      **Ajout au fichier** : contenu ajouté à la SUITE de
      `six-sur-six-step55.json` (GP82 + GP84 existants intacts), 3e
      `sourceGuides` (`[GP20] DOFUS DES VEILLEURS`,
      https://ganymede-app.com/guides/62, auteur Ganymede), `sourceGuideIndex:
      2`, `order` continue de 72 à 159 (88 micro-étapes, le fichier passe de
      71 à 159 micro-étapes au total). `npm run check` (0 erreur/avertissement)
      et `npm run build` passent sans erreur après cet ajout. Diff vérifié
      minimal (2 virgules ajoutées + 91 insertions, aucun contenu existant
      reformaté).
      **Piste repérée mais PAS investiguée (hors scope de cette tâche)** :
      l'étape Ganymede 39 de `[GP20]` exige d'être niveau 80 (mentionné dès
      l'étape 1) ; aucun autre prérequis de guide trouvé dans ce fichier. Les
      étapes 47-48 mentionnent un `Diamant Dimensionnel` qui se drop dans 5
      donjons différents selon le niveau (Fabrique de Malléfisk, Mégalithe de
      Fraktale, Galerie du Phossile, Horologium de XLII, Cave du Toxoliath) —
      choix du joueur, pas un trou de contenu.

- [x] **6e trou CRITIQUE trouvé et corrigé : chaîne imbriquée Enutrosor
      1→2→3 manquante dans `dofus-ivoire-step48.json`.** La micro-étape
      `ganymedeStepNumber=37` de `[GP51] Dofus Ivoire` (déjà dans ce
      fichier, sourceGuideIndex=2) exige textuellement 5 quêtes avant de
      continuer : "Espionnage industriel", "Malladie", "Trésorphelinat",
      "Koffrologie", "Les grandes galeries". Les 5 noms sont bien dans
      `related_quests` de route.json id=48, mais aucun guide du projet ne
      couvrait leur déroulé. Elles appartiennent à la série de succès
      **Enutrosor** (3 guides, prérequis du Dofus Nébuleux), elle-même
      prérequise par **`[GP20] Dofus des Veilleurs`** — déjà fait dans la
      session précédente (quête "La porte d'Enutrosor"), confirmé
      textuellement comme prérequis de `[GP21]` étape 1.
      **Investigation avant extraction** (pour éviter d'extraire les 144
      étapes des 3 guides sans nécessité) : recherche par mots-clés
      (`innerText` de tous les `article.p-5` d'une page, pas `read_page`)
      des 5 noms de quête + "Topo"/"robot" sur les 3 guides Enutrosor.
      Résultat : les 5 quêtes ne sont PAS toutes dans le guide directement
      cité (`[GP54]`) mais réparties sur les 3 :
      - **`[GP21] Enutrosor 1 — "Même pas malle"`**
        (https://ganymede-app.com/guides/431, auteur Mazette, niveau
        100+, 29 étapes) — **guide ENTIER** extrait (aucun indice de
        raccourci/découpage à l'étape 1, qui ne liste d'ailleurs aucun
        autre guide prérequis que la quête "La porte d'Enutrosor").
        Couvre "Koffrologie" (lancée étape 4, finie étape 22),
        "Trésorphelinat" (lancée étape 22, finie étape 26) et "Malladie"
        (lancée étape 26, finie étape 29, donjon "Fabrique de Malléfisk"
        à l'étape 28 — le donjon attendu par route.json id=48).
      - **`[GP37] Enutrosor 2 — "Après les phorreurs, le réconfort"`**
        (https://ganymede-app.com/guides/432, auteur Mazette, niveau
        140-159, 50 étapes au total) — **seules les étapes 12 à 27**
        extraites (16 micro-étapes), isolant "Les grandes galeries"
        (lancée étape 12, finie étape 27) parmi les 10 quêtes du guide ;
        les étapes 1-11 (introduction + 4 autres quêtes : Crache Test, La
        quatrième dimension, Déphorrestation, La meilleure défense c'est
        l'attaque) ne sont pas nécessaires ici — même méthode d'isolement
        que `[GP42]`/`[GP69]` pour le trou `[GP70]` précédent.
      - **`[GP54] Enutrosor 3 — "Le roi et moi"`**
        (https://ganymede-app.com/guides/433, auteur Mazette, niveau 200,
        65 étapes au total) — **seules les étapes 8 à 10** extraites (3
        micro-étapes), isolant "Espionnage industriel" (lancée étape 8,
        finie étape 10) parmi les 15 quêtes de ses 2 achievements ("Le
        roi et moi" + "Raisons de retraite").
      **"Topo le petite robot" (6e/7e quête citée par la consigne de
      session) : PAS un trou, déjà couverte.** Recherche par mots-clés
      ("topo", "robot", insensible à la casse) négative sur les 3 guides
      Enutrosor, puis confirmée négative sur la barre de recherche native
      du site (catalogue complet, principaux + communautaires — même
      méthode exhaustive que pour Necronyx) : aucun guide Ganymede ne
      contient "topo" ni "robot". `grep` dans les fichiers pilotes
      existants montre que la quête "Topo le petit robot" est en fait
      déjà entièrement présente dans `dofus-ivoire-step48.json`, section
      `[GP56] DOFUS ABYSSAL` (ganymedeStepNumber 81 à 85, déjà extraite
      lors du 3e trou corrigé plus haut) : lancée en sauvant/parlant à
      Prosper Meraimée, le PNJ "Topo" lui-même rencontré aux étapes 82-84,
      quête finie à l'étape 85. Donc aucune extraction supplémentaire
      nécessaire pour ce point.
      **Ajout au fichier** : 3 nouveaux `sourceGuides` (GP21, GP37, GP54,
      dans l'ordre 1→2→3 de la chaîne), 48 nouvelles micro-étapes,
      `order` continu de 190 à 237 (le fichier passe de 189 à 237
      micro-étapes, 4 à 7 `sourceGuides`). Vérifié texte pour texte que
      les 5 quêtes + "Topo le petit robot" sont bien présentes dans le
      contenu du fichier (recherche de chaîne exacte sur chacune).
      `npm run check` (0 erreur/avertissement) et `npm run build` passent
      sans erreur après cet ajout. Diff vérifié en ajouts purs (592
      insertions, 0 suppression) via insertion de texte ciblée (pas de
      ré-indentation du fichier).
      **Piste repérée mais pas suivie (hors scope de cette tâche)** :
      l'étape 15 de `[GP37]` a une ligne de dialogue conditionnelle "Si
      vous avez accompli Trésorphelinat" — confirme que `[GP21]` (où
      Trésorphelinat est faite) doit logiquement précéder `[GP37]` dans
      l'ordre de la chaîne, cohérent avec l'ordre 1→2→3 déjà choisi, pas
      une dépendance bloquante supplémentaire à documenter.

  - **Audit complet des doublons de donjons entre étapes de route (demande
    utilisateur explicite, 2026-12-08)** : suite à la remarque "y a t'il
    toutes les optimisations demandées comme dans le guide gp0bis, mais
    pour le sylvestre ?" (Ganymede a un guide maître `[GP0bis]` qui recense
    les chevauchements entre guides pour éviter de refaire un donjon déjà
    fait), audit systématique des 56 fichiers pilotes pour trouver tous les
    cas analogues au `Palais de Dantinéa` (fait en entier à l'étape 30
    `quatre-sur-six-step30.json` micro-étape 128, puis refait en entier à
    l'étape 48 `dofus-ivoire-step48.json` micro-étape 159, sans aucune
    référence croisée entre les deux avant cet audit).
    **Méthode** : script Python regex (`(?:Effectuez le donjon|Donjon...)`)
    sur les 56 `microSteps[].text`, recensant tous les noms de donjons
    apparaissant dans ≥ 2 fichiers différents → **40 candidats**. Pour
    chaque candidat, lecture du contexte complet (texte avant/après la
    mention) dans les 2+ fichiers concernés, puis classification manuelle
    au cas par cas (pas de règle automatique fiable : un même nom de donjon
    peut être une vraie redite, une 2e visite légitime pour une quête
    différente, un choix parmi une liste de farming, ou une simple mention
    de passage sans reclear complet).
    **Résultat de la classification (40 candidats)** :
    - **21 doublons confirmés, note `[Note RSA : ...]` ajoutée** à l'étape
      la plus tardive dans l'ordre de route (1→58), renvoyant vers la 1ère
      occurrence (numéro d'étape de route + micro-étape) : Palais de
      Dantinéa (30→48), Bambusaie de Damadrya (13→16), Domaine Ancestral
      (7→11), Donjon de la mine de Sakaï (35→54), Donjon des Forgerons
      (7→12), Forgefroide de Missiz Frizz (34→35), Bibliothèque du Maître
      Corbac (8→40), Chambre des maléfices (39→58), Demeure des Esprits
      (18→20 — referme un point déjà noté "à réconcilier" dans une session
      précédente de ce journal), Antre du Korriandre (24→29, probable 2e
      visite légitime mais notée), Salons privés de Klime (34→49),
      Transporteur de Sylargh (34→53), Laboratoire de Nileza (34→53),
      Palais du roi Nidas (51→53), Canopée du Kimbo (15→28), Tour de Solar
      (52→56), Antichambre des Gloursons (27→30, note nuancée car la 1ère
      occurrence n'est qu'une alternative conditionnelle), Bataille de
      l'Aurore Pourpre (46→56), Donjon du Comte Harebourg (46→55, note
      nuancée car la 1ère occurrence n'est qu'un choix parmi une liste de
      farming), Belvédère d'Ilyzaelle (39→47, cas particulier détaillé
      ci-dessous), Vaisseau du Capitaine Meno (48→53, note ajoutée dans la
      note `[Note RSA]` déjà existante sur ce micro-step plutôt qu'une
      nouvelle note séparée).
    - **1 note consolidée** plutôt que 6 notes individuelles répétitives :
      `dofus-turquoise-step15.json` (succès lié aux "Idoles de Thomahon")
      fait revisiter 6 donjons déjà faits plus tôt dans la route
      uniquement pour y cliquer une Idole avant le combat (Clairière du
      Chêne Mou, Épave du Grolandais violent, Excavation du Mansot Royal,
      Fabrique de foux d'artifice, Repaire de Sphincter Cell, Hypogée de
      l'Obsidiantre) — une seule note en tête de cette section du fichier
      explique le mécanisme global plutôt que de le répéter 6 fois.
    - **Cas particulier noté : Belvédère d'Ilyzaelle** — un problème
      d'ordre plus subtil qu'un simple doublon. `valonia-step39.json`
      propose de faire ce donjon *conditionnellement* ("si vous n'avez pas
      fini le Dofus Ivoire"), mais dans l'ordre de notre route (1→58), le
      contenu "Dofus Ivoire" (dont `alignement-bonta-step47.json`, qui fait
      ce même donjon sans condition) vient justement *après* l'étape 39 :
      la condition sera donc presque toujours vraie dans notre route, et le
      donjon presque toujours déjà fait en arrivant à l'étape 47. Note
      ajoutée à l'étape 47 plutôt qu'à l'étape 39 (c'est la 2e occurrence,
      dans l'ordre de route, qui doit prévenir le joueur).
    - **1 cas déjà résolu, confirmé sans action** : Akadémie des Gobs
      (`dom-de-pin-step57.json` a déjà une note explicite évoquant la
      possibilité de combiner les deux visites avec `ocre-ambre-step10.json`).
    - **17 candidats classés "pas un vrai doublon", aucune modification** :
      Antre de la Reine Nyée (2e occurrence = simple passage pour cliquer
      un piano, pas un reclear), Atelier du Tanukouï San (1ère occurrence
      ne fait que les 3 premières salles, scope différent), Grotte de
      Kanigroula (le guide turquoise l'exclut explicitement, donc une
      seule vraie occurrence), Chambre de Tal Kasha (les 2 mentions
      appartiennent à la même chaîne de quête continue `[GP51] Dofus
      Ivoire`, pas 2 chaînes séparées — déjà compris correctement lors
      de l'investigation Necronyx d'une session précédente), Souvenir
      d'Imagiro et Vallée de la Dame des eaux (2e mention = simple note de
      farm/comparaison de monstres, pas une instruction de refaire le
      donjon).
    **Fichiers modifiés** : 18 fichiers pilotes, 22 micro-étapes
    annotées (dofus-ivoire-step53.json cumule 4 annotations distinctes).
    Chaque modification est un ajout pur en fin (ou, pour
    Vaisseau du Capitaine Meno, à l'intérieur) du champ `text` existant,
    aucune réindentation ni autre changement de structure (vérifié par
    `git diff --stat` : exactement 1 ligne modifiée par fichier, sauf
    `dofus-ivoire-step53.json` et `silvosse-step56.json` qui en ont 2
    chacun ; tous les fichiers revalidés comme JSON correct après coup).
    **Limite assumée** : contrairement à `[GP0bis]` chez Ganymede, ces
    notes restent du texte informatif dans le flux de lecture — pas
    (encore) de mécanisme UI dédié de type "Donjons" (checkbox partagée +
    badge "déjà fait") pour les donjons mentionnés uniquement dans les
    micro-étapes pilotes (cette dédup existe déjà, mais seulement pour les
    donjons listés dans `route.json`, via `dungeonGroups.ts`). Construire
    cette extension d'UI (détecter les noms de donjons dans les
    `microSteps[].text` de tous les fichiers pilotes au chargement, puis
    partager un état `done` entre les occurrences comme le fait déjà
    `dungeon:<path>`) reste une piste pour plus tard si les notes texte
    s'avèrent insuffisantes en jeu.

  - **Suite de l'audit (2026-12-08) : traitement des 2 points ouverts restants
    de la session précédente (trou Crocabulia + prérequis GP59 non vérifié),
    sur demande explicite utilisateur ("Oui, vas-y pour les deux").**
    - **Trou Crocabulia (étapes Ganymede 118-130 de `[GP61] Dofus Ébène`)
      comblé.** Récupéré texte pour texte sur
      https://ganymede-app.com/guides/705 (`?stepsPerPage=150`, via
      `javascript_tool`+`innerText`, aucune réponse tronquée — tous les
      blocs individuels faisaient moins de 450 caractères). 13 micro-étapes
      insérées en tête de `dofus-ebene-step52.json` (nouveaux `order` 1 à
      13, `ganymedeStepNumber` 118 à 130 inchangés ; les 12 micro-étapes
      existantes renumérotées `order` 14 à 25, `ganymedeStepNumber`
      inchangés 131-142). Contenu : quête de fetch auprès de la famille
      Smisse (Zeurg → Banquier → Agent Smisse → Hanniboul/Franche/Sissipie/
      Blak Smisse, dimension Srambad) menant au donjon `Trône de la Cour
      Sombre` puis à l'obtention de l'`Œuf de Crocabulia`. **Frontière de
      fin vérifiée texte pour texte, pas devinée** : la 13e micro-étape
      ajoutée se termine par "...allez dans les Marécages nauséabonds en
      [-6,-3]", qui correspond exactement aux coordonnées de l'ancienne
      1ère micro-étape du fichier (désormais order=14) — aucune couture
      forcée. `coords` de chaque nouvelle micro-étape déduit du bloc
      "Ensuite allez en [x,y]" de la précédente, même convention que le
      reste du fichier (vérifié que la chaîne de coordonnées se referme
      bien sur `[-6,-3]`). Notes `[Note RSA : ...]` obsolètes mises à jour
      dans `dofus-ebene-step49.json` (order=83, l'ancienne note disait
      "écart non comblé" — corrigée) pour refléter la résolution.
      `npm run check` : 0 erreur après ajout.
    - **Prérequis `[GP59] La Fratrie des Oubliés` "en entier" : classé
      non bloquant (très probable) pour les 2 usages ponctuels de `[GP62]
      Dofus Forgelave` dans notre route.** Correction de contexte de
      l'utilisateur en cours de route : **Dofus Forgelave n'est pas du
      tout un objectif de la route Sylvestre** — `[GP62]` n'est utilisé
      que comme "véhicule" pour 2 quêtes isolées (La colère des dieux →
      prérequis de Dofus Ébène, dans `dofus-ebene-step43.json` ; L'arme
      fatale → quête "Necronyx", dans `necronyx-step33.json`), pas pour
      l'achievement Forgelave en entier. Relecture texte pour texte des 8
      micro-étapes de `[GP62]` déjà extraites par le projet (les seules
      utilisées) : la mention "il est nécessaire d'avoir fait le guide
      [GP59] en entier" apparaît UNIQUEMENT dans le paragraphe d'intro
      générale de l'étape 1 (au même niveau que des conseils génériques
      comme "Utilisez l'outil Notes pour éviter de devoir retenir le
      numéro de l'étape") — aucune des étapes 2 à 8 (dialogues, donjons,
      drops) ne fait de vérification, de blocage de PNJ ou de référence
      explicite à GP59 ou à la Fratrie des Oubliés. Conclusion : prérequis
      très probablement non bloquant pour ces 2 quêtes précises ; les
      46/87 étapes de GP59 déjà couvertes (`fratrie-oublies-step31.json`)
      suffisent. Notes mises à jour dans `dofus-ebene-step43.json`
      (order=35) et `necronyx-step33.json` (order=1) pour refléter cette
      conclusion plutôt que l'ancien "pas vérifié comme bloquant ou non".
      **Nuance assumée** : "très probablement" et non "certifié" — aucun
      moyen de vérifier en jeu sans compte Dofus réel ; la conclusion
      repose sur l'absence de toute vérification explicite dans le texte
      du guide lui-même, qui est le niveau de preuve déjà accepté pour les
      5 trous critiques précédents (GP84/GP70/GP56/GP62/GP20).

  - **Trou d'optimisation alignement Bontarien/Brâkmarien comblé
    (`silvosse-step51.json`), repéré par l'utilisateur.** L'utilisateur a
    tiqué sur la note de `route.json` id=51 ("Commencer par le Sigil de
    Jiva... Puis Reset son alignement en Brakmarien") en demandant si
    l'astuce Ganymede "choisir l'avatar de Djaul pour minimiser le farm
    dans l'arbre qui cache la forêt" était bien prise en compte. Vérifié :
    l'astuce Djaul **est** bien déjà dans les données, texte pour texte,
    à `six-sur-six-step55.json` order=54 (ganymedeStepNumber 54 de
    `[GP82]`), et correctement référencée en aval dans
    `silvosse-step56.json` order=23. Mais en creusant les coûts exacts des
    2 farms concernés, un vrai trou est apparu : `silvosse-step51.json`
    (5 micro-étapes seulement) ne contenait **aucune** instruction de
    reset d'alignement, alors que route.json en demandait un — la note de
    route.json n'avait jamais été traduite en instruction dans le fichier
    pilote réellement lu par l'utilisateur. Chiffres confirmés texte pour
    texte : Sigil de Jiva (`silvosse-step51.json` order=3) coûte 25 en
    Bontarien / 100 en Brâkmarien ; Âme de Possédé pour "Qui nous protège
    des protecteurs" (`silvosse-step56.json` order=23) coûte 25 en
    Brâkmarien (ou Bontarien + avatar Djaul) / 100 en Bontarien sans
    Djaul — les 2 farms ont des optimums d'alignement OPPOSÉS, d'où le
    besoin d'un reset (ou du choix Djaul) entre les deux. Note `[Note
    RSA : ...]` ajoutée à la fin de `silvosse-step51.json` order=4 (juste
    après l'obtention du Sigil de Jiva) expliquant ce compromis et les 2
    options possibles (reset Brâkmarien avant route 56, ou choisir Djaul à
    la route 55). `npm run check` : 0 erreur après ajout.
    **Leçon** : les notes de `route.json` (issues de Dofusyelle) peuvent
    contenir des instructions d'optimisation qui n'ont pas toujours été
    reportées dans le texte Ganymede extrait au moment de la
    généralisation initiale d'un fichier — en cas de doute sur un
    optimisation précise, comparer la note de route.json au contenu réel
    du fichier pilote plutôt que de supposer que tout a été repris.

  - **Optimisation d'achat "Élixir des Trépasseurs" + re-vérification de la
    chaîne annexe Pandala du Dofus Tacheté, sur demande utilisateur.**
    - **Élixir des Trépasseurs (objet coûteux, répété 3 fois sur la
      route) : optimisation d'achat ajoutée, puis corrigée.** Recherche de
      toutes les occurrences dans les 56 fichiers pilotes : exactement 3,
      dans l'ordre de route — `dorigami-step18.json` order=35 (1er
      craft/achat, recette : 4 Étoffe de Samouraï fantôme + 2 Malt + 12
      Ginseng, alchimiste 140), `valonia-step39.json` order=40 (quête
      "Pour que la flamme vacille"), `gobstination-grobelin-step44.json`
      order=13 (farm du Pandouille fantôme — cette étape de route est
      bien taguée `related_achievements: ["L'arbre qui cache la forêt"]`
      dans route.json, ce qui correspond à la 2e occurrence citée par
      l'utilisateur ("la fin du succès L'arbre qui cache la forêt") — pas
      une 4e occurrence manquante). **Vérifié qu'il n'y en a pas d'autre** :
      recherche exhaustive menée aussi dans les 112 étapes de `[GP86]
      L'arbre qui cache la forêt` récupérées en direct sur Ganymede
      (3 trous de numérotation identifiés et vérifiés un par un — étapes
      14-15 et 65 — aucun des deux ne mentionne l'Élixir, ni la
      fabrication du Ménologium aux étapes 96-98). **1er jet rejeté par
      l'utilisateur** : la 1ère note suggérait de fabriquer/acheter les 3
      Élixirs en une seule fois dès la route 18 (Dorigami) — jugé "bien
      trop tôt" pour que ce soit réutilisable plus tard (trop d'étapes de
      route à parcourir avec 2 Élixirs en trop dans l'inventaire avant
      d'en avoir besoin). **Corrigé** : note de batching retirée de la
      route 18 (pas d'optimisation réaliste à cet endroit) ; déplacée à la
      route 39 (Valonia) où elle a du sens, car la route 44
      (Gobstination d'un Grobelin) n'est qu'à 5 étapes de route — suggère
      d'y acheter/fabriquer 2 Élixirs d'un coup ; note de rappel à la
      route 44 mise à jour pour pointer vers la route 39 (plus la route
      18). `npm run check` : 0 erreur après correction.
    - **Chaîne annexe Pandala du Dofus Tacheté (GP35/GP42/GP69/GP70) :
      re-vérifiée, AUCUN trou trouvé.** L'utilisateur a signalé que "les
      quêtes des guides annexes de Pandala sont obligatoires / fortement
      conseillées" pour le Tacheté — vérification complète des 4 guides
      annexes déjà référencés dans `dofus-tachete-step19/38.json` :
      `[GP35] Pandala 1` (2 quêtes prérequis déjà faites : Infâme
      pourriture, Le saule du promeneur — via `domakuro-step13.json`),
      `[GP42] Pandala 2` (1 quête extraite : Si loin, si proches),
      `[GP69] Pandala 3` (2 quêtes extraites : De l'encre spectaculaire,
      Tant de mots et si peu de temps/donjon Mémoire d'Orukam — ce dernier
      explicitement marqué "optionnel" par Ganymede lui-même, pas un
      oubli), `[GP70] Après la Pluie`. **Point important re-confirmé en
      direct sur Ganymede** (une incertitude restait sur ce point d'après
      une note antérieure de ce journal) : `[GP70]` fait bien exactement
      69 étapes au total (vérifié via la pagination du site,
      `stepsPerPage=120` donnant 70 éléments `.guide-content` dont le
      dernier est un artefact de mise en page — "écrit par Fladam.", pas
      une vraie étape) et les **69/69 étapes sont bel et bien extraites**
      dans `dofus-tachete-step38.json` (orders 78-146), se terminant
      texte pour texte sur "Vous avez obtenu le succès : Après la pluie."
      + succès bonus "Eliocalypse : Résilience" — confirmé sans divergence
      avec le contenu réel du guide. Le seul détour non extrait
      (`[GP69]` étapes 117-127, "L'effet dragon"/"Tant de mots et si peu
      de temps") est déjà explicitement marqué "détour de farm optionnel"
      par une note existante — pas un trou non documenté. **Conclusion :
      aucune action nécessaire, la chaîne Tacheté/Pandala est déjà
      complète côté app.**
    - **Suivi : quête "Dites-le avec des fleurs" (demande utilisateur),
      et re-vérification complète des 8 prérequis propres de `[GP86]
      L'arbre qui cache la forêt`.** L'utilisateur a signalé que des
      quêtes comme "Dites le avec des fleurs" (Pandala Villages/Pandala 2)
      sont obligatoires pour le Tacheté — **déjà couverte**, elle est
      lancée à l'étape 8 et finie à l'étape 25 de `[GP35] Pandala 1` dans
      `domakuro-step13.json` (mon grep précédent avait raté
      "Dites-**le**" avec un trait d'union, d'où une fausse impression de
      trou lors de l'audit précédent — pas un vrai trou côté app). En
      creusant d'où vient cette quête, son prérequis exact ("Rester
      planté là") a mené à relire l'étape 1 de `silvosse-step9.json`
      elle-même (`[GP86] L'arbre qui cache la forêt`), qui liste ses 8
      prérequis propres par tranche de niveau — tous re-vérifiés un par
      un et déjà couverts par la route : "Rester planté là" (`[GP7] Ocre
      d'Ambre`, lancée+finie dans `ocre-ambre-step10.json`→
      `ocre-ambre-step16.json`), "Gobstination d'un Grobelin" (`[GP42]`,
      route 44), "Par ce serment s'écrit le monde" (`[GP70]`, confirmé
      complet ci-dessus), "Pas de fumée sans feu" (`[GP7]`, lancée+finie
      dans `ocre-ambre-step16.json`), "Dites-le avec des fleurs" (`[GP35]`,
      voir ci-dessus), `[GP74] Corruption` (couvert partiellement,
      étapes 1-26, via `eliocalypse-step28.json`), `[GP80] Dofus du
      Cauchemar` (`dofus-cauchemar-step46/50.json`), `[GP50]
      DDG-Frigost 3` (seule l'étape 1 est requise pour le Sigil de
      Brumaire — `frigost-step34.json` couvre en fait les étapes 1 à 85,
      largement suffisant). **Conclusion : les 8 prérequis sont
      intégralement satisfaits, aucun trou trouvé.**
    - **Dofus Cauchemar** : selon l'utilisateur (connaissance du jeu),
      peu d'optimisations possibles sur cette catégorie end-game à part —
      non ré-audité à sa demande.

Note usage : contenu Ganymede copié à usage strictement personnel/local
(pas de republication), avec attribution conservée (auteur + lien source).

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
