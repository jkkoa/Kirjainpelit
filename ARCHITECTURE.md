# Kirjainpelit — Architecture & Style Guide

Sister app to **Matikkapelit**. Reference document for adding Finnish *esikoulu* KÄTS mini-games (**Tavutus**, **Tavupalapeli**, **Puuttuva kirjain**, **Alku- ja loppuäänne**, etc.) one by one while staying 100% consistent in style, flow, and classroom ergonomics.

## Design Tokens (`shared/style.css`)

- **Typography**: Self-hosted **SIL Andika** (`fonts/andika-regular.woff2`, `fonts/andika-bold.woff2`), loaded via `KirjainReader`.
- **Palette** (shared with `Matikkapelit`):
  - Board / paper: `--bg-board: #FAF8F3`
  - Outer frame / panel: `--bg-frame: #F3EFE6`, `--bg-panel: #F2EFE7`
  - Card surface: `--surface: #FFFFFF`
  - Ink: `--ink: #262A2F`, `--ink-soft: #5E646C`
  - Borders: `--border: #D8D3C8`, `--border-strong: #BEB8AC`
  - Accent blue: `--accent: #2E6FB8` (`--accent-soft: #E9F1FA`)
  - Verification green: `--sage: #3D855A` (`--sage-soft: #EAF4EE`)
  - Gentle retry ochre: `--ochre: #DF9E3E` (`--ochre-soft: #FBF3E4`)
  - Warm clay (rhythmic beat accent): `--clay: #C95B44` (`--clay-soft: #F9EAE5`)
  - Exit danger: `--danger: #C94842` (`--danger-soft: #FAEBEA`)
- **Interaction & UX rules (iPad Pro & 65" Clevertouch)**:
  - **Game flow**: Hub (`index.html`) → Game Setup (`.setup-shell` + `Aloita`) → Full-screen Game (`#game-screen`) → Calm End Screen (`#end-screen` with `Asetukset` / `Uudestaan`).
  - **100% still when idle**: Zero ambient looping animations; tactile animations run only on interaction.
  - **Warm marimba audio (`shared/audio.js`)**: Pre-rendered PCM `AudioBuffer` rising pentatonic chimes (`pointerdown` unlock, `visibilitychange` suspend, mute toggle in setup & top bar). Zero TTS, zero cartoon SFX, zero shame buzzers.
  - **Fast menus**: Build setup buttons once on load and toggle `.active` in place.
  - **Hardware hygiene**: `height: 100vh;` before `height: 100dvh;`, zero page scroll, `touch-action: manipulation`, safe-area padding, `pointerdown` with debounce on rhythmic pads, pre-decoded `.webp` images (`shared/art.js`) for zero pop-in.
  - **Zero PII (*tietosuoja*)**: Never store student names, logins, analytics, or cross-session scores.

## Storybook Artwork Style (`img/*.webp`)

New hub tiles and word illustrations match `img/tavutus-tile.webp` and `img/words/*.webp`:
- Uniform thick dark-charcoal ink outline (`#2F3338`)
- Flat muted warm Scandinavian colors with minimal shading
- Transparent `512x512` `.webp` for hub tiles, clean `1024x1024` `.webp` for word cards, zero text, zero cast ground shadow.

## Shared Modules (`shared/`)

| File | Global | Purpose |
| --- | --- | --- |
| `shared/style.css` | — | Shared design tokens, hub grid, setup shell, buttons, top bar, progress dots, exit modal, end card. |
| `shared/ui.js` | `KirjainUI` | Shared SVG icons, single-step exit modal wiring, SW registration. |
| `shared/audio.js` | `KirjainAudio` | Pre-rendered PCM Web Audio rising pentatonic marimba chimes + mute & lifecycle handling. |
| `shared/words.js` | `KIRJAIN_WORDS` | Shared Finnish *esikoulu* syllable word deck (20 calibration words, expandable to 50–60). |
| `shared/art.js` | `KirjainArt` | Pre-decoded `.webp` word image cache for zero pop-in card transitions. |
| `shared/scheduler.js` | `KirjainScheduler` | Zero-PII within-session expanding-retrieval queue + open-ended `Vapaa` mode stream. |
| `shared/games.js` | `KIRJAIN_GAMES` | Plug-in registry rendered by root `index.html`. |

## Adding a New Game Checklist

1. Create `games/<id>/index.html`, `style.css`, `app.js` linking `../../shared/style.css` and needed `../../shared/*.js`.
2. Add a transparent `512x512` tile illustration `img/<id>-tile.webp` in matching Style B storybook style.
3. Add the game entry (`ready: true`) to `shared/games.js`.
4. Add the new files (`./games/<id>/...` and `./img/<id>-tile.webp`) to `sw.js` and bump `CACHE_NAME`.
