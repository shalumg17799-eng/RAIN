// 6 · Tax preparer bulletin: 2 pages, US Letter (PDF + HTML). Core copy is
// VERBATIM from spec 11.1; the key-dates strip, numbers, set-up steps and
// client Q&A are short supporting copy built only from the real-fact table.
import { C, wordmark, draftBadge, icon, HUB_URL, HUB_LABEL, SOURCES, AGENCY_ADDRESS } from '../lib/brand.mjs';
import { BULLETIN as B } from '../lib/copy.mjs';
import { sheetCss } from '../lib/sheet.mjs';
import { doc, writeOut, htmlToPdf } from '../lib/render.mjs';

const css = () => `${sheetCss()}
body{font-size:12pt}
.mast{position:absolute;left:0;right:0;top:0;height:1.62in;background:${C.ink};color:#fff}
.mast .bar{position:absolute;left:0;right:0;bottom:0;height:0.09in;background:linear-gradient(90deg,${C.gold} 0 33.3%,${C.red} 33.3% 100%)}
.mast .in{position:absolute;inset:0.4in 0.6in 0.3in;display:flex;justify-content:space-between;align-items:flex-start}
.mast .title{font-size:30pt;font-weight:900;letter-spacing:-.02em;line-height:1;margin-top:0.16in}
.mast .issue{text-align:right;font-size:9.5pt;line-height:1.5;color:#D5DAE2}
.mast .issue b{color:#fff}
.p1{top:2.0in!important}
h1.t{font-size:21pt;line-height:1.15;letter-spacing:-.01em;font-weight:800;margin:0.06in 0 0.1in}
.sum{font-size:13.5pt;line-height:1.45;color:${C.ink};margin:0 0 0.2in;border-left:4px solid ${C.red};padding-left:0.16in}
.dates{display:grid;grid-template-columns:repeat(3,1fr);gap:0.12in;margin-bottom:0.18in}
.date{background:${C.panel};border-radius:0.1in;padding:0.12in 0.14in}
.date b{display:block;font-size:12pt;color:${C.redDark};font-weight:800}
.date span{display:block;font-size:12pt;line-height:1.3}
h2.s{font-size:14.5pt;font-weight:800;margin:0 0 0.1in;display:flex;align-items:center;gap:0.1in}
h2.s .n{width:0.3in;height:0.3in;border-radius:50%;background:${C.red};color:#fff;font-size:11pt;display:inline-flex;align-items:center;justify-content:center;flex:none}
.check{list-style:none;padding:0;margin:0 0 0.18in;display:grid;grid-template-columns:1fr 1fr;gap:0.1in}
.check li{display:flex;gap:0.1in;align-items:center;border:1.2px solid ${C.line};border-radius:0.1in;padding:0.1in 0.12in;font-size:12pt;font-weight:600;line-height:1.3}
.box{width:0.22in;height:0.22in;border:2px solid ${C.ink};border-radius:3px;flex:none;position:relative}
.box::after{content:"";position:absolute;left:0.055in;top:0.01in;width:0.06in;height:0.11in;border:solid ${C.red};border-width:0 2.6px 2.6px 0;transform:rotate(45deg)}
.tell{list-style:none;padding:0;margin:0;display:grid;gap:0.08in}
.tell li{display:flex;gap:0.12in;align-items:center;font-size:12pt;background:${C.panel};border-radius:0.1in;padding:0.09in 0.14in}
.tell li b{font-weight:700}
.callout{background:${C.goldTint};border:1.5px solid ${C.goldDeep};border-left:7px solid ${C.goldDeep};border-radius:0.1in;padding:0.16in 0.2in;margin-bottom:0.22in;display:flex;gap:0.14in;align-items:flex-start}
.callout h3{font-size:13pt;font-weight:800;margin:0 0 0.04in}
.callout p{margin:0;font-size:12pt}
.nums{display:grid;grid-template-columns:repeat(4,1fr);gap:0.1in;margin:0 0 0.22in}
.num{border-top:4px solid ${C.red};background:${C.panel};border-radius:0 0 0.08in 0.08in;padding:0.1in 0.11in}
.num .v{font-size:19pt;font-weight:900;letter-spacing:-.02em;line-height:1.05;color:${C.ink}}
.num .l{font-size:10.5pt;line-height:1.3;margin:0.04in 0 0.05in;font-weight:600}
.cols{display:grid;grid-template-columns:1.05fr .95fr;gap:0.26in}
ol.steps{margin:0;padding:0;list-style:none;counter-reset:s;display:grid;gap:0.08in}
ol.steps li{counter-increment:s;display:flex;gap:0.1in;font-size:12pt;line-height:1.35}
ol.steps li::before{content:counter(s);flex:none;width:0.26in;height:0.26in;border-radius:50%;border:2px solid ${C.red};color:${C.redDark};font-weight:800;font-size:10pt;display:flex;align-items:center;justify-content:center;margin-top:1px}
.qa dt{font-weight:800;font-size:12pt;margin-top:0.08in}
.qa dd{margin:0.01in 0 0;font-size:12pt;line-height:1.35}
.res{border:1.5px solid ${C.ink};border-radius:0.12in;padding:0.14in 0.18in;margin-top:0.22in}
.res h3{font-size:13pt;font-weight:800;margin:0 0 0.08in;display:flex;gap:0.08in;align-items:center}
.res ul{list-style:none;padding:0;margin:0;display:grid;grid-template-columns:1.25fr 1fr 1fr;gap:0.14in}
.res li{font-size:12pt;line-height:1.3}
.res li b{display:block;font-size:9pt;letter-spacing:.06em;text-transform:uppercase;color:${C.inkSoft};margin-bottom:0.02in}
.res a{color:${C.redDark};font-weight:700;overflow-wrap:anywhere}
.ph{color:${C.inkSoft};font-style:italic}
.srcnote{margin-top:0.16in}
.tip{margin-top:0.18in;display:flex;gap:0.14in;align-items:center;border:1.5px dashed ${C.red};border-radius:0.12in;padding:0.14in 0.18in}
.tip p{margin:0;font-size:12pt}
@media screen and (max-width:880px){.mast{position:relative;height:auto}.mast .in{position:static;padding:22px 18px 26px;flex-direction:column;gap:12px}.mast .issue{text-align:left}.dates,.nums,.check,.res ul{grid-template-columns:1fr 1fr}}`;

