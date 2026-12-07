// Thumbnails thumb_01..thumb_07 (1600 x 900): each asset shown on a soft
// background with its number, name, audience and formats.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { C, baseCss, wordmark, draftBadge } from '../lib/brand.mjs';
import { htmlToPng, fileToPng, out, CACHE } from '../lib/render.mjs';
import { stills } from './video.mjs';

const SRC = path.join(CACHE, 'thumbsrc');
const b64 = (p) => 'data:image/png;base64,' + fs.readFileSync(p).toString('base64');

export const ASSETS = [
  { n: 1, name: 'Web article', aud: 'Individual filers and families', fmt: 'EN · ES · HTML + PDF' },
  { n: 2, name: '60-second video', aud: 'Individual filers and families', fmt: '16:9 + 4:5 · EN with ES captions' },
  { n: 3, name: 'Social post set', aud: 'Families, business owners, preparers', fmt: 'LinkedIn · Facebook · Instagram · X' },
  { n: 4, name: 'Citizen email', aud: 'Individuals and business owners', fmt: '2 segments · EN · ES' },
  { n: 5, name: 'Postal mailer', aud: 'Paper filers', fmt: '6 x 11 in · print-ready · EN · ES' },
  { n: 6, name: 'Tax preparer bulletin', aud: 'Tax preparers', fmt: '2 pages · Letter · EN' },
  { n: 7, name: 'Legislator one-pager', aud: 'Legislators', fmt: '1 page · Letter · EN' },
];

function pdfPage(pdf, page, name, dpi = 110) {
  const base = path.join(SRC, name);
  execFileSync('pdftoppm', ['-r', String(dpi), '-f', String(page), '-l', String(page), '-png', '-singlefile', out(pdf), base]);
  return base + '.png';
}

const shadow = 'box-shadow:0 30px 70px rgba(28,37,51,.22),0 6px 18px rgba(28,37,51,.10)';

