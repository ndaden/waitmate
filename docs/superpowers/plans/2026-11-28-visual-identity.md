# WaitMate "Bit · Cozy Terminal & Keycaps" Visual Identity Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Transform WaitMate's visual identity into **"Bit" (Lo-Fi Headset Mini-CRT)** — a cute and geeky AI developer companion with an animated SVG mascot, a Catppuccin Mocha "Cozy Terminal & Keycaps" UI theme across all views, and matching macOS `.icns` and menu bar template icons.

**Architecture:** We introduce a pure SVG/CSS presentational mascot component (`src/components/BitMascot.tsx`) integrated into `CompanionAvatar.tsx`, backed by semantic CSS variables, keycap button classes, and `@keyframes` in `src/App.css`. All six frontend panels/mini-apps (`MiniGame`, `WelcomeCard`, `SuccessBanner`, `SnakeGame`, `YouTubePlayer`, `NewsReader`) are updated to the tactile keycap design system, while a native macOS CoreGraphics Swift script (`scripts/generate-icons.swift`) + `npx tauri icon` regenerates the app icon bundle and macOS menu bar template icon.

**Tech Stack:** React 19, TypeScript 5.8, Tailwind CSS v4, Tauri v2 (Rust), Node.js v24 built-in `node:test` + `esbuild` + `react-dom/server` for zero-dependency component tests, macOS Swift CoreGraphics (`AppKit`) for lossless Retina PNG icon generation.

**Spec:** `docs/superpowers/specs/2026-11-28-visual-identity-design.md`

## Global Constraints

- Window dimensions remain strictly `160 × 160` logical px in `idle` mode and `360 × 460` logical px in `active` / `success` mode (`transparent: true`, `decorations: false`, `shadow: false`).
- Outer panels (`.bit-panel`) and root mascot containers MUST enforce `box-shadow: none !important` to prevent rectangular clipping artifacts on transparent macOS WebViews; visual depth uses beveled bottom borders (`border-bottom-width: 2.5px`–`4px`).
- All user-visible UI labels and micro-copy inside the app MUST remain in **English**.
- Zero new runtime npm dependencies: animations use pure SVG + CSS `@keyframes`; tests use Node's built-in `node:test` + already-installed `esbuild` and `react-dom/server`.
- Exclude `.superpowers/` local brainstorm artifacts via `.gitignore`.

---

## File Map

- Modify: `.gitignore` — ignore `.superpowers/` brainstorm directory.
- Modify: `index.html` — set `<title>WaitMate</title>`.
- Modify: `package.json` — add `"test": "node --test tests/*.test.mjs"` script.
- Create: `tests/render-tsx.mjs` — lightweight `esbuild` + `react-dom/server` TSX test loader helper.
- Modify: `src/App.css` — Catppuccin Mocha Cozy tokens (`--wm-*`), `.bit-panel`, `.keycap-row`, `.keycap-sm`, `.keycap-sm-active`, `.timer-chip`, and mascot `@keyframes`.
- Create: `tests/design-tokens.test.mjs` — verifies CSS tokens, keycap classes, animations, and `box-shadow: none !important`.
- Create: `src/components/BitMascot.tsx` — SVG mascot **"Bit (Lo-Fi Headset)"** with 4 animated states (`idle`, `hover`, `active`, `success`).
- Modify: `src/components/CompanionAvatar.tsx` — integrates `BitMascot` (`76px` in `idle`, `64px` when panel open), hover tracking, drag-and-drop IPC, and monospace `WaitMate` keycap badge.
- Create: `tests/bit-mascot.test.mjs` — renders and asserts all 4 `BitMascot` states and `CompanionAvatar` idle/active sizing & badge behavior.
- Modify: `src/components/MiniGame.tsx` — `.bit-panel` container, `>_ {model}` terminal header, keycap Pin button, digital peach timer, and 3 `.keycap-row` hub cards (*Pixel Snake*, *Lo-Fi & Clips*, *Dev & World Wire*).
- Modify: `src/components/WelcomeCard.tsx` — first-launch card introducing Bit (`<BitMascot mood="active" size={40} />`), 3 cozy feature highlights, and lavender keycap CTA.
- Modify: `src/components/SuccessBanner.tsx` — mint-accented `.bit-panel`, `>_ READY!` monospace header, break score readout, and gold `NEW HI!` badge.
- Create: `tests/panels.test.mjs` — renders and verifies `MiniGame`, `WelcomeCard`, and `SuccessBanner`.
- Modify: `src/components/SnakeGame.tsx` — CRT grid (`#11111b`), mint/sky snake with directional eyes on the head segment, pink apple + mint stem, gold bonus orb, keycap Game Over overlay.
- Modify: `src/components/YouTubePlayer.tsx` — `#11111b` terminal search bar, pink keycap `Go` button, `.keycap-sm` topic presets, keycap sound toggle.
- Modify: `src/components/NewsReader.tsx` — `.keycap-sm` category tabs, `max-h-[250px]` height budget, Catppuccin article cards with monospace source badges.
- Create: `tests/mini-apps.test.mjs` — verifies `SnakeGame`, `YouTubePlayer`, and `NewsReader` rendering and height/theme classes.
- Create: `scripts/generate-icons.swift` — generates `assets/icon.png` (`1024×1024` Apple HIG squircle with Bit Lo-Fi Headset) and `src-tauri/icons/tray-icon.png` (`44×44`) + `src-tauri/icons/tray-icon@1x.png` (`22×22`) black+alpha macOS template icons.
- Modify: `src-tauri/src/lib.rs` — set `.icon_as_template(true)` on macOS tray icon; regenerate `src-tauri/icons/*` via `npx tauri icon assets/icon.png`.
- Create: `tests/icons.test.mjs` — verifies icon dimensions (`1024×1024`, `44×44`, `22×22`), `.icns` presence, and `icon_as_template(true)` in `lib.rs`.

---

### Task 1: Design System Tokens, Keycap Utilities & Test Harness

**Files:**
- Modify: `.gitignore`
- Modify: `index.html`
- Modify: `package.json`
- Modify: `src/App.css`
- Create: `tests/render-tsx.mjs`
- Create: `tests/design-tokens.test.mjs`

**Interfaces:**
- Consumes: Tailwind CSS v4 (`@import "tailwindcss";`)
- Produces:
  - CSS custom properties `--wm-crust`, `--wm-mantle`, `--wm-base`, `--wm-surface0`, `--wm-surface1`, `--wm-text`, `--wm-title`, `--wm-subtext`, `--wm-muted`, `--wm-mauve`, `--wm-sky`, `--wm-mint`, `--wm-peach`, `--wm-pink`, `--wm-yellow`
  - Utility classes `.bit-panel`, `.keycap-row`, `.keycap-sm`, `.keycap-sm-active`, `.timer-chip`, `.wm-anim-breathe`, `.wm-anim-bob`, `.wm-anim-scan`, `.wm-anim-hop`, `.wm-anim-cursor`, `.wm-anim-zzz`, `.wm-anim-dot`
  - Test helper `loadTsxModule(entryPath)` in `tests/render-tsx.mjs`

- [ ] **Step 1: Create the TSX test helper and failing design-system test**

Create `tests/render-tsx.mjs`:

```javascript
import esbuild from 'esbuild';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

export async function loadTsxModule(relativePath) {
  const absEntry = path.resolve(process.cwd(), relativePath);
  const stubTauriPlugin = {
    name: 'stub-tauri',
    setup(build) {
      build.onResolve({ filter: /^@tauri-apps\// }, (args) => ({
        path: args.path,
        namespace: 'tauri-stub',
      }));
      build.onLoad({ filter: /.*/, namespace: 'tauri-stub' }, () => ({
        contents: 'export const invoke = async () => null; export default {};',
        loader: 'js',
      }));
    },
  };

  const result = await esbuild.build({
    entryPoints: [absEntry],
    bundle: true,
    write: false,
    format: 'esm',
    platform: 'node',
    jsx: 'automatic',
    external: ['react', 'react-dom', 'react/jsx-runtime', 'lucide-react'],
    plugins: [stubTauriPlugin],
  });

  const code = result.outputFiles[0].text;
  const dataUrl = `data:text/javascript;base64,${Buffer.from(code).toString('base64')}`;
  return import(dataUrl);
}

export function projectPath(rel) {
  return pathToFileURL(path.resolve(process.cwd(), rel));
}
```

Create `tests/design-tokens.test.mjs`:

```javascript
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

test('App.css defines Catppuccin Cozy tokens, keycap classes, animations, and shadow-free rule', () => {
  const css = fs.readFileSync('src/App.css', 'utf8');

  const requiredTokens = [
    '--wm-crust: #11111b',
    '--wm-mantle: #181825',
    '--wm-base: #1e1e2e',
    '--wm-surface0: #313244',
    '--wm-surface1: #45475a',
    '--wm-text: #cdd6f4',
    '--wm-title: #f5e0dc',
    '--wm-mauve: #cba6f7',
    '--wm-sky: #89dceb',
    '--wm-mint: #a6e3a1',
    '--wm-peach: #fab387',
    '--wm-pink: #f38ba8',
    '--wm-yellow: #f9e2af',
  ];

  for (const token of requiredTokens) {
    assert.ok(css.includes(token), `Missing CSS token: ${token}`);
  }

  for (const cls of ['.bit-panel', '.keycap-row', '.keycap-sm', '.keycap-sm-active', '.timer-chip']) {
    assert.ok(css.includes(cls), `Missing utility class: ${cls}`);
  }

  for (const anim of ['wm-breathe', 'wm-head-bob', 'wm-eye-scan', 'wm-joy-hop', 'wm-blink-cursor', 'wm-zzz']) {
    assert.ok(css.includes(`@keyframes ${anim}`), `Missing keyframe: ${anim}`);
  }

  assert.match(css, /\.bit-panel\s*\{[^}]*box-shadow:\s*none\s*!important/s);
});

test('.gitignore excludes .superpowers/ and index.html sets WaitMate title', () => {
  const gitignore = fs.readFileSync('.gitignore', 'utf8');
  assert.ok(gitignore.includes('.superpowers/'), '.gitignore must ignore .superpowers/');

  const html = fs.readFileSync('index.html', 'utf8');
  assert.ok(html.includes('<title>WaitMate</title>'), 'index.html should set <title>WaitMate</title>');
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/design-tokens.test.mjs`
Expected: FAIL with `AssertionError: Missing CSS token: --wm-crust: #11111b`

- [ ] **Step 3: Update `.gitignore`, `index.html`, `package.json`, and `src/App.css`**

Append `.superpowers/` to `.gitignore` so the end of `.gitignore` reads:

```gitignore
screens/
.superpowers/
```

Update `index.html`:

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="referrer" content="strict-origin-when-cross-origin" />
    <link rel="icon" type="image/svg+xml" href="/vite.svg" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>WaitMate</title>
  </head>

  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

In `package.json`, add `"test": "node --test tests/*.test.mjs"` to `"scripts"`:

```json
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview",
    "tauri": "tauri",
    "test": "node --test tests/*.test.mjs"
  },
```

Replace `src/App.css` with:

