import { afterEach, describe, expect, it } from 'vitest';
import '../web-component.js';

afterEach(() => {
  document.body.innerHTML = '';
});

function mount(attrs: Record<string, string> = {}): HTMLElement {
  const el = document.createElement('oksigenia-share');
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  document.body.appendChild(el);
  return el;
}

describe('<oksigenia-share> under a strict CSP', () => {
  it('adopts its CSS and puts no <style> or style attribute in the shadow root', () => {
    const el = mount({ url: 'https://x.test', title: 'X', locale: 'en' });
    const shadow = el.shadowRoot!;
    expect(shadow.querySelectorAll('.oksigenia-btn')).toHaveLength(10);
    expect(shadow.querySelector('style')).toBeNull();
    // innerHTML serializes the --oks-brand set through the CSSOM, which the CSP allows;
    // the markup itself has no style attribute (render.test.ts).
    expect(shadow.adoptedStyleSheets).toHaveLength(1);
    const css = Array.from(shadow.adoptedStyleSheets[0]!.cssRules).map((r) => r.cssText).join('\n');
    expect(css).toContain('.oksigenia-panel');
  });

  it('shares one sheet across elements and re-renders', () => {
    const a = mount({ url: 'https://x.test', title: 'A' });
    const b = mount({ url: 'https://x.test', title: 'B', theme: 'mono' });
    expect(a.shadowRoot!.adoptedStyleSheets[0]).toBe(b.shadowRoot!.adoptedStyleSheets[0]);
    a.setAttribute('networks', 'x,bs');
    expect(a.shadowRoot!.querySelectorAll('.oksigenia-btn')).toHaveLength(2);
    expect(a.shadowRoot!.adoptedStyleSheets).toHaveLength(1);
  });

  it('falls back to <style> without constructable stylesheets', async () => {
    // The sheet is cached per document, so the fallback is tried in a new one.
    const doc = document.implementation.createHTMLDocument('x');
    Object.defineProperty(doc, 'defaultView', { value: { CSSStyleSheet: undefined } });
    const el = doc.createElement('oksigenia-share');
    el.setAttribute('url', 'https://x.test');
    doc.body.appendChild(el);
    customElements.upgrade(el);
    (el as HTMLElement & { connectedCallback(): void }).connectedCallback?.();
    expect(el.shadowRoot?.querySelector('style')?.textContent).toContain('.oksigenia-panel');
  });
});
