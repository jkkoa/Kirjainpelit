/* Kirjainpelit — Plug-in Game Registry
 * Add a new game by creating ./games/<id>/, adding a clean activity SVG in ./shared/hub-icons.js,
 * and adding an entry below. Remember to list the new files in ./sw.js and bump CACHE_NAME.
 */
window.KIRJAIN_GAMES = [
  {
    id: 'tavutus',
    title: 'Tavutus',
    href: './games/tavutus/',
    ready: true
  }
  /* Planned next games (built one by one):
  {
    id: 'tavupalapeli',
    title: 'Tavupalapeli',
    href: './games/tavupalapeli/',
    ready: true
  },
  {
    id: 'puuttuva-kirjain',
    title: 'Puuttuva kirjain',
    href: './games/puuttuva-kirjain/',
    ready: true
  },
  {
    id: 'alku-ja-loppuaanne',
    title: 'Alku- ja loppuäänne',
    href: './games/alku-ja-loppuaanne/',
    ready: true
  }
  */
];
