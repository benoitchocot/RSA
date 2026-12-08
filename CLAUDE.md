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

Position/taille mémorisées entre lancements (`src/lib/windowState.ts`).
**Piège rencontré** : `data-tauri-drag-region` nécessite la permission
`core:window:allow-start-dragging` dans `capabilities/default.json` —
sans elle, erreur `window.start_dragging not allowed` en boucle dans les
logs et dérive erratique de la position de fenêtre. Si une fenêtre Tauri
se comporte bizarrement (position, drag), toujours vérifier les logs
`npm run tauri dev` en premier.

## Test de l'UI native (pas le navigateur)

Cette app est une fenêtre native (WebKitGTK), pas une page Chrome : les
outils `mcp__claude-in-chrome__*` ne s'appliquent pas directement. Pour
vérifier visuellement : `gnome-screenshot` + `wmctrl -a "RSA Overlay"`
fonctionnent bien (lecture seule, sans risque). Encore mieux pour éviter
tout souci de correspondance de coordonnées multi-écrans :
`xdotool search --name "RSA Overlay"` pour trouver l'id de fenêtre, puis
`gnome-screenshot --window` après un `xdotool windowactivate <id>` —
capture directement le contenu de la fenêtre (image à la taille exacte de
la fenêtre, ex. 420×944), sans avoir à localiser/cropper quoi que ce soit
dans un screenshot plein bureau. Pour simuler un clic natif
avec `xdotool` sur la fenêtre elle-même, la machine de l'utilisateur a un
setup **multi-écrans** où les coordonnées wmctrl/gnome-screenshot ne se
correspondent pas simplement (un clic calculé à partir d'un screenshot a
fini dans la fenêtre Dofus au lieu de l'overlay, une deuxième fois avec
des coordonnées pourtant recalculées depuis un crop pixel-exact).

**Solution qui marche bien** : pendant `npm run tauri dev`, le serveur Vite
sous-jacent tourne sur `http://127.0.0.1:1420` — l'ouvrir dans un onglet
Chrome normal permet d'utiliser tous les outils `mcp__claude-in-chrome__*`
(clic, screenshot, lecture de page) de façon fiable, sans jamais toucher
au bureau réel ni risquer un clic perdu dans la partie Dofus en cours.
Limite : les appels aux API Tauri (store, fenêtre, opener) échouent
silencieusement dans ce contexte (pas de pont IPC Tauri), donc la
persistance et `getCurrentWindow()` ne sont pas testables ainsi — mais
tout le reste (rendu, navigation, interactions, logique réactive) l'est.
Pour tester la persistance réelle ou le comportement de la fenêtre native,
revenir à `gnome-screenshot`/`wmctrl`, et pour un clic précis sur la
fenêtre native elle-même, demander à l'utilisateur de cliquer plutôt que
deviner des coordonnées.

## Extraction de texte web (scraping)

Pour extraire du texte d'une page tierce à copier tel quel (ex: guides
Ganymede), **toujours utiliser `javascript_tool` avec `element.innerText`**,
jamais `read_page` (arbre d'accessibilité) : ce dernier ne respecte pas
l'ordre de lecture visuel sur certains sites et produit du texte dans le
désordre (vécu sur ganymede-app.com). `read_page` reste bon pour explorer
la structure (trouver des refs, des boutons) mais pas pour du texte à
afficher tel quel à l'utilisateur.

**Ne JAMAIS lancer plusieurs forks de scraping Ganymede (claude-in-chrome)
en parallèle** : ils partagent le même groupe d'onglets Chrome (même
`tabGroupId`), donc un fork peut fermer/remplacer l'onglet qu'un autre
fork est en train d'utiliser, sans erreur visible côté lecteur — juste un
onglet qui "disparaît sous lui". Toujours sérialiser ces extractions une
par une (attendre qu'un fork de scraping se termine avant d'en lancer un
autre), même si ça semble plus lent. Des forks qui ne touchent pas Chrome
peuvent rester parallèles sans problème (ex: un fork qui lit/écrit juste
des fichiers locaux).

**Le champ `text` des micro-étapes doit rester la prose brute de Ganymede,
jamais un mélange silencieux avec du commentaire éditorial.** Si tu dois
expliquer un choix de périmètre (ex: "seuls 2 sigils sur 11 sont utiles
pour le Rush"), mets-le entre crochets explicites `[Note RSA : ...]` (visible
dans l'UI telle quelle, StepView ne les filtre pas) plutôt que de l'écrire
comme si c'était la phrase de Ganymede elle-même — un lecteur doit pouvoir
distinguer la source du commentaire d'un coup d'œil. Repéré une fois où
une note explicative avait été insérée sans ces crochets (mention de "le
Rush", terme qui n'existe pas chez Ganymede) ; corrigé après coup.

`javascript_tool` tronque aussi silencieusement les réponses longues
(~1000-1500 caractères, signalé seulement par `[TRUNCATED]` dans le texte
retourné, pas une erreur) : toujours récupérer un seul élément à la fois
(éviter `JSON.stringify` sur un tableau de plusieurs objets volumineux),
et vérifier l'absence de `[TRUNCATED]` dans chaque réponse avant de s'en
servir.
