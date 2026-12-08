# Kirjainpelit — Architecture & Style Guide

Sister app to **Matikkapelit**. Reference document for adding Finnish *esikoulu* KÄTS mini-games (**Tavutus**, **Tavupalapeli**, **Puuttuva kirjain**, **Alku- ja loppuäänne**, etc.) while keeping both apps **cohesive siblings with distinct worlds**.

**Sibling Light Worlds (Calm & Minimal):**
- Both apps share **one identical palette file** (`shared/palette.css`) containing shared state colors plus explicit `[data-theme="warm"]` (Kirjainpelit) and `[data-theme="cool"]` (Matikkapelit) token sets.
- **Kirjainpelit** (`data-theme="warm"`): Warm paper (`#FAF7F0` / `#EFE9DC`), warm espresso-charcoal ink & shadows (`#2B2622`), **terracotta** signature (`#B95A35`), solid-fill terracotta vector icon, left-aligned editorial Hub with portrait cards (soft `26px` / `20px` corners), calm layered **rolling hills** along the bottom horizon, and marimba rhythm.
- **Matikkapelit** (`data-theme="cool"`): Cool lunar-mist (`#F4F7FA` / `#E4ECF4`), slate ink & shadows (`#1E293B`), **dusty violet** signature (`#6B5CA5`), solid-fill violet icon, matching left-aligned portrait-card Hub (crisper `20px` / `14px` observatory art windows), calm **curved lunar horizon** along the bottom, and silent spatial design.

## Design Tokens (`shared/palette.css` + `shared/style.css`)

- **Typography**: Self-hosted **SIL Andika** (`fonts/andika-regular.woff2`, `fonts/andika-bold.woff2`), loaded via `KirjainReader` (offline-first, GDPR-safe, zero external requests).
- **Shared State Colors (identical in both apps)**:
  - Correct / next button: `--sage: #2F744B`, `--sage-deep: #225938`, `--sage-soft: #E8F4ED`
  - Try again (sole kid retry cue): `--ochre: #DF9E3E`, `--ochre-deep: #B8791E`, `--ochre-soft: #FBF3E4`, `--ochre-ink: #7A4E0F`
  - Teacher `Taulu` controls & reveals: `--accent: #2E6FB8`, `--accent-deep: #235894`, `--accent-soft: #E9F1FA`
  - Exit confirmation (teacher-only — **never** on kid answers): `--danger: #C94842`, `--danger-deep: #A63631`, `--danger-soft: #FAEBEA`, `--danger-border`
- **Kirjainpelit Warm Tokens (`data-theme="warm"`)**:
  - Page / game tabletop backgrounds: `--bg-page: #FAF7F0`, `--bg-game: #EFE9DC`
  - Horizon waves: `--horizon-back: #F3E4DB`, `--horizon-front: #E7EFE3`, `--horizon-game: #E6DECE`
  - Card surface: `--surface: #FFFFFF`
  - Ink & dark keycaps: `--ink: #2B2622`, `--ink-deep: #1A1613`, `--ink-soft: #635B53`, `--ink-faded: #948B80`
  - Borders: `--border: #D9D1C3`, `--border-strong: #BEB4A3`
  - Radii: `--radius-card: 26px`, `--radius-art: 20px`, `--radius-btn: 16px`
  - Signature terracotta (solid icon, active setup pills, current progress dot, `.btn-brand`, drum pad, emerging beats — never a feedback state): `--brand: #B95A35`, `--brand-soft: #F7ECE7`, `--brand-deep: #944425`, `--brand-ink: #72341C`, `--brand-border`