```css
@import "tailwindcss";

:root {
  font-family: -apple-system, BlinkMacSystemFont, "SF Pro Rounded", "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
  color-scheme: dark;

  /* Catppuccin Mocha Cozy Palette */
  --wm-crust: #11111b;
  --wm-mantle: #181825;
  --wm-base: #1e1e2e;
  --wm-surface0: #313244;
  --wm-surface1: #45475a;
  --wm-text: #cdd6f4;
  --wm-title: #f5e0dc;
  --wm-subtext: #9399b2;
  --wm-muted: #6c7086;
  --wm-mauve: #cba6f7;
  --wm-sky: #89dceb;
  --wm-mint: #a6e3a1;
  --wm-peach: #fab387;
  --wm-pink: #f38ba8;
  --wm-yellow: #f9e2af;
}

html, body, #root {
  width: 100vw;
  height: 100vh;
  margin: 0;
  padding: 0;
  overflow: hidden;
  background-color: transparent !important;
  user-select: none;
  -webkit-user-select: none;
  color: var(--wm-text);
}

/* Main Floating Panel — strictly zero outer shadow for macOS transparent window */
.bit-panel,
.glass-panel {
  background: var(--wm-base);
  border: 2px solid var(--wm-surface0);
  border-bottom: 4px solid var(--wm-crust);
  border-radius: 18px;
  color: var(--wm-text);
  box-shadow: none !important;
}

/* Tactile Mechanical Keycap Row */
.keycap-row,
.glass-card {
  background: var(--wm-mantle);
  border: 1.5px solid var(--wm-surface0);
  border-bottom: 3.5px solid var(--wm-crust);
  border-radius: 13px;
  color: var(--wm-text);
  box-shadow: none !important;
  transition: background-color 0.12s ease, border-color 0.12s ease, transform 0.08s ease, border-bottom-width 0.08s ease;
}

.keycap-row:hover {
  background: #232336;
  border-color: var(--wm-surface1);
}

.keycap-row:active {
  transform: translateY(2px);
  border-bottom-width: 1.5px;
}

/* Compact Keycap Button (Header controls, tabs, presets) */
.keycap-sm {
  background: #262639;
  border: 1px solid var(--wm-surface1);
  border-bottom: 2.5px solid var(--wm-crust);
  border-radius: 7px;
  color: #bac2de;
  box-shadow: none !important;
  transition: background-color 0.12s ease, border-color 0.12s ease, color 0.12s ease, transform 0.08s ease, border-bottom-width 0.08s ease;
}

.keycap-sm:hover {
  background: #2f2f46;
  color: var(--wm-title);
}

.keycap-sm:active {
  transform: translateY(1.5px);
  border-bottom-width: 1px;
}

.keycap-sm-active {
  background: rgba(203, 166, 247, 0.18);
  border-color: var(--wm-mauve);
  border-bottom-color: #6c4f9c;
  color: var(--wm-mauve);
}

.keycap-sm-active:hover {
  background: rgba(203, 166, 247, 0.25);
  color: var(--wm-mauve);
}

/* Digital Monospace Timer Readout */
.timer-chip {
  background: var(--wm-crust);
  border: 1px solid var(--wm-surface0);
  border-radius: 7px;
  color: var(--wm-peach);
  font-family: ui-monospace, "SF Mono", "JetBrains Mono", Menlo, monospace;
}

/* Bit Mascot & Status Animations */
@keyframes wm-breathe {
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-3px); }
}

@keyframes wm-head-bob {
  0%, 100% { transform: translateY(0px) rotate(0deg); }
  50% { transform: translateY(-3px) rotate(-1.5deg); }
}

@keyframes wm-eye-scan {
  0%, 100% { transform: translateX(-1.5px); }
  50% { transform: translateX(2px); }
}

@keyframes wm-joy-hop {
  0%, 100% { transform: translateY(0px) scale(1); }
  40% { transform: translateY(-6px) scale(1.04); }
}

@keyframes wm-blink-cursor {
  0%, 49% { opacity: 1; }
  50%, 100% { opacity: 0.2; }
}

@keyframes wm-zzz {
  0% { opacity: 0; transform: translate(0px, 2px); }
  50% { opacity: 0.85; }
  100% { opacity: 0; transform: translate(5px, -8px); }
}

@keyframes wm-pulse-dot {
  0%, 100% { opacity: 0.45; transform: scale(0.9); }
  50% { opacity: 1; transform: scale(1.15); }
}

.wm-anim-breathe { animation: wm-breathe 3.6s ease-in-out infinite; }
.wm-anim-bob { animation: wm-head-bob 1.5s ease-in-out infinite; }
.wm-anim-scan { animation: wm-eye-scan 1.8s ease-in-out infinite; }
.wm-anim-hop { animation: wm-joy-hop 1s ease-in-out infinite; }
.wm-anim-cursor { animation: wm-blink-cursor 0.9s steps(1) infinite; }
.wm-anim-zzz { animation: wm-zzz 2.6s ease-in-out infinite; }
.wm-anim-dot { animation: wm-pulse-dot 1.3s ease-in-out infinite; }
```

- [ ] **Step 4: Run test and build to verify they pass**

Run: `npm test && npm run build`
Expected: PASS (2/2 tests pass, Vite production build succeeds)

- [ ] **Step 5: Commit**

```bash
git add .gitignore index.html package.json src/App.css tests/render-tsx.mjs tests/design-tokens.test.mjs
git commit -m "feat(theme): add Catppuccin Cozy design tokens, keycap styles, and test harness"
```

---

### Task 2: Bit Mascot SVG Component & Companion Avatar Integration

**Files:**
- Create: `src/components/BitMascot.tsx`
- Modify: `src/components/CompanionAvatar.tsx`
- Create: `tests/bit-mascot.test.mjs`

**Interfaces:**
- Consumes: `CompanionMood` from `src/types.ts`, animation classes `.wm-anim-*` from `src/App.css`
- Produces:
  - `export interface BitMascotProps { mood: CompanionMood; isHovered?: boolean; size?: number; }`
  - `export const BitMascot: React.FC<BitMascotProps>` in `src/components/BitMascot.tsx`
  - Updated `export const CompanionAvatar: React.FC<CompanionAvatarProps>` in `src/components/CompanionAvatar.tsx` (props unchanged: `{ mood, onClick, onTestClick }`)

- [ ] **Step 1: Write the failing test for `BitMascot` and `CompanionAvatar`**

Create `tests/bit-mascot.test.mjs`:

```javascript
import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { loadTsxModule } from './render-tsx.mjs';

test('BitMascot renders distinct SVG states for idle, hover, active, and success', async () => {
  const { BitMascot } = await loadTsxModule('src/components/BitMascot.tsx');

  const idleHtml = renderToStaticMarkup(React.createElement(BitMascot, { mood: 'idle', isHovered: false }));
  assert.ok(idleHtml.includes('data-bit-state="idle"'), 'idle state attribute expected');
  assert.ok(idleHtml.includes('zZz'), 'idle state should show sleeping zZz');
  assert.ok(idleHtml.includes('wm-anim-breathe'), 'idle state should breathe slowly');

  const hoverHtml = renderToStaticMarkup(React.createElement(BitMascot, { mood: 'idle', isHovered: true }));
  assert.ok(hoverHtml.includes('data-bit-state="hover"'), 'hover wink state expected');
  assert.ok(!hoverHtml.includes('zZz'), 'hover state should hide zZz');

  const activeHtml = renderToStaticMarkup(React.createElement(BitMascot, { mood: 'active' }));
  assert.ok(activeHtml.includes('data-bit-state="active"'), 'active state expected');
  assert.ok(activeHtml.includes('&gt;_'), 'active state should show >_ terminal prompt on CRT');
  assert.ok(activeHtml.includes('wm-anim-bob'), 'active state should bob head');

  const successHtml = renderToStaticMarkup(React.createElement(BitMascot, { mood: 'success' }));
  assert.ok(successHtml.includes('data-bit-state="success"'), 'success state expected');
  assert.ok(successHtml.includes('✦'), 'success state should show celebratory sparkles');
  assert.ok(successHtml.includes('wm-anim-hop'), 'success state should hop joyfully');
});

test('CompanionAvatar adapts mascot size between idle (76) and active (64) and shows keycap badge only in idle', async () => {
  const { CompanionAvatar } = await loadTsxModule('src/components/CompanionAvatar.tsx');

  const idleHtml = renderToStaticMarkup(React.createElement(CompanionAvatar, { mood: 'idle' }));
  assert.ok(idleHtml.includes('width="76"'), 'idle avatar should render at 76px');
  assert.ok(idleHtml.includes('WaitMate'), 'idle avatar should show WaitMate keycap badge');

  const activeHtml = renderToStaticMarkup(React.createElement(CompanionAvatar, { mood: 'active' }));
  assert.ok(activeHtml.includes('width="64"'), 'active avatar should render at 64px to preserve 460px window height');
  assert.ok(!activeHtml.includes('WaitMate'), 'active avatar should hide idle WaitMate badge');
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/bit-mascot.test.mjs`
Expected: FAIL because `src/components/BitMascot.tsx` does not exist yet

- [ ] **Step 3: Implement `src/components/BitMascot.tsx` and update `src/components/CompanionAvatar.tsx`**

Create `src/components/BitMascot.tsx`:

