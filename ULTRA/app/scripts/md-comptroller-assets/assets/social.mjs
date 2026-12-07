// 3 · Social set: platform-native PNGs + the EN/ES copy deck (.docx via python-docx).
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { C, baseCss, wordmark, draftBadge, icon, heroIllustration, HUB_LABEL, ROOT } from '../lib/brand.mjs';
import { SOCIAL, SOCIAL_IMAGE_TEXT as T, ALT } from '../lib/copy.mjs';
import { htmlToPng, out, CACHE } from '../lib/render.mjs';

const frame = (w, h, inner, bg = '#fff') => `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><style>${baseCss()}
html,body{margin:0;width:${w}px;height:${h}px;overflow:hidden;background:${bg}}
.c{position:relative;width:${w}px;height:${h}px;overflow:hidden}
.abs{position:absolute}
.eb{font-weight:800;letter-spacing:.1em;text-transform:uppercase}
.h{font-weight:900;letter-spacing:-.025em;line-height:1.04;margin:0}
.url{font-weight:800}
</style></head><body><div class="c">${inner}</div></body></html>`;

function landscape(w, h, { eyebrow, h: head, sub, bullets, chips }, id) {
  // Left: copy on white. Right: red panel with the hero illustration.
  const k = w / 1200; // scale factor
  const s = (v) => Math.round(v * k);
  const panelW = s(500);
  return frame(w, h, `
    <div class="abs" style="right:0;top:0;bottom:0;width:${panelW}px;background:${C.red}"></div>
    <div class="abs" style="right:${panelW}px;top:0;bottom:0;width:${s(12)}px;background:${C.gold}"></div>
    <div class="abs" style="right:${s(4)}px;top:50%;transform:translateY(-50%);width:${s(486)}px">${heroIllustration({ width: s(486), blob: 'rgba(255,255,255,.16)', id })}</div>
    <div class="abs" style="left:${s(60)}px;top:${s(52)}px">${wordmark({ size: s(22) })}</div>
    <div class="abs" style="left:${s(60)}px;top:${s(bullets ? 150 : 170)}px;width:${w - panelW - s(110)}px">
      <div class="eb" style="font-size:${s(17)}px;color:${C.redDark};margin-bottom:${s(14)}px">${eyebrow}</div>
      <h1 class="h" style="font-size:${s(bullets ? 50 : 60)}px;color:${C.ink}">${head}</h1>
      ${sub ? `<p style="font-size:${s(25)}px;line-height:1.35;color:${C.ink};margin:${s(20)}px 0 0;font-weight:500">${sub}</p>` : ''}
      ${chips ? `<div style="display:flex;gap:${s(10)}px;margin-top:${s(26)}px;flex-wrap:wrap">${chips.map((c, i) => `<span style="display:inline-flex;align-items:center;gap:${s(8)}px;background:${C.panel};border-radius:999px;padding:${s(8)}px ${s(18)}px ${s(8)}px ${s(10)}px;font-size:${s(20)}px;font-weight:700;color:${C.ink}">${icon(['file', 'pay', 'balance'][i], s(34))}${c}</span>`).join('')}</div>` : ''}
      ${bullets ? `<ul style="list-style:none;padding:0;margin:${s(22)}px 0 0;display:grid;grid-template-columns:1fr 1fr;gap:${s(10)}px ${s(18)}px">${bullets.map((b, i) => `<li style="display:flex;align-items:center;gap:${s(10)}px;font-size:${s(21)}px;font-weight:700;color:${C.ink}">${icon(['file', 'pay', 'plan', 'balance'][i], s(38))}${b}</li>`).join('')}</ul>` : ''}
    </div>
    <div class="abs url" style="left:${s(60)}px;bottom:${s(48)}px;font-size:${s(23)}px;color:${C.ink}">${HUB_LABEL.replace('MarylandComptroller.gov', `<span style="color:${C.redDark}">MarylandComptroller.gov</span>`)}</div>
    <div class="abs" style="right:${s(28)}px;bottom:${s(26)}px">${draftBadge({ size: s(14), onDark: true })}</div>
  `);
}

