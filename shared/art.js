/* Kirjainpelit — Pre-Decoded Word Illustration Loader (Zero Image Pop-In)
 * Decodes .webp bitmaps in memory ahead of card transitions so cards appear
 * crisply with zero decode flicker on iPad and 65" Clevertouch.
 */
window.KirjainArt = (() => {
  const decodedCache = new Map();
  const decodedUrls = new Set();
  const scheduleIdle = window.requestIdleCallback || ((cb) => setTimeout(cb, 32));

  function wordUrl(wordId, basePath = '../../img/words/') {
    return `${basePath}${wordId}.webp`;
  }

  function isDecoded(wordId, basePath = '../../img/words/') {
    return decodedUrls.has(wordUrl(wordId, basePath));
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

      const done = () => {
        decodedUrls.add(url);
        resolve({ url, img });
      };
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
    return Promise.all(words.map(w => preloadOne(typeof w === 'string' ? w : w.id, basePath)));
  }

  function preloadIdle(words, basePath = '../../img/words/') {
    const ids = words.map(w => (typeof w === 'string' ? w : w.id));
    let i = 0;
    function step() {
      while (i < ids.length && isDecoded(ids[i], basePath)) i += 1;
      if (i >= ids.length) return;
      const id = ids[i++];
      preloadOne(id, basePath).then(() => {
        if (i < ids.length) scheduleIdle(step);
      });
    }
    scheduleIdle(step);
  }

  return {
    wordUrl,
    isDecoded,
    preloadOne,
    preloadWords,
    preloadIdle
  };
})();
