// C-5: the display stays current on an open page (mock timers, injected clock).
// C-6: the status is text a screen reader reads, in the cafe's language.
import { test, afterEach, mock } from 'node:test';
import assert from 'node:assert/strict';
import { at } from './helpers.js';
import { loadPage, closeAll, snippet, shown, SAMPLE, WIDGET } from './dom.js';

afterEach(() => {
  closeAll();
  mock.timers.reset();
});

function page(attrs = '', options = {}) {
  return loadPage(snippet(SAMPLE, attrs) + `<script>${WIDGET}</script>`, options);
}

test('C-5: one timer to the next change flips "Open" to "Closed" and shows the new next change', () => {
  mock.timers.enable({ apis: ['setTimeout'] });
  const p = page('lang="en"', { timers: globalThis });
  const el = p.document.querySelector('opening-hours');
  let clock = at('2026-01-13T18:59:00Z'); // Tue 19:59 in Zagreb, closes 20:00
  el.now = () => clock;
  el.refresh();
  assert.deepEqual(shown(el), { status: 'Open', detail: 'Closes at 20:00', all: 'OpenCloses at 20:00' });
  assert.equal(p.live.size, 1, 'exactly one pending timer');
  assert.equal(p.delays.at(-1), 60000, 'timer set to the next change');

  clock += 60000;
  mock.timers.tick(60000);
  assert.deepEqual(shown(el), { status: 'Closed', detail: 'Opens Wednesday at 08:00', all: 'ClosedOpens Wednesday at 08:00' });
  assert.equal(p.live.size, 1, 'one timer again, to the next opening');
  assert.equal(p.delays.at(-1), at('2026-01-14T07:00:00Z') - clock);
});

test('C-5: after the device slept, visibilitychange re-renders the right status at once', () => {
  mock.timers.enable({ apis: ['setTimeout'] });
  const p = page('lang="en"', { timers: globalThis });
  const el = p.document.querySelector('opening-hours');
  let clock = at('2026-01-13T19:30:00Z'); // Tue 20:30, closed
  el.now = () => clock;
  el.refresh();
  assert.equal(shown(el).status, 'Closed');

  // The device sleeps overnight: the clock jumps, no timer has fired yet.
  clock = at('2026-01-14T09:00:00Z'); // Wed 10:00, open
  assert.equal(shown(el).status, 'Closed', 'stale before the page is shown again');
  assert.equal(p.document.visibilityState, 'visible');
  p.document.dispatchEvent(new p.window.Event('visibilitychange'));
  assert.deepEqual(shown(el), { status: 'Open', detail: 'Closes at 12:00', all: 'OpenCloses at 12:00' });
  assert.equal(p.live.size, 1);
});

test('C-5: a removed widget leaves no timer behind', () => {
  mock.timers.enable({ apis: ['setTimeout'] });
  const p = page('', { timers: globalThis });
  const el = p.document.querySelector('opening-hours');
  assert.equal(p.live.size, 1);
  el.remove();
  assert.equal(p.live.size, 0);
});

test('C-6: the status is a word in a role="status" element, not only a colour', () => {
  const p = page('lang="en"');
  const el = p.document.querySelector('opening-hours');
  el.now = () => at('2026-01-13T15:00:00Z');
  el.refresh();
  const live = el.shadowRoot.querySelector('[role="status"]');
  assert.ok(live);
  assert.equal(live.querySelector('.status').textContent, 'Open');
  assert.match(live.textContent, /Open/);
});

test('C-6: lang="hr" on the element gives Croatian, with no English left', () => {
  const p = page('lang="hr"');
  const el = p.document.querySelector('opening-hours');
  el.now = () => at('2026-01-18T18:00:00Z'); // Sunday evening
  el.refresh();
  assert.deepEqual(shown(el), { status: 'Zatvoreno', detail: 'Otvara: utorak, 08:00', all: 'ZatvorenoOtvara: utorak, 08:00' });
  assert.doesNotMatch(shown(el).all, /Open|Closed|Opens|Closes| at |Tuesday/);
});

test('C-6: the page\'s own lang is used when the element has none', () => {
  const p = loadPage(snippet(SAMPLE) + `<script>${WIDGET}</script>`, { htmlLang: 'hr-HR' });
  const el = p.document.querySelector('opening-hours');
  el.now = () => at('2026-01-13T15:00:00Z');
  el.refresh();
  assert.deepEqual(shown(el), { status: 'Otvoreno', detail: 'Zatvara u 20:00', all: 'OtvorenoZatvara u 20:00' });
});

test('C-6: hour-cycle="h12" gives 12-hour times', () => {
  const p = page('lang="en" hour-cycle="h12"');
  const el = p.document.querySelector('opening-hours');
  el.now = () => at('2026-01-13T15:00:00Z');
  el.refresh();
  assert.match(shown(el).detail, /^Closes at 8:00\sPM$/u);
});

test('C-3/C-6: with no open time at all, the widget shows "Closed" with no time', () => {
  const p = loadPage(snippet(JSON.stringify({ timeZone: 'Europe/Zagreb', weekly: {} }), 'lang="en"') +
    `<script>${WIDGET}</script>`);
  const el = p.document.querySelector('opening-hours');
  assert.deepEqual(shown(el), { status: 'Closed', detail: '', all: 'Closed' });
  assert.deepEqual(p.errors, []);
});
