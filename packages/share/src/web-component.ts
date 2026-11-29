// Web component <oksigenia-share>. Importing this module registers the
// custom element. Its CSS lives in the shadow root, so the host page loads no
// stylesheet. It is a constructable stylesheet, which the host's style-src does
// not govern, so it runs under style-src 'self'; browsers without them (Safari
// before 16.4) get the same CSS in a <style>.

import { buildShareHtml, bindShareEvents, type ShareTheme } from './render.js';
import { SHARE_CSS } from './styles.js';
import { ALL_NETWORKS, type NetworkId } from './networks.js';

// One sheet per document, shared by every <oksigenia-share> in it. A sheet only
// works in the document it was constructed for, hence the document's own
// constructor. null: no constructable stylesheets there.
const SHEETS = new WeakMap<Document, CSSStyleSheet | null>();

function shareSheet(doc: Document): CSSStyleSheet | null {
  if (SHEETS.has(doc)) return SHEETS.get(doc) ?? null;
  let sheet: CSSStyleSheet | null = null;
  const Sheet = (doc.defaultView as (Window & typeof globalThis) | null)?.CSSStyleSheet;
  if (Sheet && 'adoptedStyleSheets' in doc && 'replaceSync' in Sheet.prototype) {
    try {
      sheet = new Sheet();
      sheet.replaceSync(SHARE_CSS);
    } catch {
      sheet = null;
    }
  }
  SHEETS.set(doc, sheet);
  return sheet;
}

const OBSERVED = [
  'url',
  'title',
  'locale',
  'networks',
  'hide-desktop',
  'hide-mobile',
  'x-handle',
  'nostr-hashtag',
  'no-label',
  'theme',
] as const;

export class OksigeniaShareElement extends HTMLElement {
  static get observedAttributes(): readonly string[] {
    return OBSERVED;
  }

  private _dispose: (() => void) | null = null;

  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
  }

  connectedCallback(): void {
    this.render();
  }

  disconnectedCallback(): void {
    this._dispose?.();
    this._dispose = null;
  }

  attributeChangedCallback(): void {
    if (this.isConnected) this.render();
  }

  private parseNetworks(attr: string | null): readonly NetworkId[] | undefined {
    if (!attr) return undefined;
    const ids = attr.split(/[,\s]+/).filter(Boolean) as NetworkId[];
    return ids.filter((id) => (ALL_NETWORKS as readonly string[]).includes(id));
  }

  private render(): void {
    const shadow = this.shadowRoot;
    if (!shadow) return;
    this._dispose?.();

    const html = buildShareHtml({
      url: this.getAttribute('url') ?? undefined,
      title: this.getAttribute('title') ?? undefined,
      locale: this.getAttribute('locale') ?? undefined,
      networks: this.parseNetworks(this.getAttribute('networks')),
      hideDesktop: this.parseNetworks(this.getAttribute('hide-desktop')),
      hideMobile: this.parseNetworks(this.getAttribute('hide-mobile')),
      xHandle: this.getAttribute('x-handle') ?? undefined,
      nostrHashtag: this.getAttribute('nostr-hashtag') ?? undefined,
      showLabel: !this.hasAttribute('no-label'),
      // Unknown values fall back to 'solid' inside buildShareHtml.
      theme: (this.getAttribute('theme') as ShareTheme | null) ?? undefined,
    });
    const sheet = shareSheet(this.ownerDocument);
    shadow.innerHTML = sheet ? html : `<style>${SHARE_CSS}</style>${html}`;
    if (sheet && !shadow.adoptedStyleSheets.includes(sheet)) shadow.adoptedStyleSheets = [sheet];
    this._dispose = bindShareEvents(shadow, {
      locale: this.getAttribute('locale') ?? undefined,
    });
  }
}

if (typeof customElements !== 'undefined' && !customElements.get('oksigenia-share')) {
  customElements.define('oksigenia-share', OksigeniaShareElement);
}

declare global {
  interface HTMLElementTagNameMap {
    'oksigenia-share': OksigeniaShareElement;
  }
}
