# @oksigenia/share

## 0.5.2

### Patch Changes

- The label's text is written in sentence case in every locale («Share», «Compartir», «Teilen»…) instead of capitals, so it no longer reads as capitals, nor does the group's `aria-label`.

## 0.5.1

### Patch Changes

- The optional label beside the buttons is now set in the page's own case, at 14px and weight 600, instead of small spaced capitals. No change to attributes, options or markup classes.

## 0.5.0

### Minor Changes

- **Runs under `style-src 'self'`.** The web component's CSS is now a constructable stylesheet (`adoptedStyleSheets`), shared by every `<oksigenia-share>` in the document, which the host's `style-src` doesn't govern. The buttons no longer carry a `style` attribute: each network's brand colour is a rule in the stylesheet (`styles.css` too), and `bindShareEvents` also sets it through the CSSOM, so pages that still serve an older `styles.css` keep their colours. Browsers without constructable stylesheets (Safari before 16.4) get the same CSS in a `<style>` element, as before. No change to attributes, options or markup classes.

## 0.4.0

### Minor Changes

- Add icon themes via a new `theme` attribute/option: `solid` (default, unchanged),
  `mono`, `outline` and `bare`. Same inline glyphs, no extra icons and no external
  requests — only the brand-colour treatment changes. `mono` and `bare` inherit the
  page's `currentColor` to preserve its contrast. Thanks to @ddeacon for the request.

## 0.3.0

### Minor Changes

- Add a Mastodon share button. Mastodon is federated, so there is no single share URL: on click the button asks for the user's instance with a small, fully accessible dialog (keyboard-operable, focus-trapped, Enter shares / Escape cancels, invalid input announced via `aria-live`), remembers it in `localStorage` on that device only (no cookies, no external calls), then opens the share composer on that instance. The dialog is self-contained (inline-styled), so it works both in the shadow-DOM web component and the light-DOM helper. New network id `ma` in `NETWORKS` / `ALL_NETWORKS`, new `normalizeMastodonInstance` / `buildMastodonLink` helpers, and dialog strings translated across all 8 locales. Purely additive — the existing attribute/prop contract is unchanged.

## 0.2.4

### Patch Changes

- b810d7f: Accessibility + hardening: the Nostr button now exposes a network-specific aria-label ("Share on Nostr") instead of the generic "Copy link to clipboard", so screen readers announce it consistently with the other networks (the copy action is still announced via the aria-live "Copied" message). Also adds `noopener` to the popup share strategy (X, LinkedIn, Reddit) so the share target can't reach back into the opener page — the same hardening the tab strategy already had.

## 0.2.3

### Patch Changes

- 41a34d0: Fix `hide-desktop` / `hide-mobile` being silently dropped: `buildShareHtml` never passed them through, so the per-viewport visibility classes were never emitted. Also fix share popups (X, LinkedIn, Reddit) opening off-center: top/left are screen coordinates, now computed from `screenX`/`outerWidth` instead of viewport size.

## 0.2.2

### Patch Changes

- Fix share bar label styling. The label now inherits the surrounding text color (`currentColor`) instead of a hardcoded grey, so it stays readable on dark backgrounds. On narrow viewports (≤480px) the label moves to its own centered row instead of wrapping awkwardly next to the buttons.

## 0.2.1

### Patch Changes

Include `CHANGELOG.md` in the published npm tarball (this file now ships
with the package). The `files` array in `package.json` was an allow-list
that excluded the changelog. Also adds the initial changelog entries for
0.1.0 and 0.2.0, copied from the monorepo root. Pure packaging fix —
no runtime change.

## 0.2.0

### Minor Changes

Added `hide-desktop` and `hide-mobile` attributes to hide specific networks per viewport, restoring feature parity with the WordPress plugin.

## 0.1.0

### Minor Changes

Initial release. 9 networks (X, Bluesky, Threads, WhatsApp, Telegram, LinkedIn, Reddit, Nostr, Email) and 8 locales. Web component with Shadow DOM + imperative helper. Zero dependencies.
