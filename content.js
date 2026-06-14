(function () {
  let theatreActive = false;
  let styleEl = null;
  let injected = false;

  const THEATRE_CSS = `
    /* Hide the top navigation bar */
    [class*="app-layout__header"] {
      display: none !important;
    }
    .erc-watch-episode-layout {
      margin-top: 0 !important;
      padding-top: 0 !important;
    }

    /* Fill the full viewport height so the player dominates the screen;
       the episode info sits below the fold — scroll down to reach it. */
    .erc-watch-episode-layout .video-player-wrapper {
      height: 100vh !important;
      min-height: 100vh !important;
    }
    .player-container {
      height: 100% !important;
    }
    .bitmovinplayer-container.aspect-16x9 {
      height: 100% !important;
    }
    .bitmovinplayer-container.aspect-16x9::before {
      padding-bottom: 0 !important;
      display: none !important;
    }
  `;

  // Reflect the current theatre state onto a button (color + labels).
  function syncButton(btn) {
    if (theatreActive) {
      btn.style.color = '#f47521'; // CR orange when active
      btn.title = 'Exit Theatre Mode';
      btn.setAttribute('aria-label', 'Exit Theatre Mode');
    } else {
      btn.style.color = '';
      btn.title = 'Theatre Mode';
      btn.setAttribute('aria-label', 'Theatre Mode');
    }
  }

  // Add or remove the injected stylesheet to match theatreActive.
  function applyTheatreCss() {
    if (theatreActive) {
      if (!styleEl) {
        styleEl = document.createElement('style');
        styleEl.id = 'cr-theatre-mode-styles';
        styleEl.textContent = THEATRE_CSS;
        document.head.appendChild(styleEl);
      }
    } else if (styleEl) {
      styleEl.remove();
      styleEl = null;
    }
  }

  function toggleTheatre(btn) {
    theatreActive = !theatreActive;
    applyTheatreCss();
    syncButton(btn);
    if (theatreActive) window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function createButton() {
    const btn = document.createElement('button');
    btn.title = 'Theatre Mode';
    btn.setAttribute('aria-label', 'Theatre Mode');
    // Match CR's own player button classes
    btn.className = 'kat:flex kat:items-center kat:justify-center kat:h-44 kat:w-44 kat:@lg:h-64 kat:@lg:w-64 kat:rounded kat:text-white kat:hover:bg-white/10 kat:transition-colors';
    btn.innerHTML = `
      <svg width="44" height="44" viewBox="0 0 24 24" fill="none"
           xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect x="2" y="4" width="20" height="13" rx="1.5"
              stroke="currentColor" stroke-width="1.8" fill="none"/>
        <line x1="12" y1="17" x2="12" y2="21"
              stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
        <line x1="8" y1="21" x2="16" y2="21"
              stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
      </svg>`;
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleTheatre(btn);
    });
    syncButton(btn); // reflect current state (e.g. after an SPA re-inject)
    return btn;
  }

  function injectButton() {
    // Already present in the live DOM? Nothing to do.
    if (document.getElementById('cr-theatre-btn-wrapper')) {
      injected = true;
      return;
    }
    injected = false;

    const fullscreenBtn = document.querySelector('button[aria-label="Enter Fullscreen"]');
    if (!fullscreenBtn) return;

    const fullscreenWrapper = fullscreenBtn.parentElement; // div.kat:relative
    const rightRow = fullscreenWrapper?.parentElement;     // div.kat:flex.kat:justify-end
    if (!rightRow) return;

    const wrapper = document.createElement('div');
    wrapper.id = 'cr-theatre-btn-wrapper';
    wrapper.className = 'kat:relative';
    wrapper.appendChild(createButton());

    // Insert before fullscreen so order is: [Settings] [Theatre] [Fullscreen]
    rightRow.insertBefore(wrapper, fullscreenWrapper);
    injected = true;

    // A new player rendered (e.g. SPA navigation to the next episode) may have
    // dropped our injected stylesheet — re-apply it if theatre mode was on.
    applyTheatreCss();
  }

  // CR renders player controls lazily and re-renders them on episode navigation
  // (SPA, no page reload). Keep the observer running so we re-inject whenever
  // our button gets torn out, rather than disconnecting after the first inject.
  const observer = new MutationObserver(() => {
    if (!document.getElementById('cr-theatre-btn-wrapper')) {
      injectButton();
    }
  });

  observer.observe(document.body, { childList: true, subtree: true });

  // Also try immediately in case the player is already in the DOM
  injectButton();
})();
