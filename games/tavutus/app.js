/* Tavutus — Rhythmic Syllable Counting Game Engine
 * Evidence-backed rhythm-motor beat tapping (pointerdown + left-to-right visual
 * tokens) with warm marimba chimes, zero-shame guided hyphenated retry,
 * expanding-retrieval spaced review, Clevertouch Taulu mode, and 8-word gallery.
 */
(() => {
  const { KirjainUI, KirjainAudio, KirjainArt, KirjainScheduler } = window;
  const ALL_WORDS = window.KIRJAIN_WORDS || [];
  const WORD_BY_ID = new Map(ALL_WORDS.map(w => [w.id, w]));

  KirjainUI.registerSW('../../sw.js');

  /* ========================================================================
     CONFIG OPTIONS
     ======================================================================== */
  const MAX_BEATS = 5;
  const TAP_DEBOUNCE_MS = 85;
  const ROUND_LENGTH = 8;

  const LEVELS = [
    { id: '1-3', label: '1–3', min: 1, max: 3 },
    { id: '3-5', label: '3–5', min: 3, max: 5 },
    { id: '1-5', label: '1–5', min: 1, max: 5 }
  ];

  const ROUNDS = [
    { id: '8', label: '8 korttia', openEnded: false },
    { id: 'vapaa', label: 'Vapaa', openEnded: true }
  ];

  const MODES = [
    { id: 'player', label: 'iPad' },
    { id: 'teacher', label: 'Taulu' }
  ];

  const AUDIO_OPTS = [
    { id: 'on', label: 'Päällä', muted: false },
    { id: 'off', label: 'Pois', muted: true }
  ];

  const config = {
    levelId: '1-3',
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
    setupLevel: document.getElementById('setup-level'),
    setupRound: document.getElementById('setup-round'),
    setupMode: document.getElementById('setup-mode'),
    setupAudio: document.getElementById('setup-audio'),
    btnStart: document.getElementById('btn-start'),

    progressDots: document.getElementById('progress-dots'),
    btnSound: document.getElementById('btn-sound'),
    btnExit: document.getElementById('btn-exit'),

    stageCard: document.getElementById('stage-card'),
    wordImg: document.getElementById('word-img'),
    revealBadge: document.getElementById('reveal-badge'),
    syllableStrip: document.getElementById('syllable-strip'),

    answerDock: document.querySelector('.answer-dock'),
    tapDock: document.getElementById('tap-dock'),
    beatRow: document.getElementById('beat-row'),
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
    galleryGrid: document.getElementById('gallery-grid'),
    btnEndSetup: document.getElementById('btn-end-setup'),
    btnEndAgain: document.getElementById('btn-end-again')
  };

  /* ========================================================================
     STATIC ICONS & EXIT MODAL
     ======================================================================== */
  el.setupHome.innerHTML = KirjainUI.ICON_HOME;
  el.btnReplay.innerHTML = KirjainUI.ICON_REPLAY;
  el.btnNext.innerHTML = KirjainUI.ICON_ARROW_RIGHT;
  el.btnGmReplay.innerHTML = KirjainUI.ICON_REPLAY;
  el.btnGmNext.innerHTML = KirjainUI.ICON_ARROW_RIGHT;

  function syncSoundButton() {
    const muted = KirjainAudio.isMuted();
    el.btnSound.innerHTML = muted ? KirjainUI.ICON_SOUND_OFF : KirjainUI.ICON_SOUND_ON;
    el.btnSound.classList.toggle('muted', muted);
    el.btnSound.setAttribute('aria-pressed', String(!muted));
  }

  el.btnSound.addEventListener('click', () => {
    const nextMuted = !KirjainAudio.isMuted();
    KirjainAudio.setMuted(nextMuted);
    config.audioId = nextMuted ? 'off' : 'on';
    syncSetupButtons();
    syncSoundButton();
  });

  KirjainUI.wireExitModal({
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
    level: [],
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
      btn.textContent = opt.label;
      btn.dataset.id = opt.id;
      btn.addEventListener('click', () => onSelect(opt.id));
      container.appendChild(btn);
      store.push(btn);
    });
  }

  function syncSetupButtons() {
    setupButtons.level.forEach(b => b.classList.toggle('active', b.dataset.id === config.levelId));
    setupButtons.round.forEach(b => b.classList.toggle('active', b.dataset.id === config.roundId));
    setupButtons.mode.forEach(b => b.classList.toggle('active', b.dataset.id === config.modeId));
    setupButtons.audio.forEach(b => b.classList.toggle('active', b.dataset.id === config.audioId));
  }

  buildSegGroup(el.setupLevel, LEVELS, (id) => {
    config.levelId = id;
    syncSetupButtons();
  }, setupButtons.level);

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
     PERSISTENT BEAT DOTS (Built once)
     ======================================================================== */
  const beatDots = [];
  for (let i = 0; i < MAX_BEATS; i++) {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = 'beat-dot';
    dot.setAttribute('aria-label', `${i + 1}`);
    dot.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      handleBeatDotTap(i);
    });
    el.beatRow.appendChild(dot);
    beatDots.push(dot);
  }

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

  function clearPlaybackTimers() {
    playbackTimers.forEach(t => clearTimeout(t));
    playbackTimers = [];
  }

  function getEligibleWords() {
    const lvl = LEVELS.find(l => l.id === config.levelId) || LEVELS[0];
    const filtered = ALL_WORDS.filter(w => w.syllables.length >= lvl.min && w.syllables.length <= lvl.max);
    return filtered.length >= 3 ? filtered : ALL_WORDS;
  }

  /* ========================================================================
     SCREEN TRANSITIONS
     ======================================================================== */
  function startGame() {
    clearPlaybackTimers();
    KirjainAudio.setMuted(config.audioId === 'off');
    if (config.audioId === 'on') KirjainAudio.unlock();
    syncSoundButton();

    const poolWords = getEligibleWords();
    const roundCfg = ROUNDS.find(r => r.id === config.roundId) || ROUNDS[0];
    const isTeacher = config.modeId === 'teacher';

    // Warm bitmap decode cache in the background for zero pop-in
    KirjainArt.preloadWords(poolWords);

    session = KirjainScheduler.createSession({
      pool: poolWords.map(w => w.id),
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
    phase = 'setup';
    el.endScreen.classList.add('hidden');
    el.gameScreen.classList.add('hidden');
    el.setupScreen.classList.remove('hidden');
  }

  /* ========================================================================
     PROGRESS DOTS
     ======================================================================== */
  function renderProgressDots() {
    if (!session) return;
    const prog = session.progress();
    if (prog.openEnded) {
      el.progressDots.classList.add('hidden');
      return;
    }

    el.progressDots.classList.remove('hidden');
    while (el.progressDots.children.length < prog.total) {
      const d = document.createElement('span');
      d.className = 'prog-dot';
      el.progressDots.appendChild(d);
    }
    while (el.progressDots.children.length > prog.total) {
      el.progressDots.removeChild(el.progressDots.lastChild);
    }

    Array.from(el.progressDots.children).forEach((dot, idx) => {
      dot.classList.toggle('done', idx < prog.completed);
      dot.classList.toggle('current', idx === prog.completed);
    });
  }

  /* ========================================================================
     CARD RENDERING & ZERO POP-IN IMAGE SWAP
     ======================================================================== */
  function loadCurrentCard() {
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

    // Reset stage visuals
    el.stageCard.classList.remove('state-correct', 'state-retry');
    el.revealBadge.classList.add('hidden');
    el.revealBadge.classList.remove('teacher');
    el.syllableStrip.classList.add('hidden');
    el.syllableStrip.innerHTML = '';

    // Swap image only once decoded in memory
    const token = ++cardRenderToken;
    el.wordImg.classList.add('is-swapping');
    KirjainArt.preloadOne(currentWord.id).then(({ url }) => {
      if (token !== cardRenderToken) return;
      el.wordImg.src = url;
      el.wordImg.alt = currentWord.syllables.join('').toLowerCase();
      requestAnimationFrame(() => {
        el.wordImg.classList.remove('is-swapping');
      });
    });

    // Preload next word ahead of time
    const nextEntry = session.peekNext();
    if (nextEntry) {
      KirjainArt.preloadOne(nextEntry.key);
    }

    // Configure dock
    if (isTeacher) {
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
      renderBeatDots();
    }
  }

  function renderBeatDots() {
    beatDots.forEach((dot, idx) => {
      dot.classList.toggle('lit', idx < beats);
    });
    el.btnValmis.disabled = beats === 0;
  }

  /* ========================================================================
     SYLLABLE CHIPS & RHYTHMIC PLAYBACK
     ======================================================================== */
  function buildSyllableStrip(mode) {
    // mode: 'retry' | 'solved' | 'teacher'
    el.syllableStrip.innerHTML = '';
    currentWord.syllables.forEach((syl, idx) => {
      if (idx > 0) {
        const hyp = document.createElement('span');
        hyp.className = 'syl-hyphen';
        hyp.textContent = '–';
        hyp.setAttribute('aria-hidden', 'true');
        el.syllableStrip.appendChild(hyp);
      }

      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'syl-chip';
      chip.textContent = syl;
      chip.dataset.idx = String(idx);
      if (mode === 'solved') chip.classList.add('solved');
      if (mode === 'teacher') chip.classList.add('teacher-lit');

      chip.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        KirjainAudio.playSyllable(idx);
        pulseChip(chip);
      });

      el.syllableStrip.appendChild(chip);
    });
    el.syllableStrip.classList.remove('hidden');
  }

  function syncRetrySyllables() {
    const chips = el.syllableStrip.querySelectorAll('.syl-chip');
    chips.forEach((chip, idx) => {
      chip.classList.toggle('lit', idx < beats);
      if (idx === beats - 1) {
        pulseChip(chip);
      }
    });
  }

  function pulseChip(chip) {
    chip.classList.remove('pulse');
    void chip.offsetWidth;
    chip.classList.add('pulse');
    const t = setTimeout(() => chip.classList.remove('pulse'), 210);
    playbackTimers.push(t);
  }

  function playWordRhythm(word = currentWord) {
    clearPlaybackTimers();
    const chips = el.syllableStrip.querySelectorAll('.syl-chip');
    word.syllables.forEach((_, idx) => {
      const t = setTimeout(() => {
        KirjainAudio.playSyllable(idx);
        if (chips[idx]) pulseChip(chips[idx]);
      }, idx * 240);
      playbackTimers.push(t);
    });
  }

  /* ========================================================================
     IPAD BEAT-TAPPING LOGIC
     ======================================================================== */
  function handleTaputa() {
    if (phase !== 'solving' && phase !== 'retry') return;

    const now = performance.now();
    if (now - lastTapAt < TAP_DEBOUNCE_MS) return;
    lastTapAt = now;

    if (beats >= MAX_BEATS) return;

    // Brief tactile press flash
    el.btnTaputa.classList.add('pressed');
    setTimeout(() => el.btnTaputa.classList.remove('pressed'), 90);

    beats += 1;
    KirjainAudio.playSyllable(beats - 1);
    renderBeatDots();

    if (phase === 'retry') {
      syncRetrySyllables();
    }
  }

  function handleBeatDotTap(idx) {
    if (phase !== 'solving' && phase !== 'retry') return;
    const now = performance.now();
    if (now - lastTapAt < TAP_DEBOUNCE_MS) return;
    lastTapAt = now;

    // Tapping the last lit dot steps back 1 -> 0 (proven from Tavupeli v5)
    if (idx + 1 === beats) {
      beats -= 1;
      KirjainAudio.playSoftTap();
    } else if (idx + 1 > beats) {
      beats = idx + 1;
      KirjainAudio.playSyllable(beats - 1);
    } else {
      beats = idx + 1;
      KirjainAudio.playSoftTap();
    }

    renderBeatDots();
    if (phase === 'retry') {
      syncRetrySyllables();
    }
  }

  function handleValmis() {
    if ((phase !== 'solving' && phase !== 'retry') || beats === 0) return;

    attempts += 1;
    const target = currentWord.syllables.length;
    const isExact = beats === target;

    if (isExact || attempts >= 2) {
      const wasFirstTryCorrect = isExact && attempts === 1;
      completePlayerCard(wasFirstTryCorrect);
    } else {
      // Zero-shame calm guided retry: reveal hyphenated syllables, reset dots to 0
      phase = 'retry';
      beats = 0;
      el.stageCard.classList.add('state-retry');
      KirjainAudio.playSoftTap();
      buildSyllableStrip('retry');
      renderBeatDots();
    }
  }

  function completePlayerCard(wasFirstTryCorrect) {
    phase = 'solved';
    beats = currentWord.syllables.length;

    el.stageCard.classList.remove('state-retry');
    el.stageCard.classList.add('state-correct');

    el.revealBadge.textContent = String(currentWord.syllables.length);
    el.revealBadge.classList.remove('hidden', 'teacher');

    buildSyllableStrip('solved');
    playWordRhythm(currentWord);

    // Track unique solved words for the end-of-round gallery
    if (!solvedWords.some(w => w.id === currentWord.id)) {
      solvedWords.push(currentWord);
    }

    session.record({ correct: wasFirstTryCorrect });
    renderProgressDots();

    el.tapDock.classList.add('hidden');
    el.nextBar.classList.remove('hidden');
  }

  /* ========================================================================
     TAULU (GAME MASTER) LOGIC
     ======================================================================== */
  function handleTeacherReveal() {
    if (phase !== 'teacher-wait') return;
    phase = 'teacher-revealed';

    el.revealBadge.textContent = String(currentWord.syllables.length);
    el.revealBadge.classList.remove('hidden');
    el.revealBadge.classList.add('teacher');

    buildSyllableStrip('teacher');
    playWordRhythm(currentWord);

    if (!solvedWords.some(w => w.id === currentWord.id)) {
      solvedWords.push(currentWord);
    }

    session.record({ correct: true });
    renderProgressDots();

    el.btnGmReveal.classList.add('hidden');
    el.btnGmReplay.classList.remove('hidden');
    el.btnGmNext.classList.remove('hidden');
  }

  /* ========================================================================
     END-OF-ROUND 8-WORD MINI-GALLERY
     ======================================================================== */
  function showEndGallery() {
    clearPlaybackTimers();
    phase = 'end';

    el.galleryGrid.innerHTML = '';
    const displayWords = solvedWords.slice(0, ROUND_LENGTH);

    displayWords.forEach(word => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'gallery-card';
      card.setAttribute('role', 'listitem');
      card.innerHTML = `
        <span class="gallery-count">${word.syllables.length}</span>
        <img class="gallery-img" src="${KirjainArt.wordUrl(word.id)}" alt="" decoding="async" draggable="false" />
        <span class="gallery-word">${word.syllables.join('–')}</span>
      `;
      card.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        playGalleryCard(card, word);
      });
      el.galleryGrid.appendChild(card);
    });

    el.endScreen.classList.remove('hidden');
    KirjainAudio.playRoundComplete();
  }

  function playGalleryCard(cardEl, word) {
    clearPlaybackTimers();
    el.galleryGrid.querySelectorAll('.gallery-card.playing').forEach(c => c.classList.remove('playing'));
    cardEl.classList.add('playing');

    word.syllables.forEach((_, idx) => {
      const t = setTimeout(() => {
        KirjainAudio.playSyllable(idx);
      }, idx * 230);
      playbackTimers.push(t);
    });

    const endT = setTimeout(() => {
      cardEl.classList.remove('playing');
    }, word.syllables.length * 230 + 260);
    playbackTimers.push(endT);
  }

  /* ========================================================================
     EVENT WIRING (pointerdown on tactile pads, keyboard shortcuts for board)
     ======================================================================== */
  el.btnStart.addEventListener('click', startGame);

  el.btnTaputa.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    handleTaputa();
  });

  el.btnValmis.addEventListener('click', handleValmis);
  el.btnReplay.addEventListener('click', () => playWordRhythm(currentWord));
  el.btnNext.addEventListener('click', loadCurrentCard);

  el.btnGmReveal.addEventListener('click', handleTeacherReveal);
  el.btnGmReplay.addEventListener('click', () => playWordRhythm(currentWord));
  el.btnGmNext.addEventListener('click', loadCurrentCard);

  el.btnEndSetup.addEventListener('click', returnToSetup);
  el.btnEndAgain.addEventListener('click', startGame);

  window.addEventListener('keydown', (e) => {
    if (el.exitModal && !el.exitModal.classList.contains('hidden')) {
      if (e.key === 'Escape') el.exitModal.classList.add('hidden');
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
        renderBeatDots();
        if (phase === 'retry') syncRetrySyllables();
      }
    } else if (phase === 'solved') {
      if (e.key === 'Enter' || e.code === 'Space') {
        e.preventDefault();
        loadCurrentCard();
      }
    } else if (phase === 'teacher-wait') {
      if (e.key === 'Enter' || e.code === 'Space') {
        e.preventDefault();
        handleTeacherReveal();
      }
    } else if (phase === 'teacher-revealed') {
      if (e.key === 'Enter' || e.code === 'Space') {
        e.preventDefault();
        loadCurrentCard();
      }
    }
  });
})();
