// 4 · Citizen email, 2 segments x 2 languages. 600px table layout, inline
// styles, no external images (icons are inline SVG; many clients block remote
// images anyway). An "Email details" block sits ABOVE the email, outside it.
import { C, fontFaceCss, FONT_STACK, icon, barDevice, HUB_URL, HUB_LABEL, AGENCY_ADDRESS, AGENCY_HOME } from '../lib/brand.mjs';
import { EMAIL } from '../lib/copy.mjs';
import { writeOut, htmlToPdf } from '../lib/render.mjs';

const F = `font-family:${FONT_STACK.replace(/"/g, "'")}`;

function detailsBlock(t, seg, lang) {
  const isEs = lang === 'es';
  const row = (k, v, tag) => `<tr><td style="${F};font-size:12px;font-weight:700;color:${C.inkSoft};padding:5px 14px 5px 0;vertical-align:top;white-space:nowrap;text-transform:uppercase;letter-spacing:.06em">${k}</td><td style="${F};font-size:14px;color:${C.ink};padding:5px 0;vertical-align:top">${tag ? `<span style="display:inline-block;background:${C.ink};color:#fff;font-size:11px;font-weight:700;border-radius:4px;padding:1px 6px;margin-right:8px">${tag}</span>` : ''}${v}</td></tr>`;
  return `<table role="presentation" class="details" width="600" cellpadding="0" cellspacing="0" border="0" align="center" style="width:600px;max-width:100%;margin:0 auto 18px;background:#fff;border:1px dashed #9AA3AF;border-radius:10px">
  <tr><td style="padding:14px 18px">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
      <tr><td style="${F};font-size:13px;font-weight:800;color:${C.ink};padding-bottom:8px">${isEs ? 'Detalles del correo (no forma parte del mensaje)' : 'Email details (not part of the message)'}</td>
      <td align="right" style="padding-bottom:8px"><span style="${F};display:inline-block;background:${C.black};color:#fff;font-size:10.5px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;border-radius:999px;padding:4px 9px">${isEs ? 'Borrador ilustrativo' : 'Illustrative draft'}</span></td></tr>
    </table>
    <table role="presentation" cellpadding="0" cellspacing="0" border="0">
      ${row(isEs ? 'Segmento' : 'Segment', seg === 'individuals' ? (isEs ? 'Personas y familias' : 'Individual filers and families') : (isEs ? 'Propietarios de empresas' : 'Business owners'))}
      ${row(isEs ? 'Asunto' : 'Subject', t.subjectA, 'A')}
      ${row('', t.subjectB, 'B')}
      ${row(isEs ? 'Preencabezado' : 'Preheader', t.preheader)}
      ${row(isEs ? 'Remitente' : 'From', isEs ? 'Contraloría de Maryland' : 'Comptroller of Maryland')}
    </table>
  </td></tr></table>`;
}