```tsx
import React from 'react';
import { CompanionMood } from '../types';

export interface BitMascotProps {
  mood: CompanionMood;
  isHovered?: boolean;
  size?: number;
}

export const BitMascot: React.FC<BitMascotProps> = ({
  mood,
  isHovered = false,
  size = 76,
}) => {
  const isSleeping = (mood === 'idle' || mood === 'sleeping') && !isHovered;
  const isWinking = (mood === 'idle' || mood === 'sleeping') && isHovered;
  const isActive = mood === 'active';
  const isSuccess = mood === 'success';

  const visualState = isSuccess
    ? 'success'
    : isActive
    ? 'active'
    : isWinking
    ? 'hover'
    : 'idle';

  const animClass = isSuccess
    ? 'wm-anim-hop'
    : isActive
    ? 'wm-anim-bob'
    : isWinking
    ? 'transition-transform duration-150 scale-105'
    : 'wm-anim-breathe';

  const shellFill = isSleeping ? '#262637' : '#313244';
  const shellStroke = isSuccess
    ? '#a6e3a1'
    : isActive
    ? '#89dceb'
    : isWinking
    ? '#6c7086'
    : '#45475a';
  const headbandStroke = isSleeping ? '#585b70' : '#cba6f7';
  const earcupFill = isSleeping ? '#45475a' : '#f38ba8';
  const ledColor = isSuccess
    ? '#a6e3a1'
    : isActive
    ? '#cba6f7'
    : isWinking
    ? '#fab387'
    : '#45475a';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 84 84"
      fill="none"
      data-bit-state={visualState}
      className={`${animClass} block overflow-visible select-none`}
      aria-label={`Bit companion (${visualState})`}
    >
      {/* Lo-Fi Headband */}
      <path
        d="M13 41V32C13 17 24 11 42 11C60 11 71 17 71 32V41"
        stroke={headbandStroke}
        strokeWidth="3.5"
        strokeLinecap="round"
      />

      {/* Status LED under headband */}
      <circle
        cx="56"
        cy="17"
        r="3"
        fill={ledColor}
        className={isActive ? 'wm-anim-dot' : undefined}
      />

      {/* Idle zZz */}
      {isSleeping && (
        <text
          x="56"
          y="16"
          fill="#7f849c"
          fontSize="10"
          fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
          fontWeight="bold"
          className="wm-anim-zzz"
        >
          zZz
        </text>
      )}

      {/* Success Sparkles */}
      {isSuccess && (
        <g>
          <text x="61" y="17" fill="#f9e2af" fontSize="12">
            ✦
          </text>
          <text x="11" y="21" fill="#a6e3a1" fontSize="10">
            ✦
          </text>
        </g>
      )}

      {/* CRT Rounded Body */}
      <rect
        x="16"
        y="19"
        width="52"
        height="47"
        rx="14"
        fill={shellFill}
        stroke={shellStroke}
        strokeWidth="2"
      />
      {/* Bottom Keycap Bevel Shading */}
      <path
        d="M18 55C18 61 22.5 65 28 65H56C61.5 65 66 61 66 55"
        fill="#1e1e2e"
        opacity="0.55"
      />

      {/* Headset Earcups */}
      <rect
        x="9"
        y="34"
        width="8"
        height="17"
        rx="4"
        fill={earcupFill}
        stroke="#181825"
        strokeWidth="1.5"
      />
      <rect
        x="67"
        y="34"
        width="8"
        height="17"
        rx="4"
        fill={earcupFill}
        stroke="#181825"
        strokeWidth="1.5"
      />

      {/* Inner Dark CRT Screen */}
      <rect
        x="22"
        y="25"
        width="40"
        height="28"
        rx="8"
        fill="#11111b"
        stroke="#181825"
        strokeWidth="1.5"
      />

      {/* Front Mini Keycaps */}
      <rect
        x="25"
        y="57"
        width="10"
        height="4"
        rx="2"
        fill={isSleeping ? '#585b70' : '#fab387'}
      />
      <circle
        cx="53"
        cy="59"
        r="2.2"
        fill={isSleeping ? '#45475a' : '#a6e3a1'}
      />
      <circle
        cx="59"
        cy="59"
        r="2.2"
        fill={isSleeping ? '#45475a' : '#89dceb'}
      />

      {/* FACE 1: IDLE SLEEPING */}
      {isSleeping && (
        <g>
          <path
            d="M29 38C30.5 40 33.5 40 35 38"
            stroke="#6c7086"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <path
            d="M49 38C50.5 40 53.5 40 55 38"
            stroke="#6c7086"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <path
            d="M39 43.5Q42 45 45 43.5"
            stroke="#6c7086"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </g>
      )}

      {/* FACE 2: HOVER WINK */}
      {isWinking && (
        <g>
          <path
            d="M29 38.5C31 35 35 35 37 38.5"
            stroke="#fab387"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <rect x="48" y="33.5" width="6" height="8" rx="3" fill="#fab387" />
          <circle cx="52" cy="35.5" r="1.3" fill="#ffffff" />
          <ellipse cx="27" cy="43" rx="2.5" ry="1.4" fill="#f38ba8" opacity="0.5" />
          <ellipse cx="57" cy="43" rx="2.5" ry="1.4" fill="#f38ba8" opacity="0.5" />
          <path
            d="M38.5 44Q42 47 45.5 44"
            stroke="#fab387"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
        </g>
      )}

      {/* FACE 3: ACTIVE THINKING */}
      {isActive && (
        <g>
          <text
            x="25"
            y="32"
            fill="#a6e3a1"
            fontSize="6.5"
            fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
            fontWeight="bold"
            className="wm-anim-cursor"
          >
            &gt;_
          </text>
          <g className="wm-anim-scan">
            <rect x="30" y="34" width="6" height="8" rx="3" fill="#89dceb" />
            <circle cx="34" cy="36" r="1.4" fill="#ffffff" />
            <rect x="48" y="34" width="6" height="8" rx="3" fill="#89dceb" />
            <circle cx="52" cy="36" r="1.4" fill="#ffffff" />
          </g>
          <ellipse cx="27" cy="43.5" rx="2.5" ry="1.4" fill="#f38ba8" opacity="0.55" />
          <ellipse cx="57" cy="43.5" rx="2.5" ry="1.4" fill="#f38ba8" opacity="0.55" />
          <path
            d="M38 44Q40 46.5 42 44.5Q44 46.5 46 44"
            stroke="#cba6f7"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </g>
      )}

      {/* FACE 4: SUCCESS HAPPY */}
      {isSuccess && (
        <g>
          <path
            d="M28.5 38.5C30.5 34.5 34.5 34.5 36.5 38.5"
            stroke="#a6e3a1"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <path
            d="M47.5 38.5C49.5 34.5 53.5 34.5 55.5 38.5"
            stroke="#a6e3a1"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <ellipse cx="27" cy="42.5" rx="3" ry="1.8" fill="#f38ba8" opacity="0.7" />
          <ellipse cx="57" cy="42.5" rx="3" ry="1.8" fill="#f38ba8" opacity="0.7" />
          <path
            d="M37 41.5H47C47 46 44.8 48 42 48C39.2 48 37 46 37 41.5Z"
            fill="#a6e3a1"
          />
        </g>
      )}
    </svg>
  );
};
```

Replace `src/components/CompanionAvatar.tsx` with:

```tsx
import { useRef, useState } from 'react';
import { GripVertical } from 'lucide-react';
import { invoke } from '@tauri-apps/api/core';
import { CompanionMood } from '../types';
import { BitMascot } from './BitMascot';

interface CompanionAvatarProps {
  mood: CompanionMood;
  onClick?: () => void;
  onTestClick?: () => void;
}

export const CompanionAvatar: React.FC<CompanionAvatarProps> = ({
  mood,
  onClick,
}) => {
  const dragStartRef = useRef<{ x: number; y: number; time: number } | null>(null);
  const [isHovered, setIsHovered] = useState(false);

  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.button !== 0) return;
    dragStartRef.current = { x: e.clientX, y: e.clientY, time: Date.now() };

    try {
      invoke('start_dragging');
    } catch (err) {
      console.warn('start_dragging error:', err);
    }
  };

  const handleMouseUp = (e: React.MouseEvent) => {
    if (!dragStartRef.current) return;
    const dx = Math.abs(e.clientX - dragStartRef.current.x);
    const dy = Math.abs(e.clientY - dragStartRef.current.y);
    const dt = Date.now() - dragStartRef.current.time;

    if (dx < 6 && dy < 6 && dt < 400) {
      if (onClick) onClick();
    }
    dragStartRef.current = null;
  };

  const isIdle = mood === 'idle' || mood === 'sleeping';
  const mascotSize = isIdle ? 76 : 64;

  return (
    <div className="relative flex flex-col items-center select-none group">
      <div
        onMouseDown={handleMouseDown}
        onMouseUp={handleMouseUp}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className={`relative flex items-center justify-center cursor-grab active:cursor-grabbing ${
          isIdle ? 'pb-3 pt-1 px-2' : 'p-0.5'
        }`}
        title="Drag to move • Click to open"
      >
        {/* Subtle drag handle on hover */}
        <div className="absolute -left-1 opacity-0 group-hover:opacity-50 transition-opacity pointer-events-none text-[#9399b2]">
          <GripVertical className="w-3.5 h-3.5" />
        </div>

        <BitMascot mood={mood} isHovered={isHovered} size={mascotSize} />

        {/* Tactile keycap label in idle mode */}
        {isIdle && (
          <div className="absolute bottom-0 z-20 px-2 py-0.5 rounded-md text-[9px] font-mono font-semibold tracking-wide bg-[#181825] text-[#9399b2] group-hover:text-[#f5e0dc] border border-[#313244] border-b-2 border-b-[#11111b] transition-colors">
            WaitMate
          </div>
        )}
      </div>
    </div>
  );
};
```

- [ ] **Step 4: Run tests and build to verify they pass**

Run: `npm test && npm run build`
Expected: PASS (all tests in `design-tokens` and `bit-mascot` pass, `tsc && vite build` succeeds)

- [ ] **Step 5: Commit**

```bash
git add src/components/BitMascot.tsx src/components/CompanionAvatar.tsx tests/bit-mascot.test.mjs
git commit -m "feat(mascot): add animated Bit Lo-Fi Headset SVG mascot and avatar states"
```

---

### Task 3: Activity Hub, Onboarding & Success Banner Panels

**Files:**
- Modify: `src/components/MiniGame.tsx`
- Modify: `src/components/WelcomeCard.tsx`
- Modify: `src/components/SuccessBanner.tsx`
- Create: `tests/panels.test.mjs`

**Interfaces:**
- Consumes: `BitMascot` from `src/components/BitMascot.tsx`, `.bit-panel` / `.keycap-row` / `.keycap-sm` / `.keycap-sm-active` / `.timer-chip` from `src/App.css`, `GameStats` / `StartPayload` / `StopPayload` from `src/types.ts`
- Produces: Restyled `MiniGame`, `WelcomeCard`, and `SuccessBanner` preserving exact existing prop interfaces consumed by `src/App.tsx`

- [ ] **Step 1: Write the failing test for `MiniGame`, `WelcomeCard`, and `SuccessBanner`**

Create `tests/panels.test.mjs`:

```javascript
import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { loadTsxModule } from './render-tsx.mjs';

const sampleStats = {
  score: 140,
  highScore: 140,
  clicks: 0,
  cps: 0,
  multiplier: 1,
  elapsedSeconds: 24,
};

test('MiniGame renders Cozy Terminal header and 3 keycap hub cards', async () => {
  const { MiniGame } = await loadTsxModule('src/components/MiniGame.tsx');
  const html = renderToStaticMarkup(
    React.createElement(MiniGame, {
      stats: sampleStats,
      startPayload: { model: 'Claude' },
      keepOpen: true,
      onToggleKeepOpen: () => {},
      onClose: () => {},
    })
  );

  assert.ok(html.includes('bit-panel'), 'MiniGame must use bit-panel container');
  assert.ok(html.includes('&gt;_ Claude'), 'Header should show >_ Claude terminal badge');
  assert.ok(html.includes('0:24'), 'Header should format elapsed time');
  assert.ok(html.includes('Pinned'), 'Header should show Pinned keycap state');
  assert.ok(html.includes('Pixel Snake'), 'Hub should include Pixel Snake card');
  assert.ok(html.includes('Lo-Fi &amp; Clips'), 'Hub should include Lo-Fi & Clips card');
  assert.ok(html.includes('Dev &amp; World Wire'), 'Hub should include Dev & World Wire card');
});

test('WelcomeCard introduces Bit with embedded BitMascot and English copy', async () => {
  const { WelcomeCard } = await loadTsxModule('src/components/WelcomeCard.tsx');
  const html = renderToStaticMarkup(React.createElement(WelcomeCard, { onDismiss: () => {} }));

  assert.ok(html.includes('bit-panel'), 'WelcomeCard must use bit-panel');
  assert.ok(html.includes("Hi, I&#x27;m Bit") || html.includes("Hi, I'm Bit"), 'WelcomeCard should introduce Bit');
  assert.ok(html.includes('data-bit-state="active"'), 'WelcomeCard should embed active BitMascot');
  assert.ok(html.includes("Let&#x27;s code together") || html.includes("Let's code together"), 'CTA copy expected');
});

test('SuccessBanner renders >_ READY! monospace header and NEW HI! badge on high score', async () => {
  const { SuccessBanner } = await loadTsxModule('src/components/SuccessBanner.tsx');
  const html = renderToStaticMarkup(
    React.createElement(SuccessBanner, {
      stats: sampleStats,
      stopPayload: { summary: 'Refactoring complete.' },
      onClose: () => {},
    })
  );

  assert.ok(html.includes('bit-panel'), 'SuccessBanner must use bit-panel');
  assert.ok(html.includes('&gt;_ READY!'), 'SuccessBanner should display >_ READY!');
  assert.ok(html.includes('Refactoring complete.'), 'SuccessBanner should display summary');
  assert.ok(html.includes('NEW HI!'), 'SuccessBanner should celebrate new high score');
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/panels.test.mjs`
Expected: FAIL (`MiniGame must use bit-panel container`)

- [ ] **Step 3: Update `src/components/MiniGame.tsx`, `src/components/WelcomeCard.tsx`, and `src/components/SuccessBanner.tsx`**

