// 2 · 60-second motion-graphic video. Deterministic HTML animation (render(t))
// screenshotted frame by frame in Chromium and piped into ffmpeg.
//   02_video_60s_EN.mp4            1920x1080, titles on screen, no burned captions
//   02_video_60s_EN_1080x1350.mp4  1080x1350 (4:5), captions burned in
//   02_video_60s_EN.srt / _ES.srt / .vtt / _ES.vtt
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import { C, baseCss, icon, iconInner, heroIllustration, barDevice, HUB_LABEL, SOURCES } from '../lib/brand.mjs';
import { CAPTIONS } from '../lib/copy.mjs';
import { browser, out, writeOut } from '../lib/render.mjs';

const FPS = 30, DUR = 60;
const FFMPEG = fs.existsSync('/opt/homebrew/bin/ffmpeg') ? '/opt/homebrew/bin/ffmpeg' : 'ffmpeg';

// ---------------------------------------------------------------- captions
const ts = (s, sep) => {
  const ms = Math.round(s * 1000);
  const h = Math.floor(ms / 3600000), m = Math.floor(ms / 60000) % 60, sec = Math.floor(ms / 1000) % 60, r = ms % 1000;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}${sep}${String(r).padStart(3, '0')}`;
};
function writeCaptions() {
  for (const lang of ['en', 'es']) {
    const cues = CAPTIONS[lang];
    const srt = cues.map(([a, b, txt], i) => `${i + 1}\n${ts(a, ',')} --> ${ts(b, ',')}\n${txt}\n`).join('\n');
    const vtt = 'WEBVTT\n\n' + cues.map(([a, b, txt], i) => `${i + 1}\n${ts(a, '.')} --> ${ts(b, '.')}\n${txt}\n`).join('\n');
    const L = lang === 'en' ? 'EN' : 'ES';
    writeOut(`02_video_60s_${L}.srt`, '﻿' + srt.replace(/\n/g, '\r\n'));
    writeOut(`02_video_60s_${L}.vtt`, vtt);
  }
}

// ---------------------------------------------------------------- page
function page(mode) {
  const wide = mode === 'wide';
  const W = wide ? 1920 : 1080, H = wide ? 1080 : 1350;
  const tile = (name, i) => `<div class="tile" id="tile${i}">${icon(name, wide ? 92 : 80)}</div>`;
  const card3 = [['file', 'File your return.', 'Online, step by step'], ['pay', 'Make a payment,', 'free with eCheck'], ['plan', 'Set up a payment plan.', 'Pay over time']];
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><style>${baseCss()}
html,body{margin:0;width:${W}px;height:${H}px;overflow:hidden;background:#fff}
#stage{position:relative;width:${W}px;height:${H}px;overflow:hidden;background:#fff}
.scene{position:absolute;inset:0;opacity:0;will-change:opacity,transform}
.abs{position:absolute}
.title{font-weight:900;letter-spacing:-.025em;line-height:1.05;color:${C.ink};margin:0}
.word{display:inline-block;will-change:transform,opacity}
.tile{position:absolute;width:${wide ? 150 : 128}px;height:${wide ? 150 : 128}px;border-radius:${wide ? 36 : 30}px;background:#fff;box-shadow:0 14px 34px rgba(28,37,51,.16);display:flex;align-items:center;justify-content:center}
.bug{position:absolute;right:${wide ? 44 : 34}px;top:${wide ? 38 : 32}px;z-index:100;display:flex;align-items:center;gap:10px;background:rgba(26,26,26,.88);color:#fff;font-weight:700;font-size:${wide ? 20 : 22}px;letter-spacing:.06em;text-transform:uppercase;padding:9px 16px;border-radius:999px}
.bug i{width:11px;height:11px;border-radius:50%;background:${C.gold};display:inline-block}
.cap{position:absolute;left:50%;bottom:64px;transform:translateX(-50%);width:960px;text-align:center;z-index:90;opacity:0}
.cap span{display:inline;background:rgba(20,24,32,.88);color:#fff;font-weight:700;font-size:44px;line-height:1.42;padding:6px 18px;border-radius:10px;box-decoration-break:clone;-webkit-box-decoration-break:clone;white-space:pre-line}
.card{background:#fff;border-radius:34px;box-shadow:0 20px 50px rgba(28,37,51,.14)}
.pill{display:inline-flex;align-items:center;gap:12px;border-radius:999px;font-weight:800}
</style></head><body><div id="stage">

<!-- S1 · 0-6 · Your Maryland taxes, all in one place. -->
<div class="scene" id="s1" style="background:${C.panel}">
  <h1 class="abs title" id="s1t" style="${wide ? 'left:140px;top:300px;width:840px;font-size:112px' : 'left:80px;top:150px;width:920px;font-size:104px'}">${'Your Maryland taxes, all in one place.'.split(' ').map((w) => `<span class="word">${w}&nbsp;</span>`).join('')}</h1>
  <div class="abs" id="s1v" style="${wide ? 'left:1040px;top:180px;width:760px;height:720px' : 'left:70px;top:560px;width:940px;height:520px'}">
    <div class="abs card" id="s1card" style="left:0;right:0;top:50%;height:${wide ? 250 : 220}px;transform:translateY(-50%)">
      <div class="abs" style="left:0;right:0;bottom:${wide ? 26 : 20}px;text-align:center;font-weight:800;font-size:${wide ? 30 : 30}px;color:${C.redDark};letter-spacing:.08em;text-transform:uppercase" id="s1lbl">One account</div>
    </div>
    ${['file', 'pay', 'plan', 'balance', 'history'].map(tile).join('')}
  </div>
</div>

<!-- S2 · 6-10 · Meet Maryland Tax Connect. -->
<div class="scene" id="s2" style="background:#fff">
  <div class="abs" id="s2bg" style="inset:0;background:${C.red}"></div>
  <div class="abs" id="s2gold" style="left:0;top:0;bottom:0;width:22px;background:${C.gold}"></div>
  <div class="abs" id="s2txt" style="${wide ? 'left:150px;top:340px;width:1000px' : 'left:80px;top:170px;width:920px'}">
    <div id="s2meet" style="font-weight:800;font-size:${wide ? 64 : 62}px;color:#fff;opacity:.95">Meet</div>
    <div id="s2name" class="title" style="font-size:${wide ? 140 : 136}px;color:#fff;line-height:.98">Maryland<br>Tax Connect.</div>
    <div id="s2bar" style="margin-top:34px;height:16px;width:0;background:linear-gradient(90deg,${C.gold} 0 33%,#fff 33% 66%,${C.black} 66%);border-radius:8px"></div>
  </div>
  <div class="abs" id="s2art" style="${wide ? 'left:1060px;top:190px' : 'left:120px;top:640px'}">${heroIllustration({ width: wide ? 760 : 840, blob: 'rgba(255,255,255,.14)', id: 'v2' + mode })}</div>
</div>

<!-- S3 · 10-22 · File / Pay / Plan -->
<div class="scene" id="s3" style="background:#fff">
  <div class="abs" style="left:0;right:0;bottom:0;height:${wide ? 330 : 0}px;background:${C.panel}"></div>
  <div class="abs" id="s3titles" style="${wide ? 'left:140px;top:150px;width:1640px;height:260px' : 'left:80px;top:140px;width:920px;height:260px'}">
    ${['File your return.', 'Make a payment, free with eCheck.', 'Set up a payment plan.'].map((l, i) => `<h1 class="abs title s3t" id="s3t${i}" style="left:0;top:0;font-size:${wide ? 104 : 90}px;width:100%">${l}</h1>`).join('')}
  </div>
  <div class="abs" id="s3cards" style="${wide ? 'left:140px;right:140px;top:520px;height:380px;display:grid;grid-template-columns:repeat(3,1fr);gap:44px' : 'left:80px;right:80px;top:470px;height:620px;display:grid;grid-template-rows:repeat(3,1fr);gap:26px'}">
    ${card3.map(([ic, a, b], i) => `<div class="card s3c" id="s3c${i}" style="position:relative;display:flex;${wide ? 'flex-direction:column;justify-content:center;padding:44px' : 'align-items:center;gap:34px;padding:26px 40px'};border:5px solid transparent">
      <div style="width:${wide ? 140 : 132}px;height:${wide ? 140 : 132}px;border-radius:34px;background:${C.panel};display:flex;align-items:center;justify-content:center;flex:none">${icon(ic, wide ? 104 : 96)}</div>
      <div><div style="font-weight:900;font-size:${wide ? 46 : 46}px;color:${C.ink};margin-top:${wide ? 26 : 0}px;letter-spacing:-.01em">${a}</div><div style="font-weight:600;font-size:${wide ? 34 : 34}px;color:${C.inkSoft};margin-top:6px">${b}</div></div>
      <div class="abs s3n" style="right:28px;top:24px;width:52px;height:52px;border-radius:50%;background:${C.red};color:#fff;font-weight:900;font-size:28px;display:flex;align-items:center;justify-content:center">${i + 1}</div>
    </div>`).join('')}
  </div>
</div>

<!-- S4 · 22-32 · balance + history -->
<div class="scene" id="s4" style="background:${C.ink}">
  <h1 class="abs title" id="s4t" style="color:#fff;${wide ? 'left:140px;top:330px;width:760px;font-size:96px' : 'left:80px;top:140px;width:920px;font-size:84px'}">${'See your balance and your filing history, any time.'.split(' ').map((w) => `<span class="word">${w}&nbsp;</span>`).join('')}</h1>
  <div class="abs card" id="s4card" style="${wide ? 'left:1000px;top:160px;width:780px;height:760px' : 'left:80px;top:470px;width:920px;height:630px'};padding:44px">
    <div style="display:flex;justify-content:space-between;align-items:center"><div style="font-weight:800;font-size:30px;color:${C.inkSoft}">Your balance</div><div id="s4clock">${icon('history', 64)}</div></div>
    <div style="display:flex;align-items:baseline;gap:24px;margin-top:6px"><div id="s4bal" style="font-weight:900;font-size:${wide ? 110 : 96}px;letter-spacing:-.03em;color:${C.ink};font-variant-numeric:tabular-nums">$0.00</div>
      <div id="s4ok" class="pill" style="background:#E3F1EA;color:${C.green};font-size:30px;padding:10px 22px">✓ Up to date</div></div>
    <div style="display:flex;align-items:flex-end;gap:22px;height:${wide ? 150 : 110}px;margin:26px 0 30px;border-bottom:3px solid ${C.line}">
      ${[0.35, 0.55, 0.8, 0.62, 1].map((h, i) => `<div class="s4bar" data-h="${h}" style="flex:1;height:0;border-radius:10px 10px 0 0;background:${[C.line, C.gold, C.red, C.ink, C.red][i]}"></div>`).join('')}
    </div>
    <div style="font-weight:800;font-size:30px;color:${C.ink};margin-bottom:14px">Filing history</div>
    ${[['2025 return', 'Filed'], ['Estimated payment', 'Paid'], ['2024 return', 'Filed']].slice(0, wide ? 3 : 2).map(([a, b], i) => `<div class="s4row" style="display:flex;justify-content:space-between;align-items:center;background:${C.panel};border-radius:16px;padding:16px 22px;margin-bottom:12px;font-size:30px;font-weight:700;color:${C.ink}"><span>${a}</span><span style="color:${C.green}">✓ ${b}</span></div>`).join('')}
  </div>
</div>

<!-- S5 · 32-42 · 4 billion records -->
<div class="scene" id="s5" style="background:${C.panel}">
  <div class="abs" style="${wide ? 'left:140px;top:120px;width:1640px' : 'left:80px;top:130px;width:920px'}">
    <div style="font-weight:800;font-size:${wide ? 48 : 46}px;color:${C.redDark}">More than</div>
    <div id="s5num" style="font-weight:900;font-size:${wide ? 190 : 104}px;letter-spacing:-.04em;line-height:1;color:${C.ink};font-variant-numeric:tabular-nums">0</div>
    <div id="s5l1" class="title" style="font-size:${wide ? 64 : 58}px;margin-top:14px">records moved to a modern system,</div>
    <div id="s5l2" class="title" style="font-size:${wide ? 64 : 58}px;margin-top:8px;color:${C.redDark}">so you get clearer answers, faster.</div>
  </div>
  <div class="abs" id="s5pipe" style="${wide ? 'left:140px;right:140px;top:690px;height:250px' : 'left:80px;right:80px;top:770px;height:260px'}">
    <div class="abs" style="left:0;top:0;bottom:0;width:${wide ? 300 : 250}px;border-radius:28px;background:#C9CED6;display:flex;flex-direction:column;justify-content:center;align-items:center;gap:12px">
      <div style="display:grid;gap:10px">${[0, 1, 2, 3].map(() => `<div style="width:${wide ? 170 : 140}px;height:14px;border-radius:7px;background:#AEB5C0"></div>`).join('')}</div>
      <div style="font-weight:800;font-size:28px;color:${C.ink}">30+ years old</div>
    </div>
    <div class="abs" style="right:0;top:0;bottom:0;width:${wide ? 300 : 250}px;border-radius:28px;background:${C.red};display:flex;flex-direction:column;justify-content:center;align-items:center;gap:10px">
      ${icon('records', wide ? 110 : 96)}<div style="font-weight:800;font-size:30px;color:#fff">Tax Connect</div>
    </div>
    <div class="abs" id="s5flow" style="left:${wide ? 320 : 265}px;right:${wide ? 320 : 265}px;top:0;bottom:0;overflow:hidden">
      ${Array.from({ length: 28 }, (_, i) => `<div class="pk" style="position:absolute;width:30px;height:22px;border-radius:5px;background:${[C.gold, C.red, C.ink, '#fff'][i % 4]};box-shadow:0 3px 8px rgba(0,0,0,.1)"></div>`).join('')}
    </div>
  </div>
  <div class="abs" id="s5src" style="${wide ? 'left:140px;bottom:52px' : 'left:80px;top:1060px'};font-size:24px;font-weight:600;color:${C.inkSoft}">Source: ${SOURCES.june15.en}</div>
</div>

<!-- S6 · 42-50 · Create your free account -->
<div class="scene" id="s6" style="background:${C.goldTint}">
  <h1 class="abs title" id="s6t" style="${wide ? 'left:140px;top:330px;width:820px;font-size:104px' : 'left:80px;top:140px;width:920px;font-size:90px'}">${'Create your free account before filing season.'.split(' ').map((w) => `<span class="word">${w}&nbsp;</span>`).join('')}</h1>
  <div class="abs card" id="s6card" style="${wide ? 'left:1080px;top:170px;width:680px;height:740px' : 'left:150px;top:480px;width:780px;height:610px'};padding:${wide ? 50 : 40}px">
    <div style="display:flex;align-items:center;gap:16px;margin-bottom:${wide ? 34 : 22}px">${barDevice({ h: 44 })}<div style="font-weight:900;font-size:38px;color:${C.ink}">Create your account</div></div>
    ${['Name', 'Email', 'Password'].map((f, i) => `<div style="margin-bottom:${wide ? 26 : 18}px"><div style="font-weight:700;font-size:26px;color:${C.inkSoft};margin-bottom:8px">${f}</div><div style="position:relative;height:${wide ? 66 : 58}px;border:3px solid ${C.line};border-radius:14px;background:#fff;overflow:hidden"><div class="s6fill" style="position:absolute;left:18px;top:50%;height:16px;margin-top:-8px;width:0;border-radius:8px;background:${C.ink};opacity:.75"></div><div class="s6chk" style="position:absolute;right:14px;top:50%;margin-top:-18px;opacity:0">${icon('check', 36)}</div></div></div>`).join('')}
    <div id="s6btn" style="margin-top:${wide ? 30 : 16}px;background:${C.redDark};color:#fff;font-weight:900;font-size:34px;text-align:center;border-radius:16px;padding:22px">Create your free account</div>
    <div id="s6done" class="abs" style="inset:0;border-radius:34px;background:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:22px;opacity:0">
      ${icon('check', 170)}<div style="font-weight:900;font-size:50px;color:${C.ink}">You’re all set</div><div style="font-weight:600;font-size:30px;color:${C.inkSoft}">Ready for filing season</div>
    </div>
  </div>
</div>

<!-- S7 · 50-56 · URL + languages -->
<div class="scene" id="s7" style="background:${C.red}">
  <div class="abs" style="left:0;right:0;bottom:0;height:22px;background:${C.gold}"></div>
  <div class="abs" style="${wide ? 'left:140px;right:140px;top:300px' : 'left:70px;right:70px;top:230px'}">
    <div style="font-weight:800;font-size:${wide ? 48 : 46}px;color:#fff;margin-bottom:26px">Get started at</div>
    <div id="s7bar" style="display:flex;align-items:center;gap:22px;background:#fff;border-radius:999px;padding:${wide ? '30px 46px' : '24px 24px'};box-shadow:0 18px 40px rgba(0,0,0,.18)">
      <svg width="${wide ? 54 : 40}" height="${wide ? 54 : 40}" viewBox="0 0 64 64" style="flex:none">${iconInner('lock')}</svg>
      <div style="font-weight:900;font-size:${wide ? 64 : 37}px;color:${C.ink};letter-spacing:-.02em;white-space:nowrap"><span id="s7url"></span><span id="s7cur" style="display:inline-block;width:5px;height:1em;background:${C.redDark};vertical-align:-0.12em;margin-left:4px"></span></div>
    </div>
    <div id="s7g" style="margin-top:${wide ? 70 : 80}px;display:flex;align-items:center;gap:22px;flex-wrap:wrap">
      <div style="font-weight:800;font-size:${wide ? 56 : 52}px;color:#fff;margin-right:8px;width:${wide ? 'auto' : '100%'}">Guides in</div>
      ${['English', 'Español', '中文'].map((l, i) => `<div class="pill s7p" style="background:#fff;color:${C.ink};font-size:${wide ? 52 : 50}px;padding:${wide ? '16px 38px' : '14px 34px'}" lang="${['en', 'es', 'zh'][i]}">${l}</div>`).join('')}
    </div>
  </div>
</div>

<!-- END · 56-60 -->
<div class="scene" id="s8" style="background:#fff">
  <div class="abs" id="s8in" style="left:0;right:0;top:${wide ? 330 : 430}px;display:flex;flex-direction:column;align-items:center;gap:${wide ? 30 : 30}px">
    <div style="display:flex;align-items:center;gap:30px">${barDevice({ h: wide ? 120 : 104 })}<div style="font-weight:900;font-size:${wide ? 92 : 64}px;color:${C.ink};letter-spacing:-.02em;line-height:1">Comptroller<br>of Maryland</div></div>
    <div style="font-weight:800;font-size:${wide ? 44 : 42}px;color:${C.redDark};margin-top:20px">Maryland Tax Connect</div>
    <div style="font-weight:700;font-size:${wide ? 40 : 36}px;color:${C.ink}">${HUB_LABEL}</div>
    <div style="font-weight:600;font-size:${wide ? 26 : 26}px;color:${C.inkSoft};margin-top:16px">Illustrative draft for review. Not an official publication.</div>
  </div>
  <div class="abs" style="left:0;right:0;bottom:0;height:22px;background:linear-gradient(90deg,${C.gold} 0 33.3%,${C.black} 33.3% 66.6%,${C.red} 66.6%)"></div>
</div>

<div class="bug"><i></i>Illustrative draft</div>
${wide ? '' : '<div class="cap" id="cap"><span id="capt"></span></div>'}
</div>
<script>
const WIDE = ${wide};
const CAPS = ${JSON.stringify(CAPTIONS.en)};
const URL = ${JSON.stringify(HUB_LABEL)};
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const seg = (t, a, b) => clamp((t - a) / (b - a));
const eo = (x) => 1 - Math.pow(1 - x, 3);
const eio = (x) => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const eback = (x) => { const c1 = 1.5, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const SC = [['#s1', 0, 6.25], ['#s2', 6, 10.25], ['#s3', 10, 22.25], ['#s4', 22, 32.25], ['#s5', 32, 42.25], ['#s6', 42, 50.25], ['#s7', 50, 56.25], ['#s8', 56, 61]];
function words(sel, t, t0, step) {
  $$(sel + ' .word').forEach((w, i) => { const p = eo(seg(t, t0 + i * step, t0 + i * step + .55)); w.style.opacity = p; w.style.transform = 'translateY(' + (1 - p) * 60 + 'px)'; });
}
let V1 = null;
function render(t) {
  // scene envelopes (cross-fade with a gentle push)
  for (const [id, a, b] of SC) {
    const el = $(id);
    const fin = a === 0 ? 1 : eio(seg(t, a, a + .5));
    const fout = b >= 60 ? 1 : 1 - eio(seg(t, b - .5, b));
    const o = Math.min(fin, fout);
    el.style.opacity = o;
    el.style.display = o <= 0.001 ? 'none' : 'block';
    el.style.transform = 'scale(' + (1 + (1 - fin) * .03) + ')';
  }
  // S1
  if (t < 6.5) {
    words('#s1t', t, .25, .14);
    if (!V1) { const r = $('#s1v').getBoundingClientRect(); V1 = { w: r.width, h: r.height }; }
    const T = WIDE ? 150 : 128, n = 5;
    const scatter = WIDE ? [[.04, .02, -14], [.68, .0, 10], [.82, .58, -8], [.08, .74, 12], [.42, .36, -4]] : [[.02, .0, -14], [.74, .04, 10], [.8, .62, -8], [.1, .7, 12], [.42, .3, -4]];
    const gap = (V1.w - 60 - n * T) / (n - 1);
    $$('#s1v .tile').forEach((el, i) => {
      const pin = eback(seg(t, .5 + i * .18, 1.1 + i * .18));
      const mv = eio(seg(t, 2.6 + i * .06, 4.0 + i * .06));
      const [sx, sy, sr] = scatter[i];
      const x0 = sx * (V1.w - T), y0 = sy * (V1.h - T);
      const x1 = 30 + i * (T + gap), y1 = V1.h / 2 - T / 2 - (WIDE ? 26 : 22);
      const fl = Math.sin(t * 1.6 + i) * 8 * (1 - mv);
      el.style.left = (x0 + (x1 - x0) * mv) + 'px';
      el.style.top = (y0 + (y1 - y0) * mv + fl) + 'px';
      el.style.opacity = clamp(pin * 1.4);
      el.style.transform = 'scale(' + (.4 + .6 * pin) + ') rotate(' + sr * (1 - mv) + 'deg)';
      el.style.boxShadow = mv > .95 ? 'none' : '';
      el.style.background = mv > .95 ? '${C.panel}' : '#fff';
    });
    const c = eo(seg(t, 3.5, 4.4));
    $('#s1card').style.opacity = c; $('#s1card').style.transform = 'translateY(-50%) scale(' + (.92 + .08 * c) + ')';
    $('#s1lbl').style.opacity = eo(seg(t, 4.2, 4.8));
  }
  // S2
  if (t > 5.5 && t < 10.5) {
    const w = eio(seg(t, 6.0, 6.7));
    $('#s2bg').style.clipPath = 'inset(0 ' + (1 - w) * 100 + '% 0 0)';
    $('#s2gold').style.transform = 'translateX(' + (w * (${W} - 22)) + 'px)';
    $('#s2gold').style.opacity = 1 - seg(t, 6.6, 6.9);
    const m = eo(seg(t, 6.5, 7.1)); $('#s2meet').style.opacity = m; $('#s2meet').style.transform = 'translateY(' + (1 - m) * 40 + 'px)';
    const nm = eo(seg(t, 6.75, 7.5)); $('#s2name').style.opacity = nm; $('#s2name').style.transform = 'translateY(' + (1 - nm) * 70 + 'px)';
    $('#s2bar').style.width = (eio(seg(t, 7.3, 8.2)) * ${wide ? 460 : 420}) + 'px';
    const a = eo(seg(t, 7.2, 8.3)); $('#s2art').style.opacity = a; $('#s2art').style.transform = (WIDE ? 'translateX(' : 'translateY(') + (1 - a) * 160 + 'px) translateY(' + Math.sin(t * 1.2) * 6 + 'px)';
  }
  // S3
  if (t > 9.5 && t < 22.5) {
    const beats = [10.0, 14.0, 18.0];
    beats.forEach((b, i) => {
      const end = i < 2 ? beats[i + 1] : 99;
      const ti = $('#s3t' + i);
      const pin = eo(seg(t, b + .25, b + .85)), pout = eio(seg(t, end - .1, end + .35));
      ti.style.opacity = Math.min(pin, 1 - pout);
      ti.style.transform = 'translateY(' + ((1 - pin) * 50 - pout * 40) + 'px)';
      const c = $('#s3c' + i);
      const cin = eback(seg(t, b + .35, b + 1.05));
      c.style.opacity = clamp(cin * 1.3);
      c.style.transform = 'translateY(' + (1 - cin) * 80 + 'px) scale(' + (t >= b && t < end ? 1.03 : 1) + ')';
      const act = t >= b + .3 && t < end;
      c.style.borderColor = act ? '${C.red}' : 'transparent';
      c.style.boxShadow = act ? '0 26px 60px rgba(200,18,44,.20)' : '0 12px 30px rgba(28,37,51,.10)';
    });
  }
  // S4
  if (t > 21.5 && t < 32.5) {
    words('#s4t', t, 22.4, .1);
    const cd = eo(seg(t, 22.6, 23.6)); $('#s4card').style.opacity = cd; $('#s4card').style.transform = 'translateY(' + (1 - cd) * 70 + 'px)';
    const b = eio(seg(t, 24.0, 27.0)); const v = 1240 * (1 - b);
    $('#s4bal').textContent = '$' + v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    const ok = eback(seg(t, 27.1, 27.6)); $('#s4ok').style.opacity = clamp(ok); $('#s4ok').style.transform = 'scale(' + (.6 + .4 * ok) + ')';
    $$('.s4bar').forEach((el, i) => { el.style.height = (eo(seg(t, 23.4 + i * .18, 24.4 + i * .18)) * el.dataset.h * 100) + '%'; });
    $$('.s4row').forEach((el, i) => { const p = eo(seg(t, 27.6 + i * .45, 28.3 + i * .45)); el.style.opacity = p; el.style.transform = 'translateX(' + (1 - p) * 60 + 'px)'; });
    $('#s4clock').style.transform = 'rotate(' + (seg(t, 28, 31.5) * -360) + 'deg)';
  }
  // S5
  if (t > 31.5 && t < 42.5) {
    const c = eo(seg(t, 32.4, 35.6));
    const n = Math.round(4e9 * c);
    $('#s5num').textContent = n.toLocaleString('en-US') + (c >= 1 ? '+' : '');
    const l1 = eo(seg(t, 34.6, 35.4)); $('#s5l1').style.opacity = l1; $('#s5l1').style.transform = 'translateY(' + (1 - l1) * 30 + 'px)';
    const l2 = eo(seg(t, 37.0, 37.8)); $('#s5l2').style.opacity = l2; $('#s5l2').style.transform = 'translateY(' + (1 - l2) * 30 + 'px)';
    const pp = eo(seg(t, 32.4, 33.2)); $('#s5pipe').style.opacity = pp;
    const fw = $('#s5flow').getBoundingClientRect(); const FW = fw.width, FH = fw.height;
    const speed = 1 + 2.2 * eio(seg(t, 33, 36));
    $$('#s5flow .pk').forEach((el, i) => {
      const lane = (i * 37) % 7 / 6;
      const ph = ((t - 32) * .28 * speed + i / 28) % 1;
      el.style.left = (ph * (FW + 30) - 30) + 'px';
      el.style.top = (20 + lane * (FH - 62)) + 'px';
      el.style.opacity = clamp(Math.min(ph * 6, (1 - ph) * 6)) * pp;
    });
    $('#s5src').style.opacity = eo(seg(t, 35.0, 35.8));
  }
  // S6
  if (t > 41.5 && t < 50.5) {
    words('#s6t', t, 42.4, .1);
    const cd = eo(seg(t, 42.6, 43.5)); $('#s6card').style.opacity = cd; $('#s6card').style.transform = 'translateY(' + (1 - cd) * 70 + 'px)';
    const ws = [.46, .62, .36];
    $$('.s6fill').forEach((el, i) => { const p = seg(t, 43.6 + i * .9, 44.3 + i * .9); el.style.width = (p * ws[i] * 100) + '%'; el.style.borderRadius = i === 2 ? '8px' : '8px'; });
    $$('.s6chk').forEach((el, i) => { const p = eback(seg(t, 44.35 + i * .9, 44.75 + i * .9)); el.style.opacity = clamp(p); el.style.transform = 'scale(' + (.5 + .5 * p) + ')'; });
    const press = seg(t, 46.6, 46.8) - seg(t, 46.8, 47.0);
    $('#s6btn').style.transform = 'scale(' + (1 - press * .05) + ')';
    $('#s6btn').style.boxShadow = '0 0 0 ' + (Math.sin(clamp((t - 46) / 1.1) * Math.PI) * 14) + 'px rgba(240,165,0,.45)';
    const dn = eo(seg(t, 47.2, 47.8)); $('#s6done').style.opacity = dn; $('#s6done').style.transform = 'scale(' + (.96 + .04 * dn) + ')';
  }
  // S7
  if (t > 49.5 && t < 56.5) {
    const k = Math.floor(URL.length * seg(t, 50.5, 52.6));
    $('#s7url').textContent = URL.slice(0, k);
    $('#s7cur').style.opacity = (t < 52.6 || Math.floor(t * 2.2) % 2 === 0) ? 1 : 0;
    const b = eo(seg(t, 50.2, 50.8)); $('#s7bar').style.opacity = b; $('#s7bar').style.transform = 'scale(' + (.94 + .06 * b) + ')';
    const g = eo(seg(t, 52.9, 53.4)); $('#s7g').style.opacity = g;
    $$('.s7p').forEach((el, i) => { const p = eback(seg(t, 53.2 + i * .3, 53.7 + i * .3)); el.style.opacity = clamp(p); el.style.transform = 'scale(' + (.6 + .4 * p) + ')'; });
  }
  // END
  if (t > 55.5) {
    const p = eo(seg(t, 56.3, 57.2)); $('#s8in').style.opacity = p; $('#s8in').style.transform = 'translateY(' + (1 - p) * 40 + 'px)';
  }
  // captions (4:5 cut only)
  if (!WIDE) {
    const c = CAPS.find(([a, b]) => t >= a && t < b);
    const cap = $('#cap');
    if (c) { $('#capt').textContent = c[2]; cap.style.opacity = Math.min(seg(t, c[0], c[0] + .15), 1 - seg(t, c[1] - .15, c[1])); }
    else cap.style.opacity = 0;
  }
}
window.render = render;
render(0);
</script></body></html>`;
}