function button(label, href) {
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:6px 0 0">
    <tr><td class="btn" align="center" bgcolor="${C.redDark}" style="border-radius:8px;background:${C.redDark}">
      <!--[if mso]><v:roundrect xmlns:v="urn:schemas-microsoft-com:vml" href="${href}" style="height:52px;v-text-anchor:middle;width:280px" arcsize="16%" fillcolor="${C.redDark}" stroke="f"><center style="color:#ffffff;font-family:Arial,sans-serif;font-size:18px;font-weight:bold">${label}</center></v:roundrect><![endif]-->
      <!--[if !mso]><!--><a href="${href}" style="${F};display:inline-block;font-size:18px;font-weight:800;color:#ffffff;text-decoration:none;padding:16px 34px;border-radius:8px;mso-hide:all">${label}</a><!--<![endif]-->
    </td></tr></table>`;
}

function emailBody(t, seg, lang) {
  const f = EMAIL.footer[lang];
  const isEs = lang === 'es';
  const P = `${F};font-size:17px;line-height:1.6;color:${C.ink};margin:0 0 16px`;
  let middle;
  if (seg === 'individuals') {
    middle = `
      <p style="${P}">${t.intro}</p>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 20px">
        ${t.bullets.map((b, i) => `<tr><td width="52" valign="middle" style="padding:7px 0">${icon(['file', 'pay', 'plan', 'balance'][i], 40)}</td><td valign="middle" style="${F};font-size:17px;line-height:1.45;color:${C.ink};padding:7px 0 7px 8px;font-weight:600">${b}</td></tr>`).join('')}
      </table>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 24px;background:${C.goldTint};border-left:5px solid ${C.gold};border-radius:0 8px 8px 0">
        <tr><td style="padding:16px 18px">
          <p style="${F};font-size:17px;font-weight:800;color:${C.ink};margin:0 0 4px">${t.echeckH}</p>
          <p style="${F};font-size:16px;line-height:1.5;color:${C.ink};margin:0 0 6px">${t.echeck}</p>
          <p style="${F};font-size:12.5px;line-height:1.4;color:${C.inkSoft};margin:0">${t.echeckSrc}</p>
        </td></tr></table>
      ${button(t.btn, HUB_URL)}
      <p style="${F};font-size:14px;color:${C.inkSoft};margin:10px 0 24px">${t.btnNote}</p>
      <p style="${F};font-size:16px;line-height:1.55;color:${C.ink};margin:0 0 8px">${icon('languages', 22, 'style="vertical-align:-5px;margin-right:6px"')}${t.lang.replace(HUB_LABEL, `<a href="${HUB_URL}" class="u" style="color:${C.redDark};font-weight:700">${HUB_LABEL}</a>`)}</p>
      <p style="${F};font-size:16px;line-height:1.55;color:${C.ink};margin:0">${icon('paper', 22, 'style="vertical-align:-5px;margin-right:6px"')}${t.paper}</p>`;
  } else {
    middle = `
      <p style="${P}">${t.intro}</p>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 22px">
        ${t.bullets.map(([a, b], i) => `<tr><td width="56" valign="top" style="padding:10px 0">${icon(['file', 'balance', 'plan'][i], 42)}</td><td valign="top" style="padding:10px 0 10px 8px"><p style="${F};font-size:17px;font-weight:800;color:${C.ink};margin:0 0 2px">${a}</p><p style="${F};font-size:16px;line-height:1.5;color:${C.inkSoft};margin:0">${b}</p></td></tr>`).join('')}
      </table>
      ${button(t.btn, AGENCY_HOME)}
      <p style="${F};font-size:14px;color:${C.inkSoft};margin:10px 0 24px">${t.btnNote}</p>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${C.panel};border-radius:8px"><tr><td style="padding:16px 18px;${F};font-size:15.5px;line-height:1.55;color:${C.ink}">${t.also.replace(HUB_LABEL, `<a href="${HUB_URL}" class="u" style="color:${C.redDark};font-weight:700">${HUB_LABEL}</a>`)}</td></tr></table>`;
  }

  return `<table role="presentation" class="email" width="600" cellpadding="0" cellspacing="0" border="0" align="center" style="width:600px;max-width:100%;margin:0 auto;background:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 6px 24px rgba(28,37,51,.10)">
  <!-- header -->
  <tr><td class="pad" style="padding:22px 32px 18px;border-bottom:4px solid ${C.red}">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
      <td valign="middle" style="width:16px">${barDevice({ h: 30 })}</td>
      <td valign="middle" style="${F};font-size:19px;font-weight:800;color:${C.ink};padding-left:10px;white-space:nowrap">Comptroller of Maryland</td>
      <td align="right" valign="middle"><span style="${F};display:inline-block;background:${C.black};color:#fff;font-size:10px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;border-radius:999px;padding:4px 9px;white-space:nowrap">${isEs ? 'Borrador ilustrativo' : 'Illustrative draft'}</span></td>
    </tr></table>
  </td></tr>
  <!-- hero -->
  <tr><td class="pad" style="background:${C.ink};padding:30px 32px 30px">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
      <td valign="middle" class="stack">
        <p style="${F};font-size:13px;font-weight:800;letter-spacing:.1em;text-transform:uppercase;color:${C.gold};margin:0 0 10px">${t.eyebrow}</p>
        <h1 style="${F};font-size:30px;line-height:1.18;font-weight:800;color:#ffffff;margin:0">${t.h}</h1>
      </td>
      <td valign="middle" align="right" width="120" class="hide-sm" style="padding-left:16px">
        <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td align="center" valign="middle" style="width:104px;height:104px;border-radius:52px;background:#ffffff">${icon(seg === 'individuals' ? 'account' : 'balance', 62)}</td></tr></table>
      </td>
    </tr></table>
  </td></tr>
  <!-- body -->
  <tr><td class="pad" style="padding:30px 32px 32px">
    <p style="${P}">${isEs ? 'Hola:' : 'Hello,'}</p>
    ${middle}
    <p style="${F};font-size:16px;line-height:1.5;color:${C.ink};margin:26px 0 0">${isEs ? 'Atentamente,' : 'Thank you,'}<br><strong>${t.sign}</strong></p>
  </td></tr>
  <!-- footer -->
  <tr><td class="pad" style="background:${C.panel};padding:22px 32px 26px;border-top:1px solid ${C.line}">
    <p style="${F};font-size:13px;line-height:1.55;color:${C.inkSoft};margin:0 0 10px">${f.why}</p>
    <p style="${F};font-size:13px;line-height:1.55;color:${C.inkSoft};margin:0 0 10px">${f.safe}</p>
    <p style="${F};font-size:13px;line-height:1.55;margin:0 0 10px"><a href="#unsubscribe" style="color:${C.ink};font-weight:700">${f.unsub}</a> <span style="color:${C.inkSoft}">&nbsp;·&nbsp;</span> <a href="#preferences" style="color:${C.ink};font-weight:700">${f.prefs}</a> <span style="color:${C.inkSoft}">&nbsp;·&nbsp;</span> <a href="#view" style="color:${C.ink};font-weight:700">${f.view}</a></p>
    <p style="${F};font-size:13px;line-height:1.55;color:${C.inkSoft};margin:0">Comptroller of Maryland · ${AGENCY_ADDRESS}<br>${isEs ? 'Borrador ilustrativo para revisión. No se ha enviado.' : 'Illustrative draft for review. Not sent.'}</p>
  </td></tr>
</table>`;
}