Replace `src/components/MiniGame.tsx` with:

```tsx
import { useState, useEffect } from 'react';
import { Clock, GripHorizontal, Gamepad2, X, ArrowLeft, Headphones, Pin, Newspaper } from 'lucide-react';
import { invoke } from '@tauri-apps/api/core';
import { GameStats, StartPayload } from '../types';
import { SnakeGame } from './SnakeGame';
import { YouTubePlayer } from './YouTubePlayer';
import { NewsReader } from './NewsReader';

interface MiniGameProps {
  stats: GameStats;
  startPayload: StartPayload | null;
  keepOpen?: boolean;
  onToggleKeepOpen?: () => void;
  onClose: () => void;
}

type ActiveView = 'hub' | 'snake' | 'youtube' | 'news';

export const MiniGame: React.FC<MiniGameProps> = ({
  stats,
  startPayload,
  keepOpen = false,
  onToggleKeepOpen,
  onClose,
}) => {
  const [view, setView] = useState<ActiveView>('hub');
  const [snakeHighScore, setSnakeHighScore] = useState<number>(0);

  useEffect(() => {
    const savedSnake = localStorage.getItem('waitmate_snake_highscore');
    if (savedSnake) setSnakeHighScore(parseInt(savedSnake, 10));
  }, [view]);

  const handleHeaderMouseDown = (e: React.MouseEvent) => {
    if (e.button === 0) {
      try {
        invoke('start_dragging');
      } catch (err) {
        console.warn('start_dragging error:', err);
      }
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  return (
    <div className="w-80 bit-panel p-3 select-none">
      {/* Terminal Status Bar Header */}
      <div
        onMouseDown={handleHeaderMouseDown}
        className="flex items-center justify-between border-b border-dashed border-[#313244] pb-2 mb-2.5 cursor-grab active:cursor-grabbing"
      >
        <div className="flex items-center space-x-1.5 min-w-0">
          {view !== 'hub' && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                setView('hub');
              }}
              className="keycap-sm p-1 cursor-pointer"
              title="Back to Hub"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
            </button>
          )}

          <div className="flex items-center space-x-1.5 px-2 py-0.5 rounded-lg bg-[#181825] border border-[#313244] min-w-0">
            <span className="w-1.5 h-1.5 rounded-full bg-[#a6e3a1] wm-anim-dot flex-shrink-0" />
            <span className="text-[11px] font-mono font-bold text-[#cba6f7] truncate max-w-[96px]">
              {`>_ ${startPayload?.model || 'AI'}`}
            </span>
          </div>

          <GripHorizontal className="w-3 h-3 text-[#6c7086] flex-shrink-0" />
        </div>

        <div className="flex items-center space-x-1.5 flex-shrink-0">
          {onToggleKeepOpen && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onToggleKeepOpen();
              }}
              className={`keycap-sm flex items-center space-x-1 px-1.5 py-0.5 text-[10px] font-semibold cursor-pointer ${
                keepOpen ? 'keycap-sm-active' : ''
              }`}
              title={
                keepOpen
                  ? "Keep open: Enabled (won't auto-close when AI finishes)"
                  : 'Auto-close: Enabled (click to keep open)'
              }
            >
              <Pin
                className={`w-3 h-3 transition-transform ${
                  keepOpen ? 'fill-[#cba6f7] text-[#cba6f7] -rotate-45' : 'text-[#9399b2]'
                }`}
              />
              <span>{keepOpen ? 'Pinned' : 'Auto'}</span>
            </button>
          )}

          <div className="timer-chip flex items-center space-x-1 px-2 py-0.5 text-[11px] font-bold">
            <Clock className="w-3 h-3 text-[#fab387]" />
            <span>{formatTime(stats.elapsedSeconds)}</span>
          </div>

          <button
            onClick={(e) => {
              e.stopPropagation();
              onClose();
            }}
            className="keycap-sm p-1 cursor-pointer"
            title="Close"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* VIEW 1: ACTIVITY HUB */}
      {view === 'hub' && (
        <div className="animate-in fade-in duration-150 space-y-1.5 py-0.5">
          {/* Pixel Snake */}
          <button
            onClick={() => setView('snake')}
            className="w-full p-2.5 keycap-row flex items-center justify-between group cursor-pointer"
          >
            <div className="flex items-center space-x-3">
              <div className="p-2 rounded-xl bg-[#a6e3a1]/12 text-[#a6e3a1] border border-[#a6e3a1]/30 group-hover:scale-105 transition-transform">
                <Gamepad2 className="w-4 h-4" />
              </div>
              <div className="text-left">
                <div className="text-xs font-bold text-[#f5e0dc] group-hover:text-[#a6e3a1] transition-colors">
                  Pixel Snake
                </div>
                <div className="text-[10px] text-[#a6e3a1] font-mono">
                  HI-SCORE: {snakeHighScore}
                </div>
              </div>
            </div>
            <span className="font-mono text-xs text-[#6c7086] group-hover:text-[#a6e3a1] transition-colors pr-0.5">
              ↵
            </span>
          </button>

          {/* Lo-Fi & Clips */}
          <button
            onClick={() => setView('youtube')}
            className="w-full p-2.5 keycap-row flex items-center justify-between group cursor-pointer"
          >
            <div className="flex items-center space-x-3">
              <div className="p-2 rounded-xl bg-[#f38ba8]/12 text-[#f38ba8] border border-[#f38ba8]/30 group-hover:scale-105 transition-transform">
                <Headphones className="w-4 h-4" />
              </div>
              <div className="text-left">
                <div className="text-xs font-bold text-[#f5e0dc] group-hover:text-[#f38ba8] transition-colors">
                  Lo-Fi &amp; Clips
                </div>
                <div className="text-[10px] text-[#9399b2]">
                  Ambient beats &amp; random videos
                </div>
              </div>
            </div>
            <span className="font-mono text-xs text-[#6c7086] group-hover:text-[#f38ba8] transition-colors pr-0.5">
              ↵
            </span>
          </button>

          {/* Dev & World Wire */}
          <button
            onClick={() => setView('news')}
            className="w-full p-2.5 keycap-row flex items-center justify-between group cursor-pointer"
          >
            <div className="flex items-center space-x-3">
              <div className="p-2 rounded-xl bg-[#89dceb]/12 text-[#89dceb] border border-[#89dceb]/30 group-hover:scale-105 transition-transform">
                <Newspaper className="w-4 h-4" />
              </div>
              <div className="text-left">
                <div className="text-xs font-bold text-[#f5e0dc] group-hover:text-[#89dceb] transition-colors">
                  Dev &amp; World Wire
                </div>
                <div className="text-[10px] text-[#9399b2]">
                  Live Top · Tech · World feeds
                </div>
              </div>
            </div>
            <span className="font-mono text-xs text-[#6c7086] group-hover:text-[#89dceb] transition-colors pr-0.5">
              ↵
            </span>
          </button>

          {/* Subtle Dismiss */}
          <button
            onClick={onClose}
            className="w-full mt-0.5 py-1 rounded-lg text-[11px] font-mono text-[#6c7086] hover:text-[#cdd6f4] transition-colors cursor-pointer text-center"
          >
            [esc] Hide panel
          </button>
        </div>
      )}

      {/* VIEW 2: SNAKE */}
      {view === 'snake' && (
        <div className="animate-in fade-in duration-150">
          <SnakeGame />
        </div>
      )}

      {/* VIEW 3: YOUTUBE */}
      {view === 'youtube' && (
        <div className="animate-in fade-in duration-150">
          <YouTubePlayer />
        </div>
      )}

      {/* VIEW 4: NEWS */}
      {view === 'news' && (
        <div className="animate-in fade-in duration-150">
          <NewsReader onBack={() => setView('hub')} />
        </div>
      )}
    </div>
  );
};
```

Replace `src/components/WelcomeCard.tsx` with:

```tsx
import React from 'react';
import { Sparkles, Terminal, Gamepad2, Pin, ArrowRight } from 'lucide-react';
import { BitMascot } from './BitMascot';

interface WelcomeCardProps {
  onDismiss: () => void;
}

export const WelcomeCard: React.FC<WelcomeCardProps> = ({ onDismiss }) => {
  return (
    <div className="w-80 bit-panel p-4 select-none animate-in fade-in zoom-in-95 duration-200">
      {/* Header with Bit */}
      <div className="flex items-center space-x-2.5 mb-3">
        <div className="w-11 h-11 rounded-xl bg-[#181825] border border-[#313244] flex items-center justify-center flex-shrink-0">
          <BitMascot mood="active" size={40} />
        </div>
        <div>
          <h2 className="text-sm font-extrabold text-[#f5e0dc] flex items-center space-x-1.5">
            <span>Hi, I&apos;m Bit · WaitMate</span>
            <Sparkles className="w-3.5 h-3.5 text-[#f9e2af]" />
          </h2>
          <p className="text-[11px] text-[#9399b2]">Your cozy AI coding companion</p>
        </div>
      </div>

      {/* Feature Highlights */}
      <div className="space-y-2 mb-3.5 text-xs">
        <div className="flex items-start space-x-2.5 p-2 rounded-xl bg-[#181825] border border-[#313244]">
          <div className="mt-0.5 p-1 rounded-md bg-[#cba6f7]/15 text-[#cba6f7]">
            <Terminal className="w-3.5 h-3.5" />
          </div>
          <div>
            <span className="font-bold text-[#f5e0dc] block text-[11px]">Auto AI Detection</span>
            <span className="text-[10px] text-[#9399b2] leading-tight block">
              Wakes up automatically when Antigravity, Claude, or Aider starts thinking.
            </span>
          </div>
        </div>

        <div className="flex items-start space-x-2.5 p-2 rounded-xl bg-[#181825] border border-[#313244]">
          <div className="mt-0.5 p-1 rounded-md bg-[#a6e3a1]/15 text-[#a6e3a1]">
            <Gamepad2 className="w-3.5 h-3.5" />
          </div>
          <div>
            <span className="font-bold text-[#f5e0dc] block text-[11px]">Cozy Micro-Breaks</span>
            <span className="text-[10px] text-[#9399b2] leading-tight block">
              Play CRT Snake, tune into Lo-Fi beats, or skim live tech headlines.
            </span>
          </div>
        </div>

        <div className="flex items-start space-x-2.5 p-2 rounded-xl bg-[#181825] border border-[#313244]">
          <div className="mt-0.5 p-1 rounded-md bg-[#89dceb]/15 text-[#89dceb]">
            <Pin className="w-3.5 h-3.5" />
          </div>
          <div>
            <span className="font-bold text-[#f5e0dc] block text-[11px]">Auto-Hide or Pin</span>
            <span className="text-[10px] text-[#9399b2] leading-tight block">
              Retracts the instant your answer arrives, or toggle Pinned to stay open.
            </span>
          </div>
        </div>
      </div>

      {/* Lavender Keycap CTA */}
      <button
        onClick={onDismiss}
        className="w-full py-2 px-3 rounded-xl bg-[#cba6f7] hover:bg-[#d6b8fa] text-[#11111b] font-extrabold text-xs border border-[#cba6f7] border-b-[3px] border-b-[#7c52b5] active:translate-y-[1.5px] active:border-b transition-all cursor-pointer flex items-center justify-center space-x-1.5"
      >
        <span>Let&apos;s code together</span>
        <ArrowRight className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};
```

Replace `src/components/SuccessBanner.tsx` with:

