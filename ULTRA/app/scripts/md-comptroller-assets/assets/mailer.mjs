// 5 · Postal mailer, 6 x 11 in (USPS letter-size maximum), EN + ES.
// Print PDF: page = trim + 0.125 in bleed on every side = 11.25 x 6.25 in.
// TrimBox / BleedBox are written into the PDF; corner crop marks sit in the
// bleed corners, outside the trim on both axes, offset 1/32 in from the trim.
// Safe area: 0.25 in inside the trim. Body type >= 12 pt.
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { C, baseCss, wordmark, draftBadge, icon, heroIllustration, barDevice, HUB_LABEL } from '../lib/brand.mjs';
import { MAILER } from '../lib/copy.mjs';
import { qrSvg } from '../lib/qr.mjs';
import { browser, out } from '../lib/render.mjs';

const BLEED = 0.125, TRIM_W = 11, TRIM_H = 6, SAFE = 0.25;
const PW = TRIM_W + 2 * BLEED, PH = TRIM_H + 2 * BLEED;
const S = BLEED + SAFE; // safe edge from page edge

function cropMarks() {
  const o = 1 / 32; // offset from trim
  const lines = [];
  for (const x of [BLEED, PW - BLEED]) for (const [y1, y2] of [[0, BLEED - o], [PH - BLEED + o, PH]]) lines.push([x, y1, x, y2]);
  for (const y of [BLEED, PH - BLEED]) for (const [x1, x2] of [[0, BLEED - o], [PW - BLEED + o, PW]]) lines.push([x1, y, x2, y]);
  const l = (w, c) => lines.map(([a, b, cc, d]) => `<line x1="${a}" y1="${b}" x2="${cc}" y2="${d}" stroke="${c}" stroke-width="${w}"/>`).join('');
  return `<svg class="marks" viewBox="0 0 ${PW} ${PH}" width="${PW}in" height="${PH}in" style="position:absolute;inset:0;z-index:50">${l(0.012, '#fff')}${l(0.0035, '#000')}</svg>`;
}

