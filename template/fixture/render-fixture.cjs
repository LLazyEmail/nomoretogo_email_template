#!/usr/bin/env node
'use strict';
/**
 * Fixture check: render the No More To-Go newsletter from the published
 * nmtg-* packages and check the result. Run from template/:
 *
 *   node fixture/render-fixture.cjs [outFile]   (default: fixture/out/nomoretogo-email.html)
 *
 * Exit code 0: rendered, non-empty HTML, under Gmail's 102 KB clip limit.
 * Exit code 1: rendering threw or the output is unusable. The reason is printed.
 */
const fs = require('node:fs');
const path = require('node:path');

const GMAIL_CLIP_BYTES = 102 * 1024;
const outFile = path.resolve(process.argv[2] || path.join(__dirname, 'out', 'nomoretogo-email.html'));

function fail(message, error) {
  console.error(`FIXTURE FAILED: ${message}`);
  if (error) console.error(error && error.stack ? error.stack.split('\n').slice(0, 6).join('\n') : String(error));
  process.exit(1);
}

let display;
try {
  display = require('nmtg-template-display');
} catch (error) {
  fail('could not load nmtg-template-display (this builds the whole template at import time)', error);
}

const html = display.MainHTMLTemplate;
if (typeof html !== 'string' || html.trim() === '') {
  fail(`MainHTMLTemplate is ${typeof html}, expected a non-empty HTML string`);
}

const bytes = Buffer.byteLength(html, 'utf8');
fs.mkdirSync(path.dirname(outFile), { recursive: true });
fs.writeFileSync(outFile, html);
console.log(`rendered ${bytes} bytes -> ${outFile}`);
if (bytes > GMAIL_CLIP_BYTES) fail(`${bytes} bytes is over the Gmail 102 KB clip limit`);
