/* Kirjainpelit — Shared UI Utilities (Icons, Exit modal, PWA SW) */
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

  function wireExitModal({ triggerBtn, modal, cancelBtn, confirmBtn, onConfirm }) {
    if (!triggerBtn || !modal) return null;
    triggerBtn.innerHTML = ICON_CLOSE;

    const open = () => modal.classList.remove('hidden');
    const close = () => modal.classList.add('hidden');

    triggerBtn.addEventListener('click', open);
    cancelBtn.addEventListener('click', close);
    confirmBtn.addEventListener('click', () => {
      close();
      if (typeof onConfirm === 'function') onConfirm();
    });
    modal.addEventListener('click', (e) => {
      if (e.target === modal) close();
    });

    return { open, close };
  }

  return {
    ICON_HOME,
    ICON_CLOSE,
    ICON_ARROW_RIGHT,
    ICON_SOUND_ON,
    ICON_SOUND_OFF,
    ICON_REPLAY,
    registerSW,
    wireExitModal
  };
})();