const css = () => `${baseCss()}
@page{size:${PW}in ${PH}in;margin:0}
html,body{margin:0;padding:0;background:#fff}
.pg{position:relative;width:${PW}in;height:${PH}in;overflow:hidden;break-after:page;background:#fff}
.pg:last-child{break-after:auto}
.abs{position:absolute}
.preview .marks{display:none}
/* FRONT */
.f-left{left:${S}in;top:${S}in;width:5.55in;bottom:${S}in;display:flex;flex-direction:column}
.f-right{right:0;top:0;bottom:0;width:${4.95 + BLEED}in;background:${C.red}}
.f-right .art{position:absolute;left:0.1in;top:0.55in;width:4.75in}
.f-right .art svg{width:100%;height:auto}
.f-right .stripe{position:absolute;left:0;top:0;bottom:0;width:0.14in;background:${C.gold}}
.eyebrow{font-size:13pt;font-weight:800;letter-spacing:.09em;text-transform:uppercase;color:${C.redDark};margin:0.5in 0 0.12in}
.fh{font-size:50pt;line-height:1.02;font-weight:900;letter-spacing:-.02em;margin:0;color:${C.ink}}
.fsub{font-size:19pt;line-height:1.3;font-weight:500;margin:0.2in 0 0;color:${C.ink};max-width:5.1in}
.chips{display:flex;gap:0.08in;margin-top:auto;flex-wrap:wrap}
.chip{display:inline-flex;align-items:center;gap:0.06in;font-size:12pt;font-weight:700;background:${C.panel};border-radius:999px;padding:0.06in 0.14in 0.06in 0.08in;color:${C.ink}}
.url-front{font-size:13pt;font-weight:800;color:${C.ink};margin-top:0.14in}
.url-front span{color:${C.redDark}}
.badge-corner{position:absolute;z-index:5}
/* BACK */
.b-left{left:${S}in;top:${S}in;width:5.62in;bottom:${S}in;display:flex;flex-direction:column}
.b-div{left:${BLEED + 6.05}in;top:${S}in;bottom:${S}in;width:0;border-left:1.2pt dashed ${C.line}}
.b-right{left:${BLEED + 6.25}in;right:${S}in;top:${S}in;bottom:${S}in}
.bh{font-size:24pt;font-weight:900;letter-spacing:-.01em;margin:0.04in 0 0.2in;color:${C.ink}}
.steps{display:grid;gap:0.26in;min-width:0}
.step{display:flex;gap:0.12in;align-items:flex-start}
.num{flex:none;width:0.38in;height:0.38in;border-radius:50%;background:${C.red};color:#fff;font-weight:900;font-size:15pt;display:flex;align-items:center;justify-content:center}
.st b{display:block;font-size:14.5pt;line-height:1.2;color:${C.ink}}
.st span{display:block;font-size:12pt;line-height:1.3;color:${C.inkSoft}}
.st .u{color:${C.redDark};font-weight:800}
.qrbox{flex:none;background:#fff;border:1.2pt solid ${C.ink};border-radius:0.1in;padding:0.14in 0.14in 0.08in;width:1.5in;text-align:center}
.qrbox svg{display:block;width:100%;height:auto}
.qrbox small{display:block;font-size:9pt;font-weight:700;line-height:1.15;margin-top:0.04in;color:${C.ink}}
.row1{display:flex;gap:0.16in;align-items:flex-start}
.boxes{display:grid;grid-template-columns:1fr 1fr;gap:0.1in;margin-top:auto}
.box{background:${C.panel};border-radius:0.1in;padding:0.1in 0.12in;display:flex;gap:0.08in;align-items:flex-start}
.box b{display:block;font-size:12.5pt;color:${C.ink}}
.box span{display:block;font-size:12pt;line-height:1.25;color:${C.ink}}
.langs{font-size:12pt;font-weight:600;margin-top:0.12in;color:${C.ink};display:flex;gap:0.08in;align-items:center}
.langs .l2{display:block;font-weight:500;color:${C.inkSoft}}
.langs i{font-style:normal;color:${C.inkSoft};font-weight:500}
.ret{font-size:9pt;line-height:1.3;color:${C.ink};display:flex;gap:0.06in;align-items:flex-start}
.ret b{font-weight:800}
.indicia{position:absolute;right:0;top:0;width:1.05in;height:0.95in;border:1pt solid #000;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;font-size:8pt;font-weight:700;line-height:1.25;color:#000;letter-spacing:.02em}
.addr{position:absolute;left:0.55in;top:2.15in;font-size:12pt;line-height:1.35;font-weight:600;color:${C.ink};letter-spacing:.02em}
.addr .lbl{font-size:8pt;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:${C.inkSoft};margin-bottom:0.04in}
.endorse{font-size:9pt;font-weight:700;letter-spacing:.04em;color:${C.ink};margin-bottom:0.04in}
.draft-foot{position:absolute;font-size:8pt;font-weight:600;color:${C.inkSoft}}`;

async function front(t, lang) {
  const isEs = lang === 'es';
  return `<section class="pg">
    <div class="abs f-right"><div class="stripe"></div>
      <div class="art">${heroIllustration({ width: 460, blob: 'rgba(255,255,255,.16)', id: 'mf' + lang, lang })}</div>
    </div>
    <div class="abs f-left">
      <div>${wordmark({ size: 17 })}</div>
      <p class="eyebrow">${t.product}</p>
      <h1 class="fh">${t.h}</h1>
      <p class="fsub">${t.sub}</p>
      <div class="chips">
        ${(isEs ? ['Gratis', 'Seguro', 'Para todos'] : ['Free', 'Secure', 'For every filer']).map((c, i) => `<span class="chip">${icon(['check', 'lock', 'people'][i], 22)}${c}</span>`).join('')}
      </div>
      <div class="url-front">${isEs ? 'Comience en' : 'Get started at'} <span>${HUB_LABEL}</span></div>
    </div>
    <div class="badge-corner" style="right:${S}in;bottom:${S}in">${draftBadge({ size: 10, onDark: true, label: isEs ? 'Borrador ilustrativo' : 'Illustrative draft' })}</div>
    ${cropMarks()}
  </section>`;
}

