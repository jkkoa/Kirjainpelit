# Kirjainpelit — Architecture & Style Guide

Sister app to **Matikkapelit**. Reference document for adding Finnish *esikoulu* KÄTS mini-games (**Tavutus**, **Tavupalapeli**, **Puuttuva kirjain**, **Alku- ja loppuäänne**, etc.) while keeping both apps **cohesive, warm picture-book siblings** that stay fast to build and easy to theme further with generated artwork later.

**Unified Oil-Pastel Picture-Book World (Calm, Organic & Readable):**
- Both apps share **one identical palette & style foundation** (`shared/palette.css` + `shared/style.css`) built on a single warm paper ground (`#F6F0E3` / `#ECE3D1`), chalky ivory cardstock (`#FDFBF4`), warm charcoal ink & hand-inked borders (`#2F2924` / `#7A6E61`, matching the `.webp` illustrations), subtle offline paper-tooth texture, organic cardstock/pebble corners, and one shared **oil-pastel crayon box** of muted pigments.
- Instead of separate warm/cool temperatures, the two apps differ by **app theme** (`data-theme="kirjain"` vs. `data-theme="matikka"`):
  - **Kirjainpelit** (`data-theme="kirjain"`): **Terracotta** lead signature (`#B85837`), warm terracotta `ABC` icon, rolling warm meadow horizon hills (`#EFE1CF` / `#E6D2BA`), multi-pastel Hub tiles, and marimba rhythm.
  - **Matikkapelit** (`data-theme="matikka"`): **Oil-pastel blueberry** lead signature (`#645F9E`), blueberry `123` icon, arched misty lavender-meadow horizon hills (`#E6E3EE` / `#D9D5E8`), multi-pastel Hub tiles, and silent spatial design.
- **Future theme-art slots**: `.game-tile-art`, `.setup-aside-art`, and `.end-art-badge` all support both inline `<svg>` and transparent `.webp` artwork (`object-fit: contain`), so cohesive generated theme illustrations (e.g., storybook characters or worlds) can drop in later with zero layout rework.

## Design Tokens (`shared/palette.css` + `shared/style.css`)

- **Typography**: Self-hosted **SIL Andika** (`fonts/andika-regular.woff2`, `fonts/andika-bold.woff2`), loaded via neutral family `EskariReader` (offline-first, GDPR-safe, zero external requests). Setup group labels use friendly sentence case (never corporate all-caps).
- **Unified Paper, Ink & Elevation Tokens (identical in both apps)**:
  - Page / game tabletop / cardstock: `--bg-page: #F6F0E3`, `--bg-game: #ECE3D1`, `--surface: #FDFBF4`, `--bg-page-veil: rgba(246, 240, 227, 0.94)`
  - Charcoal ink & dark check (`✓`) keycaps (`.btn-primary`): `--ink: #2F2924`, `--ink-deep: #1E1915`, `--ink-soft: #645B52`, `--ink-faded: #978D82`
  - Warm borders & soft hand-inked outlines: `--border: #D6CBB8`, `--border-strong: #B5A792`, `--outline: #4B4239`, `--outline-soft: #7A6E61`
  - Subtle paper-tooth grain: `.hub-screen::before`, `.setup-screen::before`, `.game-screen::before` (tiny inline SVG noise at `opacity: 0.055`, `pointer-events: none`, zero blend overhead over gameplay cards)
- **Shared Semantic State Colors (identical in both apps)**:
  - Correct / next button (`→`): `--sage: #3B7B54`, `--sage-deep: #295C3D`, `--sage-soft: #E3F0E7`
  - Try again (sole kid retry cue): `--ochre: #DDA14B`, `--ochre-deep: #B57B27`, `--ochre-soft: #FAF0DC`, `--ochre-ink: #764C10`
  - Teacher `Taulu` controls & reveals (`Näytä`): `--accent: #2F6FA8`, `--accent-deep: #215482`, `--accent-soft: #E3EEF7`
  - Exit confirmation (teacher-only — **never** on kid answers): `--danger: #BF4D45`, `--danger-deep: #983932`, `--danger-soft: #F8E7E5`, `--danger-border` (modal card itself is calm `--surface`; only `.btn-danger` is red)
- **Shared Oil-Pastel Crayon Box (Hub tile tints & multi-color icons)**:
  - Terracotta (`#B85837` / `#F5E4DC`), Blueberry (`#645F9E` / `#EAE9F5`), Dusty Sky (`#4D82A6` / `#E1EDF4`), Berry Rose (`#B36073` / `#F4E3E7`), plus soft tile backdrops `--pastel-butter-soft: #F8F0D6`, `--pastel-apricot-soft: #F7E8D8`, `--pastel-sage-soft: var(--sage-soft)`.
