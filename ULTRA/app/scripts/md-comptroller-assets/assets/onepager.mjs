// 7 · Legislator one-pager: 1 page, US Letter. Two states:
//   approved  -> opening line is the taxpayer-first rewrite (VERBATIM, 11.1)
//   draft-flagged -> pre-rewrite draft that leads with the officeholder by
//                    TITLE ONLY, with the inline review flag the demo shows.
import { C, wordmark, draftBadge, icon, HUB_URL, HUB_LABEL, SOURCES, AGENCY_ADDRESS } from '../lib/brand.mjs';
import { ONEPAGER as O } from '../lib/copy.mjs';
import { sheetCss } from '../lib/sheet.mjs';
import { qrSvg } from '../lib/qr.mjs';
import { doc, writeOut, htmlToPdf } from '../lib/render.mjs';

const css = () => `${sheetCss()}
body{font-size:12pt}
.top{position:absolute;left:0;right:0;top:0;height:0.95in;background:${C.ink};color:#fff;border-bottom:0.08in solid ${C.red}}
.top .in{position:absolute;inset:0.28in 0.6in 0.2in;display:flex;justify-content:space-between;align-items:center}
.top .aud{font-size:9.5pt;line-height:1.4;text-align:right;color:#D5DAE2}
.top .aud b{color:#fff;font-size:10pt}
.pg-in.main{top:1.22in!important}
h1.t{font-size:20pt;line-height:1.12;letter-spacing:-.015em;font-weight:900;margin:0.04in 0 0.1in}
.open{font-size:14pt;line-height:1.35;font-weight:600;color:${C.ink};margin:0 0 0.14in;padding-left:0.16in;border-left:5px solid ${C.red}}
.flagged .open{border-left-color:${C.goldDeep};background:${C.goldTint};padding:0.08in 0.12in 0.08in 0.16in;border-radius:0 0.08in 0.08in 0;text-decoration:underline wavy ${C.goldDeep};text-decoration-thickness:1.5px;text-underline-offset:4px}
.flag{display:flex;gap:0.12in;border:1.5px solid ${C.goldDeep};border-radius:0.1in;background:#fff;padding:0.08in 0.14in;margin:-0.04in 0 0.14in;font-size:10.5pt;line-height:1.32}
.flag .ic{flex:none;width:0.32in;height:0.32in;border-radius:50%;background:${C.goldDeep};display:flex;align-items:center;justify-content:center;color:${C.black};font-weight:900;font-size:13pt}
.flag b{display:block;font-size:11pt}
.flag q{font-weight:700}
.cols{display:grid;grid-template-columns:1.08fr .92fr;gap:0.26in}
h2.s{font-size:13.5pt;font-weight:800;margin:0 0 0.07in;display:flex;align-items:center;gap:0.08in;color:${C.ink}}
h2.s::before{content:"";width:0.08in;height:0.22in;background:${C.red};border-radius:2px}
.blk{margin-bottom:0.14in}
.blk p{margin:0;font-size:12pt;line-height:1.38}
.blk p.src{font-size:8.5pt;line-height:1.3}
ul.do{list-style:none;padding:0;margin:0;display:grid;gap:0.05in}
ul.do li{display:flex;gap:0.1in;align-items:center;font-size:12pt;line-height:1.3}
.stat{display:flex;gap:0.1in;align-items:flex-start;padding:0.06in 0;border-bottom:1px solid ${C.line}}
.stat:last-child{border-bottom:0}
.stat .v{flex:none;width:1.08in;font-size:18pt;font-weight:900;letter-spacing:-.02em;line-height:1.05;color:${C.redDark}}
.stat .l{font-size:12pt;line-height:1.3;font-weight:600}
.stat .src{margin-top:0.02in}
.numbers{background:${C.panel};border-radius:0.12in;padding:0.1in 0.16in 0.06in}
.district{border:1.8px dashed ${C.inkSoft};border-radius:0.12in;padding:0.1in 0.14in;margin-top:0.12in}
.district .hd{display:flex;justify-content:space-between;align-items:center;margin-bottom:0.06in}
.district .hd b{font-size:12.5pt;white-space:nowrap}
.district .hd{gap:0.1in}
.district .ph{font-size:11pt;font-weight:700;color:${C.inkSoft};white-space:nowrap}
.district ul{list-style:none;padding:0;margin:0;display:grid;gap:0.05in}
.district li{display:flex;justify-content:space-between;gap:0.1in;font-size:11pt;border-bottom:1px dotted ${C.line};padding-bottom:0.03in}
.district li span:last-child{color:${C.inkSoft};font-weight:700}
.send{position:absolute;left:0.6in;right:0.6in;bottom:0.62in;background:${C.red};color:#fff;border-radius:0.14in;padding:0.12in 0.18in;display:flex;gap:0.2in;align-items:center}
.send h2{color:#fff;font-size:14pt;font-weight:800;margin:0 0 0.04in}
.send p{margin:0;font-size:12pt;line-height:1.35}
.send .url{font-weight:800;font-size:13pt;color:#fff;text-decoration:underline;text-underline-offset:3px}
.send .qr{flex:none;background:#fff;border-radius:0.08in;padding:0.07in;width:0.9in}
.send .qr svg{display:block;width:100%;height:auto}
@media screen and (max-width:880px){.top{position:relative;height:auto}.top .in{position:static;padding:18px;flex-direction:column;align-items:flex-start;gap:10px}.top .aud{text-align:left}.send{position:static;margin:0 18px 16px;flex-direction:column;align-items:flex-start}}`;