async function renderCut(mode, file) {
  const wide = mode === 'wide';
  const W = wide ? 1920 : 1080, H = wide ? 1080 : 1350;
  const b = await browser();
  const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  const pg = await ctx.newPage();
  await pg.setContent(page(mode), { waitUntil: 'load' });
  await pg.evaluate(() => document.fonts.ready);
  const ff = spawn(FFMPEG, ['-hide_banner', '-loglevel', 'error', '-y',
    '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'png', '-i', '-',
    '-f', 'lavfi', '-i', 'anullsrc=channel_layout=stereo:sample_rate=48000',
    '-map', '0:v', '-map', '1:a',
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '17', '-pix_fmt', 'yuv420p', '-profile:v', 'high', '-level', '4.1', '-r', String(FPS),
    '-g', String(FPS * 2), '-c:a', 'aac', '-b:a', '128k', '-t', String(DUR),
    '-metadata', 'title=Maryland Tax Connect (illustrative draft)', '-metadata', 'comment=Illustrative draft. Comptroller of Maryland.',
    '-movflags', '+faststart', out(file)], { stdio: ['pipe', 'inherit', 'inherit'] });
  const done = new Promise((res, rej) => ff.on('close', (c) => (c === 0 ? res() : rej(new Error('ffmpeg exit ' + c)))));
  const N = FPS * DUR;
  const t0 = Date.now();
  for (let f = 0; f < N; f++) {
    await pg.evaluate((t) => window.render(t), f / FPS);
    const buf = await pg.screenshot({ type: 'png', animations: 'disabled', caret: 'initial' });
    if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
    if (f % 300 === 0) console.log(`  ${file}: frame ${f}/${N} (${((Date.now() - t0) / 1000).toFixed(0)}s)`);
  }
  ff.stdin.end();
  await done;
  await ctx.close();
}

/** Render single stills (used for QA and thumbnails). */
export async function stills(mode, times, prefix, dir) {
  const wide = mode === 'wide';
  const b = await browser();
  const ctx = await b.newContext({ viewport: { width: wide ? 1920 : 1080, height: wide ? 1080 : 1350 } });
  const pg = await ctx.newPage();
  await pg.setContent(page(mode), { waitUntil: 'load' });
  await pg.evaluate(() => document.fonts.ready);
  const files = [];
  for (const t of times) {
    await pg.evaluate((x) => window.render(x), t);
    const p = `${dir}/${prefix}_${String(t).replace('.', '_')}.png`;
    await pg.screenshot({ path: p });
    files.push(p);
  }
  await ctx.close();
  return files;
}

export async function buildVideo() {
  writeCaptions();
  if (process.env.SKIP_VIDEO_RENDER) return;
  await renderCut('wide', '02_video_60s_EN.mp4');
  await renderCut('tall', '02_video_60s_EN_1080x1350.mp4');
}
