# Crunchyroll Theatre Mode

A tiny, zero-permission Chrome extension that adds a **Theatre Mode** button to the Crunchyroll video player. One click expands the player to fill your full browser height and hides the top navigation bar, so the video dominates the screen. The episode info sits just below the fold — scroll down to reach it.

![Theatre toggle lives between the Settings and Fullscreen buttons in the player controls.](#)

## Features

- 🎬 **Theatre Mode button** injected directly into the player controls, between **Settings** and **Fullscreen**.
- 🖥 **Full-height player** — expands the video to `100vh` and hides the top nav bar.
- 🔁 **Fully reversible** — toggling off restores Crunchyroll's original layout exactly.
- ⏭ **Survives episode navigation** — the button re-injects itself when CR swaps the player for the next episode (no page reload), and remembers whether theatre mode was on.
- 🔒 **Zero permissions, no network requests, no external dependencies** — it only injects CSS and a button on `crunchyroll.com/watch/*`.

## Install (unpacked)

1. Clone or download this repo.
2. Open Chrome and go to `chrome://extensions`.
3. Enable **Developer mode** (toggle, top-right).
4. Click **Load unpacked** and select the `cr-theatre-mode` folder (the one containing `manifest.json`).
5. Open any Crunchyroll watch page (`https://www.crunchyroll.com/watch/...`) — the 🖥 theatre icon appears in the player controls.

Click it to toggle. The icon turns **orange** when theatre mode is active, grey when off.

### Updating after a code change

1. Go to `chrome://extensions`.
2. Click the **↻ reload** icon on the extension's card.
3. Refresh the Crunchyroll tab (content scripts only inject on page load).

## How it works

Crunchyroll renders its player controls lazily and re-renders them on episode navigation (it's a single-page app — no full reload). The extension uses a `MutationObserver` to:

- Wait for the player controls to appear, then inject the Theatre Mode button.
- Re-inject the button whenever it gets torn out by an SPA navigation, re-applying the theatre stylesheet if the mode was active.

Theatre mode itself is just an injected `<style>` block that overrides the layout (hides the header, sets the player wrapper to `100vh`, and neutralizes Crunchyroll's 16:9 intrinsic-size padding trick). Removing the `<style>` restores everything.

## A note on fragility

The extension targets Crunchyroll's current DOM (class names, `aria-label`s). Crunchyroll redesigns periodically, so a future update may rename a selector and stop the button from appearing or sizing correctly. If that happens, open DevTools (F12) → **Elements** on a watch page and check whether the anchor selectors still exist:

- `button[aria-label="Enter Fullscreen"]`
- `[class*="app-layout__header"]`
- `.erc-watch-episode-layout .video-player-wrapper`
- `.bitmovinplayer-container.aspect-16x9`

Updating the matching selectors in `content.js` is usually a one-line fix.

## Files

| File | Purpose |
| --- | --- |
| `manifest.json` | Manifest V3 config; scopes the content script to `crunchyroll.com/watch/*`. |
| `content.js` | Injects the button and toggles the theatre-mode stylesheet. |

## License

MIT
