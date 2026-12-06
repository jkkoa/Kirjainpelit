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
  const scheduleIdle = window.requestIdleCallback || ((cb) => setTimeout(cb, 16));

  function renderMarimbaBuffer(ac, freq, duration = 0.42) {
    const sampleRate = ac.sampleRate;
    const length = Math.ceil(sampleRate * duration);
    const buffer = ac.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);

    const invSr = 1 / sampleRate;
    const w1Step = 2 * Math.PI * freq * invSr;
    const w2Step = w1Step * 4;
    const cos1 = Math.cos(w1Step);
    const sin1 = Math.sin(w1Step);
    const cos2 = Math.cos(w2Step);
    const sin2 = Math.sin(w2Step);
    const decay1 = Math.exp(-8.5 * invSr);
    const decay2 = Math.exp(-42 * invSr);

    const atk1Samples = Math.max(1, Math.floor(0.006 * sampleRate));
    const atk2Samples = Math.max(1, Math.floor(0.003 * sampleRate));
    const atk1Inv = 1 / (0.006 * sampleRate);
    const atk2Inv = 1 / (0.003 * sampleRate);

    let r1 = 1, i1 = 0; // cos(0), sin(0)
    let r2 = 1, i2 = 0;
    let env1 = 1;
    let env2 = 1;

    for (let i = 0; i < length; i++) {
      let e1;
      if (i < atk1Samples) {
        e1 = i * atk1Inv;
      } else {
        if (i === atk1Samples) env1 = Math.exp(-8.5 * (i * invSr - 0.006));
        e1 = env1;
        env1 *= decay1;
      }

      let e2;
      if (i < atk2Samples) {
        e2 = i * atk2Inv;
      } else {
        if (i === atk2Samples) env2 = Math.exp(-42 * (i * invSr - 0.003));
        e2 = env2;
        env2 *= decay2;
      }

      data[i] = i1 * e1 * 0.24 + i2 * e2 * 0.038;

      const nr1 = r1 * cos1 - i1 * sin1;
      i1 = r1 * sin1 + i1 * cos1;
      r1 = nr1;

      const nr2 = r2 * cos2 - i2 * sin2;
      i2 = r2 * sin2 + i2 * cos2;
      r2 = nr2;
    }
    return buffer;
  }

  function renderSoftWoodTap(ac) {
    const sampleRate = ac.sampleRate;
    const duration = 0.12;
    const length = Math.ceil(sampleRate * duration);
    const buffer = ac.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);

    const invSr = 1 / sampleRate;
    const wStep = 2 * Math.PI * 330 * invSr;
    const cosW = Math.cos(wStep);
    const sinW = Math.sin(wStep);
    const decay = Math.exp(-32 * invSr);
    const atkSamples = Math.max(1, Math.floor(0.004 * sampleRate));
    const atkInv = 1 / (0.004 * sampleRate);

    let r = 1, im = 0;
    let env = 1;

    for (let i = 0; i < length; i++) {
      let e;
      if (i < atkSamples) {
        e = i * atkInv;
      } else {
        if (i === atkSamples) env = Math.exp(-32 * (i * invSr - 0.004));
        e = env;
        env *= decay;
      }
      data[i] = im * e * 0.14;
      const nr = r * cosW - im * sinW;
      im = r * sinW + im * cosW;
      r = nr;
    }
    return buffer;
  }

  let warmScheduled = false;
  function warmRemainingBuffers() {
    if (warmScheduled || !ctx) return;
    warmScheduled = true;
    let nextIdx = 0;
    function step() {
      if (!ctx || !noteBuffers) return;
      while (nextIdx < MARIMBA_FREQS.length && noteBuffers[nextIdx]) {
        nextIdx += 1;
      }
      if (nextIdx < MARIMBA_FREQS.length) {
        noteBuffers[nextIdx] = renderMarimbaBuffer(ctx, MARIMBA_FREQS[nextIdx]);
        nextIdx += 1;
        scheduleIdle(step);
      } else if (!softTapBuffer) {
        softTapBuffer = renderSoftWoodTap(ctx);
      }
    }
    scheduleIdle(step);
  }

  function ensureContext() {
    if (muted) return null;
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
      noteBuffers = new Array(MARIMBA_FREQS.length).fill(null);
      warmRemainingBuffers();
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function getNoteBuffer(ac, idx) {
    if (!noteBuffers[idx]) {
      noteBuffers[idx] = renderMarimbaBuffer(ac, MARIMBA_FREQS[idx]);
    }
    return noteBuffers[idx];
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
    playBuffer(getNoteBuffer(ac, idx), delaySec);
  }

  function playSoftTap() {
    const ac = ensureContext();
    if (!ac) return;
    if (!softTapBuffer) softTapBuffer = renderSoftWoodTap(ac);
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
