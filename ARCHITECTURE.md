# Kirjainpelit — Architecture & Style Guide

Sister app to **Matikkapelit**. Reference document for adding Finnish *esikoulu* KÄTS mini-games (**Tavutus**, **Tavupalapeli**, **Puuttuva kirjain**, **Alku- ja loppuäänne**, etc.) while keeping both apps **cohesive, theme-neutral siblings** so games can be built fast and themed later if desired.

**Sibling Light Worlds (Calm & Minimal):**
- Both apps share **one identical palette file** (`shared/palette.css`) containing shared state colors plus explicit `[data-theme="warm"]` (Kirjainpelit) and `[data-theme="cool"]` (Matikkapelit) token sets.
- **Kirjainpelit** (`data-theme="warm"`): Warm paper (`#FAF7F0` / `#EFE9DC`), warm espresso-charcoal ink & shadows (`#2B2622`), **terracotta** signature (`#B95A35`), solid-fill terracotta `ABC` icon, left-aligned editorial Hub with portrait cards (soft `26px` / `20px` corners), calm layered bottom horizon wave, and marimba rhythm.
- **Matikkapelit** (`data-theme="cool"`): Cool mist (`#F4F7FA` / `#E4ECF4`), slate ink & shadows (`#1E293B`), **dusty violet** signature (`#6B5CA5`), solid-fill violet `123` icon, matching left-aligned portrait-card Hub (`20px` / `14px`), calm curved bottom horizon wave, and silent spatial design.

## Design Tokens (`shared/palette.css` + `shared/style.css`)

- **Typography**: Self-hosted **SIL Andika** (`fonts/andika-regular.woff2`, `fonts/andika-bold.woff2`), loaded via neutral family `EskariReader` (offline-first, GDPR-safe, zero external requests).
- **Shared State Colors & Layout Tokens (identical in both apps)**:
  - Correct / next button (`→`): `--sage: #2F744B`, `--sage-deep: #225938`, `--sage-soft: #E8F4ED`
  - Try again (sole kid retry cue): `--ochre: #DF9E3E`, `--ochre-deep: #B8791E`, `--ochre-soft: #FBF3E4`, `--ochre-ink: #7A4E0F`
  - Teacher `Taulu` controls & reveals (`Näytä`): `--accent: #2E6FB8`, `--accent-deep: #235894`, `--accent-soft: #E9F1FA`
  - Exit confirmation (teacher-only — **never** on kid answers): `--danger: #C94842`, `--danger-deep: #A63631`, `--danger-soft: #FAEBEA`, `--danger-border` (modal card itself is calm `--surface`; only `.btn-danger` is red)
  - Tactile 3D lip depths: `--lip-sm: 2px`, `--lip-md: 3px`, `--lip-lg: 4px`
  - Stage width presets: `--stage-sm: 640px`, `--stage-md: 780px`, `--stage-lg: 960px`; Taulu presets: `--stage-taulu-sm: 920px`, `--stage-taulu-md: 1180px`, `--stage-taulu-lg: 1440px`
  - Focus ring: `--focus-width: 3px`, `--focus-offset: 3px` (`:focus-visible` only, never on pointer tap)
  - Shared pill radius: `--radius-pill: 999px`
- **Kirjainpelit Warm Tokens (`data-theme="warm"`)**:
  - Page / game tabletop backgrounds: `--bg-page: #FAF7F0`, `--bg-game: #EFE9DC`
  - Horizon waves: `--horizon-back: #F3E4DB`, `--horizon-front: #E9D5C9`, `--horizon-game: #E6DECE`
  - Card surface: `--surface: #FFFFFF`
  - Ink & dark check (`✓`) keycaps (`.btn-primary`): `--ink: #2B2622`, `--ink-deep: #1A1613`, `--ink-soft: #635B53`, `--ink-faded: #948B80`
  - Borders: `--border: #D9D1C3`, `--border-strong: #BEB4A3`
  - Radii: `--radius-card: 26px`, `--radius-art: 20px`, `--radius-tile: 18px`, `--radius-btn: 16px`, `--radius-control: 13px`
  - Signature terracotta (solid icon, solid active setup pills, current progress dot, `.btn-brand`, drum pad, emerging beats — never a feedback state): `--brand: #B95A35`, `--brand-soft: #F7ECE7`, `--brand-deep: #944425`, `--brand-ink: #72341C`, `--brand-border`