- **Organic Shape & Layout Tokens (identical in both apps)**:
  - Subtle hand-cut cardstock & pebble radii: `--radius-card`, `--radius-art`, `--radius-tile`, `--radius-btn`, `--radius-control`, `--radius-dot` (pebble-soft progress beads), and `--radius-pill: 999px`
  - Tactile 3D lip depths: `--lip-sm: 2px`, `--lip-md: 3px`, `--lip-lg: 4px`
  - Stage width presets: `--stage-sm: 640px`, `--stage-md: 780px`, `--stage-lg: 960px`; Taulu presets: `--stage-taulu-sm: 920px`, `--stage-taulu-md: 1180px`, `--stage-taulu-lg: 1440px`
  - Focus ring: `--focus-width: 3px`, `--focus-offset: 3px` (`:focus-visible` only, never on pointer tap)
- **Kirjainpelit Theme Tokens (`data-theme="kirjain"`)**:
  - Lead terracotta signature (solid app icon, active setup pills, current progress bead, `.btn-brand`, drum pad, emerging beats — never a feedback state): `--brand: var(--pastel-terracotta)`, `--brand-soft: var(--pastel-terracotta-soft)`, `--brand-deep: var(--pastel-terracotta-deep)`, `--brand-ink: var(--pastel-terracotta-ink)`, `--brand-border`, `--brand-dot`
  - Warm rolling horizon hills: `--horizon-back: #EFE1CF`, `--horizon-front: #E6D2BA`, `--horizon-game: #E3D6C1`
