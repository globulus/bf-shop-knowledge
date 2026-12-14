// THROWAWAY smoke check for SPK-0005 (not a test suite, not product code).
// 1. Starts the Vite dev server, fetches the page and the entry module, stops it.
// 2. Loads the production bundle (run `npm run build` first) into jsdom,
//    drives the calculator like a user, and prints what it shows,
//    plus every fetch / XHR / storage use and console error.
// Usage: node scripts/smoke.mjs
import { readFileSync, readdirSync } from "node:fs";
import { createServer } from "vite";
import { JSDOM } from "jsdom";

// --- 1. dev server serves the page -----------------------------------------
const server = await createServer({ server: { port: 5199, strictPort: true }, logLevel: "silent" });
await server.listen();
const base = "http://localhost:5199";
const page = await fetch(`${base}/`);
const html = await page.text();
const entry = await fetch(`${base}/src/main.tsx`);
console.log(`dev server: GET / -> ${page.status}, has #root: ${html.includes('id="root"')}`);
console.log(`dev server: GET /src/main.tsx -> ${entry.status}`);
await server.close();

// --- 2. production bundle in jsdom -----------------------------------------
const dom = new JSDOM(readFileSync("dist/index.html", "utf8"), { url: "http://localhost/" });
const { window } = dom;
const network = [];
const consoleErrors = [];
window.fetch = (...args) => { network.push(`fetch ${args[0]}`); return Promise.reject(new Error("blocked")); };
const RealXHR = window.XMLHttpRequest;
window.XMLHttpRequest = class extends RealXHR {
  open(method, url, ...rest) { network.push(`xhr ${method} ${url}`); return super.open(method, url, ...rest); }
};
for (const store of ["localStorage", "sessionStorage"]) {
  const s = window[store];
  for (const fn of ["setItem", "getItem"]) {
    const orig = s[fn].bind(s);
    s[fn] = (...a) => { network.push(`${store}.${fn}`); return orig(...a); };
  }
}
for (const key of ["window", "document", "navigator", "HTMLElement", "Node", "Event", "InputEvent", "MouseEvent", "MutationObserver", "fetch", "XMLHttpRequest"]) {
  Object.defineProperty(globalThis, key, { value: window[key], configurable: true, writable: true });
}
globalThis.IS_REACT_ACT_ENVIRONMENT = false;
const origError = console.error;
console.error = (...a) => { consoleErrors.push(a.join(" ")); };

const asset = readdirSync("dist/assets").find((f) => f.endsWith(".js"));
await import(new URL(`../dist/assets/${asset}`, import.meta.url).href);
const tick = () => new Promise((r) => setTimeout(r, 20));
await tick();

const doc = window.document;
const input = () => doc.querySelector('input[type="text"]');
const label = () => doc.querySelector(`label[for="${input().id}"]`).textContent;
const result = () => doc.querySelector('[data-testid="brew-result"]').innerText ?? doc.querySelector('[data-testid="brew-result"]').textContent;
const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
async function pick(name) {
  const radio = [...doc.querySelectorAll('input[type="radio"]')].find((r) => r.parentElement.textContent.trim() === name);
  radio.click();
  await tick();
}
async function type(text) {
  setter.call(input(), text);
  input().dispatchEvent(new window.Event("input", { bubbles: true }));
  await tick();
}

const rows = [];
async function check(method, text) {
  await pick(method);
  await type(text);
  rows.push({ method, input: text, label: label(), shown: result().replace(/\s+/g, " ").trim() });
}

for (const t of ["250", "400"]) await check("Pour-over", t);
for (const t of ["500", "350"]) await check("French press", t);
for (const t of ["1", "2", "4"]) await check("Espresso", t);
for (const t of ["0", "-5", "abc", "", "5000", "250.5", "two hundred ml", "1e3"]) await check("Pour-over", t);
for (const t of ["0", "5", "1.5", "250"]) await check("Espresso", t);

console.error = origError;
console.log(JSON.stringify({ rows, network, consoleErrors }, null, 2));
window.close();
