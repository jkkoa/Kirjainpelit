/* Kirjainpelit — Plug-in Game Registry
 * Add a new game by creating ./games/<id>/ and adding an entry below.
 * Remember to also list the new game's files in ./sw.js and bump CACHE_NAME.
 */
window.KIRJAIN_GAMES = [
  {
    id: 'tavutus',
    title: 'Tavutus',
    href: './games/tavutus/',
    art: './img/tavutus-tile.webp',
    ready: true
  }
  /* Planned next games (built one by one):
  {
    id: 'tavupalapeli',
    title: 'Tavupalapeli',
    href: './games/tavupalapeli/',
    art: './img/tavupalapeli-tile.webp',
    ready: true
  },
  {
    id: 'puuttuva-kirjain',
    title: 'Puuttuva kirjain',
    href: './games/puuttuva-kirjain/',
    art: './img/puuttuva-kirjain-tile.webp',
    ready: true
  },
  {
    id: 'alku-ja-loppuaanne',
    title: 'Alku- ja loppuäänne',
    href: './games/alku-ja-loppuaanne/',
    art: './img/alku-ja-loppuaanne-tile.webp',
    ready: true
  }
  */
];
