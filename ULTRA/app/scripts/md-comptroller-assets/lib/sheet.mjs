// Shared CSS for fixed-size US Letter documents (bulletin, one-pager).
// Print: exact 8.5 x 11 in pages. Screen: pages shown as sheets on a soft
// background, centered; below 880px they reflow to the viewport width.
import { C, baseCss } from './brand.mjs';

export const sheetCss = () => `${baseCss()}
@page{size:Letter;margin:0}
html{background:#E9E4DC}
body{background:#E9E4DC;padding:28px 0 40px;font-size:11pt;line-height:1.45}
.pg{position:relative;width:8.5in;height:11in;margin:0 auto 28px;background:#fff;box-shadow:0 10px 30px rgba(28,37,51,.16);overflow:hidden}
.pg-in{position:absolute;inset:0.55in 0.6in 0.62in}
.pfoot{position:absolute;left:0.6in;right:0.6in;bottom:0.28in;display:flex;justify-content:space-between;align-items:center;font-size:8.5pt;color:${C.inkSoft};border-top:1px solid ${C.line};padding-top:0.07in}
h1,h2,h3{color:${C.ink};margin:0}
.eyebrow{font-size:9pt;font-weight:800;letter-spacing:.1em;text-transform:uppercase;color:${C.redDark}}
.src{font-size:8.5pt;line-height:1.35;color:${C.inkSoft}}
.tag{display:inline-block;font-size:7.5pt;font-weight:800;letter-spacing:.06em;text-transform:uppercase;border-radius:4px;padding:2px 6px;vertical-align:2px}
.tag.ill{background:${C.goldTint};color:#6B4A00;border:1px solid ${C.goldDeep}}
.tag.real{background:#E3F1EA;color:${C.green};border:1px solid #9CC9B2}
@media print{html,body{background:#fff;padding:0}.pg{margin:0;box-shadow:none;break-after:page}.pg:last-child{break-after:auto}*{-webkit-print-color-adjust:exact;print-color-adjust:exact}}
@media screen and (max-width:880px){
  body{padding:0}
  .pg{width:auto;height:auto;margin:0 0 12px;box-shadow:none}
  .pg-in{position:static;padding:24px 18px 16px}
  .pfoot{position:static;margin:0 18px;padding:10px 0 18px;flex-wrap:wrap;gap:6px}
  .cols{display:block!important}
  .cols>*{margin-bottom:16px}
}`;
