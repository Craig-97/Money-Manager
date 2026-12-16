/*
 * Preloaded into the API process (NODE_OPTIONS=--require) so the test can move the API's clock the
 * way it moves the browser's. `Date.now()` and `new Date()` with no arguments add the number of
 * milliseconds in the file named by E2E_CLOCK_FILE, read again as it changes; no file or an empty
 * one means no shift. Dates built from arguments are left alone.
 */
const fs = require('node:fs');

const file = process.env.E2E_CLOCK_FILE;
const RealDate = Date;
let offset = 0;
let readAt = 0;

const shift = () => {
  const now = RealDate.now();
  if (file && now - readAt > 50) {
    readAt = now;
    try {
      offset = Number(fs.readFileSync(file, 'utf8')) || 0;
    } catch {
      offset = 0;
    }
  }
  return offset;
};

globalThis.Date = new Proxy(RealDate, {
  construct: (target, args, newTarget) =>
    Reflect.construct(target, args.length ? args : [target.now() + shift()], newTarget),
  get: (target, property, receiver) =>
    property === 'now' ? () => target.now() + shift() : Reflect.get(target, property, receiver)
});
