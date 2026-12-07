// Automated checks for the package. Prints a report; exits non-zero on failure.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import jsQR from 'jsqr';
import { PNG } from 'pngjs';
import { OUT, CACHE, browser } from './lib/render.mjs';
import { HUB_URL } from './lib/brand.mjs';
import { FILES } from './assets/index.mjs';
import { WEB } from './lib/copy.mjs';
import { wordCount } from './assets/web.mjs';

const P = (f) => path.join(OUT, f);
let fails = 0;
const ok = (cond, msg) => { console.log(`  ${cond ? 'PASS' : 'FAIL'}  ${msg}`); if (!cond) fails++; };
const sh = (cmd, args) => execFileSync(cmd, args, { encoding: 'utf8' });

function pngSize(f) { const b = fs.readFileSync(P(f)); return [b.readUInt32BE(16), b.readUInt32BE(20)]; }
function pdfInfo(f) {
  const s = sh('pdfinfo', ['-box', P(f)]);
  const pages = +s.match(/Pages:\s+(\d+)/)[1];
  const [w, h] = s.match(/Page size:\s+([\d.]+) x ([\d.]+)/).slice(1).map(Number);
  const trim = s.match(/TrimBox:\s+([\d.\s]+)\n/)[1].trim().split(/\s+/).map(Number);
  return { pages, w, h, trim };
}
function decodeQR(pdf, page) {
  fs.mkdirSync(CACHE, { recursive: true });
  const base = path.join(CACHE, 'qr_' + path.basename(pdf, '.pdf'));
  execFileSync('pdftoppm', ['-r', '300', '-f', String(page), '-l', String(page), '-png', '-singlefile', P(pdf), base]);
  const png = PNG.sync.read(fs.readFileSync(base + '.png'));
  return jsQR(new Uint8ClampedArray(png.data), png.width, png.height)?.data;
}

