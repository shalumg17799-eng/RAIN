// 1 · Web article (EN + ES): responsive HTML + Letter PDF export.
import { C, baseCss, wordmark, draftBadge, icon, iconTile, heroIllustration, esc, HUB_URL, HUB_LABEL, SOURCES, AGENCY_ADDRESS } from '../lib/brand.mjs';
import { WEB } from '../lib/copy.mjs';
import { doc, writeOut, htmlToPdf } from '../lib/render.mjs';

const css = () => `${baseCss()}
body{background:#fff;font-size:18px;line-height:1.6;overflow-wrap:break-word}
a{overflow-wrap:anywhere}
.skip{position:absolute;left:-9999px}.skip:focus{left:16px;top:8px;background:#fff;padding:8px;z-index:10}
.util{background:${C.black};color:#fff;font-size:13px}
.util .in{max-width:1120px;margin:0 auto;padding:7px 24px;display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap}
.util b{color:${C.gold};font-weight:700}
.site-h{border-bottom:4px solid ${C.red};background:#fff}
.site-h .in{max-width:1120px;margin:0 auto;padding:18px 24px;display:flex;justify-content:space-between;align-items:center;gap:24px}
.site-h nav ul{list-style:none;margin:0;padding:0;display:flex;gap:22px;font-size:15px;font-weight:600}
.site-h nav a{color:${C.ink};text-decoration:none}
.site-h nav a:hover{color:${C.redDark};text-decoration:underline}
.wrap{max-width:1120px;margin:0 auto;padding:0 24px}
.crumbs{font-size:14px;color:${C.inkSoft};padding:18px 0 0}
.crumbs a{color:${C.inkSoft}}
.crumbs span[aria-hidden]{margin:0 8px}
.hero{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,.85fr);gap:40px;align-items:center;padding:20px 0 36px}
.kicker{display:inline-block;font-size:13px;font-weight:800;letter-spacing:.1em;text-transform:uppercase;color:${C.redDark};margin-bottom:12px}
h1{font-size:46px;line-height:1.1;letter-spacing:-.02em;margin:0 0 16px;font-weight:800;color:${C.ink}}
.dek{font-size:21px;line-height:1.45;color:${C.inkSoft};margin:0 0 18px}
.meta{display:flex;gap:12px;align-items:center;flex-wrap:wrap;font-size:14px;color:${C.inkSoft}}
.meta .dot{width:4px;height:4px;border-radius:50%;background:${C.line}}
.hero-art{background:${C.panel};border-radius:20px;padding:12px;display:flex;justify-content:center}
.hero-art svg{width:100%;height:auto}
.grid{display:grid;grid-template-columns:minmax(0,1fr) 300px;gap:56px;align-items:start;padding-bottom:48px}
article{max-width:720px}
article p{margin:0 0 18px}
.lead p:first-child{font-size:21px;line-height:1.55}
h2{font-size:28px;line-height:1.2;margin:40px 0 14px;letter-spacing:-.01em;font-weight:800}
.src{font-size:14px;color:${C.inkSoft};margin:-8px 0 18px}
.src a{color:${C.inkSoft}}
ul.can{list-style:none;padding:0;margin:0 0 8px;display:grid;gap:12px}
ul.can li{display:flex;gap:16px;align-items:flex-start;background:${C.panel};border-radius:14px;padding:16px 18px}
ul.can strong{display:block;font-size:18px}
ul.can span.d{display:block;color:${C.inkSoft};font-size:17px;line-height:1.5}
ol.steps{list-style:none;counter-reset:s;padding:0;margin:0 0 16px;display:grid;gap:14px}
ol.steps li{counter-increment:s;position:relative;padding:4px 0 4px 60px;min-height:44px}
ol.steps li::before{content:counter(s);position:absolute;left:0;top:0;width:42px;height:42px;border-radius:50%;background:${C.red};color:#fff;font-weight:800;font-size:19px;display:flex;align-items:center;justify-content:center}
ol.steps strong{display:block}
ol.steps span{color:${C.inkSoft}}
.tip{border-left:5px solid ${C.gold};background:${C.goldTint};padding:14px 18px;border-radius:0 10px 10px 0;font-size:17px}
.fact{background:${C.ink};color:#fff;border-radius:18px;padding:26px 26px 22px;position:relative;overflow:hidden}
.fact::after{content:"";position:absolute;right:-30px;top:-30px;width:120px;height:120px;border-radius:50%;background:${C.red};opacity:.9}
.fact .big{font-size:52px;font-weight:900;line-height:1;letter-spacing:-.02em;position:relative;z-index:1}
.fact .lbl{font-size:19px;font-weight:600;margin:10px 0 14px;line-height:1.35;position:relative;z-index:1}
.fact .note{font-size:13.5px;color:#D5DAE2;border-top:1px solid rgba(255,255,255,.22);padding-top:10px}
.fact .note a{color:#fff}
.fact.inline{display:none;margin:22px 0}
aside .card{border:1px solid ${C.line};border-radius:16px;padding:20px;margin-top:20px}
aside .card h3{font-size:15px;text-transform:uppercase;letter-spacing:.08em;margin:0 0 12px;color:${C.inkSoft}}
aside .card ul{list-style:none;padding:0;margin:0;display:grid;gap:10px;font-size:16px}
aside .card li{display:flex;gap:10px;align-items:center}
aside .sticky{position:sticky;top:20px}
.cta{background:${C.red};color:#fff;border-radius:20px;padding:30px 32px;margin:44px 0 10px;display:flex;gap:24px;align-items:center;justify-content:space-between;flex-wrap:wrap}
.cta h2{color:#fff;margin:0 0 6px;font-size:27px}
.cta p{margin:0;font-size:18px}
.btn{display:inline-flex;align-items:center;gap:10px;background:#fff;color:${C.redDark};font-weight:800;font-size:18px;text-decoration:none;padding:15px 24px;border-radius:999px;white-space:nowrap}
.btn:hover,.btn:focus{background:${C.goldTint};outline:3px solid ${C.gold};outline-offset:2px}
.cta .url{display:block;margin-top:10px;font-size:15px;font-weight:600;color:#fff}
.sources{border-top:1px solid ${C.line};margin-top:36px;padding-top:18px;font-size:15px;color:${C.inkSoft}}
.sources h2{font-size:17px;margin:0 0 8px;text-transform:uppercase;letter-spacing:.08em}
.sources ol{margin:0;padding-left:20px}
.sources a{color:${C.inkSoft}}
footer.site{background:${C.ink};color:#fff;margin-top:20px}
footer.site .in{max-width:1120px;margin:0 auto;padding:36px 24px 28px;display:grid;grid-template-columns:1.3fr 1fr;gap:28px}
footer.site p{margin:8px 0 0;font-size:15px;color:#D5DAE2}
footer.site ul{list-style:none;padding:0;margin:0;display:flex;gap:22px;flex-wrap:wrap;justify-content:flex-end;font-size:15px}
footer.site a{color:#fff}
footer.site .bottom{grid-column:1/-1;border-top:1px solid rgba(255,255,255,.18);padding-top:16px;display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;font-size:13.5px;color:#D5DAE2}
@media (max-width:980px){.grid{grid-template-columns:minmax(0,1fr)}aside{display:none}.fact.inline{display:block}h1{font-size:40px}}
@media (max-width:760px){.site-h nav{display:none}.hero{grid-template-columns:minmax(0,1fr);gap:20px}h1{font-size:34px}.dek{font-size:19px}footer.site .in{grid-template-columns:1fr}footer.site ul{justify-content:flex-start}.cta{padding:24px}}
@media (max-width:420px){body{font-size:17px}h1{font-size:30px}.wrap,.site-h .in{padding-left:16px;padding-right:16px}.fact .big{font-size:44px}}
@page{size:Letter;margin:0.55in 0.6in 0.6in}
@media print{
  body{font-size:12pt;line-height:1.5}
  .util,.site-h nav,.skip,aside,.share{display:none!important}
  .site-h .in,.wrap,footer.site .in{padding-left:0;padding-right:0;max-width:none}
  .site-h{border-bottom-width:3px}
  .hero{grid-template-columns:1.2fr .8fr;gap:24px;padding:8px 0 16px}
  h1{font-size:28pt}.dek{font-size:13.5pt}.lead p:first-child{font-size:13.5pt}
  .grid{grid-template-columns:1fr;padding-bottom:0}
  article{max-width:none}
  h2{font-size:17pt;margin:22px 0 8px;break-after:avoid}
  .fact.inline{display:block;break-inside:avoid}
  ul.can li,ol.steps li,.cta,.tip{break-inside:avoid}
  ul.can span.d{font-size:12pt}.src{font-size:10pt}
  .cta{margin-top:20px;padding:20px 24px}.cta h2{font-size:17pt}
  ul.can{gap:8px}ul.can li{padding:10px 14px}ol.steps{gap:8px}ol.steps li{min-height:36px}ol.steps li::before{width:34px;height:34px;font-size:15px}
  article p{margin:0 0 10px}.lead p:first-child{margin-bottom:10px}
  .hero-art{padding:6px}.sources{margin-top:18px;padding-top:10px}
  footer.site{margin-top:18px;break-inside:avoid;-webkit-print-color-adjust:exact;print-color-adjust:exact}
  footer.site .in{padding:18px 20px}
  *{-webkit-print-color-adjust:exact;print-color-adjust:exact}
  .print-draft{display:block!important}
}
.print-draft{display:none;font-size:10pt;color:${C.inkSoft};margin-top:6px}`;