- **Layout & UX Standards (iPad Pro & 65" Clevertouch — mirrored in Matikkapelit)**:
  - **Hub**: Left-aligned brand header + tall organic cardstock portrait tiles (`ready: true` games only, zero `"Tulossa"` placeholders, zero subtitles), each tinted from the shared oil-pastel crayon box (`data-tint` with automatic `:nth-child` fallback), anchored by calm layered bottom horizon hills.
  - **Split-panel Setup**: Left tinted aside (Home button, game title, large activity SVG/art on a subtle bottom hill — zero helper sentences) + right warm cardstock panel (friendly sentence-case 1-word group labels, solid `--brand` active pills with `#FFFFFF` text, `Tila` (`#setup-mode`) always the **last** `.setup-group`, full-width 3D `.btn-brand` `Aloita`).
  - **Shared Gameplay Shell**: `.game-screen` wraps `.game-topbar` + `.play-cluster.stage-{sm,md,lg}` (which groups `.stage-zone` + constant-height `.answer-dock` cleanly with zero vertical jump and unified `.mode-teacher` Taulu scaling).
  - **Color grammar**: `--brand` = construct/active/identity, `--ink` (`.btn-primary`) = check (`✓`), `--sage` = correct/next (`→`), `--ochre` = retry, `--accent` = teacher Taulu (`Näytä`), `--danger` = teacher-only exit confirmation.
  - **Minimum text**: Kid-facing gameplay buttons are **100% icon-only** (drum, checkmark, replay, arrow, sound, exit). Teacher chrome uses 1-word Finnish labels (`Aloita`, `Näytä`, `Lopeta?`, `Jatka`, `Lopeta`, `Asetukset`, `Uudestaan`). Zero praise copy.
  - **Emerging in-card beat tokens (`Tavutus`)**: Never pre-draw empty beat slots (avoids empty-slot completion bias and split attention), and never place dots above Finnish syllable letters (avoids diacritic collision with `Ä`/`Ö`). Beats appear one-by-one inside a fixed-height slot below the illustration and transform in-place into hyphenated syllable chips on retry/reveal.
  - **Unified tactile 3D keycaps**: Keycaps use `--lip-sm` (`2px`), `--lip-md` (`3px`), or `--lip-lg` (`4px`) bottom lips depressing smoothly via `translate3d` on `0ms` `pointerdown` (`KirjainUI.bindFastTap`, zero layout reflow).
  - **Pinned-lip press convention**: rest `transition: transform var(--press-t, var(--dur-press-out)) var(--press-e, var(--ease-out)), box-shadow var(--press-t, …) var(--press-e, …), <colours> var(--dur-fast) ease;` and pressed `--press-t: var(--dur-press-in); --press-e: var(--ease-press);`. `transform` + `box-shadow` share one timing, so the lip's bottom edge never moves (zero flicker). Keep the `box-shadow` list shape (inset/outset order) identical between rest and pressed. Never write comma-list `transition-duration` overrides.
  - **Motion tokens (`shared/palette.css`, the only place raw durations live)**: `--dur-press-in` 55ms, `--dur-press-out` 120ms, `--dur-fast` 100ms, `--dur-quick` 150ms, `--dur-settle` 200ms, `--dur-emphasis` 250ms; `--ease-out`, `--ease-in`, `--ease-press`. Distances: `--rise-sm/md/lg` and `--zoom-xs/sm/md/lg`, all scaled by `--motion` (`1`, or `0` under `prefers-reduced-motion`: travel and zoom disappear, fades and colour changes stay). JS reads tokens via `KirjainUI.motionMs()`.
  - **Turn changes fade through (`KirjainUI.swapContent` / `beginSwap` / `clearSwap`)**: the old content is snapshotted as an inert ghost that fades out (`--dur-fast`, skipping invisible `opacity <= 0.01` nodes and tagging ancestor `.stage-card` state as `.from-*`), then the new content fades/rises in (`--dur-quick`; exit-only overlays like `.reveal-badge` just fade out). Two quantities are never superimposed, and the DOM mutation stays synchronous. Pass `{ animate: false }` for the first turn of a session, and call `clearSwap` on exit. `KirjainUI.isSwapping(node)` guards taps/keys on still-hidden content.
  - **Dock fade-through**: `.answer-dock` is a one-cell grid; exit transitions live only on `.hidden` (so entering never double-delays `display` under `allow-discrete`). Answer bars hold `--dur-fast` (showing the chosen sage key or `✓` via `KirjainUI.markChosen(btn)`) and fade out `--dur-fast`, then `#next-bar` enters after `--dock-next-delay` (default `--dur-settle`, or `--dur-fast` for stage-tap modes) with zero overlap. `#next-bar` exits immediately (`--dur-fast`) in lockstep with the stage ghost. `@keyframes dockEnter` keeps `pointer-events: none` during delay.
  - **Progress beads**: pebble-soft beads (`--radius-dot`); a sage fill grows from the centre once when an item is completed (dots are added/removed by delta, so they never replay).
  - **Hub ↔ setup icon morph**: cross-document view transition; `pageswap`/`pagereveal` assigns `--vt-icon: icon-<game id>` **only** to the active leaving/returning hub tile so sibling icons stay inside the root crossfade. New games must add `style="--vt-icon: icon-<id>"` on `#setup-aside-art`.
  - **Teacher-only confirms act on release**: exit-modal `Jatka`/`Lopeta` use `bindFastTap(…, { on: 'up' })` with drag-off unpress feedback, `Tab` focus trapping, and safe `Jatka` focus on keyboard open; kid answers stay on `pointerdown`.
  - **No-shame feedback**: Never show red on child-facing answers. Wrong/eliminated choices fade to muted neutral (`--ink-faded` on `--bg-game`); retry stage cards fill with `--ochre-soft` + `2.5px solid --ochre-deep`.
  - **100% still when idle**: Zero ambient looping animations; tactile animations run only on interaction.
  - **Warm marimba audio (`shared/audio.js`)**: Pre-rendered PCM `AudioBuffer` rising pentatonic chimes (`pointerdown` unlock, `visibilitychange` suspend, mute toggle in setup & top bar). Zero TTS, zero cartoon SFX, zero shame buzzers.
  - **Hardware & a11y hygiene**: `height: 100vh;` before `height: 100dvh;`, zero page scroll, `touch-action: manipulation`, safe-area padding on all screens & modals, `:focus-visible` keyboard outlines, `@media (prefers-reduced-motion: reduce)`, keyboard shortcuts (`Space`/`Enter`/`Backspace`/`Escape`), pre-decoded `.webp` images (`shared/art.js`).
  - **Zero PII (*tietosuoja*)**: Never store student names, logins, analytics, or cross-session scores.

## Hub Activity Icons, Completion Emblem & Word Art (`shared/hub-icons.js`, `shared/ui.js`, `img/words/*.webp`)

- **App Icon (`icons/icon-192.svg`, `icons/icon-512.svg`):** Oil-pastel terracotta rounded square (`#B85837`) with playfully tilted authentic **SIL Andika Bold** warm ivory (`#FDFBF4`) `ABC` paths.
- **Hub & Setup Activity Icon Rules (`shared/hub-icons.js`):** **Oil-Pastel Picture-Book Objects** — multi-color matte fills from the shared crayon box (`shared/palette.css` CSS vars, never raw hex) with warm charcoal outlines (`var(--ink)`, `3.2–3.8px`) matching the word illustrations, crisp SIL Andika Bold glyphs/symbols showing what the child does (e.g., `tavutus`: painted terracotta `TA` – butter-ochre `VU` woodblocks). Strict rules: zero decorative floating dots or dashed lines, vary posture/tilt naturally across icons rather than repeating one identical tilt. Supports dropping in transparent `.webp` theme art in the same slot later.
- **End-of-round emblem (`KirjainUI.END_BADGE`):** Hand-drawn organic pebble medallion (`var(--brand-soft)` with `var(--outline-soft)` border) framing a warm charcoal-outlined golden ochre rounded star (`var(--ochre)`), zero praise text, zero decorative dots/dashes.
- **Word Card Illustrations (`img/words/*.webp`):** Strict flat-2D orthogonal canonical views (`side` facing right for vehicles/animals/directional nouns, `front` straight-on elevation for symmetrical nouns, `top` dorsal for `leppakerttu`), uniform rounded warm dark-charcoal monoline outline (matching `--ink`), 100% flat matte muted Scandinavian gouache fills (zero gradients, zero specular gloss, zero cast ground shadow, zero text), exported as true transparent `512x512` RGBA `.webp`s normalized to ~80% fill (no `mix-blend-mode: multiply` needed, so cream/white fills stay crisp on tinted retry, solved, and `Taulu` cards).

## Shared Modules (`shared/`)

| File | Global | Purpose |
| --- | --- | --- |
| `shared/palette.css` | — | Unified warm paper, charcoal ink, oil-pastel crayon box, organic radii, state/motion tokens, plus `kirjain` and `matikka` theme leads — **keep byte-identical in both repos**. |
| `shared/style.css` | — | **Keep byte-identical in both repos.** Paired with parallel `<link>` to `palette.css`; paper-grain screen layer, multi-pastel portrait hub, horizon hills, split-panel setup, tactile 3D keycaps, `:focus-visible`, hoisted `.game-screen`/`.play-cluster`/`.stage-card`/`.answer-dock`/Taulu shell, calm exit modal, end card & badge, `prefers-reduced-motion`. |
| `shared/ui.js` | `KirjainUI` | Shared SVG icons (`ICON_CHECK`, etc.), hand-drawn oil-pastel `END_BADGE`, 0ms `bindFastTap` (`on: 'up'` option), scroll-safe `bindFastLink`, `renderProgressDots`, single-step exit modal wiring, fade-through `swapContent`/`beginSwap`/`isSwapping`, `markChosen`, `motionMs`, SW registration. |
| `shared/hub-icons.js` | `KirjainHubIcons` | Multi-color oil-pastel inline SVG activity icons (CSS var fills + warm charcoal outlines) for the hub and setup aside. |
| `shared/audio.js` | `KirjainAudio` | Pre-rendered PCM Web Audio rising pentatonic marimba chimes + mute & lifecycle handling. |
| `shared/words.js` | `KIRJAIN_WORDS` | Shared Finnish *esikoulu* 60-word KÄTS deck (1–5 syllables, 20 initial phonemes, 10 final phonemes). |
| `shared/art.js` | `KirjainArt` | Pre-decoded `.webp` word image cache for zero pop-in card transitions. |
| `shared/scheduler.js` | `KirjainScheduler` | Zero-PII within-session expanding-retrieval queue + open-ended `Vapaa` mode stream. |
| `shared/games.js` | `KIRJAIN_GAMES` | Plug-in registry rendered by root `index.html` (with optional `tint` from the shared pastel crayon box). |
| `shared/preview.html` | — | Dev-only visual specimen (excluded from `index.html` and `sw.js`). |
| `scripts/check-ui.mjs` | — | Zero-dependency guardrail script verifying sibling CSS parity, token hygiene (colours, radii, motion durations, no comma-list timing overrides), balanced CSS braces, `Tila`-last order, and `sw.js` precache completeness. |

## Adding a New Game Checklist

1. Create `games/<id>/index.html` (with `<html lang="fi" data-theme="kirjain">`, font preloads, split-panel `.setup-layout` with `Tila` (`#setup-mode`) last, `#setup-aside-art`, `.game-screen` + `.play-cluster.stage-{sm,md,lg}`, bottom `.game-horizon` hills, and `theme-color: #F6F0E3`), `style.css`, `app.js` linking `../../shared/palette.css`, `../../shared/style.css`, `../../shared/hub-icons.js`, and needed `../../shared/*.js`.
2. Add a clean multi-color oil-pastel activity SVG (or `.webp` art) for `<id>` in `shared/hub-icons.js` (using `shared/palette.css` vars + `var(--ink)` outlines) and inject it into `#setup-aside-art` (which carries `style="--vt-icon: icon-<id>"` for the hub icon morph).
3. Add the game entry (`ready: true`, plus optional `tint` from the crayon box) to `shared/games.js`.
4. Add the new files (`./games/<id>/...`) to `sw.js` `CORE_ASSETS` and bump `CACHE_NAME`.
5. Run `node scripts/check-ui.mjs` and verify zero violations before committing.