function page1() {
  return `<section class="pg" aria-label="Page 1">
  <header class="mast"><div class="in">
    <div>${wordmark({ size: 15, onDark: true })}<div class="title">Practitioner Bulletin</div></div>
    <div class="issue"><b>Issue:</b> Illustrative draft<br>Maryland Tax Connect series<br>For tax preparers and practitioners<div style="margin-top:8px">${draftBadge({ size: 9.5, onDark: true })}</div></div>
  </div><div class="bar"></div></header>
  <div class="pg-in p1">
    <div class="eyebrow">Maryland Tax Connect</div>
    <h1 class="t">${B.title}</h1>
    <p class="sum">${B.summary}</p>
    <div class="dates" role="list" aria-label="Key dates">
      <div class="date" role="listitem"><b>September 1, 2026</b><span>Tax Connect live for every individual filer</span></div>
      <div class="date" role="listitem"><b>August 21–31, 2026</b><span>Systems offline during the move; no penalties</span></div>
      <div class="date" role="listitem"><b>Before filing season</b><span>Help clients create their accounts</span></div>
    </div>
    <h2 class="s"><span class="n">1</span>What clients can do in Tax Connect</h2>
    <ul class="check">${B.canDo.map((x, i) => `<li><span class="box" aria-hidden="true"></span>${icon(['file', 'pay', 'plan', 'balance'][i], 30)}<span>${x}</span></li>`).join('')}</ul>
    <h2 class="s"><span class="n">2</span>What to tell clients now</h2>
    <ul class="tell">${B.tell.map((x, i) => `<li>${icon(['account', 'paper', 'languages'][i], 30)}<span><b>${x}.</b> ${[
      'An account lets them file, pay, and see their balance in one free, secure place.',
      'Clients who prefer to file by mail can keep doing so.',
      `Point clients to the Individual Tax Hub at ${HUB_LABEL}.`,
    ][i]}</span></li>`).join('')}</ul>
    <div class="tip">${icon('mail', 34)}<p><b>Practice tip:</b> add the Individual Tax Hub link to your client reminders and engagement emails this fall, so clients set up their accounts before they need them.</p></div>
  </div>
  <div class="pfoot"><span>Comptroller of Maryland · Practitioner Bulletin · Illustrative draft</span><span>Page 1 of 2</span></div>
</section>`;
}

