/* Kirjainpelit — Hub & Setup Activity Icons (Oil-Pastel Picture-Book Blocks)
 * Style rules:
 * - Multi-color matte oil-pastel fills from shared/palette.css with warm charcoal outlines (var(--ink)),
 *   matching the 2D word illustrations (img/words/*.webp).
 * - Crisp authentic SIL Andika Bold glyphs; zero decorative floating dots or dashed lines.
 * - Vary tilt/posture naturally across games rather than repeating one identical tilt.
 */
window.KirjainHubIcons = (() => {
  // Exact SIL Andika Bold glyph paths (centered at 0,0; capHeight = 100)
  const GLYPHS = {
    T: 'M-40.2 -50L40.2 -50L40.2 -32.9Q36.5 -33.8 32.6 -34Q28.7 -34.2 24.5 -34.2L9.6 -34.2L9.6 21.7Q9.6 31.3 9.9 38.7Q10.1 46.1 11 50L-11.3 50Q-10.4 46.1 -10.1 38.7Q-9.9 31.3 -9.9 21.7L-9.9 -34.2L-24.5 -34.2Q-28.6 -34.2 -32.6 -34Q-36.5 -33.8 -40.2 -32.9L-40.2 -50Z',
    A: 'M-26 50L-46.4 50Q-44.6 45.8 -42.7 40.6Q-40.8 35.4 -37.5 25.7L-12.2 -50L12.2 -50L37.5 25.7Q40.8 35.3 42.7 40.6Q44.7 45.9 46.4 50L26.4 50L18.8 25.7L-18.5 25.7L-26 50ZM14.1 11L0 -34.1L-14 11L14.1 11Z',
    V: 'M26.9 -50L47.8 -50Q45.9 -45.8 43.8 -40.4Q41.7 -35 38.2 -25L11.5 50L-11.5 50L-38.2 -25Q-41.7 -34.9 -43.9 -40.4Q-46.1 -45.8 -47.8 -50L-26.9 -50L0 32.2L26.9 -50Z',
    U: 'M19.3 -50.9L39.9 -50.9Q39.2 -46.7 39 -39.2Q38.9 -31.7 38.9 -21.1L38.9 13.9Q38.9 30.6 29.1 40.7Q19.4 50.9 0.2 50.9Q-19.3 50.9 -29.1 40.7Q-38.9 30.6 -38.9 13.9L-38.9 -21.1Q-38.9 -31.2 -39 -39Q-39.1 -46.7 -39.9 -50.9L-19.3 -50.9L-19.3 10.8Q-19.3 18.2 -17.6 23.7Q-15.9 29.1 -11.7 32.2Q-7.4 35.2 0.2 35.2Q7.6 35.2 11.8 32.2Q15.9 29.1 17.6 23.7Q19.3 18.2 19.3 10.8L19.3 -50.9Z'
  };

  function glyph(ch, x, y, h, fill = 'var(--surface)') {
    return `<path d="${GLYPHS[ch]}" fill="${fill}" transform="translate(${x} ${y}) scale(${(h / 100).toFixed(3)})" />`;
  }

  const ICONS = {
    /* Tavutus — Painted terracotta & butter-ochre syllable woodblocks TA - VU with warm charcoal outlines */
    tavutus: `
      <svg class="hub-svg hub-svg--tavutus" viewBox="0 0 120 120" aria-hidden="true">
        <g transform="rotate(-5 28 62)">
          <rect x="7" y="40" width="42" height="42" rx="13" fill="var(--pastel-terracotta)" stroke="var(--ink)" stroke-width="3.6" stroke-linejoin="round" />
          ${glyph('T', 19.6, 61, 18, 'var(--surface)')}
          ${glyph('A', 35.4, 61, 18, 'var(--surface)')}
        </g>
        <path d="M55 60 Q60 58.2 65 60" fill="none" stroke="var(--ink)" stroke-width="4.2" stroke-linecap="round" />
        <g transform="rotate(4 92 58)">
          <rect x="71" y="37" width="42" height="42" rx="13" fill="var(--ochre)" stroke="var(--ink)" stroke-width="3.6" stroke-linejoin="round" />
          ${glyph('V', 83.6, 58, 18, 'var(--ink)')}
          ${glyph('U', 101.8, 58, 18, 'var(--ink)')}
        </g>
      </svg>`
  };

  function render(id) {
    return ICONS[id] || '';
  }

  return { render };
})();
