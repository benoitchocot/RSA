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

## Phase 1 — Modèle de données + MVP checklist

- [ ] Définir le schéma de données (voir `docs/data-model.md` à créer) :
      Step { id, order, title, category, zone, dungeon_id, quests[], tags, done }
- [ ] Récupérer le contenu brut des guides :
  - [ ] Essayer la Google Sheet citée par Dofusyelle (le plus simple si elle
        contient la route en clair)
  - [ ] Sinon extraction DOM assistée (navigateur) des deux sites, un onglet
        (Route/Préparation/Donjons/Ressources) à la fois
  - [ ] Relecture manuelle de validation (les guides ont des choix
        volontaires non évidents à partir des seules données brutes)
- [ ] Charger ces données dans un fichier JSON/SQLite local embarqué dans l'app
- [ ] UI Svelte minimale : liste des étapes, groupes dépliables, cases à
      cocher, progression persistée localement (fichier local, pas de cloud)
- [ ] Tester le cycle complet : cocher une étape → fermer l'app → rouvrir →
      la progression est toujours là

## Phase 2 — Vue regroupement par donjon

- [ ] Vue alternative qui regroupe les étapes partageant un même `dungeon_id`
      (« fais ce donjon une fois, ça couvre ces 3 quêtes »)
- [ ] Marqueurs pour les saves de donjon à garder (comme l'onglet « Saves de
      donjons » de Dofusyelle)

## Phase 3 — Ressources

- [ ] Onglet Ressources : liste agrégée des objets à looter/acheter,
      cochables, quantité par personnage si plusieurs persos

## Phase 4 — Confort overlay

- [ ] Raccourci clavier global pour basculer le mode click-through
- [ ] Raccourci pour afficher/masquer l'overlay
- [ ] Repositionnement/redimensionnement mémorisé entre sessions
- [ ] Recherche/filtre texte dans la liste
- [ ] Export/import JSON de la progression (sauvegarde manuelle)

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
