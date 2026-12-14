// C-2: the hours format holds a real cafe's week.
// C-3: the next change is always found, or the evaluator says it isn't.
// Hours: demo/sample-hours.json, a made-up cafe in Europe/Zagreb.
// Winter is UTC+1 (CET), summer UTC+2 (CEST); instants are given in UTC.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { OH, check, sampleHours } from './helpers.js';

const cases = [
  // C-2
  ['C-2: a closed weekday (Mon 11:00)', '2026-01-19T10:00:00Z',
    { open: false, next: '2026-01-20T07:00:00.000Z', nextState: 'open' }],
  ['C-2: split day, "now" in the break (Tue 13:00)', '2026-01-13T12:00:00Z',
    { open: false, next: '2026-01-13T13:00:00.000Z', nextState: 'open' }],
  ['C-2: split day, morning block (Tue 10:00)', '2026-01-13T09:00:00Z',
    { open: true, next: '2026-01-13T11:00:00.000Z', nextState: 'closed' }],
  ['C-2: past midnight, Fri 23:00 is open until Sat 02:00', '2026-01-16T22:00:00Z',
    { open: true, next: '2026-01-17T01:00:00.000Z', nextState: 'closed' }],
  ['C-2: past midnight, Sat 01:00 is open, closing 02:00', '2026-01-17T00:00:00Z',
    { open: true, next: '2026-01-17T01:00:00.000Z', nextState: 'closed' }],
  ['C-2: past midnight, Sat 02:30 is closed until Sat 09:00', '2026-01-17T01:30:00Z',
    { open: false, next: '2026-01-17T08:00:00.000Z', nextState: 'open' }],
  ['C-2: an exception closes one date (Fri 25 Dec 10:00)', '2026-12-25T09:00:00Z',
    { open: false, next: '2026-12-26T08:00:00.000Z', nextState: 'open' }],
  ['C-2: an exception gives one date other hours (Thu 24 Dec 10:00)', '2026-12-24T09:00:00Z',
    { open: true, next: '2026-12-24T13:00:00.000Z', nextState: 'closed' }],
  ['C-2: other hours win over the week (Thu 24 Dec 15:00, weekly would be open)', '2026-12-24T14:00:00Z',
    { open: false, next: '2026-12-26T08:00:00.000Z', nextState: 'open' }],
  ['C-2: a closed date range (summer break, Wed 12 Aug 10:00)', '2026-08-12T08:00:00Z',
    { open: false, next: '2026-08-22T07:00:00.000Z', nextState: 'open' }],
  ['C-2: the day before the break is ordinary (Fri 31 Jul 10:00)', '2026-07-31T08:00:00Z',
    { open: true, next: '2026-07-31T10:00:00.000Z', nextState: 'closed' }],
  // Rule: a range belongs to the date it starts on. Friday's 18:00-02:00
  // still runs into the first day of the break.
  ['C-2: Friday night before the break runs to 02:00 on 1 Aug', '2026-07-31T23:30:00Z',
    { open: true, next: '2026-08-01T00:00:00.000Z', nextState: 'closed' }],
  // C-3
  ['C-3: during the three-week break, next change is the opening after it', '2026-08-01T10:00:00Z',
    { open: false, next: '2026-08-22T07:00:00.000Z', nextState: 'open' }],
  ['C-3: Sunday evening with Monday closed, next opening is Tuesday', '2026-01-18T18:00:00Z',
    { open: false, next: '2026-01-20T07:00:00.000Z', nextState: 'open' }],
];

for (const [name, now, expected] of cases) {
  test(name, () => {
    assert.deepEqual(check(sampleHours, now), expected);
  });
}

test('C-3: a schedule with no open time returns "no next change", quickly', () => {
  const started = Date.now();
  const empty = { timeZone: 'Europe/Zagreb', weekly: {} };
  assert.deepEqual(check(empty, '2026-01-14T10:00:00Z'), { open: false, next: null, nextState: null });
  const allClosed = { timeZone: 'Europe/Zagreb', weekly: { mon: [], tue: [] }, exceptions: [] };
  assert.deepEqual(check(allClosed, '2026-06-01T10:00:00Z'), { open: false, next: null, nextState: null });
  assert.ok(Date.now() - started < 1000, 'took ' + (Date.now() - started) + ' ms');
});

test('C-3: the look-ahead limit is 400 days', () => {
  assert.equal(OH.LOOKAHEAD_DAYS, 400);
  const longBreak = (to) => ({
    timeZone: 'Europe/Zagreb',
    weekly: { mon: [['08:00', '16:00']] },
    exceptions: [{ from: '2026-01-01', to, hours: [] }],
  });
  // Closed until 2026-12-31: the next Monday after is 2027-01-04, found.
  assert.deepEqual(check(longBreak('2026-12-31'), '2026-01-02T10:00:00Z'),
    { open: false, next: '2027-01-04T07:00:00.000Z', nextState: 'open' });
  // Closed until 2028-06-30: beyond 400 days, so plainly "no next change".
  assert.deepEqual(check(longBreak('2028-06-30'), '2026-01-02T10:00:00Z'),
    { open: false, next: null, nextState: null });
});

test('C-2: a single-date exception wins over a period that contains it', () => {
  const hours = {
    timeZone: 'Europe/Zagreb',
    weekly: { wed: [['08:00', '20:00']] },
    exceptions: [
      { date: '2026-08-12', hours: [['10:00', '12:00']] },
      { from: '2026-08-01', to: '2026-08-21', hours: [] },
    ],
  };
  assert.deepEqual(check(hours, '2026-08-12T09:00:00Z'),
    { open: true, next: '2026-08-12T10:00:00.000Z', nextState: 'closed' });
});

test('C-2: invalid hours are refused with a reason, not guessed', () => {
  const bad = [
    [{ weekly: {} }, /timeZone is missing/],
    [{ timeZone: 'Mars/Olympus', weekly: {} }, /unknown/],
    [{ timeZone: 'Europe/Zagreb', weekly: { monday: [] } }, /unknown day/],
    [{ timeZone: 'Europe/Zagreb', weekly: { mon: [['8:00', '12:00']] } }, /HH:MM/],
    [{ timeZone: 'Europe/Zagreb', weekly: { mon: [['08:00', '08:00']] } }, /same/],
    [{ timeZone: 'Europe/Zagreb', exceptions: [{ date: '2026-02-30', hours: [] }] }, /YYYY-MM-DD/],
    [{ timeZone: 'Europe/Zagreb', exceptions: [{ from: '2026-08-21', to: '2026-08-01', hours: [] }] }, /before/],
  ];
  for (const [hours, message] of bad) {
    assert.throws(() => OH.parseHours(hours), message);
  }
});
