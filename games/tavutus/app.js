/* Tavutus — Rhythmic Syllable Counting Game Engine
 * Evidence-backed rhythm-motor beat tapping (pointerdown + emerging in-card
 * beat tokens that transform in-place into hyphenated syllable chips),
 * warm marimba chimes, slow 1->N live count-up reveal, zero-shame guided retry,
 * expanding-retrieval spaced review, Clevertouch Taulu mode, and 8-word gallery.
 */
(() => {
  const { KirjainUI, KirjainHubIcons, KirjainAudio, KirjainArt, KirjainScheduler } = window;
  const ALL_WORDS = window.KIRJAIN_WORDS || [];
  const WORD_BY_ID = new Map(ALL_WORDS.map(w => [w.id, w]));

  KirjainUI.registerSW('../../sw.js');

  /* ========================================================================
     CONFIG OPTIONS (Minimal 1-word / icon labels)
     ======================================================================== */
  const MAX_BEATS = 5;
  const TAP_DEBOUNCE_MS = 85;
  const ROUND_LENGTH = 8;

  // Deliberate, child-paced rhythmic tempo (~97 BPM) for chanting & clapping along
  const REVEAL_START_DELAY_MS = 240;
  const SYLLABLE_BEAT_MS = 620;
  const CHIP_PULSE_MS = 420;
  const GALLERY_BEAT_MS = 580;

  const ROUNDS = [
    { id: '8', label: '8', openEnded: false },
    { id: 'vapaa', label: '∞', ariaLabel: 'Vapaa', openEnded: true }
  ];

  const MODES = [
    { id: 'player', label: 'iPad' },
    { id: 'teacher', label: 'Taulu' }
  ];

  const AUDIO_OPTS = [
    { id: 'on', icon: KirjainUI.ICON_SOUND_ON, ariaLabel: 'Äänet päällä', muted: false },
    { id: 'off', icon: KirjainUI.ICON_SOUND_OFF, ariaLabel: 'Äänet pois', muted: true }
  ];

  const config = {
    roundId: '8',
    modeId: 'player',
    audioId: 'on'
  };

  /* ========================================================================
     DOM ELEMENTS
     ======================================================================== */
  const el = {
    setupScreen: document.getElementById('setup-screen'),
    gameScreen: document.getElementById('game-screen'),
    setupHome: document.getElementById('btn-setup-home'),
    setupAsideArt: document.getElementById('setup-aside-art'),
    setupRound: document.getElementById('setup-round'),
    setupMode: document.getElementById('setup-mode'),
    setupAudio: document.getElementById('setup-audio'),
    btnStart: document.getElementById('btn-start'),

    progressDots: document.getElementById('progress-dots'),
    btnSound: document.getElementById('btn-sound'),
    btnExit: document.getElementById('btn-exit'),

    stageCard: document.getElementById('stage-card'),
    wordImg: document.getElementById('word-img'),
    stripSlot: document.querySelector('.stage-strip-slot'),
    revealBadge: document.getElementById('reveal-badge'),
    beatRow: document.getElementById('beat-row'),
    syllableStrip: document.getElementById('syllable-strip'),

    answerDock: document.querySelector('.answer-dock'),
    tapDock: document.getElementById('tap-dock'),
    btnTaputa: document.getElementById('btn-taputa'),
    btnValmis: document.getElementById('btn-valmis'),

    nextBar: document.getElementById('next-bar'),
    btnReplay: document.getElementById('btn-replay'),
    btnNext: document.getElementById('btn-next'),

    teacherBar: document.getElementById('teacher-bar'),
    btnGmReveal: document.getElementById('btn-gm-reveal'),
    btnGmReplay: document.getElementById('btn-gm-replay'),
    btnGmNext: document.getElementById('btn-gm-next'),

    exitModal: document.getElementById('exit-modal'),
    btnModalCancel: document.getElementById('btn-modal-cancel'),
    btnModalConfirm: document.getElementById('btn-modal-confirm'),

    endScreen: document.getElementById('end-screen'),
    endArtBadge: document.getElementById('end-art-badge'),
    galleryGrid: document.getElementById('gallery-grid'),
    btnEndSetup: document.getElementById('btn-end-setup'),
    btnEndAgain: document.getElementById('btn-end-again')
  };

  /* ========================================================================
     STATIC ICONS & EXIT MODAL
     ======================================================================== */
  el.setupHome.innerHTML = KirjainUI.ICON_HOME;
  KirjainUI.bindFastLink(el.setupHome);
  if (el.setupAsideArt && KirjainHubIcons) {
    el.setupAsideArt.innerHTML = KirjainHubIcons.render('tavutus');
  }
  el.btnTaputa.innerHTML = KirjainUI.ICON_DRUM;
  el.btnValmis.innerHTML = KirjainUI.ICON_CHECK;
  el.btnReplay.innerHTML = KirjainUI.ICON_REPLAY;
  el.btnNext.innerHTML = KirjainUI.ICON_ARROW_RIGHT;
  el.btnGmReplay.innerHTML = KirjainUI.ICON_REPLAY;
  el.btnGmNext.innerHTML = KirjainUI.ICON_ARROW_RIGHT;
  if (el.endArtBadge) el.endArtBadge.innerHTML = KirjainUI.END_BADGE;

  function syncSoundButton() {
    const muted = KirjainAudio.isMuted();
    el.btnSound.innerHTML = muted ? KirjainUI.ICON_SOUND_OFF : KirjainUI.ICON_SOUND_ON;
    el.btnSound.classList.toggle('muted', muted);
    el.btnSound.setAttribute('aria-pressed', String(!muted));
  }

  KirjainUI.bindFastTap(el.btnSound, () => {
    const nextMuted = !KirjainAudio.isMuted();
    KirjainAudio.setMuted(nextMuted);
    config.audioId = nextMuted ? 'off' : 'on';
    syncSetupButtons();
    syncSoundButton();
  });

  const exitModalCtrl = KirjainUI.wireExitModal({
    triggerBtn: el.btnExit,
    modal: el.exitModal,
    cancelBtn: el.btnModalCancel,
    confirmBtn: el.btnModalConfirm,
    onConfirm: returnToSetup
  });

  /* ========================================================================
     FAST PERSISTENT SETUP UI (Built once, toggle .active in place)
     ======================================================================== */
  const setupButtons = {
    round: [],
    mode: [],
    audio: []
  };

  function buildSegGroup(container, options, onSelect, store) {
    container.innerHTML = '';
    options.forEach(opt => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'seg-btn';
      btn.dataset.id = opt.id;
      if (opt.icon) {
        btn.innerHTML = opt.icon;
      } else {
        btn.textContent = opt.label;
      }
      if (opt.ariaLabel) {
        btn.setAttribute('aria-label', opt.ariaLabel);
      }
      KirjainUI.bindFastTap(btn, () => onSelect(opt.id));
      container.appendChild(btn);
      store.push(btn);
    });
  }

  function syncSetupButtons() {
    setupButtons.round.forEach(b => {
      const on = b.dataset.id === config.roundId;
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', String(on));
    });
    setupButtons.mode.forEach(b => {
      const on = b.dataset.id === config.modeId;
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', String(on));
    });
    setupButtons.audio.forEach(b => {
      const on = b.dataset.id === config.audioId;
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', String(on));
    });
  }

  buildSegGroup(el.setupRound, ROUNDS, (id) => {
    config.roundId = id;
    syncSetupButtons();
  }, setupButtons.round);

  buildSegGroup(el.setupMode, MODES, (id) => {
    config.modeId = id;
    syncSetupButtons();
  }, setupButtons.mode);

  buildSegGroup(el.setupAudio, AUDIO_OPTS, (id) => {
    config.audioId = id;
    KirjainAudio.setMuted(id === 'off');
    syncSetupButtons();
    syncSoundButton();
  }, setupButtons.audio);

  syncSetupButtons();
  syncSoundButton();

  /* ========================================================================
     GAME STATE
     ======================================================================== */
  let session = null;
  let currentWord = null;
  let beats = 0;
  let attempts = 0;
  let phase = 'setup'; // 'setup' | 'solving' | 'retry' | 'solved' | 'teacher-wait' | 'teacher-revealed' | 'end'
  let lastTapAt = 0;
  let playbackTimers = [];
  let solvedWords = [];
  let cardRenderToken = 0;
  let currentSyllableChips = [];
  let canAdvance = false;

  function clearPlaybackTimers() {
    playbackTimers.forEach(t => clearTimeout(t));
    playbackTimers = [];
  }

  function enableAdvanceNextFrame() {
    canAdvance = false;
    requestAnimationFrame(() => {
      if (phase === 'solved' || phase === 'teacher-revealed') {
        canAdvance = true;
      }
    });
  }

  let cachedEaseOut = '';
  function getEaseOut() {
    if (!cachedEaseOut) {
      cachedEaseOut = getComputedStyle(document.documentElement).getPropertyValue('--ease-out').trim() || 'ease-out';
    }
    return cachedEaseOut;
  }

  /* ========================================================================
     SCREEN TRANSITIONS
     ======================================================================== */
  function startGame() {
    clearPlaybackTimers();
    KirjainAudio.setMuted(config.audioId === 'off');
    if (config.audioId === 'on') KirjainAudio.unlock();
    syncSoundButton();

    const roundCfg = ROUNDS.find(r => r.id === config.roundId) || ROUNDS[0];
    const isTeacher = config.modeId === 'teacher';

    session = KirjainScheduler.createSession({
      pool: ALL_WORDS.map(w => w.id),
      roundLength: ROUND_LENGTH,
      openEnded: roundCfg.openEnded,
      maxExtraTurns: isTeacher ? 0 : 3
    });

    solvedWords = [];

    el.gameScreen.classList.toggle('mode-teacher', isTeacher);
    el.answerDock.classList.toggle('compact', isTeacher);
    el.progressDots.classList.toggle('hidden', roundCfg.openEnded);

    el.setupScreen.classList.add('hidden');
    el.endScreen.classList.add('hidden');
    el.gameScreen.classList.remove('hidden');

    loadCurrentCard();
  }

  function returnToSetup() {
    clearPlaybackTimers();
    KirjainUI.clearSwap([el.wordImg, el.stripSlot, el.revealBadge]);
    cardRenderToken += 1;
    phase = 'setup';
    canAdvance = false;
    el.endScreen.classList.add('hidden');
    el.gameScreen.classList.add('hidden');
    el.setupScreen.classList.add('is-returning');
    el.setupScreen.classList.remove('hidden');
  }

  function renderProgressDots() {
    if (!session) return;
    KirjainUI.renderProgressDots(el.progressDots, session.progress());
  }

  /* ========================================================================
     EMERGING IN-CARD BEAT TOKENS (Zero pre-drawn empty circles)
     ======================================================================== */
  function renderEmergingBeats() {
    const showBeats = phase === 'solving';
    el.beatRow.classList.toggle('hidden', !showBeats);

    if (showBeats) {
      while (el.beatRow.children.length < beats) {
        const idx = el.beatRow.children.length;
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'beat-dot';
        dot.setAttribute('aria-label', `${idx + 1}`);
        KirjainUI.bindFastTap(dot, () => handleBeatDotUndo(idx));
        el.beatRow.appendChild(dot);
      }
      while (el.beatRow.children.length > beats) {
        el.beatRow.removeChild(el.beatRow.lastChild);
      }
    }

    el.btnValmis.disabled = beats === 0;
  }

  function handleBeatDotUndo(idx) {
    if (phase !== 'solving') return;
    const now = performance.now();
    if (now - lastTapAt < TAP_DEBOUNCE_MS) return;
    lastTapAt = now;

    // Tapping the last dot steps back by 1; tapping an earlier dot trims cleanly to that count
    beats = (idx + 1 === beats) ? beats - 1 : idx + 1;
    KirjainAudio.playSoftTap();
    renderEmergingBeats();
  }

  /* ========================================================================
     CARD RENDERING & ZERO POP-IN IMAGE SWAP
     ======================================================================== */
  function loadCurrentCard(animate = false) {
    if (animate && (!canAdvance || KirjainUI.isSwapping(el.wordImg))) return;
    canAdvance = false;
    clearPlaybackTimers();
    if (!session || session.isDone()) {
      showEndGallery();
      return;
    }

    const entry = session.current();
    currentWord = WORD_BY_ID.get(entry.key) || ALL_WORDS[0];
    beats = 0;
    attempts = 0;

    const isTeacher = config.modeId === 'teacher';
    phase = isTeacher ? 'teacher-wait' : 'solving';

    renderProgressDots();

    // Fade-through: snapshot the solved card (image + syllable chips + reveal badge) before resetting it.
    // The strip & badge commit now; the image commits once its art is decoded (zero pop-in).
    el.wordImg.style.removeProperty('visibility');
    const imgSwap = KirjainUI.beginSwap(el.wordImg, { animate });
    const stageSwap = KirjainUI.beginSwap([el.stripSlot, el.revealBadge], { animate });

    // Reset stage visuals
    el.stageCard.classList.remove('state-correct', 'state-retry', 'state-teacher-focus');
    el.revealBadge.classList.add('hidden');
    el.revealBadge.classList.remove('teacher');
    el.revealBadge.textContent = '';
    el.beatRow.textContent = '';
    el.syllableStrip.classList.add('hidden');
    el.syllableStrip.textContent = '';
    currentSyllableChips = [];
    el.btnValmis.classList.remove('is-chosen', 'pressed');
    el.btnTaputa.disabled = false;
    stageSwap.commit();

    const token = ++cardRenderToken;
    const altText = currentWord.syllables.join('').toLowerCase();
    const preloadNext = () => {
      if (token !== cardRenderToken || !session) return;
      const nextEntry = session.peekNext();
      if (nextEntry) {
        KirjainArt.preloadOne(nextEntry.key);
      }
    };

    if (KirjainArt.isDecoded(currentWord.id)) {
      el.wordImg.src = KirjainArt.wordUrl(currentWord.id);
      el.wordImg.alt = altText;
      imgSwap.commit();
      preloadNext();
    } else {
      // Never show a stale word while the new art decodes
      if (!animate) el.wordImg.style.visibility = 'hidden';
      KirjainArt.preloadOne(currentWord.id).then(({ url }) => {
        if (token !== cardRenderToken) {
          imgSwap.cancel();
          return;
        }
        el.wordImg.src = url;
        el.wordImg.alt = altText;
        el.wordImg.style.removeProperty('visibility');
        imgSwap.commit();
        preloadNext();
      });
    }

    // Configure dock
    if (isTeacher) {
      el.beatRow.classList.add('hidden');
      el.tapDock.classList.add('hidden');
      el.nextBar.classList.add('hidden');
      el.teacherBar.classList.remove('hidden');
      el.btnGmReveal.classList.remove('hidden');
      el.btnGmReplay.classList.add('hidden');
      el.btnGmNext.classList.add('hidden');
    } else {
      el.teacherBar.classList.add('hidden');
      el.nextBar.classList.add('hidden');
      el.tapDock.classList.remove('hidden');
      renderEmergingBeats();
    }
  }

  /* ========================================================================
     SYLLABLE CHIPS & SLOW COUNT-UP REVEAL PLAYBACK
     ======================================================================== */
  function buildSyllableStrip(mode) {
    // mode: 'retry' | 'solved' | 'teacher'
    el.beatRow.classList.add('hidden');
    const frag = document.createDocumentFragment();
    const chips = [];

    currentWord.syllables.forEach((syl, idx) => {
      if (idx > 0) {
        const hyp = document.createElement('span');
        hyp.className = 'syl-hyphen';
        hyp.textContent = '–';
        hyp.setAttribute('aria-hidden', 'true');
        frag.appendChild(hyp);
      }

      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = mode === 'solved' || mode === 'teacher' ? 'syl-chip pending' : 'syl-chip';
      chip.textContent = syl;
      chip.dataset.idx = String(idx);

      KirjainUI.bindFastTap(chip, () => {
        KirjainAudio.playSyllable(idx);
        pulseChip(chip);
      });

      chips.push(chip);
      frag.appendChild(chip);
    });

    currentSyllableChips = chips;
    el.syllableStrip.replaceChildren(frag);
    el.syllableStrip.classList.remove('hidden');
  }

  function syncRetrySyllables() {
    for (let idx = 0; idx < currentSyllableChips.length; idx++) {
      const chip = currentSyllableChips[idx];
      chip.classList.toggle('lit', idx < beats);
      if (idx === beats - 1) {
        pulseChip(chip);
      }
    }
    el.btnValmis.disabled = beats === 0;
  }

  function pulseChip(chip) {
    if (KirjainUI.prefersReducedMotion()) return;
    if (typeof chip.animate === 'function') {
      chip.animate(
        [
          { transform: 'scale(1)' },
          { transform: 'scale(1.11)', offset: 0.4 },
          { transform: 'scale(1)' }
        ],
        { duration: CHIP_PULSE_MS, easing: getEaseOut() }
      );
      return;
    }
    chip.classList.add('pulse');
    const t = setTimeout(() => chip.classList.remove('pulse'), CHIP_PULSE_MS);
    playbackTimers.push(t);
  }

  function tickBadge(num, isTeacher) {
    el.revealBadge.textContent = String(num);
    el.revealBadge.classList.remove('hidden');
    el.revealBadge.classList.toggle('teacher', isTeacher);
    if (KirjainUI.prefersReducedMotion()) return;
    if (typeof el.revealBadge.animate === 'function') {
      el.revealBadge.animate(
        [
          { transform: 'scale(0.84)' },
          { transform: 'scale(1.12)', offset: 0.45 },
          { transform: 'scale(1)' }
        ],
        { duration: 340, easing: getEaseOut() }
      );
    }
  }

  function playCountUpReveal(word = currentWord, isTeacher = false) {
    clearPlaybackTimers();
    const chips = currentSyllableChips;
    const activeCls = isTeacher ? 'teacher-lit' : 'solved';

    // Reset all chips to pending before stepping through 1 -> N slowly
    for (let i = 0; i < chips.length; i++) {
      chips[i].classList.remove('solved', 'teacher-lit', 'lit', 'pulse');
      chips[i].classList.add('pending');
    }

    word.syllables.forEach((_, idx) => {
      const t = setTimeout(() => {
        const chip = chips[idx];
        if (chip) {
          chip.classList.remove('pending');
          chip.classList.add(activeCls);
          pulseChip(chip);
        }
        tickBadge(idx + 1, isTeacher);
        KirjainAudio.playSyllable(idx);
      }, REVEAL_START_DELAY_MS + idx * SYLLABLE_BEAT_MS);
      playbackTimers.push(t);
    });
  }

  /* ========================================================================
     IPAD BEAT-TAPPING LOGIC
     ======================================================================== */
  function handleTaputa() {
    if (phase !== 'solving' && phase !== 'retry') return;
    if (KirjainUI.isSwapping(el.wordImg) || KirjainUI.isSwapping(el.stripSlot)) return;

    const now = performance.now();
    if (now - lastTapAt < TAP_DEBOUNCE_MS) return;
    lastTapAt = now;

    if (beats >= MAX_BEATS) return;

    beats += 1;
    KirjainAudio.playSyllable(beats - 1);

    if (phase === 'solving') {
      renderEmergingBeats();
    } else {
      syncRetrySyllables();
    }
  }

  function handleValmis() {
    if ((phase !== 'solving' && phase !== 'retry') || beats === 0) return;
    if (KirjainUI.isSwapping(el.wordImg) || KirjainUI.isSwapping(el.stripSlot)) return;

    attempts += 1;
    const target = currentWord.syllables.length;
    const isExact = beats === target;

    if (isExact || attempts >= 2) {
      const wasFirstTryCorrect = isExact && attempts === 1;
      completePlayerCard(wasFirstTryCorrect);
    } else {
      // Zero-shame calm guided retry: transform in-place to hyphenated syllables, reset count to 0
      phase = 'retry';
      beats = 0;
      el.stageCard.classList.add('state-retry');
      KirjainAudio.playSoftTap();
      buildSyllableStrip('retry');
      syncRetrySyllables();
    }
  }

  function completePlayerCard(wasFirstTryCorrect) {
    phase = 'solved';
    beats = currentWord.syllables.length;

    el.stageCard.classList.remove('state-retry', 'state-teacher-focus');
    el.stageCard.classList.add('state-correct');

    buildSyllableStrip('solved');
    playCountUpReveal(currentWord, false);

    if (!solvedWords.some(w => w.id === currentWord.id)) {
      solvedWords.push(currentWord);
    }

    session.record({ correct: wasFirstTryCorrect });
    renderProgressDots();

    el.btnTaputa.disabled = true;
    KirjainUI.markChosen(el.btnValmis);
    el.tapDock.classList.add('hidden');
    el.nextBar.classList.remove('hidden');
    enableAdvanceNextFrame();
  }

  /* ========================================================================
     TAULU (GAME MASTER) LOGIC
     ======================================================================== */
  function handleTeacherReveal() {
    if (phase !== 'teacher-wait') return;
    if (KirjainUI.isSwapping(el.wordImg)) return;
    phase = 'teacher-revealed';

    el.stageCard.classList.add('state-teacher-focus');
    buildSyllableStrip('teacher');
    playCountUpReveal(currentWord, true);

    if (!solvedWords.some(w => w.id === currentWord.id)) {
      solvedWords.push(currentWord);
    }

    session.record({ correct: true });
    renderProgressDots();

    el.btnGmReveal.classList.add('hidden');
    el.btnGmReplay.classList.remove('hidden');
    el.btnGmNext.classList.remove('hidden');
    enableAdvanceNextFrame();
  }

  /* ========================================================================
     END-OF-ROUND 8-WORD MINI-GALLERY
     ======================================================================== */
  function showEndGallery() {
    clearPlaybackTimers();
    phase = 'end';

    const frag = document.createDocumentFragment();
    const displayWords = solvedWords.slice(0, ROUND_LENGTH);

    displayWords.forEach(word => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'gallery-card';
      card.setAttribute('role', 'listitem');
      const sylMarkup = word.syllables
        .map((s, idx) => `${idx > 0 ? '<span>–</span>' : ''}<span class="gallery-syl" data-idx="${idx}">${s}</span>`)
        .join('');
      card.innerHTML = `
        <span class="gallery-count">${word.syllables.length}</span>
        <img class="gallery-img" src="${KirjainArt.wordUrl(word.id)}" alt="" decoding="async" draggable="false" />
        <span class="gallery-word">${sylMarkup}</span>
      `;
      KirjainUI.bindFastTap(card, () => playGalleryCard(card, word));
      frag.appendChild(card);
    });

    el.galleryGrid.replaceChildren(frag);
    el.endScreen.classList.remove('hidden');
    KirjainAudio.playRoundComplete();
  }

  function playGalleryCard(cardEl, word) {
    clearPlaybackTimers();
    el.galleryGrid.querySelectorAll('.gallery-card.playing').forEach(c => {
      c.classList.remove('playing');
      c.querySelectorAll('.gallery-syl.lit').forEach(s => s.classList.remove('lit'));
    });
    cardEl.classList.add('playing');
    const sylEls = cardEl.querySelectorAll('.gallery-syl');

    word.syllables.forEach((_, idx) => {
      const t = setTimeout(() => {
        sylEls.forEach((s, i) => s.classList.toggle('lit', i === idx));
        KirjainAudio.playSyllable(idx);
      }, idx * GALLERY_BEAT_MS);
      playbackTimers.push(t);
    });

    const endT = setTimeout(() => {
      cardEl.classList.remove('playing');
      sylEls.forEach(s => s.classList.remove('lit'));
    }, word.syllables.length * GALLERY_BEAT_MS + 260);
    playbackTimers.push(endT);
  }

  /* ========================================================================
     EVENT WIRING (0ms pointerdown on tactile pads, keyboard shortcuts for board)
     ======================================================================== */
  KirjainUI.bindFastTap(el.btnStart, startGame);
  KirjainUI.bindFastTap(el.btnTaputa, handleTaputa);

  KirjainUI.bindFastTap(el.btnValmis, handleValmis);
  KirjainUI.bindFastTap(el.btnReplay, () => playCountUpReveal(currentWord, false));
  const goToNextCard = () => loadCurrentCard(true);
  KirjainUI.bindFastTap(el.btnNext, goToNextCard);

  KirjainUI.bindFastTap(el.btnGmReveal, handleTeacherReveal);
  KirjainUI.bindFastTap(el.btnGmReplay, () => playCountUpReveal(currentWord, true));
  KirjainUI.bindFastTap(el.btnGmNext, goToNextCard);

  KirjainUI.bindFastTap(el.btnEndSetup, returnToSetup);
  KirjainUI.bindFastTap(el.btnEndAgain, startGame);

  window.addEventListener('keydown', (e) => {
    if (el.gameScreen.classList.contains('hidden')) return;
    if (e.key === 'Escape') {
      if (phase === 'end') return;
      if (el.exitModal.classList.contains('hidden')) {
        exitModalCtrl.open();
      } else {
        exitModalCtrl.close();
      }
      return;
    }
    if (el.exitModal && !el.exitModal.classList.contains('hidden')) return;
    if (phase === 'end') {
      if (e.key === 'Enter' || e.code === 'Space') {
        e.preventDefault();
        startGame();
      }
      return;
    }
    if (phase === 'solving' || phase === 'retry') {
      if (e.code === 'Space') {
        e.preventDefault();
        handleTaputa();
      } else if (e.key === 'Enter' && beats > 0) {
        e.preventDefault();
        handleValmis();
      } else if (e.key === 'Backspace' && beats > 0) {
        e.preventDefault();
        beats -= 1;
        KirjainAudio.playSoftTap();
        if (phase === 'solving') renderEmergingBeats();
        else syncRetrySyllables();
      }
    } else if (phase === 'solved') {
      if (e.key === 'Enter' || e.code === 'Space') {
        e.preventDefault();
        goToNextCard();
      }
    } else if (phase === 'teacher-wait') {
      if (e.key === 'Enter' || e.code === 'Space') {
        e.preventDefault();
        handleTeacherReveal();
      }
    } else if (phase === 'teacher-revealed') {
      if (e.key === 'Enter' || e.code === 'Space') {
        e.preventDefault();
        goToNextCard();
      }
    }
  });
})();
