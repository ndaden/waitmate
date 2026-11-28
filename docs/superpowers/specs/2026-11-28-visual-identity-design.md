# Spécification de Design — Nouvelle Identité Visuelle de WaitMate ("Bit · Cozy Terminal & Keycaps")

**Date** : 2026-11-28  
**Statut** : Validé en brainstorming  
**Périmètre** : Refonte globale cohérente (mascotte animée SVG, thème UI & composants React, icônes macOS `.icns` et barre des menus)

---

## 1. Vision & Positionnement

WaitMate évolue d'un utilitaire sobre à icône robot générique vers **"Bit"** : un compagnon de bureau **mignon et geek** pensé pour les développeurs utilisant des outils d'IA (Antigravity, `agy`, Claude Code, Aider, Ollama).

L'identité marie deux codes familiers et chaleureux de la culture dev :
1. **La mascotte "Bit (Lo-Fi Headset)"** : un mini-moniteur CRT de poche façon *BMO × Tamagotchi*, coiffé d'un casque audio Lo-Fi pastel, qui sommeille discrètement quand le dev code et s'anime joyeusement dès que l'IA réfléchit.
2. **L'interface "Cozy Terminal & Keycaps"** : une palette nocturne douce inspirée de *Catppuccin Mocha*, une typographie mêlant sans-serif lisible et monospace geek (`>_`), et des boutons au relief tactile inspiré des touches de claviers mécaniques.

---

## 2. Contraintes Techniques & Fenêtrage (macOS / Tauri v2)

1. **Dimensions de fenêtre inchangées** (`src-tauri/src/lib.rs` & `src-tauri/tauri.conf.json`) :
   - Mode veille (`idle`) : `160 × 160` pixels logiques, fenêtre transparente sans bordure (`transparent: true`, `decorations: false`, `shadow: false`).
   - Mode déployé (`active`, `success` ou onboarding) : `360 × 460` pixels logiques, ancré en bas à droite.
2. **Zéro `box-shadow` externe sur les conteneurs racine** :
   - Sur macOS, une ombre portée CSS qui atteint le bord d'une WebView transparente crée un artefact de découpe rectangulaire visible.
   - Tous les panneaux principaux (`.bit-panel`) et le conteneur de la mascotte conservent `box-shadow: none !important`. La profondeur visuelle est obtenue exclusivement par des bordures inférieures épaisses façon keycaps (`border-bottom-width: 3px` à `4px`).
3. **Langue de l'interface** :
   - Conformément au reste de l'application, tous les libellés et micro-copies visibles dans l'UI restent rédigés en **anglais**.
