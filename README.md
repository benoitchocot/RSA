# RSA Overlay

Overlay desktop façon Ganymede pour accélérer un **Rush Sylvestre** sur
Dofus : une checklist détaillée, pas à pas, affichée par-dessus le jeu,
pour un personnage déjà niveau max/équipé (ce n'est **pas** un guide de
leveling).

Usage strictement personnel et local : pas de compte, pas de synchronisation
cloud, tout reste sur cette machine. L'app ne lit jamais la mémoire ni les
pixels du jeu — la progression se coche manuellement.

Pour l'état d'avancement du contenu (combien d'étapes sont détaillées,
lesquelles restent à faire) voir [`ROADMAP.md`](./ROADMAP.md). Pour les
détails techniques/conventions internes du projet, voir
[`CLAUDE.md`](./CLAUDE.md).

## Lancer l'app (raccourci, le plus simple)

Un raccourci double-cliquable existe déjà sur le Bureau : **`RSA Overlay.desktop`**.
Il lance directement le binaire compilé (`src-tauri/target/release/rsa-overlay`),
sans terminal ni `npm`. L'app est aussi dans le menu d'applications Cinnamon
(cherche « RSA Overlay »).

Ce raccourci devient obsolète après un changement de code : il faut re-builder
(`npm run tauri build`, voir plus bas) pour qu'il reflète les changements —
il pointe toujours vers le même fichier binaire, donc pas besoin de refaire le
raccourci, juste de relancer le build.

## Lancer l'app (depuis les sources)

### Pré-requis (une fois)

- [Rust](https://www.rust-lang.org/tools/install) (via `rustup`) — si
  `cargo` n'est pas trouvé, faire `source ~/.cargo/env` dans le terminal.
- Node.js + npm.
- Dépendances système Tauri (Linux) :
  ```bash
  sudo apt install libwebkit2gtk-4.1-dev libssl-dev \
      libayatana-appindicator3-dev librsvg2-dev libxdo-dev \
      build-essential curl wget file
  ```
- Dépendances npm du projet :
  ```bash
  npm install
  ```

### Mode développement (recommandé pour une utilisation normale)

```bash
npm run tauri dev
```

Ouvre la fenêtre overlay (sans bordure, toujours au-dessus, transparente)
directement par-dessus le client Dofus. Premier lancement un peu plus
long (compilation Rust), les suivants sont rapides. `Ctrl+C` dans le
terminal pour fermer.

### Builder un exécutable autonome (pas de terminal à garder ouvert)

```bash
npm run tauri build
```

Produit un binaire natif dans `src-tauri/target/release/rsa-overlay`, plus des
paquets installables (`.deb`, `.rpm`) dans `src-tauri/target/release/bundle/`.
C'est ce binaire que le raccourci du Bureau lance. Note : le bundle `.AppImage`
ne se termine pas dans cet environnement (FUSE indisponible) — sans
conséquence, le binaire brut et les paquets `.deb`/`.rpm` fonctionnent très
bien pour un usage local.

### Refaire le raccourci Bureau (si jamais supprimé)

```bash
cat > ~/Bureau/"RSA Overlay.desktop" <<'EOF'
[Desktop Entry]
Type=Application
Name=RSA Overlay
Comment=Checklist Rush Sylvestre (Dofus)
Exec=/home/benoit/Documents/RSA/src-tauri/target/release/rsa-overlay
Icon=/home/benoit/Documents/RSA/src-tauri/icons/icon.png
Terminal=false
Categories=Game;Utility;
EOF
chmod +x ~/Bureau/"RSA Overlay.desktop"
gio set ~/Bureau/"RSA Overlay.desktop" metadata::trusted true
```

La dernière ligne (`gio set ... trusted`) évite le message « application non
fiable » de Nemo au premier double-clic.

## Un jour : export Windows

Rien à changer dans le code pour ça — Tauri sait déjà produire un `.exe` et un
installeur (NSIS/MSI) grâce à `"targets": "all"` dans
`src-tauri/tauri.conf.json`. En pratique, il faut lancer `npm run tauri build`
**depuis une machine Windows** (la compilation croisée Linux → Windows pour
Tauri n'est pas directe) : installer Node.js + Rust (rustup) + les
"Build Tools for Visual Studio" sur cette machine, cloner/copier le projet,
puis `npm install && npm run tauri build`. Le binaire sort dans
`src-tauri\target\release\rsa-overlay.exe`, et un installeur dans
`src-tauri\target\release\bundle\nsis\`.

## Utiliser l'app

- La fenêtre est déplaçable (cliquer-glisser) et redimensionnable ; sa
  position/taille est mémorisée entre deux lancements.
- Onglets **Route** / **Préparation** / **Donjons** : cases à cocher
  individuelles, la progression est sauvegardée automatiquement
  (fichier local, voir plus bas).
- Quand une étape de la Route dispose d'un détail pas-à-pas (la plupart
  en ont), un bouton « 📖 Voir le détail pas-à-pas » l'affiche : mode de
  lecture façon Ganymede, une micro-étape à la fois, avec navigation
  précédent/suivant et bouton « Marquer fait et suivant ».
- Cliquer sur le badge de coordonnées `[x,y]` d'une micro-étape copie les
  coordonnées dans le presse-papier (à coller directement dans la
  commande `/travel` ou la barre de recherche de carte en jeu).
- La recherche (en haut) filtre les onglets Route/Préparation/Donjons,
  insensible aux accents.

### Où est stockée la progression ?

`~/.local/share/com.benoit.rsaoverlay/progress.json` — fichier JSON simple,
éditable/supprimable à la main pour tout réinitialiser.

## Dépannage rapide

- **La fenêtre se comporte bizarrement** (dérive de position, drag
  erratique) : vérifier les logs affichés dans le terminal pendant
  `npm run tauri dev` — généralement un souci de permission Tauri (voir
  `CLAUDE.md`).
- **`cargo: command not found`** : faire `source ~/.cargo/env` dans le
  terminal avant de relancer.
- **Rien ne s'affiche / page blanche** : vérifier qu'`npm install` a bien
  tourné sans erreur, puis relancer `npm run tauri dev`.

## Structure du projet (rapide)

- `src/` — frontend Svelte/TypeScript (UI, logique, données de la route).
- `src/lib/data/route.json`, `preparation.json` — contenu de la checklist
  principale.
- `src/lib/data/pilot/*.json` — détail pas-à-pas par zone (un fichier par
  étape de route, ou groupe d'étapes).
- `src-tauri/` — backend Rust/Tauri (fenêtre overlay, config, plugins).
- `npm run check` — vérifie les types TypeScript/Svelte sans lancer l'app.