function srcLine(key, t) {
  const s = SOURCES[key];
  const label = esc(t.lang === 'es' ? s.es : s.en);
  return `<p class="src">${t.sourceLabel}: ${s.url ? `<a href="${s.url}">${label}</a>` : label}</p>`;
}

function build(t) {
  const isEs = t.lang === 'es';
  const factBox = (cls) => `<div class="fact ${cls}" role="note" aria-label="${isEs ? 'Dato clave' : 'Key fact'}">
      <div class="big">${t.fact.big}</div>
      <div class="lbl">${t.fact.label}</div>
      <div class="note"><a href="${SOURCES.june15.url}">${t.fact.note}</a></div>
    </div>`;
  const iconFor = ['file', 'pay', 'plan', 'balance'];
  const sections = t.sections.map((s) => {
    let h = `<h2>${s.h}</h2>`;
    if (s.p) h += s.p.map((p) => `<p>${p}</p>`).join('');
    if (s.fact) h += factBox('inline');
    if (s.list) h += `<ul class="can">${s.list.map(([a, b], i) => `<li>${iconTile(iconFor[i], 52, '#fff')}<span><strong>${a}</strong><span class="d">${b}</span></span></li>`).join('')}</ul>`;
    if (s.steps) h += `<ol class="steps">${s.steps.map(([a, b]) => `<li><strong>${a}</strong><span>${b.replace(HUB_LABEL, `<a href="${HUB_URL}">${HUB_LABEL}</a>`)}</span></li>`).join('')}</ol>`;
    if (s.after) h += `<p class="tip">${s.after}</p>`;
    if (s.source) h += srcLine(s.source, t);
    return h;
  }).join('\n');

  const body = `
<a class="skip" href="#main">${isEs ? 'Saltar al contenido' : 'Skip to main content'}</a>
<div class="util"><div class="in"><span><b>${isEs ? 'Borrador ilustrativo' : 'Illustrative draft'}</b> · ${isEs ? 'Muestra para revisión. No es una publicación oficial del Estado de Maryland.' : 'Sample for review. Not an official State of Maryland publication.'}</span><span>${isEs ? '<a href="01_web-article_EN.html" style="color:#fff" lang="en">English</a>' : '<a href="01_web-article_ES.html" style="color:#fff" lang="es">Español</a>'}</span></div></div>
<header class="site"><div class="site-h"><div class="in">
  <a href="#" aria-label="Comptroller of Maryland home" style="text-decoration:none">${wordmark({ size: 21 })}</a>
  <nav aria-label="${isEs ? 'Principal' : 'Main'}"><ul>${t.nav.map((n) => `<li><a href="#">${n}</a></li>`).join('')}</ul></nav>
</div></div></header>
<main id="main">
<div class="wrap">
  <nav class="crumbs" aria-label="${isEs ? 'Ruta de navegación' : 'Breadcrumb'}">${t.crumbs.map((c, i) => i < t.crumbs.length - 1 ? `<a href="#">${c}</a><span aria-hidden="true">›</span>` : `<span aria-current="page">${c}</span>`).join('')}</nav>
  <div class="hero">
    <div>
      <span class="kicker">${t.kicker}</span>
      <h1>${t.title}</h1>
      <p class="dek">${t.dek}</p>
      <div class="meta"><span>Comptroller of Maryland</span><span class="dot" aria-hidden="true"></span><span>${t.meta}</span><span class="dot" aria-hidden="true"></span>${draftBadge({ size: 11, label: isEs ? 'Borrador ilustrativo' : 'Illustrative draft' })}</div>
      <p class="print-draft">${t.footer.draft}</p>
    </div>
    <div class="hero-art">${heroIllustration({ width: 520, id: 'wa', lang: t.lang })}</div>
  </div>
  <div class="grid">
    <article>
      <div class="lead">${t.lead.map((p) => `<p>${p}</p>`).join('')}</div>
      ${sections}
      <section class="cta" aria-labelledby="cta-h">
        <div><h2 id="cta-h">${t.cta.h}</h2><p>${t.cta.p}</p></div>
        <div><a class="btn" href="${HUB_URL}">${t.cta.btn} <span aria-hidden="true">→</span></a><span class="url">${HUB_LABEL}</span></div>
      </section>
      <section class="sources" aria-labelledby="src-h">
        <h2 id="src-h">${t.sourcesH}</h2>
        <ol>
          <li><a href="${SOURCES.june15.url}">${isEs ? SOURCES.june15.es : SOURCES.june15.en}</a></li>
          <li><a href="${SOURCES.may20.url}">${isEs ? SOURCES.may20.es : SOURCES.may20.en}</a></li>
          <li>${isEs ? SOURCES.budget.es : SOURCES.budget.en}</li>
          <li><a href="${HUB_URL}">Individual Tax Hub, MarylandComptroller.gov</a></li>
        </ol>
      </section>
    </article>
    <aside aria-label="${isEs ? 'Datos y enlaces' : 'Facts and links'}"><div class="sticky">
      ${factBox('')}
      <div class="card"><h3>${isEs ? 'En Tax Connect' : 'In Tax Connect'}</h3><ul>
        ${(isEs ? ['Declarar', 'Pagar estimados', 'Plan de pagos', 'Saldo e historial'] : ['File your return', 'Pay estimated taxes', 'Set up a payment plan', 'Balance and history']).map((x, i) => `<li>${icon(['file', 'pay', 'plan', 'balance'][i], 30)}${x}</li>`).join('')}
      </ul></div>
      <div class="card"><h3>${isEs ? 'Guías' : 'Guides'}</h3><ul>
        <li>${icon('languages', 30)}<span>English · Español · <span lang="zh">中文</span></span></li>
      </ul></div>
    </div></aside>
  </div>
</div>
</main>
<footer class="site"><div class="in">
  <div>${wordmark({ size: 19, onDark: true })}<p>${t.footer.tag}</p><p>${AGENCY_ADDRESS}</p></div>
  <nav aria-label="Footer"><ul>${t.footer.links.map((l) => `<li><a href="#">${l}</a></li>`).join('')}</ul></nav>
  <div class="bottom"><span>${t.footer.draft}</span>${draftBadge({ size: 10.5, onDark: true, label: isEs ? 'Borrador ilustrativo' : 'Illustrative draft' })}</div>
</div></footer>`;
  return doc({ title: `${t.title} | Comptroller of Maryland (illustrative draft)`, lang: t.lang, css: css(), body });
}

export function wordCount(t) {
  const strip = (s) => s.replace(/<[^>]+>/g, ' ');
  const parts = [t.title, t.dek, ...t.lead];
  for (const s of t.sections) {
    parts.push(s.h, ...(s.p || []), ...(s.list || []).flat(), ...(s.steps || []).flat(), s.after || '');
  }
  parts.push(t.fact.big, t.fact.label, t.cta.h, t.cta.p, t.cta.btn);
  return strip(parts.join(' ')).split(/\s+/).filter(Boolean).length;
}

export async function buildWeb() {
  const res = {};
  for (const lang of ['en', 'es']) {
    const t = WEB[lang];
    const html = build(t);
    const L = lang.toUpperCase();
    writeOut(`01_web-article_${L}.html`, html);
    await htmlToPdf(html, `01_web-article_${L}.pdf`, { cssPage: true, cssWidth: 1100 });
    res[lang] = wordCount(t);
  }
  console.log('  web article words:', res);
}