4. **Légèreté & Performance** :
   - Mascotte et animations réalisées en **SVG + CSS `@keyframes` purs** (aucune bibliothèque d'animation lourde, rendu vectoriel net sur écrans Retina, empreinte CPU négligeable en veille).

---

## 3. Mascotte : Architecture & États Vivants

### 3.1 Nouveau composant `src/components/BitMascot.tsx`

Composant React purement présentationnel rendant le SVG de **Bit "Lo-Fi Headset"** (`viewBox="0 0 84 84"`, affiché à `76×76 px` dans la zone `160×160 px` pour laisser respirer l'animation de flottement et les bulles `zZz` / étoiles `✦`).

**Props** :
```ts
export interface BitMascotProps {
  mood: CompanionMood; // 'idle' | 'active' | 'success' | 'sleeping'
  isHovered?: boolean;
  size?: number; // défaut : 76
}
```

**Anatomie visuelle de Bit** :
- **Arceau du casque audio** : tracé arrondi supérieur (`#cba6f7` actif, `#585b70` en veille).
- **Coussinets latéraux** : coussinets arrondis rose pastel (`#f38ba8` actif, `#45475a` tamisé en veille) sur chaque flanc du boîtier.
- **LED témoin d'état** : petit point lumineux sur le haut droit du boîtier sous l'arceau (`#45475a` éteint en veille, `#fab387` au survol, `#cba6f7` pulsant en réflexion, `#a6e3a1` fixe en succès).
- **Boîtier CRT** : rectangle très arrondi (`rx="14"`, fond `#313244`, bordure `#585b70` en normal / `#89dceb` en `active` / `#a6e3a1` en `success`), avec ombre interne basse `#1e1e2e` et 3 mini-touches décoratives sous l'écran (`#fab387`, `#a6e3a1`, `#89dceb`).
- **Écran interne** : dalle sombre `#11111b` (`rx="8"`) accueillant les visages expressifs.

### 3.2 Les 4 états d'animation

| État | Déclencheur | Visage & Détails SVG | Animation CSS |
| :--- | :--- | :--- | :--- |
| **1. Veille (`idle` / `sleeping` sans survol)** | Aucun processus IA actif | Palette assombrie (`#262637`), yeux clos paisibles `- ‿ -` (`#6c7086`), LED éteinte, petites lettres `zZz` discrètes | Flottement lent et apaisant (`breathe` : `3.6s ease-in-out infinite`, amplitude `3px`) |
| **2. Survol (`idle` + `isHovered`)** | Souris sur l'avatar en veille | Couleurs réveillées, clin d'œil curieux `^ ‿ ◕` couleur pêche `#fab387`, sourire complice, LED pêche | Légère mise à l'échelle (`scale(1.03)`) |
| **3. Réflexion IA (`active`)** | IA détectée ou ouverture manuelle | Grands yeux lumineux ciel `#89dceb` avec reflet blanc, joues roses `#f38ba8`, bouche concentrée `w` `#cba6f7`, symbole `>_` clignotant en haut à gauche de l'écran, LED pulsante | Hochement de tête Lo-Fi (`headBob` : `1.5s infinite`) + balayage horizontal doux des pupilles (`eyeScan` : `1.8s infinite`) |
| **4. Réponse prête (`success`)** | Fin de tâche IA | Yeux joyeux arqués `^ ▽ ^` et sourire ouvert menthe `#a6e3a1`, joues roses prononcées, étoiles `✦` dorées/menthe autour du casque, LED menthe | Petit rebond joyeux (`joyHop` : `1s ease-in-out infinite`) |

### 3.3 Intégration dans `src/components/CompanionAvatar.tsx`

- Conserve intégralement la détection clic vs glisser (`dragStartRef`, seuil `6px` / `400ms`) et l'appel IPC `invoke('start_dragging')`.
- Adapte finement la taille pour préserver le budget vertical de `460 px` quand un panneau est ouvert : `size={76}` en mode `idle` (fenêtre `160 × 160 px` dédiée) et `size={64}` en mode déployé (`active` / `success`) sous le panneau.
- Gère un état local `isHovered` (`onMouseEnter` / `onMouseLeave`) transmis à `<BitMascot />`.
- Remplace l'ancien badge rond par un mini-badge style touche mécanique (`WaitMate` en `font-mono text-[9px]`, fond `#181825`, bordure `#313244`, biseau bas `#11111b`) affiché uniquement en `idle`, accompagné d'une discrète icône `GripVertical` au survol.

---

## 4. Design System "Cozy Terminal & Keycaps" (`src/App.css`)

### 4.1 Tokens de couleurs (Catppuccin Mocha Cozy)

| Token CSS | Hex | Rôle dans WaitMate |
| :--- | :--- | :--- |
| `--wm-crust` | `#11111b` | Fond d'écran CRT interne (Bit, Snake), biseau inférieur des keycaps, fond des inputs |
| `--wm-mantle` | `#181825` | Surface des cartes internes, lignes d'activités (`.keycap-row`), encarts de score |
| `--wm-base` | `#1e1e2e` | Fond principal des panneaux flottants (`.bit-panel`) |
| `--wm-surface0` | `#313244` | Bordures principales des panneaux, séparateurs pointillés, touches neutres |
| `--wm-surface1` | `#45475a` | Bordures au survol et états actifs secondaires |
| `--wm-text` | `#cdd6f4` | Texte principal haute lisibilité |
| `--wm-title` | `#f5e0dc` | Titres chaleureux (Rosewater) |
| `--wm-subtext` | `#9399b2` | Texte secondaire, descriptions et métadonnées |
| `--wm-muted` | `#6c7086` | Indications clavier, icônes passives |
| `--wm-mauve` | `#cba6f7` | Accent identitaire IA (nom du modèle, état Pinned, CTA principal) |
| `--wm-sky` | `#89dceb` | Accent regard de Bit, catégorie News / liens externes |
| `--wm-mint` | `#a6e3a1` | Accent Snake, indicateur live, bannière `Success` |
| `--wm-peach` | `#fab387` | Accent chronomètre digital, alertes douces |
| `--wm-pink` | `#f38ba8` | Accent casque Lo-Fi, lecteur YouTube, pomme du Snake |
| `--wm-yellow` | `#f9e2af` | Accent trophées, High Score et bonus Snake |

### 4.2 Classes utilitaires réutilisables

- **`.bit-panel`** : `background: var(--wm-base); border: 2px solid var(--wm-surface0); border-bottom: 4px solid var(--wm-crust); border-radius: 18px; box-shadow: none !important;`
- **`.keycap-row`** : carte/bouton large cliquable (`background: var(--wm-mantle); border: 1.5px solid var(--wm-surface0); border-bottom: 3.5px solid var(--wm-crust); border-radius: 13px;`), survol `#232336`, clic tactile (`transform: translateY(2px); border-bottom-width: 1.5px;`).
- **`.keycap-sm`** : petit bouton d'action ou filtre (`background: #262639; border: 1px solid var(--wm-surface1); border-bottom: 2.5px solid var(--wm-crust); border-radius: 7px;`), avec variante `.keycap-sm-active` (fond `rgba(203, 166, 247, 0.18)`, bordure `--wm-mauve`, texte `--wm-mauve`).
- **`.timer-chip`** : afficheur digital monospace (`background: var(--wm-crust); border: 1px solid var(--wm-surface0); color: var(--wm-peach); border-radius: 7px;`).

---

## 5. Refonte Détaillée des Composants UI

### 5.1 `src/components/MiniGame.tsx` (Conteneur & Activity Hub)
- Conteneur `w-80 bit-panel p-3`.
- **Header draggable** (`border-b border-dashed border-[#313244]`) :
  - À gauche : bouton retour `.keycap-sm` (`←`) dans les sous-vues, ou badge terminal `>_ {startPayload?.model || "AI"}` accompagné d'une pastille menthe pulsante.
  - À droite : bouton `Pin / Auto` en `.keycap-sm` (devient `.keycap-sm-active` quand `keepOpen` est vrai), chrono `.timer-chip`, et bouton fermer `✕` en `.keycap-sm`.
- **Vue Hub** : 3 boutons `.keycap-row` avec icône encadrée pastel et symbole `↵` à droite :
  1. **Pixel Snake** (icône menthe `#a6e3a1`, sous-titre monospace `HI-SCORE: {snakeHighScore}`)
  2. **Lo-Fi & Clips** (icône rose `#f38ba8`, sous-titre `Ambient beats & random videos`)
  3. **Dev & World Wire** (icône ciel `#89dceb`, sous-titre `Live Top · Tech · World feeds`)

### 5.2 `src/components/SnakeGame.tsx` (Snake CRT)
- Barre supérieure `#181825` affichant `SCORE` en menthe `#a6e3a1` et `HI` avec trophée `#f9e2af` en police monospace.
- **Canvas (`280 × 196 px`, grille `20 × 14` conservée)** :
  - Fond `#11111b` avec fine grille CRT (`rgba(205, 214, 244, 0.04)`).
  - **Serpent mignon** : tête (`idx === 0`) en menthe `#a6e3a1` (`roundRect` rayon `4px`) dotée de **deux petits yeux `#11111b` orientés selon la direction courante**, et corps en dégradé doux `#94e2d5` → `#89dceb`.
  - **Nourriture** : pomme normale rose `#f38ba8` avec micro-tige menthe ; bonus (`isBonus`) doré `#f9e2af` légèrement plus grand.
  - **Overlay Game Over** : fond `#11111b/92`, titre monospace `GAME OVER` en `#f38ba8`, score atteint et bouton `.keycap-sm` `Play Again (Space)`.
- Pied de carte en monospace `[WASD / ZQSD / Arrows]` · `[Space] Replay`.

### 5.3 `src/components/YouTubePlayer.tsx` (Lo-Fi & Clips)
- Champ de recherche sur fond `#11111b` bordé `#313244` (focus `#cba6f7`), bouton `Go` keycap rose `#f38ba8` (texte sombre `#11111b`).
- Barre de presets (`Lo-Fi`, `Shorts Fun`, `Cats`, `Synthwave`, `Gaming`) en boutons `.keycap-sm` (`.keycap-sm-active` pour le preset actif).
- Lecteur vidéo `aspect-video` encadré `border-2 border-[#313244] rounded-xl`, bouton superposé `Muted / Sound on` en `.keycap-sm` (texte menthe `#a6e3a1` quand le son est actif), actions basses `Watch` et `Random video` harmonisées.

### 5.4 `src/components/NewsReader.tsx` (Dev & World Wire)
- Barre d'onglets (`Hub`, `Top`, `World`, `Tech`, `Business`) et bouton rafraîchir en `.keycap-sm` (`.keycap-sm-active` sur la catégorie courante).
- Liste scrollable bornée à `max-h-[250px]` pour tenir confortablement dans la hauteur `460 px` au-dessus de Bit sans rognage supérieur.
- Cartes d'articles utilisant un style `.keycap-row` compact : badge source monospace (`#313244` / texte `#89dceb`), horodatage `#6c7086`, titre lisible `#cdd6f4` passant à `#f5e0dc` au survol.

### 5.5 `src/components/SuccessBanner.tsx`
- Panneau `w-80 bit-panel` avec bordure accentuée menthe (`border-[#a6e3a1]/70`).
- En-tête : icône étincelle/check menthe, titre monospace `>_ READY!`, résumé tronqué (`stopPayload?.summary || "AI response is ready."`), bouton fermer `.keycap-sm`.
- Carte interne `#181825` affichant le score de pause en menthe `#a6e3a1` et le badge `NEW HI!` doré `#f9e2af` (ou `BEST: {highScore}`).

### 5.6 `src/components/WelcomeCard.tsx` (Onboarding premier lancement)
- Panneau `w-80 bit-panel p-4`.
- En-tête présentant Bit avec une miniature `<BitMascot mood="active" size={40} />`, titre `"Hi, I'm Bit · WaitMate"` + icône `Sparkles` `#f9e2af`, sous-titre `"Your cozy AI coding companion"`.
- 3 encarts `#181825` bordés `#313244` :
  1. **Auto AI Detection** (`#cba6f7`)
  2. **Cozy Micro-Breaks** (`#a6e3a1`)
  3. **Auto-Hide or Pin** (`#89dceb`)
- Bouton principal pleine largeur style keycap lavande (`bg-[#cba6f7] hover:bg-[#d6b8fa] text-[#11111b] border-b-[3px] border-[#7c52b5] font-bold`).

---

## 6. Icônes macOS, Barre des Menus & Hygiène Git

1. **Icône d'application (`assets/icon.png` + `src-tauri/icons/*`)** :
   - Génération d'une image maîtresse `1024 × 1024 px` sur canevas transparent respectant les marges Apple HIG (squircle centré de `824 × 824 px`, rayon `185 px`, fond sombre-velours `#28273c` → `#11111b`, bordure subtile `#45475a`) avec **Bit "Lo-Fi Headset"** éveillé et souriant au centre.
   - Sauvegarde dans `assets/icon.png`, puis exécution de `npx tauri icon assets/icon.png` afin de régénérer automatiquement l'ensemble des icônes Tauri (`32x32.png`, `128x128.png`, `128x128@2x.png`, `icon.icns`, `icon.ico`, logos Square).
2. **Icône de barre des menus (`src-tauri/icons/tray-icon.png` & `tray-icon@1x.png`)** :
   - Génération d'une silhouette monochrome noire sur fond transparent (modèle *Template Image* macOS : contour du mini-CRT coiffé de l'arceau du casque + deux yeux arrondis) en `44 × 44 px` (`tray-icon.png`) et `22 × 22 px` (`tray-icon@1x.png`).
   - Dans `src-tauri/src/lib.rs`, passage de `.icon_as_template(false)` à `.icon_as_template(true)` sur macOS afin que le système adapte automatiquement l'icône en blanc ou noir selon la clarté du fond d'écran et l'état actif du menu.
3. **`.gitignore`** :
   - Ajout de `.superpowers/` dans `.gitignore` pour exclure les sessions locales de brainstorming visuel du dépôt Git.

---

## 7. Plan de Vérification

1. **Compilation Frontend** : `npm run build` (`tsc && vite build`) sans erreur TypeScript ni CSS.
2. **Compilation Backend Rust** : `cargo check` dans `src-tauri/` (vérifiant notamment l'inclusion de `icons/tray-icon.png` et la configuration `icon_as_template(true)`).
3. **Contrôle des dimensions d'assets** : vérification via `sips` de `assets/icon.png` (`1024×1024`), `src-tauri/icons/icon.icns`, `src-tauri/icons/tray-icon.png` (`44×44`) et `src-tauri/icons/tray-icon@1x.png` (`22×22`).
4. **Rendu & Interactions UI** : vérification de tous les états de `BitMascot` (`idle`, `hover`, `active`, `success`), de l'absence de `box-shadow` débordant, et de la navigation entre le Hub, Snake, YouTube, News, Onboarding et Success Banner.