- **Layout & UX Standards (iPad Pro & 65" Clevertouch — mirrored in Matikkapelit)**:
  - **Hub**: Left-aligned brand header + tall portrait cards (`ready: true` games only, zero `"Tulossa"` placeholders, zero subtitles) anchored by a subtle 100%-still bottom horizon wave.
  - **Split-panel Setup**: Left tinted aside (Home button, game title, large activity SVG on a subtle bottom wave — zero helper sentences) + right white panel (1-word group labels, solid `--brand` active pills with `#FFFFFF` text, `Tila` (`#setup-mode`) always the **last** `.setup-group`, full-width 3D `.btn-brand` `Aloita`).
  - **Shared Gameplay Shell**: `.game-screen` wraps `.game-topbar` + `.play-cluster.stage-{sm,md,lg}` (which groups `.stage-zone` + constant-height `.answer-dock` cleanly with zero vertical jump and unified `.mode-teacher` Taulu scaling).
  - **Color grammar**: `--brand` = construct/active/identity, `--ink` (`.btn-primary`) = check (`✓`), `--sage` = correct/next (`→`), `--ochre` = retry, `--accent` = teacher Taulu (`Näytä`), `--danger` = teacher-only exit confirmation.
  - **Minimum text**: Kid-facing gameplay buttons are **100% icon-only** (drum, checkmark, replay, arrow, sound, exit). Teacher chrome uses 1-word Finnish labels (`Aloita`, `Näytä`, `Lopeta?`, `Jatka`, `Lopeta`, `Asetukset`, `Uudestaan`). Zero praise copy.
  - **Emerging in-card beat tokens (`Tavutus`)**: Never pre-draw empty beat slots (avoids empty-slot completion bias and split attention), and never place dots above Finnish syllable letters (avoids diacritic collision with `Ä`/`Ö`). Beats appear one-by-one inside a fixed-height slot below the illustration and transform in-place into hyphenated syllable chips on retry/reveal.
  - **Unified tactile 3D keycaps**: Keycaps use `--lip-sm` (`2px`), `--lip-md` (`3px`), or `--lip-lg` (`4px`) bottom lips depressing smoothly via `translate3d` on `0ms` `pointerdown` (`KirjainUI.bindFastTap`, zero layout reflow).
  - **Pinned-lip press convention**: rest `transition: transform var(--press-t, var(--dur-press-out)) var(--press-e, var(--ease-out)), box-shadow var(--press-t, …) var(--press-e, …), <colours> var(--dur-fast) ease;` and pressed `--press-t: var(--dur-press-in); --press-e: var(--ease-press);`. `transform` + `box-shadow` share one timing, so the lip's bottom edge never moves (zero flicker). Keep the `box-shadow` list shape (inset/outset order) identical between rest and pressed. Never write comma-list `transition-duration` overrides.
  - **Motion tokens (`shared/palette.css`, the only place raw durations live)**: `--dur-press-in` 55ms, `--dur-press-out` 120ms, `--dur-fast` 100ms, `--dur-quick` 150ms, `--dur-settle` 200ms, `--dur-emphasis` 250ms; `--ease-out`, `--ease-in`, `--ease-press`. Distances: `--rise-sm/md/lg` and `--zoom-xs/sm/md/lg`, all scaled by `--motion` (`1`, or `0` under `prefers-reduced-motion`: travel and zoom disappear, fades and colour changes stay). JS reads tokens via `KirjainUI.motionMs()`.
  - **Turn changes fade through (`KirjainUI.swapContent` / `beginSwap` / `clearSwap`)**: the old content is snapshotted as an inert ghost that fades out (`--dur-fast`, skipping invisible `opacity <= 0.01` nodes and tagging ancestor `.stage-card` state as `.from-*`), then the new content fades/rises in (`--dur-quick`; exit-only overlays like `.reveal-badge` just fade out). Two quantities are never superimposed, and the DOM mutation stays synchronous. Pass `{ animate: false }` for the first turn of a session, and call `clearSwap` on exit. `KirjainUI.isSwapping(node)` guards taps/keys on still-hidden content.
  - **Dock fade-through**: `.answer-dock` is a one-cell grid; exit transitions live only on `.hidden` (so entering never double-delays `display` under `allow-discrete`). Answer bars hold `--dur-fast` (showing the chosen sage key or `✓` via `KirjainUI.markChosen(btn)`) and fade out `--dur-fast`, then `#next-bar` enters after `--dock-next-delay` (default `--dur-settle`, or `--dur-fast` for stage-tap modes) with zero overlap. `#next-bar` exits immediately (`--dur-fast`) in lockstep with the stage ghost. `@keyframes dockEnter` keeps `pointer-events: none` during delay.
  - **Progress dots**: a sage disc grows from the centre of the ring once, when an item is completed (dots are added/removed by delta, so they never replay).
  - **Hub ↔ setup icon morph**: cross-document view transition; `pageswap`/`pagereveal` assigns `--vt-icon: icon-<game id>` **only** to the active leaving/returning hub tile so sibling icons stay inside the root crossfade. New games must add `style="--vt-icon: icon-<id>"` on `#setup-aside-art`.
  - **Teacher-only confirms act on release**: exit-modal `Jatka`/`Lopeta` use `bindFastTap(…, { on: 'up' })` with drag-off unpress feedback, `Tab` focus trapping, and safe `Jatka` focus on keyboard open; kid answers stay on `pointerdown`.
  - **No-shame feedback**: Never show red on child-facing answers. Wrong/eliminated choices fade to muted neutral (`--ink-faded` on `--bg-game`); retry stage cards fill with `--ochre-soft` + `2.5px solid --ochre-deep`.
  - **100% still when idle**: Zero ambient looping animations; tactile animations run only on interaction.
  - **Warm marimba audio (`shared/audio.js`)**: Pre-rendered PCM `AudioBuffer` rising pentatonic chimes (`pointerdown` unlock, `visibilitychange` suspend, mute toggle in setup & top bar). Zero TTS, zero cartoon SFX, zero shame buzzers.
  - **Hardware & a11y hygiene**: `height: 100vh;` before `height: 100dvh;`, zero page scroll, `touch-action: manipulation`, safe-area padding on all screens & modals, `:focus-visible` keyboard outlines, `@media (prefers-reduced-motion: reduce)`, keyboard shortcuts (`Space`/`Enter`/`Backspace`/`Escape`), pre-decoded `.webp` images (`shared/art.js`).
  - **Zero PII (*tietosuoja*)**: Never store student names, logins, analytics, or cross-session scores.

## Hub Activity Icons & Word Art (`shared/hub-icons.js` & `img/words/*.webp`)

- **App Icon (`icons/icon-192.svg`, `icons/icon-512.svg`):** Terracotta rounded square (`#B95A35`) with playfully tilted authentic **SIL Andika Bold** `ABC` paths.
- **Hub & Setup Activity Icon Rules (`shared/hub-icons.js`):** **Bold Solid Blocks** — solid `var(--brand)` rounded shapes with crisp white SIL Andika Bold glyphs/symbols directly showing what the child does in the game (e.g., `tavutus`: hyphenated `TA – VU` blocks). Strict rules: zero thin wireframe borders, zero decorative floating dots or dashed lines, vary posture/tilt naturally across icons rather than repeating one identical tilt.
- **Word Card Illustrations (`img/words/*.webp`):** Strict flat-2D orthogonal canonical views (`side` facing right for vehicles/animals/directional nouns, `front` straight-on elevation for symmetrical nouns, `top` dorsal for `leppakerttu`), uniform rounded warm dark-charcoal monoline outline (`#2B2622`, matching `--ink`), 100% flat matte muted Scandinavian gouache fills (zero gradients, zero specular gloss, zero cast ground shadow, zero text), exported as true transparent `512x512` RGBA `.webp`s normalized to ~80% fill (no `mix-blend-mode: multiply` needed, so cream/white fills stay crisp on tinted retry, solved, and `Taulu` cards).

## Shared Modules (`shared/`)

| File | Global | Purpose |
| --- | --- | --- |
| `shared/palette.css` | — | Canonical shared state colors, radii/lip/stage/focus tokens, plus warm (Kirjainpelit) and cool (Matikkapelit) themes — **keep byte-identical in both repos**. |
| `shared/style.css` | — | **Keep byte-identical in both repos.** Paired with parallel `<link>` to `palette.css`; portrait hub, horizon waves, split-panel setup, tactile 3D buttons, `:focus-visible`, hoisted `.game-screen`/`.play-cluster`/`.stage-card`/`.answer-dock`/Taulu shell, calm exit modal, end card & badge, `prefers-reduced-motion`. |
| `shared/ui.js` | `KirjainUI` | Shared SVG icons (`ICON_CHECK`, etc.), themed `END_BADGE`, 0ms `bindFastTap` (`on: 'up'` option), scroll-safe `bindFastLink`, `renderProgressDots`, single-step exit modal wiring, fade-through `swapContent`/`beginSwap`/`isSwapping`, `markChosen`, `motionMs`, SW registration. |
| `shared/hub-icons.js` | `KirjainHubIcons` | Clean theme-neutral inline SVG activity icons (CSS var fills) for the hub and setup aside. |
| `shared/audio.js` | `KirjainAudio` | Pre-rendered PCM Web Audio rising pentatonic marimba chimes + mute & lifecycle handling. |
| `shared/words.js` | `KIRJAIN_WORDS` | Shared Finnish *esikoulu* 60-word KÄTS deck (1–5 syllables, 20 initial phonemes, 10 final phonemes). |
| `shared/art.js` | `KirjainArt` | Pre-decoded `.webp` word image cache for zero pop-in card transitions. |
| `shared/scheduler.js` | `KirjainScheduler` | Zero-PII within-session expanding-retrieval queue + open-ended `Vapaa` mode stream. |
| `shared/games.js` | `KIRJAIN_GAMES` | Plug-in registry rendered by root `index.html`. |
| `shared/preview.html` | — | Dev-only visual specimen (excluded from `index.html` and `sw.js`). |
| `scripts/check-ui.mjs` | — | Zero-dependency guardrail script verifying sibling CSS parity, token hygiene (colours, radii, motion durations, no comma-list timing overrides), balanced CSS braces, `Tila`-last order, and `sw.js` precache completeness. |

## Adding a New Game Checklist

1. Create `games/<id>/index.html` (with `<html lang="fi" data-theme="warm">`, font preloads, split-panel `.setup-layout` with `Tila` (`#setup-mode`) last, `#setup-aside-art`, `.game-screen` + `.play-cluster.stage-{sm,md,lg}`, bottom `.game-horizon` wave, and `theme-color: #FAF7F0`), `style.css`, `app.js` linking `../../shared/palette.css`, `../../shared/style.css`, `../../shared/hub-icons.js`, and needed `../../shared/*.js`.
2. Add a clean functional activity SVG icon for `<id>` in `shared/hub-icons.js` (using `var(--brand)` / `var(--brand-deep)`) and inject it into `#setup-aside-art` (which carries `style="--vt-icon: icon-<id>"` for the hub icon morph).
3. Add the game entry (`ready: true`) to `shared/games.js`.
4. Add the new files (`./games/<id>/...`) to `sw.js` `CORE_ASSETS` and bump `CACHE_NAME`.
5. Run `node scripts/check-ui.mjs` and verify zero violations before committing.