function page2() {
  return `<section class="pg" aria-label="Page 2">
  <div class="pg-in">
    <div class="callout" role="note">${icon('history', 40)}<div><h3>Transition notes</h3><p>${B.transition}</p><p class="src" style="margin-top:4px">Source: ${SOURCES.june15.en}.</p></div></div>
    <h2 class="s"><span class="n">3</span>By the numbers</h2>
    <div class="nums">
      <div class="num"><div class="v">4 billion+</div><div class="l">records moved from a 30-plus-year-old mainframe</div><div class="src">Source: release, June 15, 2026</div></div>
      <div class="num"><div class="v">3M+</div><div class="l">individual filers now served in Tax Connect</div><div class="src">Source: FY 2027 budget testimony</div></div>
      <div class="num"><div class="v">40,231</div><div class="l">free eCheck payments, about $780,000 saved</div><div class="src">Source: release, May 20, 2026</div></div>
      <div class="num"><div class="v">65,705</div><div class="l">paper returns processed this season</div><div class="src">Source: release, May 20, 2026</div></div>
    </div>
    <div class="cols">
      <div>
        <h2 class="s"><span class="n">4</span>Helping clients get set up</h2>
        <ol class="steps">
          <li><span>Send them to the Individual Tax Hub: <b>${HUB_LABEL}</b>.</span></li>
          <li><span>Have them open Maryland Tax Connect and start a new account.</span></li>
          <li><span>They confirm their identity and set a password.</span></li>
          <li><span>Once signed in, they can file, pay, set up a plan, and see their balance and history.</span></li>
        </ol>
      </div>
      <div>
        <h2 class="s"><span class="n">5</span>Questions clients may ask</h2>
        <dl class="qa">
          <dt>Do I have to file online?</dt><dd>No. Paper filing remains available.</dd>
          <dt>Does it cost anything?</dt><dd>No. Tax Connect is free, and eCheck payments are free.</dd>
          <dt>What if I can’t pay all at once?</dt><dd>Clients can set up a payment plan in Tax Connect.</dd>
          <dt>Is help available in other languages?</dt><dd>Yes. Guides exist in English, Spanish and Chinese.</dd>
        </dl>
      </div>
    </div>
    <section class="res" aria-labelledby="res-h">
      <h3 id="res-h">${icon('help', 26)}Resources</h3>
      <ul>
        <li><b>Individual Tax Hub</b><a href="${HUB_URL}">MarylandComptroller.gov/<wbr>IndividualTaxHub</a></li>
        <li><b>Practitioner contact</b><span class="ph">[Placeholder: practitioner line and email]</span></li>
        <li><b>FAQ</b><span class="ph">[Placeholder: practitioner FAQ link]</span></li>
      </ul>
    </section>
    <p class="src srcnote"><b>Source note:</b> ${B.sourceNote} Individual filer count from FY 2027 budget testimony. Releases: <a href="${SOURCES.june15.url}" style="color:${C.inkSoft}">June 15, 2026</a> · <a href="${SOURCES.may20.url}" style="color:${C.inkSoft}">May 20, 2026</a>.</p>
  </div>
  <div class="pfoot"><span>Comptroller of Maryland · ${AGENCY_ADDRESS} · Illustrative draft, not for distribution</span><span>Page 2 of 2</span></div>
</section>`;
}

export async function buildBulletin() {
  const html = doc({ title: 'Practitioner Bulletin: Maryland Tax Connect (illustrative draft)', css: css(), body: page1() + page2() });
  writeOut('06_preparer-bulletin_EN.html', html);
  await htmlToPdf(html, '06_preparer-bulletin_EN.pdf', { cssPage: true });
}
