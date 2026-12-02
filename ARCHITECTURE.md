# Kirjainpelit — Architecture & Style Guide

Sister app to **Matikkapelit**. Reference document for adding Finnish *esikoulu* KÄTS mini-games (**Tavutus**, **Tavupalapeli**, **Puuttuva kirjain**, **Alku- ja loppuäänne**, etc.) one by one while staying visually related to **Matikkapelit** yet distinctly **Kirjainpelit**.

**Sibling Light Worlds (Calm & Minimal):**
- Both apps share **one identical palette file** (`shared/palette.css`) containing shared state colors plus explicit `[data-theme="warm"]` (Kirjainpelit) and `[data-theme="cool"]` (Matikkapelit) token sets.
- **Kirjainpelit** (`data-theme="warm"`): Warm paper (`#FAF8F3` / `#F3EFE6`) + **terracotta** signature (`#B95A35`) + storybook illustrations.
- **Matikkapelit** (`data-theme="cool"`): Cool lunar-mist (`#F4F7FA` / `#EBF0F6`) + **dusty violet** signature (`#6B5CA5`) + planet icons.

## Design Tokens (`shared/palette.css` + `shared/style.css`)

- **Typography**: Self-hosted **SIL Andika** (`fonts/andika-regular.woff2`, `fonts/andika-bold.woff2`), loaded via `KirjainReader` (offline-first, GDPR-safe, zero external requests).
- **Shared State Colors (identical in both apps)**:
  - Correct / next button: `--sage: #3D855A`, `--sage-soft: #EAF4EE`
  - Try again (sole kid retry cue): `--ochre: #DF9E3E`, `--ochre-soft: #FBF3E4`
  - Teacher controls / current card: `--accent: #2E6FB8`, `--accent-soft: #E9F1FA`
  - Exit confirmation (teacher-only — **never** on kid answers): `--danger: #C94842`, `--danger-soft: #FAEBEA`, `--danger-border`
- **Kirjainpelit Warm Tokens (`data-theme="warm"`)**:
  - Page / game backgrounds: `--bg-page: #FAF8F3`, `--bg-game: #F3EFE6`
  - Card surface: `--surface: #FFFFFF`
  - Ink & dark buttons: `--ink: #262A2F`, `--ink-soft: #5E646C`, `--ink-faded: #8C877E` (faded wrong answer)
  - Borders: `--border: #D8D3C8`, `--border-strong: #BEB8AC`
  - Signature terracotta (app icon, hub tiles, `Taputa` beat action — never a game state): `--brand: #B95A35`, `--brand-soft: #F7EDE9`, `--brand-deep: #984A2B`, `--brand-ink: #733821`, `--brand-border`
- **Interaction & UX rules (iPad Pro & 65" Clevertouch)**:
  - **No-shame feedback**: Never show red on child-facing answers. Wrong/eliminated choices fade to muted neutral (`--ink-faded` on `--bg-game`), while ochre (`--ochre` / `--ochre-soft`) alone signals "try again".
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
- Transparent `512x512` `.webp` for hub tiles, clean `512x512` `.webp` for word cards, zero text, zero cast ground shadow.

## Shared Modules (`shared/`)

| File | Global | Purpose |
| --- | --- | --- |
| `shared/palette.css` | — | Canonical shared state colors plus warm (Kirjainpelit) and cool (Matikkapelit) theme tokens — keep identical in both repos. |
| `shared/style.css` | — | Imports `palette.css`; shared hub grid, setup shell, buttons, top bar, progress dots, exit modal, end card. |
| `shared/ui.js` | `KirjainUI` | Shared SVG icons, single-step exit modal wiring, SW registration. |
| `shared/audio.js` | `KirjainAudio` | Pre-rendered PCM Web Audio rising pentatonic marimba chimes + mute & lifecycle handling. |
| `shared/words.js` | `KIRJAIN_WORDS` | Shared Finnish *esikoulu* syllable word deck (20 calibration words, expandable to 50–60). |
| `shared/art.js` | `KirjainArt` | Pre-decoded `.webp` word image cache for zero pop-in card transitions. |
| `shared/scheduler.js` | `KirjainScheduler` | Zero-PII within-session expanding-retrieval queue + open-ended `Vapaa` mode stream. |
| `shared/games.js` | `KIRJAIN_GAMES` | Plug-in registry rendered by root `index.html`. |

## Adding a New Game Checklist

1. Create `games/<id>/index.html` (with `<html lang="fi" data-theme="warm">`), `style.css`, `app.js` linking `../../shared/style.css` and needed `../../shared/*.js`.
2. Add a transparent `512x512` tile illustration `img/<id>-tile.webp` in matching Style B storybook style.
3. Add the game entry (`ready: true`) to `shared/games.js`.
4. Add the new files (`./games/<id>/...` and `./img/<id>-tile.webp`) to `sw.js` and bump `CACHE_NAME`.
