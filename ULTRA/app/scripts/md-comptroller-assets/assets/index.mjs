// Package index (index.html) + manifest.json, plus BRAND-NOTES.md copied in.
import fs from 'node:fs';
import path from 'node:path';
import { C, baseCss, wordmark, draftBadge, ROOT } from '../lib/brand.mjs';
import { OUT, writeOut } from '../lib/render.mjs';
import { ASSETS } from './thumbs.mjs';

export const FILES = [
  [1, '01_web-article_EN.html', 'en'], [1, '01_web-article_ES.html', 'es'], [1, '01_web-article_EN.pdf', 'en'], [1, '01_web-article_ES.pdf', 'es'],
  [2, '02_video_60s_EN.mp4', 'en'], [2, '02_video_60s_EN_1080x1350.mp4', 'en'], [2, '02_video_60s_EN.srt', 'en'], [2, '02_video_60s_ES.srt', 'es'], [2, '02_video_60s_EN.vtt', 'en'], [2, '02_video_60s_ES.vtt', 'es'],
  [3, '03_social_linkedin_1200x627.png', 'en'], [3, '03_social_facebook_1200x630.png', 'en'], [3, '03_social_instagram_1080x1350_1.png', 'en'], [3, '03_social_instagram_1080x1350_2.png', 'en'], [3, '03_social_instagram_1080x1350_3.png', 'en'], [3, '03_social_x_1600x900.png', 'en'], [3, '03_social_copy_EN-ES.docx', 'en+es'],
  [4, '04_email_individuals_EN.html', 'en'], [4, '04_email_individuals_ES.html', 'es'], [4, '04_email_business_EN.html', 'en'], [4, '04_email_business_ES.html', 'es'],
  [4, '04_email_individuals_EN.pdf', 'en'], [4, '04_email_individuals_ES.pdf', 'es'], [4, '04_email_business_EN.pdf', 'en'], [4, '04_email_business_ES.pdf', 'es'],
  [5, '05_mailer_6x11_EN.pdf', 'en'], [5, '05_mailer_6x11_ES.pdf', 'es'], [5, '05_mailer_front_EN.png', 'en'], [5, '05_mailer_back_EN.png', 'en'],
  [6, '06_preparer-bulletin_EN.pdf', 'en'], [6, '06_preparer-bulletin_EN.html', 'en'],
  [7, '07_legislator-onepager_EN.pdf', 'en'], [7, '07_legislator-onepager_EN.html', 'en'], [7, '07_legislator-onepager_EN_draft-flagged.pdf', 'en'], [7, '07_legislator-onepager_EN_draft-flagged.html', 'en'],
  ...[1, 2, 3, 4, 5, 6, 7].map((n) => [n, `thumb_0${n}.png`, 'en']),
];
const SLUG = { 1: 'web-article', 2: 'video', 3: 'social', 4: 'email', 5: 'mailer', 6: 'preparer-bulletin', 7: 'legislator-onepager' };
const fmtOf = (f) => path.extname(f).slice(1);
const size = (b) => (b > 1048576 ? (b / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(b / 1024)) + ' KB');
const LABEL = (f) => {
  if (f.startsWith('thumb_')) return 'Thumbnail';
  if (f.includes('draft-flagged')) return 'Pre-rewrite draft (flagged)';
  if (f.includes('1080x1350.mp4')) return '4:5 cut, captions burned in';
  if (f.endsWith('.mp4')) return '16:9 cut';
  if (/\.(srt|vtt)$/.test(f)) return 'Captions';
  if (f.includes('_copy_')) return 'Post copy, alt text';
  if (f.includes('front') || f.includes('back')) return 'Preview, trimmed';
  if (f.includes('mailer_6x11')) return 'Print PDF, bleed + marks';
  if (f.includes('individuals')) return 'Individuals';
  if (f.includes('business')) return 'Business';
  const m = f.match(/social_(\w+?)_(\d+x\d+)(?:_(\d))?/);
  if (m) return `${m[1][0].toUpperCase() + m[1].slice(1)}${m[3] ? ' ' + m[3] : ''}`;
  return '';
};