function frame(a, visual) {
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><style>${baseCss()}
html,body{margin:0;width:1600px;height:900px;overflow:hidden}
.t{position:relative;width:1600px;height:900px;overflow:hidden;background:radial-gradient(1200px 700px at 78% 45%,#FFFFFF 0%,${C.panel} 55%,${C.panel2} 100%)}
.abs{position:absolute}
img{display:block}
</style></head><body><div class="t">
  <div class="abs" style="left:0;top:0;bottom:0;width:14px;background:linear-gradient(180deg,${C.gold} 0 33.3%,${C.black} 33.3% 66.6%,${C.red} 66.6%)"></div>
  <div class="abs" style="left:76px;top:70px">${wordmark({ size: 20 })}</div>
  <div class="abs" style="left:76px;top:300px;width:430px">
    <div style="font-weight:900;font-size:120px;line-height:1;color:${C.red};letter-spacing:-.04em">${String(a.n).padStart(2, '0')}</div>
    <div style="font-weight:900;font-size:50px;line-height:1.08;color:${C.ink};letter-spacing:-.02em;margin-top:18px">${a.name}</div>
    <div style="font-size:23px;font-weight:600;color:${C.inkSoft};margin-top:18px">For: ${a.aud}</div>
    <div style="font-size:20px;font-weight:700;color:${C.ink};margin-top:22px;display:inline-block;background:#fff;border:1.5px solid ${C.line};border-radius:999px;padding:8px 18px">${a.fmt}</div>
  </div>
  <div class="abs" style="left:76px;bottom:60px;font-size:17px;font-weight:600;color:${C.inkSoft}">Maryland Tax Connect · Comms package v2</div>
  <div class="abs" style="right:40px;top:36px;z-index:20">${draftBadge({ size: 15 })}</div>
  <div class="abs" style="left:540px;right:0;top:0;bottom:0">${visual}</div>
</div></body></html>`;
}

export async function buildThumbs() {
  fs.mkdirSync(SRC, { recursive: true });
  // sources
  const web = await fileToPng(out('01_web-article_EN.html'), path.join(SRC, 'web.png'), { width: 1280, height: 1060 });
  const [vid] = await stills('wide', [29], 'vid', SRC);
  const [vidT] = await stills('tall', [48.5], 'vidt', SRC);
  const emI = await fileToPng(out('04_email_individuals_EN.html'), path.join(SRC, 'emI.png'), { width: 720, height: 1300 });
  const emB = await fileToPng(out('04_email_business_EN.html'), path.join(SRC, 'emB.png'), { width: 720, height: 1300 });
  const b1 = pdfPage('06_preparer-bulletin_EN.pdf', 1, 'b1'), b2 = pdfPage('06_preparer-bulletin_EN.pdf', 2, 'b2');
  const op = pdfPage('07_legislator-onepager_EN.pdf', 1, 'op');

  const T = [];
  T[1] = `<div class="abs" style="left:40px;top:96px;width:960px;border-radius:16px;overflow:hidden;background:#fff;${shadow}">
      <div style="height:44px;background:#E9E4DC;display:flex;align-items:center;gap:9px;padding:0 18px"><i style="width:13px;height:13px;border-radius:50%;background:#E0675A;display:block"></i><i style="width:13px;height:13px;border-radius:50%;background:#E8B54A;display:block"></i><i style="width:13px;height:13px;border-radius:50%;background:#5BB06A;display:block"></i><span style="margin-left:18px;flex:1;background:#fff;border-radius:8px;height:26px;font-size:14px;color:${C.inkSoft};display:flex;align-items:center;padding:0 12px">marylandcomptroller.gov / news / maryland-tax-connect</span></div>
      <img src="${b64(web)}" style="width:960px"></div>`;
  T[2] = `<div class="abs" style="left:30px;top:170px;width:880px;border-radius:18px;overflow:hidden;background:#000;${shadow}">
      <img src="${b64(vid)}" style="width:880px;height:495px">
      <div class="abs" style="left:50%;top:50%;width:120px;height:120px;margin:-60px 0 0 -60px;border-radius:50%;background:rgba(26,26,26,.78);display:flex;align-items:center;justify-content:center"><svg width="52" height="52" viewBox="0 0 24 24"><path d="M8 5v14l11-7z" fill="#fff"/></svg></div>
      <div class="abs" style="left:0;right:0;bottom:0;height:46px;background:linear-gradient(transparent,rgba(0,0,0,.6));display:flex;align-items:flex-end;padding:0 20px 12px;gap:14px"><div style="flex:1;height:5px;background:rgba(255,255,255,.35);border-radius:3px"><div style="width:48%;height:5px;background:${C.gold};border-radius:3px"></div></div><span style="color:#fff;font-weight:700;font-size:16px">0:29 / 1:00</span><span style="color:#fff;font-weight:800;font-size:13px;border:1.5px solid #fff;border-radius:4px;padding:1px 5px">CC</span></div></div>
    <div class="abs" style="left:800px;top:400px;width:230px;border-radius:30px;border:10px solid ${C.ink};overflow:hidden;background:#000;${shadow}"><img src="${b64(vidT)}" style="width:210px"></div>`;
  T[3] = `<div class="abs" style="left:20px;top:110px;width:600px;border-radius:12px;overflow:hidden;${shadow};transform:rotate(-3deg)"><img src="${b64(out('03_social_linkedin_1200x627.png'))}" style="width:600px"></div>
    <div class="abs" style="left:110px;top:470px;width:560px;border-radius:12px;overflow:hidden;${shadow};transform:rotate(2deg)"><img src="${b64(out('03_social_x_1600x900.png'))}" style="width:560px"></div>
    ${[1, 2, 3].map((i, k) => `<div class="abs" style="left:${470 + k * 128}px;top:${140 + k * 40}px;width:290px;border-radius:12px;overflow:hidden;${shadow};transform:rotate(${(k - 1) * 4}deg)"><img src="${b64(out(`03_social_instagram_1080x1350_${i}.png`))}" style="width:290px"></div>`).join('')}`;
  T[4] = `<div class="abs" style="left:440px;top:120px;width:500px;height:720px;border-radius:14px;overflow:hidden;${shadow};transform:rotate(4deg)"><img src="${b64(emB)}" style="width:500px;margin-top:-12px"></div>
    <div class="abs" style="left:60px;top:70px;width:560px;height:790px;border-radius:14px;overflow:hidden;${shadow}"><img src="${b64(emI)}" style="width:560px;margin-top:-10px"></div>`;
  T[5] = `<div class="abs" style="left:250px;top:110px;width:780px;${shadow};transform:rotate(3deg)"><img src="${b64(out('05_mailer_back_EN.png'))}" style="width:780px"></div>
    <div class="abs" style="left:20px;top:400px;width:780px;${shadow};transform:rotate(-2.5deg)"><img src="${b64(out('05_mailer_front_EN.png'))}" style="width:780px"></div>`;
  T[6] = `<div class="abs" style="left:430px;top:110px;width:520px;${shadow};transform:rotate(3deg)"><img src="${b64(b2)}" style="width:520px"></div>
    <div class="abs" style="left:110px;top:70px;width:540px;${shadow}"><img src="${b64(b1)}" style="width:540px"></div>`;
  T[7] = `<div class="abs" style="left:250px;top:60px;width:600px;${shadow}"><img src="${b64(op)}" style="width:600px"></div>`;

  for (const a of ASSETS) {
    await htmlToPng(frame(a, T[a.n]), `thumb_0${a.n}.png`, { width: 1600, height: 900 });
  }
}
