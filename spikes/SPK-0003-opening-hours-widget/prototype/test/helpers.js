// Shared test helpers. The widget is a classic script; importing it in Node
// runs it once and leaves its pure functions on globalThis.OpeningHours.
import { readFileSync } from 'node:fs';
import '../src/opening-hours.js';

export const OH = globalThis.OpeningHours;

export const sampleHours = JSON.parse(
  readFileSync(new URL('../demo/sample-hours.json', import.meta.url), 'utf8'),
);

/** ISO string to ms. Expected instants are always written in UTC. */
export const at = (iso) => Date.parse(iso);

/** ms to ISO string, for readable assertion failures. */
export const iso = (ms) => (ms === null ? null : new Date(ms).toISOString());

/** Evaluates and returns a plain object with ISO instants. */
export function check(hours, nowIso) {
  const ev = OH.evaluate(hours, at(nowIso));
  return { open: ev.open, next: iso(ev.nextChange), nextState: ev.nextState };
}
