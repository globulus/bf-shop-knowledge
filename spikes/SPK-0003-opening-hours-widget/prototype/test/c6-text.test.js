// C-6 (text part): the words shown, in English and Croatian, 24- or
// 12-hour, always in the cafe's time zone.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { OH, at, sampleHours } from './helpers.js';

function words(nowIso, lang, hourCycle = 'h23') {
  const now = at(nowIso);
  const ev = OH.evaluate(sampleHours, now);
  return OH.describe(ev, { lang, hourCycle, timeZone: 'Europe/Zagreb', now });
}

const ENGLISH = /\b(Open|Opens|Closed|Closes|at|on|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday|August|AM|PM)\b/;

const cases = [
  // [now (UTC), en, hr]
  ['2026-01-13T15:00:00Z', { status: 'Open', detail: 'Closes at 20:00' },
    { status: 'Otvoreno', detail: 'Zatvara u 20:00' }],
  ['2026-01-13T12:00:00Z', { status: 'Closed', detail: 'Opens at 14:00' },
    { status: 'Zatvoreno', detail: 'Otvara u 14:00' }],
  ['2026-01-18T18:00:00Z', { status: 'Closed', detail: 'Opens Tuesday at 08:00' },
    { status: 'Zatvoreno', detail: 'Otvara: utorak, 08:00' }],
  ['2026-01-16T22:00:00Z', { status: 'Open', detail: 'Closes Saturday at 02:00' },
    { status: 'Otvoreno', detail: 'Zatvara: subota, 02:00' }],
  ['2026-08-03T08:00:00Z', { status: 'Closed', detail: 'Opens on August 22 at 09:00' },
    { status: 'Zatvoreno', detail: 'Otvara: 22. kolovoza, 09:00' }],
];

for (const [now, en, hr] of cases) {
  test(`C-6: en "${en.status} · ${en.detail}"`, () => {
    assert.deepEqual(words(now, 'en'), en);
  });
  test(`C-6: hr "${hr.status} · ${hr.detail}", no English left`, () => {
    const got = words(now, 'hr');
    assert.deepEqual(got, hr);
    assert.doesNotMatch(got.status + ' ' + got.detail, ENGLISH);
  });
}

test('C-6: 12-hour times when asked', () => {
  assert.match(words('2026-01-13T12:00:00Z', 'en', 'h12').detail, /^Opens at 2:00\sPM$/u);
  assert.match(words('2026-01-18T18:00:00Z', 'en', 'h12').detail, /^Opens Tuesday at 8:00\sAM$/u);
});

test('C-6: "Closed" and no time when nothing opens', () => {
  const now = at('2026-01-13T12:00:00Z');
  const ev = OH.evaluate({ timeZone: 'Europe/Zagreb', weekly: {} }, now);
  assert.deepEqual(OH.describe(ev, { lang: 'en', timeZone: 'Europe/Zagreb', now }), { status: 'Closed', detail: '' });
  assert.deepEqual(OH.describe(ev, { lang: 'hr', timeZone: 'Europe/Zagreb', now }), { status: 'Zatvoreno', detail: '' });
});

test('C-6: a regional tag uses its language; an unknown one falls back to English', () => {
  assert.equal(words('2026-01-13T12:00:00Z', 'hr-HR').status, 'Zatvoreno');
  assert.equal(words('2026-01-13T12:00:00Z', 'de').status, 'Closed');
});
