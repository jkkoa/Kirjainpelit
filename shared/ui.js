/* Kirjainpelit — Shared UI Utilities (Icons, Fast Tap, Progress, Exit Modal, PWA SW) */
window.KirjainUI = (() => {
  const ICON_CLOSE = `
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <line x1="18" y1="6" x2="6" y2="18"></line>
      <line x1="6" y1="6" x2="18" y2="18"></line>
    </svg>`;

  const ICON_HOME = `
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M3 10.5L12 3l9 7.5"></path>
      <path d="M5.5 9.5V20h13V9.5"></path>
    </svg>`;

  const ICON_ARROW_RIGHT = `
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <line x1="5" y1="12" x2="19" y2="12"></line>
      <polyline points="13 6 19 12 13 18"></polyline>
    </svg>`;

  const ICON_CHECK = `
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <polyline points="20 6 9 17 4 12"></polyline>
    </svg>`;

  const ICON_DRUM = `
    <svg viewBox="0 0 28 28" aria-hidden="true">
      <ellipse cx="14" cy="10" rx="10" ry="4.2"></ellipse>
      <path d="M4 10v8.5c0 2.3 4.5 4.2 10 4.2s10-1.9 10-4.2V10"></path>
      <line x1="9" y1="14" x2="9" y2="21.5"></line>
      <line x1="19" y1="14" x2="19" y2="21.5"></line>
      <line x1="14" y1="14.2" x2="14" y2="22.5"></line>
    </svg>`;

  const ICON_SOUND_ON = `
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>
      <path d="M15.5 8.5a5 5 0 0 1 0 7"></path>
      <path d="M18.8 5.5a9 9 0 0 1 0 13"></path>
    </svg>`;

  const ICON_SOUND_OFF = `
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>
      <line x1="22" y1="9" x2="16" y2="15"></line>
      <line x1="16" y1="9" x2="22" y2="15"></line>
    </svg>`;

  const ICON_REPLAY = `
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <polyline points="1 4 1 10 7 10"></polyline>
      <path d="M3.5 15a9 9 0 1 0 2.1-9.4L1 10"></path>
    </svg>`;

  function registerSW(swPath = './sw.js') {
    if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register(swPath).catch(() => {});
      });
    }
  }

  /* 0ms iPad pointerdown tap with visual depression & keyboard click fallback */
  function bindFastTap(node, handler) {
    if (!node) return;
    let lastTouchTime = 0;
    let pressTimer = 0;

    node.addEventListener('pointerdown', (e) => {
      if (!e.isPrimary || e.button > 0) return;
      if (node.disabled) return;
      lastTouchTime = performance.now();
      e.preventDefault();
      clearTimeout(pressTimer);
      node.classList.add('pressed');
      handler(e);
      pressTimer = setTimeout(() => node.classList.remove('pressed'), 90);
    });

    node.addEventListener('click', (e) => {
      if (performance.now() - lastTouchTime < 450) return;
      if (node.disabled) return;
      handler(e);
    });
  }

  /* Scroll-safe fast navigation link: 0ms tactile depression, hover/touch pre-warm, instant pointerup nav */
  const warmedUrls = new Set();
  function warmUrl(href) {
    if (!href || warmedUrls.has(href)) return;
    warmedUrls.add(href);
    try {
      fetch(href, { credentials: 'same-origin' }).catch(() => {});
    } catch (_) {}
  }

  function bindFastLink(anchor) {
    if (!anchor) return;
    const href = anchor.getAttribute('href');
    if (!href) return;

    let activeId = null;
    let startX = 0;
    let startY = 0;
    let dragged = false;
    let handledPointerNav = 0;

    anchor.addEventListener('pointerenter', () => warmUrl(href), { passive: true });

    anchor.addEventListener('pointerdown', (e) => {
      if (!e.isPrimary || e.button > 0) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      activeId = e.pointerId;
      startX = e.clientX;
      startY = e.clientY;
      dragged = false;
      anchor.classList.add('pressed');
      warmUrl(href);
    }, { passive: true });

    anchor.addEventListener('pointermove', (e) => {
      if (activeId !== e.pointerId || dragged) return;
      if (Math.hypot(e.clientX - startX, e.clientY - startY) > 10) {
        dragged = true;
        anchor.classList.remove('pressed');
      }
    }, { passive: true });

    const cancelPress = (e) => {
      if (activeId !== e.pointerId) return;
      activeId = null;
      anchor.classList.remove('pressed');
    };
    anchor.addEventListener('pointercancel', cancelPress, { passive: true });

    anchor.addEventListener('pointerup', (e) => {
      if (activeId !== e.pointerId) return;
      activeId = null;
      anchor.classList.remove('pressed');
      if (dragged) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      handledPointerNav = performance.now();
      window.location.assign(anchor.href);
    });

    anchor.addEventListener('click', (e) => {
      if (performance.now() - handledPointerNav < 450) {
        e.preventDefault();
      }
    });
  }

  function renderProgressDots(container, { completed, total, openEnded = false }) {
    if (!container) return;
    if (openEnded) {
      container.classList.add('hidden');
      return;
    }

    container.classList.remove('hidden');
    if (container.children.length !== total) {
      const frag = document.createDocumentFragment();
      for (let i = 0; i < total; i++) {
        const span = document.createElement('span');
        span.className = 'prog-dot';
        frag.appendChild(span);
      }
      container.replaceChildren(frag);
    }

    for (let i = 0; i < total; i++) {
      const dot = container.children[i];
      dot.classList.toggle('done', i < completed);
      dot.classList.toggle('current', i === completed);
    }
  }

  function wireExitModal({ triggerBtn, modal, cancelBtn, confirmBtn, onConfirm }) {
    if (!triggerBtn || !modal) return null;
    triggerBtn.innerHTML = ICON_CLOSE;

    const open = () => modal.classList.remove('hidden');
    const close = () => modal.classList.add('hidden');

    bindFastTap(triggerBtn, open);
    bindFastTap(cancelBtn, close);
    bindFastTap(confirmBtn, () => {
      close();
      if (typeof onConfirm === 'function') onConfirm();
    });
    modal.addEventListener('click', (e) => {
      if (e.target === modal) close();
    });

    return { open, close };
  }

  /* Clean rounded star round-completion emblem (zero praise text, zero decorative dots/dashes) */
  const END_BADGE = `
    <svg viewBox="0 0 120 120" width="100%" height="100%" aria-hidden="true">
      <circle cx="60" cy="60" r="52" fill="var(--brand-soft)" />
      <path d="M60 22 C62.8 22 68.5 39.2 71.2 41.8 C74 44 92 45.8 94 48.6 C95.8 51.4 82.2 63.2 81.2 66.8 C80.2 70.5 84 87.8 81.2 90.4 C78.5 92.4 63.6 83.2 60 83.2 C56.4 83.2 41.5 92.4 38.8 90.4 C36 87.8 39.8 70.5 38.8 66.8 C37.8 63.2 24.2 51.4 26 48.6 C28 45.8 46 44 48.8 41.8 C51.5 39.2 57.2 22 60 22 Z"
            fill="var(--ochre)" />
    </svg>`;

  return {
    ICON_HOME,
    ICON_CLOSE,
    ICON_ARROW_RIGHT,
    ICON_CHECK,
    ICON_DRUM,
    ICON_SOUND_ON,
    ICON_SOUND_OFF,
    ICON_REPLAY,
    END_BADGE,
    registerSW,
    bindFastTap,
    bindFastLink,
    renderProgressDots,
    wireExitModal
  };
})();
