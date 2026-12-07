// Rendering helpers: one shared headless Chromium, PDF + PNG output.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { chromium } from 'playwright-core';
import { ROOT } from './brand.mjs';

export const OUT = path.resolve(ROOT, '../../public/md-comptroller/v2');
export const CACHE = path.join(ROOT, '.cache');

function findChromium() {
  if (process.env.CHROMIUM_PATH) return process.env.CHROMIUM_PATH;
  const base = path.join(os.homedir(), 'Library/Caches/ms-playwright');
  const cands = [];
  if (fs.existsSync(base)) {
    for (const d of fs.readdirSync(base).filter((d) => /^chromium-\d+$/.test(d)).sort().reverse()) {
      cands.push(path.join(base, d, 'chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing'));
      cands.push(path.join(base, d, 'chrome-mac/Chromium.app/Contents/MacOS/Chromium'));
      cands.push(path.join(base, d, 'chrome-linux/chrome'));
    }
  }
  const hit = cands.find((p) => fs.existsSync(p));
  if (!hit) throw new Error('No Playwright Chromium found. Set CHROMIUM_PATH or run `npx playwright install chromium`.');
  return hit;
}

let _browser = null;
export async function browser() {
  if (!_browser) _browser = await chromium.launch({ executablePath: findChromium(), args: ['--font-render-hinting=none', '--disable-lcd-text'] });
  return _browser;
}
export async function closeBrowser() { if (_browser) await _browser.close(); _browser = null; }

export function out(name) { return path.join(OUT, name); }
export function writeOut(name, data) { fs.mkdirSync(OUT, { recursive: true }); fs.writeFileSync(out(name), data); return out(name); }

async function pageFor(html, { width = 1200, height = 800, scale = 1, baseFile = null } = {}) {
  const b = await browser();
  const ctx = await b.newContext({ viewport: { width, height }, deviceScaleFactor: scale });
  const page = await ctx.newPage();
  if (baseFile) await page.goto('file://' + baseFile, { waitUntil: 'load' });
  else await page.setContent(html, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  return { page, ctx };
}

/** Render HTML to PDF. size: {width:'8.5in', height:'11in'} or 'fit' (one tall page at cssWidth). */
export async function htmlToPdf(html, file, { width = '8.5in', height = '11in', cssWidth = 816, fit = false, media = 'print', cssPage = false } = {}) {
  const { page, ctx } = await pageFor(html, { width: cssWidth, height: 1000 });
  await page.emulateMedia({ media });
  let opts = { path: out(file), printBackground: true, preferCSSPageSize: cssPage, width, height, margin: { top: 0, right: 0, bottom: 0, left: 0 } };
  if (cssPage) { delete opts.width; delete opts.height; delete opts.margin; }
  if (fit) {
    const h = await page.evaluate(() => Math.ceil(document.documentElement.scrollHeight));
    opts = { ...opts, width: cssWidth + 'px', height: h + 2 + 'px' };
  }
  await page.pdf(opts);
  await ctx.close();
  return out(file);
}

/** Screenshot HTML at an exact pixel size. */
export async function htmlToPng(html, file, { width, height, scale = 1, fullPage = false, dir = OUT } = {}) {
  const { page, ctx } = await pageFor(html, { width, height, scale });
  const p = path.join(dir, file);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  await page.screenshot({ path: p, fullPage, clip: fullPage ? undefined : { x: 0, y: 0, width, height }, animations: 'disabled' });
  await ctx.close();
  return p;
}

/** Screenshot an already-written file (keeps relative URLs working). */
export async function fileToPng(srcFile, pngPath, { width, height, scale = 1, fullPage = false, media = 'screen' } = {}) {
  const { page, ctx } = await pageFor(null, { width, height, scale, baseFile: srcFile });
  await page.emulateMedia({ media });
  fs.mkdirSync(path.dirname(pngPath), { recursive: true });
  await page.screenshot({ path: pngPath, fullPage, animations: 'disabled' });
  await ctx.close();
  return pngPath;
}

export function doc({ title, lang = 'en', css = '', body, head = '' }) {
  return `<!DOCTYPE html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>${title}</title>
${head}
<style>${css}</style>
</head>
<body>
${body}
</body>
</html>`;
}
