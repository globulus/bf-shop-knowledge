/*
 * <opening-hours> widget — SPK-0003 prototype (effort: poc).
 *
 * One classic script, no dependencies, no network. Paste it inline in a
 * page together with an <opening-hours> element holding the hours as JSON.
 * It is one file (not ES modules) so it can be pasted without a build step.
 *
 * FAKED: the widget trusts the visitor's device clock. A wrong clock gives a
 * wrong answer and nothing shows it.
 *
 * Sections: zone helpers, hours format and evaluator, text, custom element.
 * The pure parts are exposed as globalThis.OpeningHours for tests.
 */
(function () {
  'use strict';

  const MINUTE = 60000;
  const DAY = 86400000;
  const LOOKAHEAD_DAYS = 400;
  const MAX_TIMEOUT = 2147483647;

  // ---- Zone helpers -------------------------------------------------------

  const partsFormatters = {};

  function partsFormatter(timeZone) {
    if (!partsFormatters[timeZone]) {
      partsFormatters[timeZone] = new Intl.DateTimeFormat('en-US', {
        timeZone,
        hourCycle: 'h23',
        year: 'numeric',
        month: 'numeric',
        day: 'numeric',
        hour: 'numeric',
        minute: 'numeric',
        second: 'numeric',
      });
    }
    return partsFormatters[timeZone];
  }

  /** Wall-clock parts of an instant (ms since epoch) in a named zone. */
  function partsInZone(instant, timeZone) {
    const p = {};
    for (const part of partsFormatter(timeZone).formatToParts(new Date(instant))) {
      if (part.type !== 'literal') p[part.type] = Number(part.value);
    }
    return {
      year: p.year,
      month: p.month,
      day: p.day,
      hour: p.hour % 24,
      minute: p.minute,
      second: p.second,
    };
  }

  /** The wall clock of an instant in a zone, as if it were UTC ms. */
  function wallOf(instant, timeZone) {
    const p = partsInZone(instant, timeZone);
    return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
  }

  function offsetAt(instant, timeZone) {
    const whole = Math.floor(instant / 1000) * 1000;
    return wallOf(whole, timeZone) - whole;
  }

  /** Earliest instant showing exactly this wall clock, or null in a gap. */
  function exactInstant(wall, timeZone) {
    let best = null;
    for (const probe of [wall - DAY, wall + DAY]) {
      const t = wall - offsetAt(probe, timeZone);
      if (wallOf(t, timeZone) === wall && (best === null || t < best)) best = t;
    }
    return best;
  }

  /**
   * The instant of a local wall-clock time (given as UTC ms of the wall
   * clock) in a zone. A time that happens twice: the earlier. A time that
   * doesn't exist: moved forward to the first valid minute.
   */
  function localToInstant(wall, timeZone) {
    const exact = exactInstant(wall, timeZone);
    if (exact !== null) return exact;
    for (let m = 1; m <= 24 * 60; m++) {
      const t = exactInstant(wall + m * MINUTE, timeZone);
      if (t !== null) return t;
    }
    throw new Error('No valid local time near ' + new Date(wall).toISOString());
  }

  /** Local calendar day number (days since 1970-01-01) of an instant. */
  function localDayNumber(instant, timeZone) {
    return Math.floor(wallOf(instant, timeZone) / DAY);
  }

  function dayNumberToIso(dayNumber) {
    return new Date(dayNumber * DAY).toISOString().slice(0, 10);
  }

  // ---- Hours format and evaluator ----------------------------------------

  const WEEKDAYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
  const TIME = /^([01]\d|2[0-3]):([0-5]\d)$/;
  const DATE = /^\d{4}-\d{2}-\d{2}$/;

  function parseTime(value, where) {
    const m = typeof value === 'string' && TIME.exec(value);
    if (!m) throw new Error(where + ': time "' + value + '" is not HH:MM');
    return Number(m[1]) * 60 + Number(m[2]);
  }

  function parseDate(value, where) {
    if (typeof value !== 'string' || !DATE.test(value) ||
        dayNumberToIsoSafe(value) !== value) {
      throw new Error(where + ': date "' + value + '" is not YYYY-MM-DD');
    }
    return value;
  }

  function dayNumberToIsoSafe(iso) {
    const t = Date.parse(iso + 'T00:00:00Z');
    return Number.isNaN(t) ? null : dayNumberToIso(t / DAY);
  }

  function parseRanges(list, where) {
    if (!Array.isArray(list)) throw new Error(where + ': hours must be a list');
    return list.map((range, i) => {
      if (!Array.isArray(range) || range.length !== 2) {
        throw new Error(where + '[' + i + ']: a range is ["HH:MM", "HH:MM"]');
      }
      const start = parseTime(range[0], where);
      const end = parseTime(range[1], where);
      if (start === end) {
        throw new Error(where + '[' + i + ']: start and end are the same');
      }
      return [start, end];
    }).sort((a, b) => a[0] - b[0]);
  }

  /** Checks and normalizes the hours JSON. Throws on anything invalid. */
  function parseHours(input) {
    if (input && input.parsed === true) return input;
    if (!input || typeof input !== 'object') throw new Error('hours must be an object');
    const timeZone = input.timeZone;
    if (typeof timeZone !== 'string') throw new Error('timeZone is missing');
    try {
      new Intl.DateTimeFormat('en', { timeZone });
    } catch (e) {
      throw new Error('timeZone "' + timeZone + '" is unknown');
    }
    const weekly = {};
    const inWeekly = input.weekly || {};
    for (const key of Object.keys(inWeekly)) {
      if (!WEEKDAYS.includes(key)) throw new Error('weekly: unknown day "' + key + '"');
    }
    for (const day of WEEKDAYS) {
      weekly[day] = parseRanges(inWeekly[day] || [], 'weekly.' + day);
    }
    const dates = {};
    const periods = [];
    (input.exceptions || []).forEach((ex, i) => {
      const where = 'exceptions[' + i + ']';
      const hours = parseRanges(ex && ex.hours, where);
      if (ex.date !== undefined) {
        dates[parseDate(ex.date, where)] = hours;
      } else {
        const from = parseDate(ex.from, where);
        const to = parseDate(ex.to, where);
        if (to < from) throw new Error(where + ': "to" is before "from"');
        periods.push({ from, to, hours });
      }
    });
    return { parsed: true, timeZone, weekly, dates, periods };
  }

  /** Ranges for one local date: a single-date exception, then a period, then the week. */
  function rangesOn(hours, dayNumber) {
    const iso = dayNumberToIso(dayNumber);
    if (hours.dates[iso]) return hours.dates[iso];
    for (let i = hours.periods.length - 1; i >= 0; i--) {
      const p = hours.periods[i];
      if (p.from <= iso && iso <= p.to) return p.hours;
    }
    return hours.weekly[WEEKDAYS[new Date(dayNumber * DAY).getUTCDay()]];
  }

  /** Open intervals [start, end) as instants for one local date. */
  function intervalsOn(hours, dayNumber) {
    const base = dayNumber * DAY;
    const out = [];
    for (const [s, e] of rangesOn(hours, dayNumber)) {
      const start = localToInstant(base + s * MINUTE, hours.timeZone);
      // An end earlier than its start is on the next day.
      const end = localToInstant(base + (e > s ? e : e + 1440) * MINUTE, hours.timeZone);
      if (end > start) out.push([start, end]);
    }
    return out;
  }

  /**
   * Whether the place is open at `now` (ms since epoch), and the next
   * instant that changes it. nextChange is null when nothing changes within
   * the look-ahead limit.
   */
  function evaluate(input, now) {
    const hours = parseHours(input);
    const today = localDayNumber(now, hours.timeZone);
    let block = null;
    const settle = () => {
      if (block[0] <= now && now < block[1]) {
        return { open: true, nextChange: block[1], nextState: 'closed' };
      }
      if (now < block[0]) {
        return { open: false, nextChange: block[0], nextState: 'open' };
      }
      return null;
    };
    // Start a day back: yesterday's range may run past midnight.
    for (let d = -1; d <= LOOKAHEAD_DAYS; d++) {
      for (const [start, end] of intervalsOn(hours, today + d)) {
        if (block && start <= block[1]) {
          block[1] = Math.max(block[1], end);
          continue;
        }
        if (block) {
          const result = settle();
          if (result) return result;
        }
        block = [start, end];
      }
    }
    if (block) {
      const result = settle();
      if (result) return result;
    }
    return { open: false, nextChange: null, nextState: null };
  }

  // ---- Text --------------------------------------------------------------

  const LABELS = {
    en: {
      open: 'Open',
      closed: 'Closed',
      unavailable: 'Hours unavailable',
      closesToday: (t) => 'Closes at ' + t,
      opensToday: (t) => 'Opens at ' + t,
      closesDay: (d, t) => 'Closes ' + d + ' at ' + t,
      opensDay: (d, t) => 'Opens ' + d + ' at ' + t,
      closesDate: (d, t) => 'Closes on ' + d + ' at ' + t,
      opensDate: (d, t) => 'Opens on ' + d + ' at ' + t,
    },
    hr: {
      open: 'Otvoreno',
      closed: 'Zatvoreno',
      unavailable: 'Radno vrijeme nije dostupno',
      closesToday: (t) => 'Zatvara u ' + t,
      opensToday: (t) => 'Otvara u ' + t,
      // Intl gives the day in the nominative, so no "u" + accusative here.
      closesDay: (d, t) => 'Zatvara: ' + d + ', ' + t,
      opensDay: (d, t) => 'Otvara: ' + d + ', ' + t,
      closesDate: (d, t) => 'Zatvara: ' + d + ', ' + t,
      opensDate: (d, t) => 'Otvara: ' + d + ', ' + t,
    },
  };

  function supportedLang(lang) {
    const base = String(lang || '').toLowerCase().split('-')[0];
    return LABELS[base] ? base : 'en';
  }

  function labels(lang) {
    return LABELS[supportedLang(lang)];
  }

  /**
   * The words shown for an evaluation, in the place's own time zone.
   * options: { lang, hourCycle: 'h23' | 'h12', timeZone, now }
   */
  function describe(ev, options) {
    const lang = supportedLang(options.lang);
    const L = LABELS[lang];
    const status = ev.open ? L.open : L.closed;
    if (ev.nextChange === null) return { status, detail: '' };
    const timeZone = options.timeZone;
    const h12 = options.hourCycle === 'h12';
    const time = new Intl.DateTimeFormat(lang, {
      timeZone,
      hour: h12 ? 'numeric' : '2-digit',
      minute: '2-digit',
      hourCycle: h12 ? 'h12' : 'h23',
    }).format(new Date(ev.nextChange));
    const days = localDayNumber(ev.nextChange, timeZone) -
      localDayNumber(options.now, timeZone);
    const closes = ev.nextState === 'closed';
    let detail;
    if (days <= 0) {
      detail = (closes ? L.closesToday : L.opensToday)(time);
    } else if (days < 7) {
      const day = new Intl.DateTimeFormat(lang, { timeZone, weekday: 'long' })
        .format(new Date(ev.nextChange));
      detail = (closes ? L.closesDay : L.opensDay)(day, time);
    } else {
      const date = new Intl.DateTimeFormat(lang, { timeZone, day: 'numeric', month: 'long' })
        .format(new Date(ev.nextChange));
      detail = (closes ? L.closesDate : L.opensDate)(date, time);
    }
    return { status, detail };
  }

  const api = {
    partsInZone,
    localToInstant,
    parseHours,
    evaluate,
    describe,
    labels,
    LOOKAHEAD_DAYS,
  };
  globalThis.OpeningHours = globalThis.OpeningHours || api;

  // ---- Custom element ----------------------------------------------------

  if (typeof HTMLElement === 'undefined' || typeof customElements === 'undefined' ||
      customElements.get('opening-hours')) {
    return;
  }

  const STYLE =
    ':host{display:inline-block;font:inherit;color:inherit}' +
    ':host([hidden]){display:none}' +
    '.wrap,.status,.detail{display:inline;visibility:visible}' +
    '.status{font-weight:bold}' +
    '.status::before{content:"";display:inline-block;width:.6em;height:.6em;' +
    'border-radius:50%;margin-right:.35em;background:#9e9e9e}' +
    '.status.is-open::before{background:#2e7d32}' +
    '.status.is-closed::before{background:#c62828}' +
    '.detail:not(:empty)::before{content:" \\00b7  "}';

  class OpeningHoursElement extends HTMLElement {
    constructor() {
      super();
      /** Test hook only: a function returning "now" in ms. */
      this.now = null;
      this._hours = null;
      this._timer = null;
      this._listening = false;
      this._waiting = false;
      this._onVisibility = () => {
        if (document.visibilityState === 'visible') this.refresh();
      };
    }

    connectedCallback() {
      if (!this.shadowRoot) {
        const root = this.attachShadow({ mode: 'open' });
        root.innerHTML = '<style>' + STYLE + '</style>' +
          '<span class="wrap" role="status">' +
          '<span class="status"></span><span class="detail"></span></span>';
      }
      // Pasted with the script before the element: wait for the JSON child.
      if (!this._jsonChild() && document.readyState === 'loading') {
        if (!this._waiting) {
          this._waiting = true;
          document.addEventListener('DOMContentLoaded', () => {
            this._waiting = false;
            if (this.isConnected) this.connectedCallback();
          }, { once: true });
        }
        return;
      }
      if (!this._listening) {
        document.addEventListener('visibilitychange', this._onVisibility);
        this._listening = true;
      }
      this._load();
      this.refresh();
    }

    disconnectedCallback() {
      clearTimeout(this._timer);
      this._timer = null;
      document.removeEventListener('visibilitychange', this._onVisibility);
      this._listening = false;
    }

    _jsonChild() {
      return this.querySelector('script[type="application/json"]');
    }

    _lang() {
      const withLang = this.closest('[lang]');
      return supportedLang(withLang ? withLang.getAttribute('lang') : 'en');
    }

    _load() {
      this._hours = null;
      try {
        const child = this._jsonChild();
        if (!child) throw new Error('no <script type="application/json"> child');
        this._hours = parseHours(JSON.parse(child.textContent));
      } catch (e) {
        console.error('opening-hours: hours unavailable: ' + e.message);
      }
    }

    _clock() {
      return typeof this.now === 'function' ? this.now() : Date.now();
    }

    /** Re-evaluates, re-renders and schedules the next refresh. */
    refresh() {
      clearTimeout(this._timer);
      this._timer = null;
      const root = this.shadowRoot;
      if (!root || this._waiting) return;
      const statusEl = root.querySelector('.status');
      const detailEl = root.querySelector('.detail');
      if (!this._hours) {
        statusEl.className = 'status';
        statusEl.textContent = labels(this._lang()).unavailable;
        detailEl.textContent = '';
        return;
      }
      const now = this._clock();
      const ev = evaluate(this._hours, now);
      const text = describe(ev, {
        lang: this._lang(),
        hourCycle: this.getAttribute('hour-cycle') === 'h12' ? 'h12' : 'h23',
        timeZone: this._hours.timeZone,
        now,
      });
      statusEl.className = 'status ' + (ev.open ? 'is-open' : 'is-closed');
      statusEl.textContent = text.status;
      detailEl.textContent = text.detail;
      const delay = ev.nextChange === null ? DAY : ev.nextChange - now;
      this._timer = setTimeout(() => this.refresh(), Math.min(Math.max(delay, 0), MAX_TIMEOUT));
    }
  }

  customElements.define('opening-hours', OpeningHoursElement);
})();
