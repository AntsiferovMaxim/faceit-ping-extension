import { createShadowRootUi } from 'wxt/utils/content-script-ui/shadow-root';
import { render } from 'solid-js/web';
import PingWidget from './PingWidget';
// Import CSS as a raw string so we can inject it directly into the shadow root.
// WXT injects content-script CSS into <head>, which doesn't penetrate Shadow DOM.
import pingWidgetCss from './PingWidget.css?inline';

/**
 * Try to find the footer section of the FACEIT sidebar — we inject just above it.
 * Fallback to the full scrollable wrapper if the footer isn't found.
 *
 * Observed class names (styled-components, hashed suffix may change on deploys):
 *   - styles__FooterNavSectionWrapper-sc-219c8b23-2
 *   - styles__ScrollableNavSectionWrapper-sc-55e52da6-0
 */
const ANCHOR_SELECTORS: Array<{ selector: string; append: 'before' | 'last' }> = [
  // Inject BEFORE the bottom icons (screenshot / briefcase / star)
  { selector: '[class*="FooterNavSectionWrapper"]', append: 'before' },
  // Fallback — append as last child of the whole scrollable nav section
  { selector: '[class*="ScrollableNavSectionWrapper"]', append: 'last' },
];

function findAnchor(): { el: Element; append: 'before' | 'last' } | null {
  for (const { selector, append } of ANCHOR_SELECTORS) {
    const el = document.querySelector(selector);
    if (el) return { el, append };
  }
  return null;
}

function waitForAnchor(timeout = 15_000): Promise<{ el: Element; append: 'before' | 'last' } | null> {
  return new Promise((resolve) => {
    const found = findAnchor();
    if (found) { resolve(found); return; }

    const observer = new MutationObserver(() => {
      const found = findAnchor();
      if (found) { observer.disconnect(); resolve(found); }
    });

    observer.observe(document.documentElement, { childList: true, subtree: true });
    setTimeout(() => { observer.disconnect(); resolve(null); }, timeout);
  });
}

export default defineContentScript({
  matches: ['*://*.faceit.com/*'],
  // Without this, WXT injects CSS into <head> of the page — it never reaches
  // the Shadow DOM. 'ui' mode bundles CSS into the JS and injects it inside
  // the shadow root where our component actually lives.
  cssInjectionMode: 'ui',

  async main(ctx) {
    const anchor = await waitForAnchor();
    if (!anchor) {
      console.warn('[FACEIT Ping] Sidebar anchor not found.');
      return;
    }

    const ui = await createShadowRootUi(ctx, {
      name: 'faceit-ping-widget',
      position: 'inline',
      anchor: anchor.el,
      append: anchor.append,
      onMount(container, shadow) {
        const style = document.createElement('style');
        style.textContent = pingWidgetCss;
        shadow.appendChild(style);
        render(() => <PingWidget />, container);
      },
    });

    ui.mount();
    ctx.onInvalidated(ui.remove);
  },
});
