// C-4: one pasted snippet works on a page it doesn't control, with no
// network. Runs in jsdom, not a real browser (see the report).
import { test, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { statSync } from 'node:fs';
import { at } from './helpers.js';
import { loadPage, closeAll, snippet, shown, SAMPLE, WIDGET, WIDGET_PATH, SAMPLE_PATH } from './dom.js';

afterEach(closeAll);

const HOSTILE = '<style>span { display: none } .status { display: none; color: red }</style>';
const NOW = at('2026-01-13T15:00:00Z'); // Tue 16:00 in Zagreb: open until 20:00

function fix(el, now = NOW) {
  el.now = () => now;
  el.refresh();
}

test('C-4: hostile host styles neither hide the widget nor reach inside it', () => {
  const page = loadPage(
    '<p class="status" id="host-status">host paragraph</p>' +
    snippet(SAMPLE, 'lang="en"') +
    `<script>${WIDGET}</script>`,
    { head: HOSTILE },
  );
  const { window, document } = page;
  const el = document.querySelector('opening-hours');
  fix(el);
  assert.deepEqual(shown(el), { status: 'Open', detail: 'Closes at 20:00', all: 'OpenCloses at 20:00' });

  // The host's selectors can't select the widget's insides at all.
  const hostSpans = [...document.querySelectorAll('span, .status')];
  assert.deepEqual(hostSpans.map((n) => n.id), ['host-status']);

  // Computed styles, as far as jsdom computes them.
  const statusEl = el.shadowRoot.querySelector('.status');
  const wrap = el.shadowRoot.querySelector('.wrap');
  assert.notEqual(window.getComputedStyle(statusEl).display, 'none');
  assert.notEqual(window.getComputedStyle(wrap).display, 'none');
  assert.notEqual(window.getComputedStyle(el).display, 'none');
  // The widget's own style applies inside it.
  assert.ok(['bold', '700'].includes(window.getComputedStyle(statusEl).fontWeight));
  // The host element with the same class keeps the host's style.
  assert.equal(window.getComputedStyle(document.getElementById('host-status')).display, 'none');

  assert.deepEqual(page.errors, []);
});

test('C-4: the widget makes no network request', () => {
  const page = loadPage(snippet(SAMPLE) + `<script>${WIDGET}</script>`);
  const el = page.document.querySelector('opening-hours');
  fix(el);
  fix(el, at('2026-08-12T08:00:00Z'));
  page.document.dispatchEvent(new page.window.Event('visibilitychange'));
  assert.deepEqual(page.network, []);
  assert.deepEqual(page.errors, []);
});

test('C-4: two widgets with different hours on one page show different results', () => {
  const other = JSON.stringify({ timeZone: 'America/New_York', weekly: { tue: [['07:00', '09:00']] } });
  const page = loadPage(
    snippet(SAMPLE, 'id="a"') + snippet(other, 'id="b"') +
    `<script>${WIDGET}</script><script>${WIDGET}</script>`, // pasted twice: harmless
  );
  const a = page.document.getElementById('a');
  const b = page.document.getElementById('b');
  fix(a);
  fix(b);
  assert.deepEqual(shown(a), { status: 'Open', detail: 'Closes at 20:00', all: 'OpenCloses at 20:00' });
  // 15:00Z is 10:00 in New York; the next opening is next Tuesday 07:00.
  assert.deepEqual(shown(b), { status: 'Closed', detail: 'Opens on January 20 at 07:00', all: 'ClosedOpens on January 20 at 07:00' });
  assert.deepEqual(page.errors, []);
});

test('C-4: the script pasted before the element still finds its hours', async () => {
  const page = loadPage(`<script>${WIDGET}</script>` + snippet(SAMPLE));
  const el = page.document.querySelector('opening-hours');
  el.now = () => NOW;
  // Right after parsing, the widget is still waiting for DOMContentLoaded.
  assert.equal(shown(el).all, '');
  await new Promise((resolve) => page.window.addEventListener('load', resolve));
  assert.equal(shown(el).status, 'Open');
  assert.deepEqual(page.errors, []);
});

test('C-4: invalid hours JSON shows "Hours unavailable", logs one error, page scripts go on', () => {
  const page = loadPage(
    snippet('{ "timeZone": "Europe/Zagreb", "weekly": { "mon": [["08:00", ', 'lang="en"') +
    `<script>${WIDGET}</script>` +
    '<script>window.hostScriptRan = true;</script>',
  );
  const el = page.document.querySelector('opening-hours');
  assert.equal(shown(el).all, 'Hours unavailable');
  assert.equal(page.errors.length, 1);
  assert.match(page.errors[0], /^opening-hours: hours unavailable/);
  assert.equal(page.window.hostScriptRan, true);
});

test('C-4: hours that are valid JSON but not valid hours are refused the same way', () => {
  const page = loadPage(
    snippet('{ "timeZone": "Europe/Zagreb", "weekly": { "mon": [["8", "12"]] } }', 'lang="hr"') +
    `<script>${WIDGET}</script><script>window.hostScriptRan = true;</script>`,
  );
  assert.equal(shown(page.document.querySelector('opening-hours')).all, 'Radno vrijeme nije dostupno');
  assert.equal(page.errors.length, 1);
  assert.equal(page.window.hostScriptRan, true);
});

test('C-4: the snippet (unminified widget plus sample hours) is under 50,000 characters', () => {
  const total = WIDGET.length + SAMPLE.length + snippet('').length;
  assert.ok(total < 50000, `snippet is ${total} characters`);
  const bytes = statSync(WIDGET_PATH).size + statSync(SAMPLE_PATH).size;
  assert.ok(bytes < 50000, `files are ${bytes} bytes`);
});