function page(t, seg, lang) {
  const isEs = lang === 'es';
  return `<!DOCTYPE html>
<html lang="${lang}" xmlns="http://www.w3.org/1999/xhtml" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="x-apple-disable-message-reformatting">
<meta name="format-detection" content="telephone=no,address=no,email=no,date=no">
<meta name="robots" content="noindex">
<title>${t.subjectA}</title>
<style>
${fontFaceCss()}
body{margin:0;padding:0;background:#E9E4DC;-webkit-text-size-adjust:100%}
table{border-collapse:collapse}
a{color:${C.redDark}}
svg{display:inline-block}
@media (max-width:640px){
  .outer{padding:12px 8px!important}
  table.email,table.details{width:100%!important;table-layout:fixed}
  .details td{white-space:normal!important}
  .email a.u{word-break:break-all}
  .email td,.email span{white-space:normal!important}
  .email .btn a{padding:15px 22px!important}
  .email h1{word-break:normal}
  .email td.pad{padding-left:20px!important;padding-right:20px!important}
  .email h1{font-size:25px!important}
  .hide-sm{display:none!important}
}
@media print{body{background:#E9E4DC;-webkit-print-color-adjust:exact;print-color-adjust:exact}}
</style>
</head>
<body style="margin:0;padding:0;background:#E9E4DC">
<div style="display:none;max-height:0;overflow:hidden;mso-hide:all;font-size:1px;line-height:1px;color:#E9E4DC">${t.preheader}&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#E9E4DC">
<tr><td class="outer" align="center" style="padding:28px 12px 40px">
${detailsBlock(t, seg, lang)}
${emailBody(t, seg, lang)}
</td></tr>
</table>
</body>
</html>`;
}

export async function buildEmail() {
  for (const seg of ['individuals', 'business']) {
    for (const lang of ['en', 'es']) {
      const t = EMAIL[seg][lang];
      const html = page(t, seg, lang);
      const name = `04_email_${seg}_${lang.toUpperCase()}`;
      writeOut(name + '.html', html);
      await htmlToPdf(html, name + '.pdf', { fit: true, cssWidth: 720, media: 'screen' });
    }
  }
}
