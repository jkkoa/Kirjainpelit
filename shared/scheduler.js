/* Kirjainpelit — Within-Session Expanding-Retrieval Scheduler (Zero PII)
 * Mirrors Matikkapelit's scheduler: missed/assisted words calmly resurface
 * at lag 2, then lag 4–5 (never immediately back-to-back), and every round
 * starts clean on shared classroom iPads. Also supports open-ended 'Vapaa'
 * circle-time streams.
 */
window.KirjainScheduler = (() => {
  function shuffle(arr) {
    const out = arr.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }

  function createSession({ pool, roundLength = 8, openEnded = false, maxExtraTurns = 3, maxRequeuesPerKey = 2 }) {
    const uniquePool = Array.from(new Set(pool));
    const queue = [];

    function appendShuffledPass() {
      let pass = shuffle(uniquePool);
      if (queue.length > 0 && pass.length > 1 && pass[0] === queue[queue.length - 1].key) {
        [pass[0], pass[1]] = [pass[1], pass[0]];
      }
      for (const key of pass) {
        queue.push({ key, isReview: false, reviewStage: 0 });
      }
    }

    if (openEnded) {
      appendShuffledPass();
    } else {
      while (queue.length < roundLength) {
        let pass = shuffle(uniquePool);
        if (queue.length > 0 && pass.length > 1 && pass[0] === queue[queue.length - 1].key) {
          [pass[0], pass[1]] = [pass[1], pass[0]];
        }
        for (const key of pass) {
          if (queue.length < roundLength) {
            queue.push({ key, isReview: false, reviewStage: 0 });
          }
        }
      }
    }

    let cursor = 0;
    let extraAdded = 0;
    let cleanCount = 0;
    const requeueCounts = new Map();

    function current() {
      if (openEnded && cursor >= queue.length - 2) {
        appendShuffledPass();
      }
      return cursor < queue.length ? queue[cursor] : null;
    }

    function peekNext() {
      if (openEnded && cursor + 1 >= queue.length) {
        appendShuffledPass();
      }
      return cursor + 1 < queue.length ? queue[cursor + 1] : null;
    }

    function insertAtLag(entry, lag) {
      let targetIdx = Math.min(queue.length, cursor + 1 + lag);
      if (targetIdx > cursor + 1 && queue[targetIdx - 1] && queue[targetIdx - 1].key === entry.key) {
        targetIdx = Math.min(queue.length, targetIdx + 1);
      }
      if (queue[targetIdx] && queue[targetIdx].key === entry.key) {
        targetIdx = Math.min(queue.length, targetIdx + 1);
      }
      queue.splice(targetIdx, 0, entry);
    }

    function record({ correct, assisted = false }) {
      const item = current();
      if (!item) return;

      const clean = Boolean(correct) && !assisted;
      if (clean) {
        cleanCount += 1;
        if (!openEnded && item.isReview && item.reviewStage === 1 && extraAdded < maxExtraTurns) {
          const used = requeueCounts.get(item.key) || 0;
          if (used < maxRequeuesPerKey) {
            requeueCounts.set(item.key, used + 1);
            extraAdded += 1;
            insertAtLag({ key: item.key, isReview: true, reviewStage: 2 }, 4 + Math.floor(Math.random() * 2));
          }
        }
      } else if (!openEnded) {
        const used = requeueCounts.get(item.key) || 0;
        if (used < maxRequeuesPerKey && extraAdded < maxExtraTurns) {
          requeueCounts.set(item.key, used + 1);
          extraAdded += 1;
          const lag = used === 0 ? 2 : 4;
          insertAtLag({ key: item.key, isReview: true, reviewStage: used + 1 }, lag);
        }
      }

      cursor += 1;
    }

    function isDone() {
      return !openEnded && cursor >= queue.length;
    }

    function progress() {
      return {
        completed: cursor,
        total: openEnded ? 0 : queue.length,
        baseLength: roundLength,
        openEnded,
        cleanCount
      };
    }

    return { current, peekNext, record, isDone, progress };
  }

  return { createSession };
})();