- **Layout & UX Standards (iPad Pro & 65" Clevertouch — mirrored in Matikkapelit)**:
  - **Hub**: Left-aligned brand header + tall portrait cards (`ready: true` games only, zero `"Tulossa"` placeholders, zero subtitles) anchored by subtle 100%-still rolling hills at the bottom.
  - **Split-panel Setup**: Left tinted aside (Home button, game title, large game illustration on a subtle bottom hill — zero helper sentences) + right white panel (1-word group labels, brand-tinted active pills, full-width 3D `.btn-brand` `Aloita`).
  - **Minimum text**: Kid-facing gameplay buttons are **100% icon-only** (drum, checkmark, replay, arrow, sound, exit). Teacher chrome uses 1-word Finnish labels (`Aloita`, `Näytä`, `Lopeta?`, `Jatka`, `Lopeta`, `Asetukset`, `Uudestaan`). Zero praise copy.
  - **Emerging in-card beat tokens (`Tavutus`)**: Never pre-draw empty beat slots (avoids empty-slot completion bias and split attention), and never place dots above Finnish syllable letters (avoids diacritic collision with `Ä`/`Ö`). Beats appear one-by-one inside a fixed-height slot below the illustration and transform in-place into hyphenated syllable chips on retry/reveal.
  - **Unified tactile 3D keycaps**: Primary kid and action buttons use a physical `5–6px` bottom lip depressing to `2px` on `0ms` `pointerdown` (`KirjainUI.bindFastTap`).
  - **No-shame feedback**: Never show red on child-facing answers. Wrong/eliminated choices fade to muted neutral (`--ink-faded` on `--bg-game`); retry stage cards fill with `--ochre-soft` + `3px solid --ochre-deep`.
  - **100% still when idle**: Zero ambient looping animations; tactile animations run only on interaction.
  - **Warm marimba audio (`shared/audio.js`)**: Pre-rendered PCM `AudioBuffer` rising pentatonic chimes (`pointerdown` unlock, `visibilitychange` suspend, mute toggle in setup & top bar). Zero TTS, zero cartoon SFX, zero shame buzzers.
  - **Hardware & a11y hygiene**: `height: 100vh;` before `height: 100dvh;`, zero page scroll, `touch-action: manipulation`, safe-area padding on all screens & modals, `@media (prefers-reduced-motion: reduce)`, keyboard shortcuts (`Space`/`Enter`/`Backspace`/`Escape`), pre-decoded `.webp` images (`shared/art.js`).
  - **Zero PII (*tietosuoja*)**: Never store student names, logins, analytics, or cross-session scores.

## Storybook Artwork Style (`img/*.webp`)

New hub tiles and word illustrations follow the unified flat-2D Style Bible (`img/words/*.webp`):
- **Strict flat 2D orthogonal canonical view** (`side` facing right for vehicles/animals/directional items, `front` straight-on elevation for symmetrical items, `top` dorsal for `leppakerttu`) — zero 3/4 perspective or foreshortening.
- **Uniform rounded monoline outline** in warm dark charcoal (`#2B2622`, matching `--ink`).
- **100% flat matte muted Scandinavian gouache fills** — zero gradients, zero specular gloss/highlights, zero cast ground shadow, zero text.
- **True transparent `512x512` RGBA `.webp`** normalized to ~80% optical fill (no `mix-blend-mode: multiply` needed, so cream/white fills stay crisp on ochre retry, sage solved, and blue `Taulu` cards).

## Shared Modules (`shared/`)

| File | Global | Purpose |
| --- | --- | --- |
| `shared/palette.css` | — | Canonical shared state colors plus warm (Kirjainpelit) and cool (Matikkapelit) theme tokens — keep byte-identical in both repos. |
| `shared/style.css` | — | Imports `palette.css`; portrait hub, bottom horizon waves, split-panel setup, 3D tactile buttons, hoisted `.game-topbar`/`.progress-dots`, exit modal, end card, `prefers-reduced-motion`. |
| `shared/ui.js` | `KirjainUI` | Shared SVG icons, 0ms `bindFastTap`, `renderProgressDots`, single-step exit modal wiring, SW registration. |
| `shared/audio.js` | `KirjainAudio` | Pre-rendered PCM Web Audio rising pentatonic marimba chimes + mute & lifecycle handling. |
| `shared/words.js` | `KIRJAIN_WORDS` | Shared Finnish *esikoulu* 60-word KÄTS deck (1–5 syllables, 20 initial phonemes, 10 final phonemes). |
| `shared/art.js` | `KirjainArt` | Pre-decoded `.webp` word image cache for zero pop-in card transitions. |
| `shared/scheduler.js` | `KirjainScheduler` | Zero-PII within-session expanding-retrieval queue + open-ended `Vapaa` mode stream. |
| `shared/games.js` | `KIRJAIN_GAMES` | Plug-in registry rendered by root `index.html`. |

## Adding a New Game Checklist

1. Create `games/<id>/index.html` (with `<html lang="fi" data-theme="warm">`, font/tile preloads, split-panel `.setup-layout`, bottom `.game-horizon` wave, and `theme-color: #FAF7F0`), `style.css`, `app.js` linking `../../shared/style.css` and needed `../../shared/*.js`.
2. Add a transparent `512x512` tile illustration `img/<id>-tile.webp` in matching Style B storybook style.
3. Add the game entry (`ready: true`) to `shared/games.js`.
4. Add the new files (`./games/<id>/...` and `./img/<id>-tile.webp`) to `sw.js` and bump `CACHE_NAME`.