```tsx
import { Sparkles, Trophy, X } from 'lucide-react';
import { GameStats, StopPayload } from '../types';

interface SuccessBannerProps {
  stats: GameStats;
  stopPayload: StopPayload | null;
  onClose?: () => void;
}

export const SuccessBanner: React.FC<SuccessBannerProps> = ({ stats, stopPayload, onClose }) => {
  const isNewHighScore = stats.score > 0 && stats.score >= stats.highScore;

  return (
    <div className="w-80 bit-panel !border-[#a6e3a1]/70 p-3 select-none relative">
      {onClose && (
        <button
          onClick={onClose}
          className="absolute top-2.5 right-2.5 keycap-sm p-1 cursor-pointer"
          title="Close"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      )}

      <div className="flex items-center space-x-2.5 mb-2.5 pr-7">
        <div className="p-1.5 rounded-xl bg-[#a6e3a1]/15 text-[#a6e3a1] border border-[#a6e3a1]/35">
          <Sparkles className="w-4 h-4" />
        </div>
        <div className="min-w-0">
          <h3 className="text-xs font-mono font-extrabold text-[#a6e3a1]">
            {'>_ READY!'}
          </h3>
          <p className="text-[11px] text-[#9399b2] truncate max-w-[195px]">
            {stopPayload?.summary || 'AI response is ready.'}
          </p>
        </div>
      </div>

      <div className="p-2.5 rounded-xl bg-[#181825] border border-[#313244] flex items-center justify-between font-mono">
        <div>
          <span className="text-[9px] uppercase font-bold text-[#6c7086] block">Break Score</span>
          <span className="text-sm font-extrabold text-[#a6e3a1]">
            {stats.score} <span className="text-[11px] font-normal text-[#6c7086]">pts</span>
          </span>
        </div>

        {isNewHighScore ? (
          <div className="flex items-center space-x-1 px-2 py-0.5 rounded-md bg-[#f9e2af]/15 border border-[#f9e2af]/35 text-[#f9e2af] text-[10px] font-bold">
            <Trophy className="w-3 h-3 text-[#f9e2af]" />
            <span>NEW HI!</span>
          </div>
        ) : (
          <span className="text-[11px] text-[#9399b2]">
            BEST: {stats.highScore}
          </span>
        )}
      </div>
    </div>
  );
};
```

- [ ] **Step 4: Run tests and build to verify they pass**

Run: `npm test && npm run build`
Expected: PASS (all tests pass, Vite build succeeds)

- [ ] **Step 5: Commit**

```bash
git add src/components/MiniGame.tsx src/components/WelcomeCard.tsx src/components/SuccessBanner.tsx tests/panels.test.mjs
git commit -m "feat(ui): restyle Activity Hub, WelcomeCard, and SuccessBanner with Cozy Keycaps theme"
```

---

### Task 4: Mini-Apps Restyling — CRT Snake, Lo-Fi YouTube & Tech Wire

**Files:**
- Modify: `src/components/SnakeGame.tsx`
- Modify: `src/components/YouTubePlayer.tsx`
- Modify: `src/components/NewsReader.tsx`
- Create: `tests/mini-apps.test.mjs`

**Interfaces:**
- Consumes: `.keycap-sm`, `.keycap-sm-active`, `.keycap-row` from `src/App.css`
- Produces: Restyled `SnakeGame`, `YouTubePlayer`, and `NewsReader` preserving exact props and `localStorage` keys (`waitmate_snake_highscore`, `waitmate_yt_query`, `waitmate_yt_seen`)

- [ ] **Step 1: Write the failing test for `SnakeGame`, `YouTubePlayer`, and `NewsReader`**

Create `tests/mini-apps.test.mjs`:

```javascript
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { loadTsxModule } from './render-tsx.mjs';

globalThis.localStorage = {
  getItem: () => null,
  setItem: () => {},
};

test('SnakeGame uses Catppuccin CRT canvas palette, cute head eyes, and monospace controls', async () => {
  const src = fs.readFileSync('src/components/SnakeGame.tsx', 'utf8');
  assert.ok(src.includes('#11111b'), 'Snake canvas background must be CRT crust #11111b');
  assert.ok(src.includes('#a6e3a1'), 'Snake head must use mint #a6e3a1');
  assert.ok(src.includes('#f38ba8'), 'Regular food must use pink #f38ba8');

  const { SnakeGame } = await loadTsxModule('src/components/SnakeGame.tsx');
  const html = renderToStaticMarkup(React.createElement(SnakeGame));
  assert.ok(html.includes('SCORE'), 'Score readout expected');
  assert.ok(html.includes('[SPACE] Replay'), 'Monospace replay hint expected');
});

test('YouTubePlayer renders terminal search bar and keycap topic presets', async () => {
  const { YouTubePlayer } = await loadTsxModule('src/components/YouTubePlayer.tsx');
  const html = renderToStaticMarkup(React.createElement(YouTubePlayer));
  assert.ok(html.includes('keycap-sm'), 'YouTube presets and buttons should use keycap-sm');
  assert.ok(html.includes('Lo-Fi'), 'Lo-Fi preset expected');
  assert.ok(html.includes('bg-[#f38ba8]'), 'Pink keycap Go button expected');
});

test('NewsReader uses keycap tabs and enforces max-h-[250px] vertical budget', async () => {
  const { NewsReader } = await loadTsxModule('src/components/NewsReader.tsx');
  const html = renderToStaticMarkup(React.createElement(NewsReader, { onBack: () => {} }));
  assert.ok(html.includes('keycap-sm'), 'Category tabs should use keycap-sm');
  assert.ok(html.includes('max-h-[250px]'), 'News list must cap height at 250px to fit 460px window');
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/mini-apps.test.mjs`
Expected: FAIL (`Snake canvas background must be CRT crust #11111b`)

- [ ] **Step 3: Update `src/components/SnakeGame.tsx`, `src/components/YouTubePlayer.tsx`, and `src/components/NewsReader.tsx`**

Replace `src/components/SnakeGame.tsx` with:

```tsx
import { useState, useEffect, useRef, useCallback } from 'react';
import { Trophy, RefreshCw } from 'lucide-react';

interface Position {
  x: number;
  y: number;
}

const GRID_COLS = 20;
const GRID_ROWS = 14;
const CELL_SIZE = 14; // 280 x 196 px
const INITIAL_SNAKE: Position[] = [
  { x: 6, y: 7 },
  { x: 5, y: 7 },
  { x: 4, y: 7 },
];
const INITIAL_DIRECTION = 'RIGHT';
const BASE_SPEED_MS = 135;

export const SnakeGame: React.FC = () => {
  const [snake, setSnake] = useState<Position[]>(INITIAL_SNAKE);
  const [food, setFood] = useState<Position & { isBonus?: boolean }>({ x: 14, y: 7, isBonus: false });
  const [isGameOver, setIsGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState<number>(() => {
    const saved = localStorage.getItem('waitmate_snake_highscore');
    return saved ? parseInt(saved, 10) : 0;
  });

  const nextDirectionRef = useRef<string>(INITIAL_DIRECTION);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const spawnFood = useCallback((currentSnake: Position[]): Position & { isBonus?: boolean } => {
    let newPos: Position;
    let collision = true;
    while (collision) {
      newPos = {
        x: Math.floor(Math.random() * GRID_COLS),
        y: Math.floor(Math.random() * GRID_ROWS),
      };
      collision = currentSnake.some((segment) => segment.x === newPos.x && segment.y === newPos.y);
    }
    const isBonus = Math.random() < 0.25;
    return { ...newPos!, isBonus };
  }, []);

  const resetGame = useCallback(() => {
    setSnake(INITIAL_SNAKE);
    nextDirectionRef.current = INITIAL_DIRECTION;
    setScore(0);
    setIsGameOver(false);
    setFood(spawnFood(INITIAL_SNAKE));
  }, [spawnFood]);

  const changeDirection = useCallback((newDir: string) => {
    const current = nextDirectionRef.current;
    if (newDir === 'UP' && current !== 'DOWN') nextDirectionRef.current = 'UP';
    if (newDir === 'DOWN' && current !== 'UP') nextDirectionRef.current = 'DOWN';
    if (newDir === 'LEFT' && current !== 'RIGHT') nextDirectionRef.current = 'LEFT';
    if (newDir === 'RIGHT' && current !== 'LEFT') nextDirectionRef.current = 'RIGHT';
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['ArrowUp', 'KeyW', 'KeyZ'].includes(e.code)) {
        e.preventDefault();
        changeDirection('UP');
      } else if (['ArrowDown', 'KeyS'].includes(e.code)) {
        e.preventDefault();
        changeDirection('DOWN');
      } else if (['ArrowLeft', 'KeyA', 'KeyQ'].includes(e.code)) {
        e.preventDefault();
        changeDirection('LEFT');
      } else if (['ArrowRight', 'KeyD'].includes(e.code)) {
        e.preventDefault();
        changeDirection('RIGHT');
      } else if (e.code === 'Space' && isGameOver) {
        e.preventDefault();
        resetGame();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [changeDirection, isGameOver, resetGame]);

  useEffect(() => {
    if (isGameOver) return;

    const currentSpeed = Math.max(65, BASE_SPEED_MS - Math.floor(score / 30) * 8);

    const gameInterval = setInterval(() => {
      setSnake((prevSnake) => {
        const head = prevSnake[0];
        const dir = nextDirectionRef.current;

        let newHead: Position;
        if (dir === 'UP') newHead = { x: head.x, y: head.y - 1 };
        else if (dir === 'DOWN') newHead = { x: head.x, y: head.y + 1 };
        else if (dir === 'LEFT') newHead = { x: head.x - 1, y: head.y };
        else newHead = { x: head.x + 1, y: head.y };

        if (
          newHead.x < 0 ||
          newHead.x >= GRID_COLS ||
          newHead.y < 0 ||
          newHead.y >= GRID_ROWS
        ) {
          setIsGameOver(true);
          return prevSnake;
        }

        if (prevSnake.some((seg) => seg.x === newHead.x && seg.y === newHead.y)) {
          setIsGameOver(true);
          return prevSnake;
        }

        const newSnake = [newHead, ...prevSnake];

        if (newHead.x === food.x && newHead.y === food.y) {
          const points = food.isBonus ? 30 : 10;
          setScore((s) => {
            const nextScore = s + points;
            if (nextScore > highScore) {
              setHighScore(nextScore);
              localStorage.setItem('waitmate_snake_highscore', nextScore.toString());
            }
            return nextScore;
          });
          setFood(spawnFood(newSnake));
        } else {
          newSnake.pop();
        }

        return newSnake;
      });
    }, currentSpeed);

    return () => clearInterval(gameInterval);
  }, [food, isGameOver, score, highScore, spawnFood]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // CRT Dark Phosphor Background
    ctx.fillStyle = '#11111b';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Subtle CRT Grid
    ctx.strokeStyle = 'rgba(205, 214, 244, 0.04)';
    ctx.lineWidth = 0.5;
    for (let x = 0; x <= GRID_COLS; x++) {
      ctx.beginPath();
      ctx.moveTo(x * CELL_SIZE, 0);
      ctx.lineTo(x * CELL_SIZE, GRID_ROWS * CELL_SIZE);
      ctx.stroke();
    }
    for (let y = 0; y <= GRID_ROWS; y++) {
      ctx.beginPath();
      ctx.moveTo(0, y * CELL_SIZE);
      ctx.lineTo(GRID_COLS * CELL_SIZE, y * CELL_SIZE);
      ctx.stroke();
    }

    // Food: Gold Bonus Orb or Cute Pink Apple with Mint Stem
    const fx = food.x * CELL_SIZE + CELL_SIZE / 2;
    const fy = food.y * CELL_SIZE + CELL_SIZE / 2;
    if (food.isBonus) {
      ctx.fillStyle = '#f9e2af';
      ctx.beginPath();
      ctx.arc(fx, fy, CELL_SIZE / 2 - 1, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = '#f38ba8';
      ctx.beginPath();
      ctx.arc(fx, fy + 0.5, CELL_SIZE / 2 - 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#a6e3a1';
      ctx.fillRect(fx - 1, food.y * CELL_SIZE + 1, 2, 2.5);
    }

    // Pastel Snake with Cute Directional Eyes on Head
    const dir = nextDirectionRef.current;
    snake.forEach((segment, idx) => {
      const sx = segment.x * CELL_SIZE;
      const sy = segment.y * CELL_SIZE;
      ctx.fillStyle = idx === 0 ? '#a6e3a1' : idx % 2 === 1 ? '#94e2d5' : '#89dceb';
      ctx.beginPath();
      ctx.roundRect(sx + 1, sy + 1, CELL_SIZE - 2, CELL_SIZE - 2, idx === 0 ? 4 : 3);
      ctx.fill();

      if (idx === 0) {
        ctx.fillStyle = '#11111b';
        let e1: [number, number] = [sx + 9.5, sy + 4.5];
        let e2: [number, number] = [sx + 9.5, sy + 9.5];
        if (dir === 'LEFT') {
          e1 = [sx + 4.5, sy + 4.5];
          e2 = [sx + 4.5, sy + 9.5];
        } else if (dir === 'UP') {
          e1 = [sx + 4.5, sy + 4.5];
          e2 = [sx + 9.5, sy + 4.5];
        } else if (dir === 'DOWN') {
          e1 = [sx + 4.5, sy + 9.5];
          e2 = [sx + 9.5, sy + 9.5];
        }
        ctx.beginPath();
        ctx.arc(e1[0], e1[1], 1.35, 0, Math.PI * 2);
        ctx.arc(e2[0], e2[1], 1.35, 0, Math.PI * 2);
        ctx.fill();
      }
    });
  }, [snake, food]);

  return (
    <div className="flex flex-col items-center w-full select-none">
      {/* Monospace Score Bar */}
      <div className="w-full flex items-center justify-between px-2.5 py-1 mb-2 rounded-lg bg-[#181825] border border-[#313244] text-xs font-mono">
        <div className="flex items-center space-x-1.5">
          <span className="text-[10px] text-[#9399b2]">SCORE</span>
          <span className="font-extrabold text-[#a6e3a1]">{score}</span>
        </div>

        <div className="flex items-center space-x-1.5">
          <Trophy className="w-3 h-3 text-[#f9e2af]" />
          <span className="text-[10px] text-[#9399b2]">HI</span>
          <span className="font-extrabold text-[#f9e2af]">{highScore}</span>
        </div>
      </div>

      {/* CRT Screen Canvas */}
      <div className="w-full relative rounded-xl overflow-hidden border-2 border-[#313244] bg-[#11111b] flex items-center justify-center">
        <canvas
          ref={canvasRef}
          width={GRID_COLS * CELL_SIZE}
          height={GRID_ROWS * CELL_SIZE}
          className="block"
        />

        {isGameOver && (
          <div className="absolute inset-0 bg-[#11111b]/92 flex flex-col items-center justify-center p-3 text-center animate-in fade-in">
            <span className="text-sm font-mono font-extrabold text-[#f38ba8] mb-0.5 uppercase tracking-wider">
              Game Over
            </span>
            <span className="text-xs font-mono text-[#cdd6f4] mb-3">{score} pts</span>
            <button
              onClick={resetGame}
              className="keycap-sm flex items-center space-x-1.5 px-3 py-1.5 font-semibold text-xs cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5 text-[#a6e3a1]" />
              <span>Play Again (Space)</span>
            </button>
          </div>
        )}
      </div>

      {/* Keyboard Hints */}
      <div className="mt-2 flex items-center justify-between w-full px-1 text-[10px] text-[#6c7086] font-mono">
        <span>[WASD / ZQSD / Arrows]</span>
        <span>[SPACE] Replay</span>
      </div>
    </div>
  );
};
```