export async function verify() {
  console.log('\nFiles');
  for (const [, f] of FILES) ok(fs.existsSync(P(f)) && fs.statSync(P(f)).size > 0, f);
  for (const f of ['index.html', 'manifest.json', 'BRAND-NOTES.md']) ok(fs.existsSync(P(f)), f);

  console.log('\nPNG sizes');
  const sizes = { '03_social_linkedin_1200x627.png': [1200, 627], '03_social_facebook_1200x630.png': [1200, 630], '03_social_x_1600x900.png': [1600, 900], '05_mailer_front_EN.png': [2200, 1200], '05_mailer_back_EN.png': [2200, 1200] };
  for (const i of [1, 2, 3]) sizes[`03_social_instagram_1080x1350_${i}.png`] = [1080, 1350];
  for (const i of [1, 2, 3, 4, 5, 6, 7]) sizes[`thumb_0${i}.png`] = [1600, 900];
  for (const [f, [w, h]] of Object.entries(sizes)) { const [a, b] = pngSize(f); ok(a === w && b === h, `${f} ${a}x${b}`); }

  console.log('\nPDF pages and sizes');
  const letter = (i) => Math.abs(i.w - 612) < 1 && Math.abs(i.h - 792) < 1;
  for (const f of ['06_preparer-bulletin_EN.pdf']) { const i = pdfInfo(f); ok(i.pages === 2 && letter(i), `${f}: ${i.pages} pages, ${i.w}x${i.h} pt`); }
  for (const f of ['07_legislator-onepager_EN.pdf', '07_legislator-onepager_EN_draft-flagged.pdf']) { const i = pdfInfo(f); ok(i.pages === 1 && letter(i), `${f}: ${i.pages} page, ${i.w}x${i.h} pt`); }
  for (const f of ['05_mailer_6x11_EN.pdf', '05_mailer_6x11_ES.pdf']) {
    const i = pdfInfo(f);
    ok(i.pages === 2 && i.w === 810 && i.h === 450, `${f}: ${i.pages} pages, ${i.w / 72} x ${i.h / 72} in (trim + bleed)`);
    ok(i.trim.join(',') === '9,9,801,441', `${f}: TrimBox 11 x 6 in at 0.125 in bleed`);
  }
  for (const f of ['01_web-article_EN.pdf', '01_web-article_ES.pdf']) { const i = pdfInfo(f); ok(letter(i), `${f}: ${i.pages} Letter pages`); }
  for (const f of ['04_email_individuals_EN.pdf', '04_email_individuals_ES.pdf', '04_email_business_EN.pdf', '04_email_business_ES.pdf']) { const i = pdfInfo(f); ok(i.pages === 1, `${f}: single continuous page ${i.w}x${Math.round(i.h)} pt`); }

  console.log('\nQR codes');
  for (const [f, pg] of [['05_mailer_6x11_EN.pdf', 2], ['05_mailer_6x11_ES.pdf', 2], ['07_legislator-onepager_EN.pdf', 1]]) {
    const d = decodeQR(f, pg); ok(d === HUB_URL, `${f} p${pg} decodes to ${d}`);
  }

  console.log('\nVideo');
  for (const [f, w, h] of [['02_video_60s_EN.mp4', 1920, 1080], ['02_video_60s_EN_1080x1350.mp4', 1080, 1350]]) {
    const j = JSON.parse(sh('ffprobe', ['-v', 'error', '-show_streams', '-show_format', '-of', 'json', P(f)]));
    const v = j.streams.find((s) => s.codec_type === 'video'), a = j.streams.find((s) => s.codec_type === 'audio');
    const dur = +j.format.duration;
    ok(v.codec_name === 'h264' && v.pix_fmt === 'yuv420p' && v.width === w && v.height === h && v.r_frame_rate === '30/1', `${f}: h264 yuv420p ${v.width}x${v.height} ${v.r_frame_rate}`);
    ok(+v.nb_frames === 1800 && Math.abs(dur - 60) < 0.05, `${f}: ${v.nb_frames} frames, ${dur.toFixed(3)} s`);
    ok(a && a.codec_name === 'aac', `${f}: audio ${a?.codec_name}`);
    const lufs = spawnSync('ffmpeg', ['-hide_banner', '-i', P(f), '-af', 'ebur128', '-f', 'null', '-'], { encoding: 'utf8' }).stderr.match(/I:\s+(-?[\d.]+) LUFS\s*$/m);
    ok(lufs && +lufs[1] > -24, `${f}: audible soundtrack, ${lufs ? lufs[1] : '?'} LUFS integrated`);
    execFileSync('ffmpeg', ['-v', 'error', '-i', P(f), '-f', 'null', '-']); ok(true, `${f}: decodes end to end`);
  }
  for (const f of ['02_video_60s_EN.srt', '02_video_60s_ES.srt', '02_video_60s_EN.vtt', '02_video_60s_ES.vtt']) {
    const s = fs.readFileSync(P(f), 'utf8'); const n = (s.match(/-->/g) || []).length; ok(n === 12, `${f}: ${n} cues`);
  }

  console.log('\nResponsive HTML (no horizontal scroll)');
  const b = await browser();
  const htmls = FILES.map(([, f]) => f).filter((f) => f.endsWith('.html')).concat('index.html');
  for (const f of htmls) {
    const res = [];
    for (const w of [375, 1000, 1440]) {
      const ctx = await b.newContext({ viewport: { width: w, height: 900 } });
      const pg = await ctx.newPage(); await pg.goto('file://' + P(f)); await pg.evaluate(() => document.fonts.ready);
      const sw = await pg.evaluate(() => document.documentElement.scrollWidth);
      res.push(sw <= w ? `${w}ok` : `${w}:${sw}`); await ctx.close();
    }
    ok(res.every((r) => r.endsWith('ok')), `${f} ${res.join(' ')}`);
  }

  console.log('\nContent rules');
  const texts = [];
  for (const [, f] of FILES) {
    const p = P(f);
    if (/\.(html|srt|vtt)$/.test(f)) texts.push([f, fs.readFileSync(p, 'utf8')]);
    else if (f.endsWith('.pdf')) texts.push([f, sh('pdftotext', [p, '-'])]);
    else if (f.endsWith('.docx')) texts.push([f, sh('unzip', ['-p', p, 'word/document.xml'])]);
  }
  const bad = /\belecci|\belection|Lierman|Brooke|Franchot/i;
  for (const [f, t] of texts) ok(!bad.test(t), `${f}: no election mention, no officeholder name`);
  for (const [f, t] of texts.filter(([f]) => !/\.(srt|vtt)$/.test(f))) ok(/Illustrative draft|Borrador ilustrativo|ILLUSTRATIVE DRAFT|BORRADOR ILUSTRATIVO/i.test(t), `${f}: carries an illustrative-draft mark`);
  const op = texts.find(([f]) => f === '07_legislator-onepager_EN.pdf')[1].replace(/\s+/g, ' ');
  ok(op.includes('Every filer in your district can now file, pay and track their Maryland taxes in one free, secure place.'), 'one-pager (approved) opens with the approved line');
  ok(!/The Comptroller has delivered/.test(op), 'one-pager (approved) has no officeholder-led line');
  const opf = texts.find(([f]) => f === '07_legislator-onepager_EN_draft-flagged.pdf')[1].replace(/\s+/g, ' ');
  ok(opf.includes('The Comptroller has delivered a modern tax system for Maryland.'), 'one-pager (draft) leads with the title only');
  ok(op.includes('164,318') && /Illustrative · from record/i.test(op) && op.includes('65,705') && op.includes('3M+'), 'one-pager numbers and tags');
  const wc = wordCount(WEB.en); ok(wc >= 550 && wc <= 650, `web article EN body ≈ ${wc} words`);

  console.log(`\n${fails ? fails + ' check(s) FAILED' : 'All checks passed'}`);
  if (fails) process.exitCode = 1;
}
