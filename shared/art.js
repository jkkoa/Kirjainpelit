/* Kirjainpelit — Pre-Decoded Word Illustration Loader (Zero Image Pop-In)
 * Decodes .webp bitmaps in memory ahead of card transitions so cards appear
 * crisply with zero decode flicker on iPad and 65" Clevertouch.
 */
window.KirjainArt = (() => {
  const decodedCache = new Map();

  function wordUrl(wordId, basePath = '../../img/words/') {
    return `${basePath}${wordId}.webp`;
  }

  function preloadOne(wordId, basePath = '../../img/words/') {
    const url = wordUrl(wordId, basePath);
    if (decodedCache.has(url)) {
      return decodedCache.get(url);
    }

    const promise = new Promise((resolve) => {
      const img = new Image();
      img.decoding = 'async';
      img.src = url;

      const done = () => resolve({ url, img });
      if (typeof img.decode === 'function') {
        img.decode().then(done).catch(done);
      } else {
        img.onload = done;
        img.onerror = done;
      }
    });

    decodedCache.set(url, promise);
    return promise;
  }

  function preloadWords(words, basePath = '../../img/words/') {
    return Promise.all(words.map(w => preloadOne(w.id, basePath)));
  }

  return {
    wordUrl,
    preloadOne,
    preloadWords
  };
})();