async function build(flagged) {
  const qr = await qrSvg();
  const opening = flagged ? O.openDraft : O.openApproved;
  const body = `<section class="pg ${flagged ? 'flagged' : ''}" aria-label="One-page briefing">
  <header class="top"><div class="in">
    ${wordmark({ size: 17, onDark: true })}
    <div class="aud"><b>Briefing for members of the Maryland General Assembly</b><br>Shared through the legislative liaison<div style="margin-top:6px">${draftBadge({ size: 9, onDark: true, label: flagged ? 'Illustrative draft · In review' : 'Illustrative draft' })}</div></div>
  </div></header>
  <div class="pg-in main">
    <div class="eyebrow">Maryland Tax Connect</div>
    <h1 class="t">${O.title}</h1>
    <p class="open">${opening}</p>
    ${flagged ? `<div class="flag" role="note" aria-label="Review flag"><span class="ic" aria-hidden="true">!</span><div><b>Flag · Taxpayer-first check</b>This opening leads with the officeholder, not with what constituents can now do. Suggested rewrite: <q>${O.openApproved}</q></div></div>` : ''}
    <div class="cols">
      <div>
        <div class="blk"><h2 class="s">What changed</h2>
          <p>Maryland state taxes now live in <b>one free, secure online portal</b>, Maryland Tax Connect. It opened to every individual filer on September 1, 2026, and replaced a mainframe more than 30 years old. More than <b>4 billion records</b> moved to the new system.</p>
          <p class="src" style="margin-top:3px">Source: ${SOURCES.june15.en}.</p>
        </div>
        <div class="blk"><h2 class="s">What constituents can now do</h2>
          <ul class="do">
            ${['File their return online', 'Pay estimated taxes, free with eCheck', 'Set up a payment plan', 'See their balance and filing history in real time', 'Keep filing on paper, if they prefer'].map((x, i) => `<li>${icon(['file', 'pay', 'plan', 'balance', 'paper'][i], 26)}<span>${x}</span></li>`).join('')}
          </ul>
        </div>
        <div class="blk" style="margin-bottom:0"><h2 class="s">The transition</h2>
          <p>Systems were offline August 21 to 31, 2026, with no penalties for deadlines in that window. Guides come in English, Spanish, and Chinese.</p>
        </div>
      </div>
      <div>
        <h2 class="s">By the numbers</h2>
        <div class="numbers">
          <div class="stat"><div class="v">3M+</div><div><div class="l">individual filers</div><div class="src">Source: FY 2027 budget testimony</div></div></div>
          <div class="stat"><div class="v">164,318</div><div><div class="l">business accounts</div><span class="tag ill" style="white-space:nowrap;margin:2px 0 1px">Illustrative · from record</span><div class="src">Source: Tax Connect program dashboard, as of Oct. 11, 2026</div></div></div>
          <div class="stat"><div class="v">65,705</div><div><div class="l">paper returns this season, still served by mail</div><div class="src">Source: ${SOURCES.may20.en}</div></div></div>
        </div>
        <div class="district" aria-label="In your district placeholder">
          <div class="hd"><b>In your district</b><span class="ph">[District __] · [County]</span></div>
          <ul>
            <li><span>Individual filers</span><span>[ ___ ]</span></li>
            <li><span>Paper returns this season</span><span>[ ___ ]</span></li>
            <li><span>Nearest branch office</span><span>[ ___ ]</span></li>
            <li><span>Constituent help contact</span><span>[ ___ ]</span></li>
          </ul>
        </div>
      </div>
    </div>
  </div>
  <section class="send" aria-labelledby="send-h">
    <div style="flex:1"><h2 id="send-h">Where to send constituents</h2>
      <p>Step-by-step guides and the link to create a free account:<br><a class="url" href="${HUB_URL}">${HUB_LABEL}</a></p></div>
    <div class="qr">${qr}</div>
  </section>
  <div class="pfoot"><span>Comptroller of Maryland · ${AGENCY_ADDRESS} · ${flagged ? 'Illustrative draft, pre-rewrite (flagged)' : 'Illustrative draft'}</span><span>1 of 1</span></div>
</section>`;
  return doc({ title: `Legislator one-pager: Maryland Tax Connect (${flagged ? 'draft, flagged' : 'illustrative draft'})`, css: css(), body });
}

export async function buildOnePager() {
  for (const flagged of [false, true]) {
    const name = `07_legislator-onepager_EN${flagged ? '_draft-flagged' : ''}`;
    const html = await build(flagged);
    writeOut(name + '.html', html);
    await htmlToPdf(html, name + '.pdf', { cssPage: true });
  }
}