export async function buildIndex() {
  fs.copyFileSync(path.join(ROOT, 'BRAND-NOTES.md'), path.join(OUT, 'BRAND-NOTES.md'));
  const manifest = [];
  for (const [n, file, lang] of [...FILES, [0, 'BRAND-NOTES.md', 'en']]) {
    const p = path.join(OUT, file);
    if (!fs.existsSync(p)) { console.warn('  MISSING', file); continue; }
    manifest.push({ asset: n ? `${n} ${SLUG[n]}` : 'package', file, format: fmtOf(file), lang, size: fs.statSync(p).size });
  }
  writeOut('manifest.json', JSON.stringify({ package: 'Maryland Tax Connect comms package v2 (illustrative draft)', files: manifest }, null, 2));

  const cards = ASSETS.map((a) => {
    const fs_ = manifest.filter((m) => m.asset.startsWith(a.n + ' ') && !m.file.startsWith('thumb_'));
    return `<article class="card">
      <a href="thumb_0${a.n}.png" class="thumb"><img src="thumb_0${a.n}.png" alt="Thumbnail of asset ${a.n}, ${a.name}" loading="lazy" width="1600" height="900"></a>
      <div class="body"><div class="n">${String(a.n).padStart(2, '0')}</div><div><h2>${a.name}</h2><p class="aud">For ${a.aud.toLowerCase().replace('families, business', 'families, business')}</p></div></div>
      <ul>${fs_.map((m) => `<li><a href="${m.file}">${m.file}</a><span>${LABEL(m.file)}${LABEL(m.file) ? ' · ' : ''}${m.format.toUpperCase()} · ${size(m.size)}</span></li>`).join('')}</ul>
    </article>`;
  }).join('');
  const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex">
<title>Maryland Tax Connect comms package (illustrative draft)</title><style>${baseCss()}
body{background:${C.panel};font-size:16px;line-height:1.5}
header{background:${C.ink};color:#fff;border-bottom:6px solid ${C.red}}
header .in,main{max-width:1240px;margin:0 auto;padding:28px 24px}
header h1{font-size:38px;line-height:1.1;margin:18px 0 8px;letter-spacing:-.02em}
header p{margin:0;color:#D5DAE2;max-width:760px}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(360px,1fr));gap:22px}
.card{background:#fff;border-radius:16px;overflow:hidden;box-shadow:0 6px 20px rgba(28,37,51,.08);display:flex;flex-direction:column}
.thumb img{display:block;width:100%;height:auto;border-bottom:1px solid ${C.line}}
.body{display:flex;gap:14px;padding:16px 18px 6px;align-items:flex-start}
.n{font-weight:900;font-size:34px;color:${C.red};line-height:1}
h2{font-size:21px;margin:0}
.aud{margin:2px 0 0;color:${C.inkSoft};font-size:14px}
ul{list-style:none;margin:0;padding:6px 18px 18px;display:grid;gap:6px}
li{display:flex;flex-direction:column;border-top:1px solid ${C.panel2};padding-top:6px}
li a{font-weight:700;color:${C.redDark};overflow-wrap:anywhere;font-size:14.5px}
li span{font-size:13px;color:${C.inkSoft}}
.notes{margin-top:26px;background:#fff;border-radius:16px;padding:18px 22px;font-size:15px}
footer{max-width:1240px;margin:0 auto;padding:0 24px 40px;color:${C.inkSoft};font-size:14px}
@media (max-width:420px){.grid{grid-template-columns:1fr}header h1{font-size:30px}}
</style></head><body>
<header><div class="in">${wordmark({ size: 20, onDark: true })}<h1>Maryland Tax Connect: communications package</h1><p>Seven pieces for four audiences, built from one sourced record. Every file is an illustrative draft for review. Nothing here has been published or sent.</p><div style="margin-top:14px">${draftBadge({ size: 12, onDark: true })}</div></div></header>
<main><div class="grid">${cards}</div>
<div class="notes"><b>Package files:</b> <a href="BRAND-NOTES.md">BRAND-NOTES.md</a> (brand decisions, guidance followed, gaps) · <a href="manifest.json">manifest.json</a> (every file with format, language, size).</div></main>
<footer>Public facts are cited in each piece. Business account figure (164,318) is illustrative, from the program record. No officeholder is named. · Comptroller of Maryland · 80 Calvert Street, Annapolis, MD 21401</footer>
</body></html>`;
  writeOut('index.html', html);
}