function ig1() {
  return frame(1080, 1350, `
    <div class="abs" style="inset:0;background:${C.red}"></div>
    <div class="abs" style="left:0;right:0;bottom:0;height:16px;background:${C.gold}"></div>
    <div class="abs" style="left:80px;top:80px;background:#fff;border-radius:16px;padding:16px 22px">${wordmark({ size: 26 })}</div>
    <h1 class="abs h" style="left:80px;right:80px;top:230px;font-size:104px;color:#fff">Your Maryland taxes, all in one place</h1>
    <div class="abs" style="left:70px;top:690px">${heroIllustration({ width: 900, blob: 'rgba(255,255,255,.14)', id: 'ig1' })}</div>
    <div class="abs" style="right:70px;top:96px;font-size:26px;font-weight:800;color:#fff">1 / 3</div>
    <div class="abs" style="left:80px;bottom:60px">${draftBadge({ size: 20, onDark: true })}</div>
    <div class="abs" style="right:80px;bottom:56px;font-size:26px;font-weight:800;color:#fff">Swipe →</div>`);
}
function ig2() {
  const rows = [['file', 'File', 'File your return online.'], ['pay', 'Pay', 'Pay estimated taxes, free with eCheck.'], ['balance', 'Track your balance', 'See your balance and history in real time.']];
  return frame(1080, 1350, `
    <div class="abs" style="inset:0;background:${C.panel}"></div>
    <div class="abs" style="left:0;top:0;bottom:0;width:16px;background:${C.red}"></div>
    <div class="abs" style="left:80px;top:80px">${wordmark({ size: 26 })}</div>
    <div class="abs" style="right:80px;top:92px;font-size:26px;font-weight:800;color:${C.ink}">2 / 3</div>
    <h1 class="abs h" style="left:80px;right:60px;top:210px;font-size:86px;color:${C.ink}">File <span style="color:${C.red}">·</span> Pay <span style="color:${C.red}">·</span> Track your balance</h1>
    <div class="abs" style="left:80px;right:80px;top:560px;display:grid;gap:26px">
      ${rows.map(([ic, a, b]) => `<div style="display:flex;gap:34px;align-items:center;background:#fff;border-radius:28px;padding:30px 36px;box-shadow:0 8px 24px rgba(28,37,51,.08)">${icon(ic, 112)}<div><div style="font-size:46px;font-weight:900;color:${C.ink};letter-spacing:-.01em">${a}</div><div style="font-size:31px;line-height:1.3;color:${C.ink};margin-top:4px">${b}</div></div></div>`).join('')}
    </div>
    <div class="abs" style="left:80px;bottom:60px">${draftBadge({ size: 20 })}</div>
    <div class="abs" style="right:80px;bottom:56px;font-size:26px;font-weight:800;color:${C.ink}">Swipe →</div>`);
}
function ig3() {
  return frame(1080, 1350, `
    <div class="abs" style="inset:0;background:${C.ink}"></div>
    <div class="abs" style="right:-160px;top:-160px;width:560px;height:560px;border-radius:50%;background:${C.red}"></div>
    <div class="abs" style="right:150px;top:250px;width:120px;height:120px;border-radius:50%;background:${C.gold}"></div>
    <div class="abs" style="left:80px;top:80px">${wordmark({ size: 26, onDark: true })}</div>
    <div class="abs" style="right:80px;top:92px;font-size:26px;font-weight:800;color:#fff;z-index:2">3 / 3</div>
    <div class="abs" style="left:80px;top:300px;background:#fff;border-radius:36px;width:150px;height:150px;display:flex;align-items:center;justify-content:center">${icon('account', 104)}</div>
    <h1 class="abs h" style="left:80px;right:80px;top:500px;font-size:92px;color:#fff">Create your free account before filing season.</h1>
    <div class="abs" style="left:80px;right:80px;top:960px;background:#fff;border-radius:24px;padding:30px 34px">
      <div style="font-size:24px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:${C.redDark}">Visit</div>
      <div style="font-size:36px;font-weight:900;color:${C.ink};letter-spacing:-.01em;margin-top:6px">${HUB_LABEL}</div>
      <div style="display:flex;gap:14px;align-items:center;font-size:28px;color:${C.ink};margin-top:16px">${icon('languages', 44)}Guides in English, Spanish and Chinese</div>
    </div>
    <div class="abs" style="left:80px;bottom:60px">${draftBadge({ size: 20, onDark: true })}</div>`);
}

export async function buildSocial() {
  await htmlToPng(landscape(1200, 627, T.linkedin.en, 'li'), '03_social_linkedin_1200x627.png', { width: 1200, height: 627 });
  await htmlToPng(landscape(1200, 630, T.facebook.en, 'fb'), '03_social_facebook_1200x630.png', { width: 1200, height: 630 });
  await htmlToPng(landscape(1600, 900, T.x.en, 'x'), '03_social_x_1600x900.png', { width: 1600, height: 900 });
  await htmlToPng(ig1(), '03_social_instagram_1080x1350_1.png', { width: 1080, height: 1350 });
  await htmlToPng(ig2(), '03_social_instagram_1080x1350_2.png', { width: 1080, height: 1350 });
  await htmlToPng(ig3(), '03_social_instagram_1080x1350_3.png', { width: 1080, height: 1350 });

  // Copy deck (.docx) — python-docx, data passed as JSON.
  fs.mkdirSync(CACHE, { recursive: true });
  const data = {
    out: out('03_social_copy_EN-ES.docx'),
    posts: [
      { platform: 'LinkedIn', audience: 'Business owners and tax preparers', images: [['03_social_linkedin_1200x627.png', '1200 x 627', ALT.linkedin]], en: SOCIAL.linkedin.en, es: SOCIAL.linkedin.es, limit: 3000, tags: '#MarylandTaxConnect' },
      { platform: 'Facebook', audience: 'Individual filers and families', images: [['03_social_facebook_1200x630.png', '1200 x 630', ALT.facebook]], en: SOCIAL.facebook.en, es: SOCIAL.facebook.es, limit: 63206, tags: '#MarylandTaxConnect' },
      { platform: 'Instagram (3-card carousel)', audience: 'Individual filers and families', images: [
        ['03_social_instagram_1080x1350_1.png', '1080 x 1350', ALT.instagram1],
        ['03_social_instagram_1080x1350_2.png', '1080 x 1350', ALT.instagram2],
        ['03_social_instagram_1080x1350_3.png', '1080 x 1350', ALT.instagram3]], en: SOCIAL.instagram.en, es: SOCIAL.instagram.es, limit: 2200, tags: '#MarylandTaxConnect #Maryland',
        cards: SOCIAL.instagram.cards },
      { platform: 'X', audience: 'Individual filers and families', images: [['03_social_x_1600x900.png', '1600 x 900', ALT.x]], en: SOCIAL.x.en, es: SOCIAL.x.es, limit: 280, tags: '(none; keeps the post under the limit)' },
    ],
  };
  const jp = path.join(CACHE, 'social.json');
  fs.writeFileSync(jp, JSON.stringify(data));
  execFileSync('python3', [path.join(ROOT, 'social_docx.py'), jp], { stdio: 'inherit' });
}
