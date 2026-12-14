// A host page with the pasted snippet, in jsdom. The widget runs as an
// inline classic script, as it would when pasted into a site builder.
import { readFileSync } from 'node:fs';
import { JSDOM, VirtualConsole } from 'jsdom';

export const WIDGET_PATH = new URL('../src/opening-hours.js', import.meta.url);
export const SAMPLE_PATH = new URL('../demo/sample-hours.json', import.meta.url);
export const WIDGET = readFileSync(WIDGET_PATH, 'utf8');
export const SAMPLE = readFileSync(SAMPLE_PATH, 'utf8');

/** The snippet a cafe owner pastes: the element with its hours, then the script. */
export function snippet(hoursJson, attrs = '') {
  return `<opening-hours ${attrs}><script type="application/json">${hoursJson}</script></opening-hours>`;
}

/**
 * Loads a host page. `body` is the page's own markup and the snippet(s).
 * Returns the window, console errors, network calls and live timers.
 */
export function loadPage(body, { head = '', htmlLang = '', timers = null } = {}) {
  const errors = [];
  const network = [];
  const virtualConsole = new VirtualConsole();
  virtualConsole.on('error', (...args) => errors.push(args.join(' ')));
  virtualConsole.on('jsdomError', (e) => errors.push('jsdomError: ' + e.message));
  const live = new Set();
  const delays = [];
  const dom = new JSDOM(
    `<!doctype html><html${htmlLang ? ` lang="${htmlLang}"` : ''}><head>${head}</head><body>${body}</body></html>`,
    {
      runScripts: 'dangerously',
      pretendToBeVisual: true,
      virtualConsole,
      beforeParse(window) {
        // Any network use fails loudly and is recorded.
        window.fetch = (...args) => {
          network.push(['fetch', String(args[0])]);
          throw new Error('network is not allowed');
        };
        window.XMLHttpRequest = class {
          constructor() {
            network.push(['XMLHttpRequest']);
            throw new Error('network is not allowed');
          }
        };
        window.WebSocket = window.EventSource = window.XMLHttpRequest;
        window.navigator.sendBeacon = () => {
          network.push(['sendBeacon']);
          return false;
        };
        if (timers) {
          // Route the page's timers through Node's mock timers, and count
          // the ones still pending.
          window.setTimeout = (fn, ms) => {
            delays.push(ms);
            const id = timers.setTimeout(() => {
              live.delete(id);
              fn();
            }, ms);
            live.add(id);
            return id;
          };
          window.clearTimeout = (id) => {
            live.delete(id);
            timers.clearTimeout(id);
          };
        }
      },
    },
  );
  open.push(dom.window);
  return { window: dom.window, document: dom.window.document, errors, network, live, delays };
}

const open = [];

/** Closes every page, so the widgets' timers don't keep Node running. */
export function closeAll() {
  while (open.length) open.pop().close();
}

/** The text a visitor sees in one widget. */
export function shown(el) {
  const root = el.shadowRoot;
  const status = root.querySelector('[role="status"]');
  return {
    status: root.querySelector('.status').textContent,
    detail: root.querySelector('.detail').textContent,
    all: status.textContent,
  };
}