Replace `src/components/YouTubePlayer.tsx` with:

```tsx
import { useState, useEffect, useRef, useCallback } from 'react';
import { Search, Video, Play, RotateCcw, X, Flame, Music, Sparkles, Loader2, Volume2, VolumeX, AlertCircle, ExternalLink } from 'lucide-react';
import { invoke } from '@tauri-apps/api/core';

interface YouTubePlayerProps {
  onBack?: () => void;
}

const PRESET_TOPICS = [
  { label: 'Lo-Fi', query: 'lofi hip hop radio beats to relax study', icon: Music },
  { label: 'Shorts Fun', query: 'funny viral shorts compilation', icon: Flame },
  { label: 'Cats', query: 'funny cats compilation', icon: Sparkles },
  { label: 'Synthwave', query: 'synthwave chill mix', icon: Music },
  { label: 'Gaming', query: 'satisfying gaming moments highlights', icon: Play },
];

export const YouTubePlayer: React.FC<YouTubePlayerProps> = () => {
  const [query, setQuery] = useState(() => {
    return localStorage.getItem('waitmate_yt_query') || 'lofi beats';
  });
  const [activeQuery, setActiveQuery] = useState(() => {
    return localStorage.getItem('waitmate_yt_query') || 'lofi beats';
  });
  const [videoId, setVideoId] = useState<string>('jfKfPfyJRdk');
  const [isLoading, setIsLoading] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const inputRef = useRef<HTMLInputElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const loadingTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const seenIdsRef = useRef<string[]>([]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('waitmate_yt_seen');
      if (saved) {
        seenIdsRef.current = JSON.parse(saved);
      }
    } catch {
      seenIdsRef.current = [];
    }
  }, []);

  const fetchRandomVideo = useCallback(async (searchQuery: string) => {
    if (!searchQuery.trim()) return;
    setIsLoading(true);
    setHasError(false);

    if (loadingTimerRef.current) clearTimeout(loadingTimerRef.current);
    loadingTimerRef.current = setTimeout(() => {
      setIsLoading(false);
    }, 3500);

    try {
      const id = await invoke<string>('search_random_youtube_video', {
        query: searchQuery.trim(),
        excludedIds: seenIdsRef.current.slice(-40),
      });
      if (id) {
        setVideoId(id);
        const next = [...seenIdsRef.current.filter((item) => item !== id), id].slice(-50);
        seenIdsRef.current = next;
        localStorage.setItem('waitmate_yt_seen', JSON.stringify(next));
      }
    } catch (err) {
      console.warn('YouTube search error:', err);
      setVideoId('jfKfPfyJRdk');
    } finally {
      setIsLoading(false);
      if (loadingTimerRef.current) clearTimeout(loadingTimerRef.current);
    }
  }, []);

  useEffect(() => {
    if (activeQuery) {
      localStorage.setItem('waitmate_yt_query', activeQuery);
      fetchRandomVideo(activeQuery);
    }
  }, [activeQuery, fetchRandomVideo]);

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      try {
        const data = typeof event.data === 'string' ? JSON.parse(event.data) : event.data;
        if (data?.event === 'onError' || (data?.event === 'infoDelivery' && data?.info?.errorCode)) {
          setHasError(true);
          setTimeout(() => {
            fetchRandomVideo(activeQuery);
          }, 800);
        }
      } catch {
        // Ignore non-JSON iframe messages
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [activeQuery, fetchRandomVideo]);

  const handleSearch = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (query.trim()) {
      if (query.trim() === activeQuery) {
        fetchRandomVideo(query.trim());
      } else {
        setActiveQuery(query.trim());
      }
    }
  };

  const handleSelectPreset = (presetQuery: string) => {
    setQuery(presetQuery);
    if (presetQuery === activeQuery) {
      fetchRandomVideo(presetQuery);
    } else {
      setActiveQuery(presetQuery);
    }
  };

  const handleNextVideo = () => {
    fetchRandomVideo(activeQuery);
  };

  const toggleSound = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);

    try {
      iframeRef.current?.contentWindow?.postMessage(
        JSON.stringify({
          event: 'command',
          func: nextMuted ? 'mute' : 'unMute',
          args: '',
        }),
        '*'
      );
    } catch (e) {
      console.warn('postMessage mute error:', e);
    }
  };

  const embedUrl = `http://127.0.0.1:9999/yt?v=${encodeURIComponent(videoId)}&mute=${isMuted ? 1 : 0}`;

  return (
    <div className="flex flex-col items-center w-full select-none animate-in fade-in duration-150">
      {/* Terminal Search Bar */}
      <form onSubmit={handleSearch} className="w-full mb-2">
        <div className="relative flex items-center">
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search keyword (e.g. lofi, cats, gaming)..."
            className="w-full py-1.5 pl-8 pr-16 rounded-xl bg-[#11111b] border border-[#313244] focus:border-[#cba6f7] text-xs font-mono text-[#cdd6f4] placeholder:text-[#6c7086] focus:outline-none transition-colors"
          />
          <Search className="w-3.5 h-3.5 text-[#6c7086] absolute left-2.5 pointer-events-none" />

          <div className="absolute right-1.5 flex items-center space-x-1">
            {query && (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  inputRef.current?.focus();
                }}
                className="p-1 rounded-md text-[#6c7086] hover:text-[#cdd6f4] transition-colors cursor-pointer"
              >
                <X className="w-3 h-3" />
              </button>
            )}
            <button
              type="submit"
              className="px-2 py-0.5 rounded-lg bg-[#f38ba8] hover:bg-[#f59fb7] text-[#11111b] border border-[#f38ba8] border-b-2 border-b-[#a34865] active:translate-y-[1px] text-[11px] font-bold transition-all cursor-pointer flex items-center space-x-1"
            >
              {isLoading ? (
                <Loader2 className="w-3 h-3 animate-spin" />
              ) : (
                <>
                  <Play className="w-2.5 h-2.5 fill-current" />
                  <span>Go</span>
                </>
              )}
            </button>
          </div>
        </div>
      </form>

      {/* Keycap Preset Topics */}
      <div className="w-full flex items-center space-x-1.5 mb-2 overflow-x-auto no-scrollbar py-0.5">
        {PRESET_TOPICS.map((preset) => {
          const isSelected = activeQuery === preset.query;
          const Icon = preset.icon;
          return (
            <button
              key={preset.label}
              type="button"
              onClick={() => handleSelectPreset(preset.query)}
              className={`keycap-sm flex-shrink-0 flex items-center space-x-1 px-2 py-0.5 text-[10px] font-semibold cursor-pointer ${
                isSelected ? 'keycap-sm-active' : ''
              }`}
            >
              <Icon className="w-2.5 h-2.5" />
              <span>{preset.label}</span>
            </button>
          );
        })}
      </div>

      {/* CRT Framed YouTube Player */}
      <div className="w-full aspect-video rounded-xl overflow-hidden bg-[#11111b] border-2 border-[#313244] relative flex items-center justify-center">
        {videoId ? (
          <iframe
            ref={iframeRef}
            key={`${videoId}-${isMuted}`}
            src={embedUrl}
            title="YouTube Player"
            className="w-full h-full border-0 pointer-events-none"
            referrerPolicy="strict-origin-when-cross-origin"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            onLoad={() => setIsLoading(false)}
          />
        ) : (
          <div className="flex flex-col items-center justify-center text-[#6c7086] space-y-1">
            <Video className="w-8 h-8" />
            <span className="text-xs">Type a keyword</span>
          </div>
        )}

        {isLoading && (
          <div className="absolute inset-0 bg-[#11111b]/70 flex items-center justify-center pointer-events-none">
            <Loader2 className="w-6 h-6 text-[#cba6f7] animate-spin" />
          </div>
        )}

        {hasError && !isLoading && (
          <div className="absolute inset-0 bg-[#11111b]/90 flex flex-col items-center justify-center text-[#9399b2] p-2 text-center space-y-1.5 z-10">
            <AlertCircle className="w-5 h-5 text-[#fab387]" />
            <span className="text-[11px] text-[#cdd6f4]">Video restricted on embed</span>
            <button
              onClick={handleNextVideo}
              className="keycap-sm px-2.5 py-1 text-[10px] font-semibold cursor-pointer"
            >
              Play another video
            </button>
          </div>
        )}

        {/* Keycap Sound Toggle */}
        <button
          onClick={toggleSound}
          className="keycap-sm absolute bottom-2 right-2 px-2 py-1 cursor-pointer flex items-center space-x-1 text-[10px] z-20"
          title={isMuted ? 'Unmute sound' : 'Mute sound'}
        >
          {isMuted ? (
            <>
              <VolumeX className="w-3.5 h-3.5 text-[#9399b2]" />
              <span className="text-[9px] text-[#9399b2]">Muted</span>
            </>
          ) : (
            <>
              <Volume2 className="w-3.5 h-3.5 text-[#a6e3a1]" />
              <span className="text-[9px] font-semibold text-[#a6e3a1]">Sound on</span>
            </>
          )}
        </button>
      </div>

      {/* Bottom Controls */}
      <div className="w-full mt-2 flex items-center justify-between px-1 text-[10px] text-[#6c7086]">
        <span className="truncate max-w-[150px] text-[#9399b2] font-mono">
          {activeQuery}
        </span>

        <div className="flex items-center space-x-2.5">
          {videoId && (
            <button
              onClick={() => invoke('open_external_url', { url: `https://www.youtube.com/watch?v=${videoId}` })}
              className="flex items-center space-x-1 text-[#9399b2] hover:text-[#89dceb] transition-colors cursor-pointer"
              title="Open video on YouTube"
            >
              <ExternalLink className="w-3 h-3" />
              <span>Watch</span>
            </button>
          )}

          <button
            onClick={handleNextVideo}
            disabled={isLoading}
            className="flex items-center space-x-1 text-[#9399b2] hover:text-[#f38ba8] transition-colors cursor-pointer disabled:opacity-50"
            title="Pick another random video"
          >
            <RotateCcw className={`w-3 h-3 ${isLoading ? 'animate-spin' : ''}`} />
            <span>Random video</span>
          </button>
        </div>
      </div>
    </div>
  );
};
```

Replace `src/components/NewsReader.tsx` with:

```tsx
import React, { useState, useEffect, useCallback } from 'react';
import { Globe, Cpu, TrendingUp, Sparkles, RotateCcw, ExternalLink, Loader2, AlertCircle, Newspaper, ArrowLeft } from 'lucide-react';
import { invoke } from '@tauri-apps/api/core';

