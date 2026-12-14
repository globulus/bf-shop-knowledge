// C-1: status and next change are right in the cafe's time zone, whatever
// the device's zone, across daylight saving. `npm test` runs this file under
// TZ=UTC and under TZ=America/Los_Angeles with the same expectations.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { OH, check, at, iso } from './helpers.js';

const ZONE = 'Europe/Zagreb';

test('C-1: the device zone is the one the run asked for', () => {
  // Proves the second run really happens on a "device" in another zone.
  const expected = { UTC: 0, 'America/Los_Angeles': 480 }[process.env.TZ];
  assert.notEqual(expected, undefined, 'run with TZ=UTC or TZ=America/Los_Angeles');
  assert.equal(new Date(at('2026-01-14T12:00:00Z')).getTimezoneOffset(), expected);
});

test('C-1 zone: an ordinary local time maps to one instant', () => {
  assert.equal(iso(OH.localToInstant(Date.UTC(2026, 0, 14, 8, 0), ZONE)), '2026-01-14T07:00:00.000Z');
  assert.equal(iso(OH.localToInstant(Date.UTC(2026, 6, 15, 8, 0), ZONE)), '2026-07-15T06:00:00.000Z');
});

test('C-1 zone: a local time that does not exist moves forward to the first valid minute', () => {
  // 2026-03-29 02:00 CET jumps to 03:00 CEST; 02:30 does not exist.
  assert.equal(iso(OH.localToInstant(Date.UTC(2026, 2, 29, 2, 30), ZONE)), '2026-03-29T01:00:00.000Z');
  assert.equal(iso(OH.localToInstant(Date.UTC(2026, 2, 29, 2, 0), ZONE)), '2026-03-29T01:00:00.000Z');
  // The minute before the gap is unchanged.
  assert.equal(iso(OH.localToInstant(Date.UTC(2026, 2, 29, 1, 59), ZONE)), '2026-03-29T00:59:00.000Z');
});

test('C-1 zone: a local time that happens twice takes the earlier', () => {
  // 2026-10-25 03:00 CEST goes back to 02:00 CET; 02:30 happens twice.
  assert.equal(iso(OH.localToInstant(Date.UTC(2026, 9, 25, 2, 30), ZONE)), '2026-10-25T00:30:00.000Z');
  assert.equal(iso(OH.localToInstant(Date.UTC(2026, 9, 25, 3, 0), ZONE)), '2026-10-25T02:00:00.000Z');
});

test('C-1 zone: wall-clock parts of an instant', () => {
  const p = OH.partsInZone(at('2026-10-25T00:30:00Z'), ZONE);
  assert.deepEqual([p.year, p.month, p.day, p.hour, p.minute], [2026, 10, 25, 2, 30]);
  const q = OH.partsInZone(at('2026-10-25T01:30:00Z'), ZONE);
  assert.deepEqual([q.year, q.month, q.day, q.hour, q.minute], [2026, 10, 25, 2, 30]);
});

const weekdays = {
  timeZone: ZONE,
  weekly: {
    mon: [['08:00', '20:00']], tue: [['08:00', '20:00']], wed: [['08:00', '20:00']],
    thu: [['08:00', '20:00']], fri: [['08:00', '20:00']],
  },
};
const opensInGap = { timeZone: ZONE, weekly: { sun: [['02:30', '10:00']] } };
const closesInGap = { timeZone: ZONE, weekly: { sat: [['22:00', '02:30']] } };
const sundayMorning = { timeZone: ZONE, weekly: { sun: [['09:00', '17:00']] } };
const closesInOverlap = { timeZone: ZONE, weekly: { sat: [['20:00', '02:30']] } };

// [name, hours, now (UTC), open, next change (UTC), next state]
const table = [
  ['winter weekday inside hours', weekdays, '2026-01-14T10:00:00Z', true, '2026-01-14T19:00:00.000Z', 'closed'],
  ['winter weekday after hours', weekdays, '2026-01-14T19:30:00Z', false, '2026-01-15T07:00:00.000Z', 'open'],
  ['summer weekday inside hours', weekdays, '2026-07-15T10:00:00Z', true, '2026-07-15T18:00:00.000Z', 'closed'],
  ['summer weekday before hours', weekdays, '2026-07-15T05:00:00Z', false, '2026-07-15T06:00:00.000Z', 'open'],
  ['spring: opening at 02:30 (gap) moves to 03:00 CEST', opensInGap, '2026-03-29T00:30:00Z', false, '2026-03-29T01:00:00.000Z', 'open'],
  ['spring: open from the moved opening', opensInGap, '2026-03-29T01:00:00Z', true, '2026-03-29T08:00:00.000Z', 'closed'],
  ['spring: closing at 02:30 (gap) moves to 03:00 CEST', closesInGap, '2026-03-29T00:30:00Z', true, '2026-03-29T01:00:00.000Z', 'closed'],
  ['spring: "opens in" crossing the change', sundayMorning, '2026-03-28T22:00:00Z', false, '2026-03-29T07:00:00.000Z', 'open'],
  ['autumn: open before the first 02:30', closesInOverlap, '2026-10-25T00:15:00Z', true, '2026-10-25T00:30:00.000Z', 'closed'],
  ['autumn: closed after the first 02:30 (still CEST)', closesInOverlap, '2026-10-25T00:45:00Z', false, '2026-10-31T19:00:00.000Z', 'open'],
  ['autumn: closed in the repeated hour (02:15 CET)', closesInOverlap, '2026-10-25T01:15:00Z', false, '2026-10-31T19:00:00.000Z', 'open'],
  ['autumn: "opens in" crossing the change', sundayMorning, '2026-10-24T22:00:00Z', false, '2026-10-25T08:00:00.000Z', 'open'],
];

for (const [name, hours, now, open, next, nextState] of table) {
  test(`C-1: ${name} (device TZ=${process.env.TZ})`, () => {
    assert.deepEqual(check(hours, now), { open, next, nextState });
  });
}
