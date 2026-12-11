/* Kirjainpelit — Plug-in Game Registry
 * Add a new game by creating ./games/<id>/, adding an oil-pastel activity SVG (or .webp) in ./shared/hub-icons.js,
 * and adding an entry below (optional tint: terracotta|blueberry|sky|sage|butter|apricot|berry).
 * Remember to list the new files in ./sw.js and bump CACHE_NAME.
 */
window.KIRJAIN_GAMES = [
  {
    id: 'tavutus',
    title: 'Tavutus',
    href: './games/tavutus/',
    tint: 'terracotta',
    ready: true
  }
  /* Planned next games (built one by one):
  {
    id: 'tavupalapeli',
    title: 'Tavupalapeli',
    href: './games/tavupalapeli/',
    tint: 'butter',
    ready: true
  },
  {
    id: 'puuttuva-kirjain',
    title: 'Puuttuva kirjain',
    href: './games/puuttuva-kirjain/',
    tint: 'sage',
    ready: true
  },
  {
    id: 'alku-ja-loppuaanne',
    title: 'Alku- ja loppuäänne',
    href: './games/alku-ja-loppuaanne/',
    tint: 'sky',
    ready: true
  }
  */
];
