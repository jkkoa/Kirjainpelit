/* Kirjainpelit — Offline Pre-Rendered Marimba Web Audio Engine
 * Warm rising pentatonic marimba chimes rendered into PCM AudioBuffers once
 * for crisp low-latency rhythmic tapping on iPad & 65" Clevertouch.
 */
window.KirjainAudio = (() => {
  let ctx = null;
  let muted = false;
  let noteBuffers = null;
  let softTapBuffer = null;

  // Rising C-major pentatonic scale (C5, D5, E5, G5, A5, C6)
  const MARIMBA_FREQS = [523.25, 587.33, 659.25, 783.99, 880.00, 1046.50];
  const SCHEDULE_CUSHION_SEC = 0.01;

  function renderMarimbaBuffer(ac, freq, duration = 0.42) {
    const sampleRate = ac.sampleRate;
    const length = Math.ceil(sampleRate * duration);
    const buffer = ac.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);

    const w1 = 2 * Math.PI * freq;
    const w2 = 2 * Math.PI * (freq * 4);
    const attack = 0.006;

    for (let i = 0; i < length; i++) {
      const t = i / sampleRate;
      const env1 = t < attack
        ? t / attack
        : Math.exp(-8.5 * (t - attack));
      const env2 = t < 0.003
        ? t / 0.003
        : Math.exp(-42 * (t - 0.003));

      const s1 = Math.sin(w1 * t) * env1 * 0.24;
      const s2 = Math.sin(w2 * t) * env2 * 0.038;
      data[i] = s1 + s2;
    }
    return buffer;
  }

  function renderSoftWoodTap(ac) {
    const sampleRate = ac.sampleRate;
    const duration = 0.12;
    const length = Math.ceil(sampleRate * duration);
    const buffer = ac.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    const w = 2 * Math.PI * 330;

    for (let i = 0; i < length; i++) {
      const t = i / sampleRate;
      const env = t < 0.004 ? t / 0.004 : Math.exp(-32 * (t - 0.004));
      data[i] = Math.sin(w * t) * env * 0.14;
    }
    return buffer;
  }

  function ensureContext() {
    if (muted) return null;
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
      noteBuffers = MARIMBA_FREQS.map(f => renderMarimbaBuffer(ctx, f));
      softTapBuffer = renderSoftWoodTap(ctx);
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function playBuffer(buffer, delaySec = 0) {
    const ac = ensureContext();
    if (!ac || !buffer) return;
    const src = ac.createBufferSource();
    src.buffer = buffer;
    src.connect(ac.destination);
    src.start(ac.currentTime + SCHEDULE_CUSHION_SEC + Math.max(0, delaySec));
  }

  function unlock() {
    ensureContext();
  }

  function setMuted(flag) {
    muted = Boolean(flag);
    if (ctx) {
      if (muted && ctx.state === 'running') {
        ctx.suspend().catch(() => {});
      } else if (!muted && ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
    }
  }

  function isMuted() {
    return muted;
  }

  function playSyllable(stepIndex = 0, delaySec = 0) {
    const ac = ensureContext();
    if (!ac || !noteBuffers) return;
    const idx = Math.max(0, Math.min(stepIndex, noteBuffers.length - 1));
    playBuffer(noteBuffers[idx], delaySec);
  }

  function playSoftTap() {
    const ac = ensureContext();
    if (!ac || !softTapBuffer) return;
    playBuffer(softTapBuffer, 0);
  }

  function playRoundComplete() {
    if (muted) return;
    [0, 2, 3, 5].forEach((noteIdx, i) => {
      playSyllable(noteIdx, i * 0.11);
    });
  }

  // Suspend cleanly when backgrounded (iPad home button / Clevertouch sleep)
  document.addEventListener('visibilitychange', () => {
    if (!ctx) return;
    if (document.hidden) {
      if (ctx.state === 'running') ctx.suspend().catch(() => {});
    } else if (!muted && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
  });

  // Unlock on first pointer interaction
  window.addEventListener('pointerdown', () => {
    if (!muted) ensureContext();
  }, { passive: true });

  return {
    unlock,
    setMuted,
    isMuted,
    playSyllable,
    playSoftTap,
    playRoundComplete
  };
})();