async function back(t, lang) {
  const isEs = lang === 'es';
  const qr = await qrSvg();
  return `<section class="pg">
    <div class="abs" style="left:0;top:0;bottom:0;width:${BLEED + 0.1}in;background:${C.red}"></div>
    <div class="abs b-left">
      <h2 class="bh">${t.stepsH}</h2>
      <div class="row1">
        <div class="steps" style="flex:1">
          <div class="step"><div class="num">1</div><div class="st"><b>${t.steps[0][0]}</b><span class="u">${t.steps[0][1]}</span><span>${t.steps[0][2]}</span></div></div>
          <div class="step"><div class="num">2</div><div class="st"><b>${t.steps[1][0]}</b><span>${t.steps[1][1]}</span></div></div>
          <div class="step"><div class="num">3</div><div class="st"><b>${t.steps[2][0]}</b><span>${t.steps[2][1]}</span></div></div>
        </div>
        <div class="qrbox">${qr}<small>${t.scan}</small></div>
      </div>
      <div class="boxes">
        <div class="box">${icon('paper', 30)}<div><b>${t.paper[0]}</b><span>${t.paper[1]}</span></div></div>
        <div class="box">${icon('help', 30)}<div><b>${t.help[0]}</b><span>${t.help[1]}</span></div></div>
      </div>
      <div class="langs">${icon('languages', 30)}<span>${t.lang}<span class="l2"><span lang="${isEs ? 'en' : 'es'}">${t.langEs}</span>&nbsp;&nbsp;<span lang="zh">${t.langZh}</span></span></span></div>
    </div>
    <div class="abs b-div"></div>
    <div class="abs b-right">
      <div class="ret">${barDevice({ h: 26 })}<div><b>${t.ret[0]}</b><br>${t.ret[1]}<br>${t.ret[2]}</div></div>
      <div class="indicia" aria-label="Postage indicia placeholder">PRSRT STD<br>U.S. POSTAGE<br>PAID<br>[PERMIT]</div>
      <div class="addr"><div class="lbl">${t.addrLabel}</div><div class="endorse">${isEs ? '[LÍNEA DE ENDOSO]' : '[ENDORSEMENT LINE]'}</div>${t.addr.join('<br>')}</div>
      <div class="draft-foot" style="left:0;bottom:0.72in">${draftBadge({ size: 8.5, label: isEs ? 'Borrador ilustrativo' : 'Illustrative draft' })}</div>
    </div>
    ${cropMarks()}
  </section>`;
}

async function html(lang, preview = false) {
  const t = MAILER[lang];
  return `<!DOCTYPE html><html lang="${lang}"><head><meta charset="utf-8"><title>Postal mailer 6x11 ${lang.toUpperCase()} (illustrative draft)</title><style>${css()}</style></head><body class="${preview ? 'preview' : ''}">${await front(t, lang)}${await back(t, lang)}</body></html>`;
}

function setBoxes(pdfPath) {
  const py = `
import sys
from pypdf import PdfReader, PdfWriter
from pypdf.generic import RectangleObject
r = PdfReader(sys.argv[1]); w = PdfWriter()
for p in r.pages:
    W = float(p.mediabox.width); H = float(p.mediabox.height); b = 9.0
    p.bleedbox = RectangleObject([0, 0, W, H])
    p.trimbox = RectangleObject([b, b, W - b, H - b])
    p.artbox = RectangleObject([b, b, W - b, H - b])
    w.add_page(p)
w.add_metadata({'/Title': sys.argv[2], '/Subject': 'Illustrative draft. 6 x 11 in trim, 0.125 in bleed.'})
with open(sys.argv[1], 'wb') as f: w.write(f)
`;
  execFileSync('python3', ['-c', py, pdfPath, path.basename(pdfPath, '.pdf')]);
}

export async function buildMailer() {
  const b = await browser();
  for (const lang of ['en', 'es']) {
    const ctx = await b.newContext({ viewport: { width: Math.round(PW * 96), height: Math.round(PH * 96) } });
    const page = await ctx.newPage();
    await page.setContent(await html(lang), { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    const file = out(`05_mailer_6x11_${lang.toUpperCase()}.pdf`);
    await page.pdf({ path: file, width: `${PW}in`, height: `${PH}in`, printBackground: true, preferCSSPageSize: true, margin: { top: 0, right: 0, bottom: 0, left: 0 } });
    await ctx.close();
    setBoxes(file);
  }
  // Trimmed PNG previews (no bleed, no marks) for the in-app flip preview: 2200 x 1200.
  const scale = 2200 / (TRIM_W * 96);
  const ctx = await b.newContext({ viewport: { width: Math.round(PW * 96), height: Math.round(PH * 96 * 2) }, deviceScaleFactor: scale });
  const page = await ctx.newPage();
  await page.setContent(await html('en', true), { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  const pgs = await page.$$('section.pg');
  for (const [i, name] of [[0, 'front'], [1, 'back']]) {
    const box = await pgs[i].boundingBox();
    await page.screenshot({ path: out(`05_mailer_${name}_EN.png`), clip: { x: box.x + BLEED * 96, y: box.y + BLEED * 96, width: TRIM_W * 96, height: TRIM_H * 96 } });
  }
  await ctx.close();
}