interface NewsArticle {
  title: string;
  source: string;
  link: string;
  pub_date: string;
}

type NewsCategory = 'top' | 'world' | 'tech' | 'business';

const CATEGORIES: { id: NewsCategory; label: string; icon: React.FC<{ className?: string }> }[] = [
  { id: 'top', label: 'Top', icon: Sparkles },
  { id: 'world', label: 'World', icon: Globe },
  { id: 'tech', label: 'Tech', icon: Cpu },
  { id: 'business', label: 'Business', icon: TrendingUp },
];

interface NewsReaderProps {
  onBack?: () => void;
}

export const NewsReader: React.FC<NewsReaderProps> = ({ onBack }) => {
  const [category, setCategory] = useState<NewsCategory>('top');
  const [articles, setArticles] = useState<NewsArticle[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadNews = useCallback(async (cat: NewsCategory) => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await invoke<NewsArticle[]>('fetch_latest_news', { category: cat });
      if (data && data.length > 0) {
        setArticles(data);
      } else {
        setError('No news articles found');
      }
    } catch (err) {
      console.warn('fetch_latest_news error:', err);
      setError('Failed to load news');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadNews(category);
  }, [category, loadNews]);

  const handleSelectCategory = (cat: NewsCategory) => {
    if (cat !== category) {
      setCategory(cat);
      setArticles([]);
      loadNews(cat);
    }
  };

  const handleOpenArticle = async (url: string) => {
    try {
      await invoke('open_external_url', { url });
    } catch (e) {
      console.warn('open_external_url error:', e);
      window.open(url, '_blank');
    }
  };

  return (
    <div className="flex flex-col w-full select-none animate-in fade-in duration-150">
      {/* Keycap Category Tabs & Refresh */}
      <div className="w-full flex items-center justify-between gap-1 mb-2 pb-1.5 border-b border-dashed border-[#313244]">
        <div className="flex items-center space-x-1 overflow-x-auto no-scrollbar py-0.5">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="keycap-sm flex items-center space-x-1 px-2 py-0.5 text-[10px] font-semibold cursor-pointer mr-0.5"
              title="Back to Hub menu"
            >
              <ArrowLeft className="w-2.5 h-2.5" />
              <span>Hub</span>
            </button>
          )}

          {CATEGORIES.map((cat) => {
            const isSelected = category === cat.id;
            const Icon = cat.icon;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleSelectCategory(cat.id)}
                className={`keycap-sm flex items-center space-x-1 px-2 py-0.5 text-[10px] font-semibold cursor-pointer ${
                  isSelected ? 'keycap-sm-active' : ''
                }`}
              >
                <Icon className="w-2.5 h-2.5" />
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => {
            setArticles([]);
            loadNews(category);
          }}
          disabled={isLoading}
          className="keycap-sm p-1 cursor-pointer disabled:opacity-50 flex-shrink-0"
          title="Refresh headlines"
        >
          <RotateCcw className={`w-3 h-3 ${isLoading ? 'animate-spin text-[#cba6f7]' : ''}`} />
        </button>
      </div>

      {/* Scrollable News List capped at 250px to fit 460px window height */}
      <div className="w-full max-h-[250px] overflow-y-auto space-y-1.5 pr-0.5 scrollbar-thin">
        {isLoading && articles.length === 0 ? (
          <div className="py-10 flex flex-col items-center justify-center text-[#9399b2] space-y-2">
            <Loader2 className="w-6 h-6 animate-spin text-[#89dceb]" />
            <span className="text-xs font-mono">Fetching {category} wire...</span>
          </div>
        ) : error && articles.length === 0 ? (
          <div className="py-8 flex flex-col items-center justify-center text-center p-3 space-y-2">
            <AlertCircle className="w-6 h-6 text-[#fab387]" />
            <span className="text-xs text-[#cdd6f4]">{error}</span>
            <button
              onClick={() => loadNews(category)}
              className="keycap-sm px-3 py-1 text-xs font-semibold cursor-pointer"
            >
              Try Again
            </button>
          </div>
        ) : (
          articles.map((item, idx) => (
            <div
              key={idx}
              onClick={() => handleOpenArticle(item.link)}
              className="group p-2.5 keycap-row cursor-pointer relative"
            >
              <div className="flex items-center justify-between mb-1">
                <span className="px-1.5 py-0.5 rounded bg-[#313244] text-[9px] font-mono font-semibold text-[#89dceb] truncate max-w-[170px]">
                  {item.source}
                </span>

                <div className="flex items-center space-x-1 text-[10px] font-mono text-[#6c7086]">
                  <span>{item.pub_date}</span>
                  <ExternalLink className="w-2.5 h-2.5 opacity-0 group-hover:opacity-100 transition-opacity text-[#89dceb]" />
                </div>
              </div>

              <h4 className="text-[11px] font-semibold leading-snug text-[#cdd6f4] group-hover:text-[#f5e0dc] transition-colors line-clamp-2">
                {item.title}
              </h4>
            </div>
          ))
        )}
      </div>

      {/* Footer */}
      <div className="mt-2 flex items-center justify-between w-full px-1 text-[10px] font-mono text-[#6c7086]">
        {onBack ? (
          <button
            onClick={onBack}
            className="flex items-center space-x-1 text-[#9399b2] hover:text-[#89dceb] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-2.5 h-2.5" />
            <span>Back to Menu</span>
          </button>
        ) : (
          <span className="flex items-center space-x-1">
            <Newspaper className="w-2.5 h-2.5" />
            <span>Real-time feeds</span>
          </span>
        )}
        <span>Tap article to open</span>
      </div>
    </div>
  );
};
```

- [ ] **Step 4: Run tests and build to verify they pass**

Run: `npm test && npm run build`
Expected: PASS (all tests pass, Vite build succeeds)

- [ ] **Step 5: Commit**

```bash
git add src/components/SnakeGame.tsx src/components/YouTubePlayer.tsx src/components/NewsReader.tsx tests/mini-apps.test.mjs
git commit -m "feat(mini-apps): restyle Snake CRT, YouTube Lo-Fi, and NewsReader with Bit theme"
```

---

### Task 5: macOS App Icon Bundle (`.icns` / PNG) & Template Menu Bar Tray Icon

**Files:**
- Create: `scripts/generate-icons.swift`
- Modify: `assets/icon.png` (generated)
- Modify: `src-tauri/icons/*` (generated via `npx tauri icon` + Swift tray icons)
- Modify: `src-tauri/src/lib.rs:447-450`
- Create: `tests/icons.test.mjs`

**Interfaces:**
- Consumes: macOS `AppKit` / `CoreGraphics` via `/usr/bin/swift`, `@tauri-apps/cli` (`npx tauri icon`)
- Produces:
  - `assets/icon.png` (`1024 × 1024` transparent PNG with Apple HIG `824 × 824` squircle and **Bit Lo-Fi Headset**)
  - Regenerated `src-tauri/icons/{32x32.png,128x128.png,128x128@2x.png,icon.icns,icon.ico,...}`
  - `src-tauri/icons/tray-icon.png` (`44 × 44` black+alpha template) and `src-tauri/icons/tray-icon@1x.png` (`22 × 22` black+alpha template)
  - `tray_builder.icon_as_template(true)` in `src-tauri/src/lib.rs`

- [ ] **Step 1: Write the failing test for icons and `lib.rs` template setting**

Create `tests/icons.test.mjs`:

```javascript
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { execSync } from 'node:child_process';

function getPngDimensions(filePath) {
  const out = execSync(`sips -g pixelWidth -g pixelHeight "${filePath}"`, { encoding: 'utf8' });
  const w = Number(out.match(/pixelWidth:\s*(\d+)/)?.[1]);
  const h = Number(out.match(/pixelHeight:\s*(\d+)/)?.[1]);
  return { w, h };
}

test('App master icon and macOS tray template icons match spec dimensions and template config', () => {
  assert.ok(fs.existsSync('scripts/generate-icons.swift'), 'scripts/generate-icons.swift must exist');

  const master = getPngDimensions('assets/icon.png');
  assert.deepEqual(master, { w: 1024, h: 1024 }, 'assets/icon.png must be 1024x1024');

  const tray2x = getPngDimensions('src-tauri/icons/tray-icon.png');
  assert.deepEqual(tray2x, { w: 44, h: 44 }, 'tray-icon.png (@2x) must be 44x44');

  const tray1x = getPngDimensions('src-tauri/icons/tray-icon@1x.png');
  assert.deepEqual(tray1x, { w: 22, h: 22 }, 'tray-icon@1x.png must be 22x22');

  const libRs = fs.readFileSync('src-tauri/src/lib.rs', 'utf8');
  assert.ok(
    libRs.includes('tray_builder = tray_builder.icon_as_template(true);'),
    'lib.rs must enable icon_as_template(true) on macOS'
  );
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/icons.test.mjs`
Expected: FAIL (`scripts/generate-icons.swift must exist`)

- [ ] **Step 3: Create `scripts/generate-icons.swift`, generate icons, run `npx tauri icon`, and update `src-tauri/src/lib.rs`**

Create `scripts/generate-icons.swift`:

```swift
import AppKit
import CoreGraphics
import Foundation

func color(_ hex: UInt32, alpha: CGFloat = 1.0) -> NSColor {
    let r = CGFloat((hex >> 16) & 0xFF) / 255.0
    let g = CGFloat((hex >> 8) & 0xFF) / 255.0
    let b = CGFloat(hex & 0xFF) / 255.0
    return NSColor(srgbRed: r, green: g, blue: b, alpha: alpha)
}

func renderPNG(width: Int, height: Int, to path: String, draw: (CGContext) -> Void) throws {
    guard let rep = NSBitmapImageRep(
        bitmapDataPlanes: nil,
        pixelsWide: width,
        pixelsHigh: height,
        bitsPerSample: 8,
        samplesPerPixel: 4,
        hasAlpha: true,
        isPlanar: false,
        colorSpaceName: .deviceRGB,
        bytesPerRow: 0,
        bitsPerPixel: 0
    ) else {
        throw NSError(domain: "IconGen", code: 1, userInfo: nil)
    }

    NSGraphicsContext.saveGraphicsState()
    guard let nsCtx = NSGraphicsContext(bitmapImageRep: rep) else {
        throw NSError(domain: "IconGen", code: 2, userInfo: nil)
    }
    NSGraphicsContext.current = nsCtx
    let cg = nsCtx.cgContext
    cg.setAllowsAntialiasing(true)
    cg.setShouldAntialias(true)

    // Flip to top-left origin for intuitive SVG-matching coordinates
    cg.translateBy(x: 0, y: CGFloat(height))
    cg.scaleBy(x: 1, y: -1)

    draw(cg)
    NSGraphicsContext.restoreGraphicsState()

    guard let png = rep.representation(using: .png, properties: [:]) else {
        throw NSError(domain: "IconGen", code: 3, userInfo: nil)
    }
    try png.write(to: URL(fileURLWithPath: path))
}

func fillRoundedRect(_ cg: CGContext, x: CGFloat, y: CGFloat, w: CGFloat, h: CGFloat, r: CGFloat, fill: NSColor, stroke: NSColor? = nil, lineWidth: CGFloat = 0) {
    let path = CGPath(roundedRect: CGRect(x: x, y: y, width: w, height: h), cornerWidth: r, cornerHeight: r, transform: nil)
    cg.addPath(path)
    cg.setFillColor(fill.cgColor)
    cg.fillPath()
    if let s = stroke, lineWidth > 0 {
        cg.addPath(path)
        cg.setStrokeColor(s.cgColor)
        cg.setLineWidth(lineWidth)
        cg.strokePath()
    }
}

// 1. Generate 1024x1024 App Icon (Apple HIG 824x824 squircle centered at 100,100)
try renderPNG(width: 1024, height: 1024, to: "assets/icon.png") { cg in
    let sqRect = CGRect(x: 100, y: 100, width: 824, height: 824)
    let sqPath = CGPath(roundedRect: sqRect, cornerWidth: 185, cornerHeight: 185, transform: nil)

    cg.saveGState()
    cg.addPath(sqPath)
    cg.clip()
    let colors = [color(0x28273C).cgColor, color(0x11111B).cgColor] as CFArray
    let space = CGColorSpaceCreateDeviceRGB()
    if let grad = CGGradient(colorsSpace: space, colors: colors, locations: [0.0, 1.0]) {
        cg.drawLinearGradient(grad, start: CGPoint(x: 200, y: 100), end: CGPoint(x: 824, y: 924), options: [])
    }
    cg.restoreGState()

    cg.addPath(sqPath)
    cg.setStrokeColor(color(0x45475A).cgColor)
    cg.setLineWidth(12)
    cg.strokePath()

    // Scale 84x84 Bit coordinate system into centered 640x640 box
    cg.saveGState()
    cg.translateBy(x: 192, y: 196)
    let s: CGFloat = 640.0 / 84.0
    cg.scaleBy(x: s, y: s)

    // Lo-Fi Headband
    let band = CGMutablePath()
    band.move(to: CGPoint(x: 13, y: 41))
    band.addLine(to: CGPoint(x: 13, y: 32))
    band.addCurve(to: CGPoint(x: 42, y: 11), control1: CGPoint(x: 13, y: 17), control2: CGPoint(x: 24, y: 11))
    band.addCurve(to: CGPoint(x: 71, y: 32), control1: CGPoint(x: 60, y: 11), control2: CGPoint(x: 71, y: 17))
    band.addLine(to: CGPoint(x: 71, y: 41))
    cg.addPath(band)
    cg.setStrokeColor(color(0xCBA6F7).cgColor)
    cg.setLineWidth(3.8)
    cg.setLineCap(.round)
    cg.strokePath()

    // Status LED
    cg.setFillColor(color(0xA6E3A1).cgColor)
    cg.fillEllipse(in: CGRect(x: 53, y: 14, width: 6, height: 6))

    // CRT Body
    fillRoundedRect(cg, x: 16, y: 19, w: 52, h: 47, r: 14, fill: color(0x313244), stroke: color(0x89DCEB), lineWidth: 2.2)

    // Earcups
    fillRoundedRect(cg, x: 9, y: 34, w: 8, h: 17, r: 4, fill: color(0xF38BA8), stroke: color(0x181825), lineWidth: 1.5)
    fillRoundedRect(cg, x: 67, y: 34, w: 8, h: 17, r: 4, fill: color(0xF38BA8), stroke: color(0x181825), lineWidth: 1.5)

    // Inner Screen
    fillRoundedRect(cg, x: 22, y: 25, w: 40, h: 28, r: 8, fill: color(0x11111B), stroke: color(0x181825), lineWidth: 1.5)

    // Mini Keycaps
    fillRoundedRect(cg, x: 25, y: 57, w: 10, h: 4, r: 2, fill: color(0xFAB387))
    cg.setFillColor(color(0xA6E3A1).cgColor)
    cg.fillEllipse(in: CGRect(x: 50.8, y: 56.8, width: 4.4, height: 4.4))
    cg.setFillColor(color(0x89DCEB).cgColor)
    cg.fillEllipse(in: CGRect(x: 56.8, y: 56.8, width: 4.4, height: 4.4))

    // Eyes + Highlights
    fillRoundedRect(cg, x: 30, y: 33.5, w: 6.2, h: 8.5, r: 3.1, fill: color(0x89DCEB))
    fillRoundedRect(cg, x: 47.8, y: 33.5, w: 6.2, h: 8.5, r: 3.1, fill: color(0x89DCEB))
    cg.setFillColor(NSColor.white.cgColor)
    cg.fillEllipse(in: CGRect(x: 32.6, y: 34.8, width: 2.6, height: 2.6))
    cg.fillEllipse(in: CGRect(x: 50.4, y: 34.8, width: 2.6, height: 2.6))

    // Cheeks
    cg.setFillColor(color(0xF38BA8, alpha: 0.6).cgColor)
    cg.fillEllipse(in: CGRect(x: 24.5, y: 42, width: 5, height: 2.8))
    cg.fillEllipse(in: CGRect(x: 54.5, y: 42, width: 5, height: 2.8))

    // Cute Smile
    let smile = CGMutablePath()
    smile.move(to: CGPoint(x: 38.5, y: 44))
    smile.addQuadCurve(to: CGPoint(x: 45.5, y: 44), control: CGPoint(x: 42, y: 47.2))
    cg.addPath(smile)
    cg.setStrokeColor(color(0xCBA6F7).cgColor)
    cg.setLineWidth(2.2)
    cg.setLineCap(.round)
    cg.strokePath()

    cg.restoreGState()
}

// 2. Generate Monochrome Black+Alpha macOS Menu Bar Template Icons (44x44 @2x and 22x22 @1x)
func drawTrayTemplate(size: Int, to path: String) throws {
    try renderPNG(width: size, height: size, to: path) { cg in
        let s = CGFloat(size) / 24.0
        cg.scaleBy(x: s, y: s)
        let black = NSColor.black

        // Headband arc
        let arc = CGMutablePath()
        arc.move(to: CGPoint(x: 3.2, y: 12.5))
        arc.addLine(to: CGPoint(x: 3.2, y: 10.2))
        arc.addCurve(to: CGPoint(x: 12.0, y: 3.5), control1: CGPoint(x: 3.2, y: 5.8), control2: CGPoint(x: 6.8, y: 3.5))
        arc.addCurve(to: CGPoint(x: 20.8, y: 10.2), control1: CGPoint(x: 17.2, y: 3.5), control2: CGPoint(x: 20.8, y: 5.8))
        arc.addLine(to: CGPoint(x: 20.8, y: 12.5))
        cg.addPath(arc)
        cg.setStrokeColor(black.cgColor)
        cg.setLineWidth(1.9)
        cg.setLineCap(.round)
        cg.strokePath()

        // Earcups
        fillRoundedRect(cg, x: 1.6, y: 10.5, w: 2.6, h: 5.5, r: 1.3, fill: black)
        fillRoundedRect(cg, x: 19.8, y: 10.5, w: 2.6, h: 5.5, r: 1.3, fill: black)

        // CRT Frame Outline
        let crt = CGPath(roundedRect: CGRect(x: 4.5, y: 6.8, width: 15.0, height: 13.0), cornerWidth: 4.0, cornerHeight: 4.0, transform: nil)
        cg.addPath(crt)
        cg.setStrokeColor(black.cgColor)
        cg.setLineWidth(1.9)
        cg.strokePath()

        // Two Rounded Eyes
        fillRoundedRect(cg, x: 8.2, y: 11.0, w: 2.3, h: 3.8, r: 1.15, fill: black)
        fillRoundedRect(cg, x: 13.5, y: 11.0, w: 2.3, h: 3.8, r: 1.15, fill: black)
    }
}

try drawTrayTemplate(size: 44, to: "src-tauri/icons/tray-icon.png")
try drawTrayTemplate(size: 22, to: "src-tauri/icons/tray-icon@1x.png")
print("Generated assets/icon.png and tray template icons successfully.")
```

Run the icon generator and Tauri icon bundler:

```bash
swift scripts/generate-icons.swift
npx tauri icon assets/icon.png
swift scripts/generate-icons.swift
```
*(Running `swift scripts/generate-icons.swift` a second time ensures `tray-icon.png` and `tray-icon@1x.png` remain untouched after `npx tauri icon`.)*

Update `src-tauri/src/lib.rs` lines 447–450 so macOS treats the tray icon as an adaptive system template image:

```rust
            #[cfg(target_os = "macos")]
            {
                tray_builder = tray_builder.icon_as_template(true);
            }
```

- [ ] **Step 4: Run tests, frontend build, and Rust `cargo check`**

Run: `npm test && npm run build && (cd src-tauri && cargo check)`
Expected: PASS (all Node unit tests pass, Vite build succeeds, `cargo check` compiles cleanly with 0 errors)

- [ ] **Step 5: Commit**

```bash
git add scripts/generate-icons.swift assets/icon.png src-tauri/icons src-tauri/src/lib.rs tests/icons.test.mjs
git commit -m "feat(icons): generate Bit Lo-Fi Headset macOS app icons and adaptive menu bar template icon"
```
