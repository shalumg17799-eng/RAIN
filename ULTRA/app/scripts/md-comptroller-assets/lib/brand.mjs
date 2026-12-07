// Shared brand layer for the Comptroller of Maryland Tax Connect package.
// Palette = Maryland flag colors (see BRAND-NOTES.md for the reasoning and the
// contrast table). Typography = Public Sans (SIL OFL), embedded as base64 so
// every HTML file renders the same with no network.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
export const ROOT = path.resolve(here, '..');

export const C = {
  red: '#C8122C', // Maryland red: fills, large type, white text on it (5.9:1)
  redDark: '#981B1E', // state red: text-bearing fills and red text on white (8.7:1)
  gold: '#FDC22E', // Maryland gold: accent only, never text on white
  goldDeep: '#F0A500',
  black: '#1A1A1A',
  ink: '#1C2533', // body text (navy charcoal, 15.6:1 on white)
  inkSoft: '#4A5565', // secondary text (7.4:1 on white)
  panel: '#F5F2ED', // warm light grey panels
  panel2: '#EDE7DE',
  line: '#D9D1C5',
  redTint: '#FBEBED',
  goldTint: '#FFF4D4',
  green: '#1E6B47', // functional status only ("up to date", "approved")
  white: '#FFFFFF',
};

export const FONT_STACK = `"Public Sans", "Helvetica Neue", Arial, "PingFang SC", "Noto Sans SC", "Microsoft YaHei", sans-serif`;

let _fontCss = null;
export function fontFaceCss() {
  if (_fontCss) return _fontCss;
  const dir = path.join(ROOT, 'fonts');
  const faces = [];
  for (const w of [400, 500, 600, 700, 800, 900]) {
    const b64 = fs.readFileSync(path.join(dir, `PublicSans-${w}.woff2`)).toString('base64');
    faces.push(`@font-face{font-family:"Public Sans";font-style:normal;font-weight:${w};font-display:block;src:url(data:font/woff2;base64,${b64}) format("woff2");}`);
  }
  const it = fs.readFileSync(path.join(dir, 'PublicSans-400-italic.woff2')).toString('base64');
  faces.push(`@font-face{font-family:"Public Sans";font-style:italic;font-weight:400;font-display:block;src:url(data:font/woff2;base64,${it}) format("woff2");}`);
  _fontCss = faces.join('\n');
  return _fontCss;
}

export const HUB_URL = 'https://www.marylandcomptroller.gov/IndividualTaxHub.html';
export const HUB_LABEL = 'MarylandComptroller.gov/IndividualTaxHub';
export const AGENCY_HOME = 'https://www.marylandcomptroller.gov/';
export const AGENCY_ADDRESS = '80 Calvert Street, Annapolis, MD 21401';

export const SOURCES = {
  june15: {
    en: 'Comptroller of Maryland news release, June 15, 2026',
    es: 'Comunicado de prensa de la Contraloría de Maryland, 15 de junio de 2026',
    url: 'https://www.marylandcomptroller.gov/content/dam/mdcomp/md/media/2026/06-15-2026-maryland-to-replace-30-year-old-tax-systems-with-modern-online-portal-september-1.pdf',
  },
  may20: {
    en: 'Comptroller of Maryland news release, May 20, 2026',
    es: 'Comunicado de prensa de la Contraloría de Maryland, 20 de mayo de 2026',
    url: 'https://www.marylandcomptroller.gov/content/dam/mdcomp/md/media/2026/05-20-2026-comptrollers-office-marks-six-months-of-electronic-filing-and-payment-progress.pdf',
  },
  budget: { en: 'FY 2027 budget testimony', es: 'Testimonio presupuestario del año fiscal 2027' },
  record: { en: 'Tax Connect program dashboard, as of Oct. 11, 2026 (illustrative)' },
  hub: { en: 'Individual Tax Hub', url: 'https://www.marylandcomptroller.gov/IndividualTaxHub.html' },
  manual: { en: 'Maryland Manual, General Assembly', url: 'https://msa.maryland.gov/msa/mdmanual/07leg/html/gacomp.html' },
};

// ---------------------------------------------------------------------------
// Wordmark: a TEXT wordmark plus a small abstract bar device in flag colors.
// It is deliberately not the crown logo, the state seal or the agency seal.
// ---------------------------------------------------------------------------
export function barDevice({ h = 28, onDark = false } = {}) {
  const w = Math.round(h * 0.32);
  const seg = h / 3;
  return `<svg class="bar-device" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" aria-hidden="true" focusable="false">
    <rect x="0" y="0" width="${w}" height="${seg - 1}" rx="1.5" fill="${C.gold}"/>
    <rect x="0" y="${seg}" width="${w}" height="${seg - 1}" rx="1.5" fill="${onDark ? C.white : C.black}"/>
    <rect x="0" y="${seg * 2}" width="${w}" height="${seg}" rx="1.5" fill="${onDark ? '#FF5A6E' : C.red}"/>
  </svg>`;
}

/** HTML wordmark. size = cap height-ish in px for the main line. */
export function wordmark({ size = 20, onDark = false, sub = null } = {}) {
  const col = onDark ? C.white : C.ink;
  const subCol = onDark ? 'rgba(255,255,255,.82)' : C.inkSoft;
  return `<span class="wordmark" style="display:inline-flex;align-items:center;gap:${Math.round(size * 0.5)}px;line-height:1;color:${col}">
    ${barDevice({ h: Math.round(size * 1.6), onDark })}
    <span style="display:flex;flex-direction:column;gap:${Math.round(size * 0.22)}px">
      <span style="font-weight:800;font-size:${size}px;letter-spacing:-0.01em;white-space:nowrap">Comptroller of Maryland</span>
      ${sub ? `<span style="font-weight:600;font-size:${Math.round(size * 0.52)}px;letter-spacing:.08em;text-transform:uppercase;color:${subCol};white-space:nowrap">${sub}</span>` : ''}
    </span>
  </span>`;
}

/** Small "Illustrative draft" badge (HTML). */
export function draftBadge({ size = 11, onDark = false, label = 'Illustrative draft' } = {}) {
  const bg = onDark ? C.gold : C.black;
  const fg = onDark ? C.black : C.white;
  return `<span class="draft-badge" style="display:inline-flex;align-items:center;gap:${Math.round(size * 0.5)}px;background:${bg};color:${fg};font-weight:700;font-size:${size}px;letter-spacing:.06em;text-transform:uppercase;padding:${Math.round(size * 0.42)}px ${Math.round(size * 0.85)}px;border-radius:999px;line-height:1;white-space:nowrap">
    <span aria-hidden="true" style="width:${Math.round(size * 0.6)}px;height:${Math.round(size * 0.6)}px;border-radius:50%;background:${onDark ? C.red : C.gold};display:inline-block"></span>${label}</span>`;
}

// ---------------------------------------------------------------------------
// Flat 2D icons, 64x64 grid. Calm, rounded, two-tone, never cartoonish.
// ---------------------------------------------------------------------------
const I = C.ink;
const ICONS = {
  file: `
    <path d="M17 7h21l11 11v36a4 4 0 0 1-4 4H17a4 4 0 0 1-4-4V11a4 4 0 0 1 4-4z" fill="#fff" stroke="${I}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M38 7v8a3 3 0 0 0 3 3h8" fill="none" stroke="${I}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M21 26h17M21 33h20M21 40h12" stroke="${C.line}" stroke-width="3.2" stroke-linecap="round"/>
    <circle cx="45" cy="47" r="11" fill="${C.red}"/>
    <path d="M40 47.2l3.4 3.4 6.4-6.8" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>`,
  pay: `
    <rect x="5" y="15" width="44" height="30" rx="5" fill="${I}"/>
    <rect x="5" y="22" width="44" height="6" fill="${C.gold}"/>
    <rect x="11" y="34" width="12" height="5" rx="1.5" fill="#fff" opacity=".9"/>
    <circle cx="46" cy="44" r="12.5" fill="${C.gold}" stroke="${I}" stroke-width="3"/>
    <path d="M46 36.5v15M49.6 40.2c-.6-1.4-2-2.2-3.6-2.2-2 0-3.6 1.1-3.6 2.8 0 4 7.4 2.2 7.4 6.2 0 1.7-1.6 2.9-3.8 2.9-1.8 0-3.3-.9-3.9-2.4" fill="none" stroke="${I}" stroke-width="2.4" stroke-linecap="round"/>`,
  plan: `
    <rect x="8" y="12" width="48" height="44" rx="5" fill="#fff" stroke="${I}" stroke-width="3"/>
    <path d="M8 17a5 5 0 0 1 5-5h38a5 5 0 0 1 5 5v8H8z" fill="${C.red}"/>
    <rect x="8" y="12" width="48" height="44" rx="5" fill="none" stroke="${I}" stroke-width="3"/>
    <rect x="19" y="6" width="4" height="12" rx="2" fill="${I}"/><rect x="41" y="6" width="4" height="12" rx="2" fill="${I}"/>
    <g fill="${C.line}"><rect x="15" y="31" width="7" height="6" rx="1.5"/><rect x="28.5" y="31" width="7" height="6" rx="1.5"/><rect x="42" y="31" width="7" height="6" rx="1.5"/><rect x="15" y="42" width="7" height="6" rx="1.5"/><rect x="28.5" y="42" width="7" height="6" rx="1.5"/></g>
    <circle cx="45.5" cy="45" r="6.5" fill="${C.gold}"/>
    <path d="M42.6 45.1l2 2 3.8-4" fill="none" stroke="${I}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`,
  balance: `
    <rect x="6" y="10" width="52" height="42" rx="5" fill="#fff" stroke="${I}" stroke-width="3"/>
    <rect x="14" y="34" width="7" height="11" rx="1.5" fill="${C.line}"/>
    <rect x="25" y="27" width="7" height="18" rx="1.5" fill="${C.gold}"/>
    <rect x="36" y="22" width="7" height="23" rx="1.5" fill="${C.red}"/>
    <path d="M14 26l11-6 11 2 13-8" fill="none" stroke="${I}" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="49" cy="14" r="3" fill="${I}"/>
    <path d="M24 58h16" stroke="${I}" stroke-width="3" stroke-linecap="round"/>`,
  history: `
    <circle cx="32" cy="33" r="21" fill="#fff" stroke="${I}" stroke-width="3"/>
    <path d="M32 21v12l8 5" fill="none" stroke="${C.red}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M9 18a26 26 0 0 1 11-9" fill="none" stroke="${C.goldDeep}" stroke-width="3.4" stroke-linecap="round"/>
    <path d="M6 10l3 9 9-3" fill="none" stroke="${C.goldDeep}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="32" cy="33" r="2.6" fill="${I}"/>`,
  account: `
    <path d="M32 6l21 8v15c0 14-9 24-21 29C20 53 11 43 11 29V14z" fill="${C.red}"/>
    <path d="M32 6l21 8v15c0 14-9 24-21 29" fill="${C.redDark}" opacity=".35"/>
    <path d="M22.5 31.5l6.5 6.5 12.5-13" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`,
  lock: `
    <path d="M21 28v-7a11 11 0 0 1 22 0v7" fill="none" stroke="${I}" stroke-width="4.5" stroke-linecap="round"/>
    <rect x="13" y="27" width="38" height="29" rx="6" fill="${C.gold}" stroke="${I}" stroke-width="3"/>
    <circle cx="32" cy="39" r="4" fill="${I}"/><path d="M32 41v7" stroke="${I}" stroke-width="3.4" stroke-linecap="round"/>`,
  mail: `
    <rect x="6" y="14" width="52" height="36" rx="5" fill="#fff" stroke="${I}" stroke-width="3"/>
    <path d="M8 17l24 17 24-17" fill="none" stroke="${I}" stroke-width="3" stroke-linejoin="round"/>
    <circle cx="51" cy="15" r="8" fill="${C.red}"/>`,
  languages: `
    <path d="M8 12h30a4 4 0 0 1 4 4v16a4 4 0 0 1-4 4H20l-8 7v-7H8a4 4 0 0 1-4-4V16a4 4 0 0 1 4-4z" fill="${C.red}"/>
    <text x="23" y="31" text-anchor="middle" font-family='"Public Sans", sans-serif' font-weight="800" font-size="16" fill="#fff">A</text>
    <path d="M28 26h28a4 4 0 0 1 4 4v16a4 4 0 0 1-4 4h-4v7l-8-7H28a4 4 0 0 1-4-4V30a4 4 0 0 1 4-4z" fill="${C.gold}" stroke="${I}" stroke-width="2.6" stroke-linejoin="round"/>
    <text x="42" y="44.5" text-anchor="middle" font-family='"PingFang SC","Noto Sans SC","Microsoft YaHei",sans-serif' font-weight="700" font-size="14" fill="${I}">文</text>`,
  records: `
    <ellipse cx="32" cy="14" rx="20" ry="7" fill="${C.gold}" stroke="${I}" stroke-width="3"/>
    <path d="M12 14v12c0 3.9 9 7 20 7s20-3.1 20-7V14" fill="#fff" stroke="${I}" stroke-width="3"/>
    <path d="M12 26v12c0 3.9 9 7 20 7s20-3.1 20-7V26" fill="#fff" stroke="${I}" stroke-width="3"/>
    <path d="M12 38v12c0 3.9 9 7 20 7s20-3.1 20-7V38" fill="${C.red}" stroke="${I}" stroke-width="3"/>`,
  help: `
    <path d="M10 10h44a5 5 0 0 1 5 5v26a5 5 0 0 1-5 5H30l-11 9v-9h-9a5 5 0 0 1-5-5V15a5 5 0 0 1 5-5z" fill="#fff" stroke="${I}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M26.5 22.5a6 6 0 1 1 8.6 5.4c-1.9.9-3.1 2.2-3.1 4.3v1" fill="none" stroke="${C.red}" stroke-width="3.6" stroke-linecap="round"/>
    <circle cx="32" cy="39" r="2.4" fill="${C.red}"/>`,
  building: `
    <path d="M8 24L32 10l24 14z" fill="${C.red}" stroke="${I}" stroke-width="3" stroke-linejoin="round"/>
    <rect x="10" y="48" width="44" height="7" rx="1.5" fill="${I}"/>
    <g fill="#fff" stroke="${I}" stroke-width="3"><rect x="14" y="28" width="7" height="20"/><rect x="28.5" y="28" width="7" height="20"/><rect x="43" y="28" width="7" height="20"/></g>`,
  paper: `
    <rect x="12" y="10" width="32" height="42" rx="3" fill="#fff" stroke="${I}" stroke-width="3" transform="rotate(-6 28 31)"/>
    <rect x="20" y="12" width="32" height="42" rx="3" fill="#fff" stroke="${I}" stroke-width="3"/>
    <path d="M26 24h20M26 31h20M26 38h13" stroke="${C.line}" stroke-width="3" stroke-linecap="round"/>
    <path d="M27 47l4-4 3 3 7-7" fill="none" stroke="${C.red}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`,
  phone: `
    <rect x="18" y="5" width="28" height="54" rx="6" fill="${I}"/>
    <rect x="21.5" y="11" width="21" height="40" rx="2" fill="#fff"/>
    <rect x="24.5" y="15" width="15" height="4" rx="1" fill="${C.red}"/>
    <rect x="24.5" y="23" width="15" height="9" rx="1.5" fill="${C.panel2}"/>
    <rect x="24.5" y="40" width="15" height="6" rx="3" fill="${C.gold}"/>
    <rect x="28" y="53.5" width="8" height="2" rx="1" fill="#fff" opacity=".6"/>`,
  check: `
    <circle cx="32" cy="32" r="26" fill="${C.green}"/>
    <path d="M20 33l8 8 16-17" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`,
  people: `
    <circle cx="22" cy="22" r="8" fill="${C.gold}" stroke="${I}" stroke-width="3"/>
    <path d="M8 50c0-9 6-15 14-15s14 6 14 15z" fill="${C.gold}" stroke="${I}" stroke-width="3" stroke-linejoin="round"/>
    <circle cx="42" cy="20" r="8" fill="#fff" stroke="${I}" stroke-width="3"/>
    <path d="M30 37c3-3 7-4 12-4 8 0 14 6 14 15H38" fill="#fff" stroke="${I}" stroke-width="3" stroke-linejoin="round"/>`,
};

export function icon(name, size = 48, extra = '') {
  if (!ICONS[name]) throw new Error('unknown icon ' + name);
  return `<svg width="${size}" height="${size}" viewBox="0 0 64 64" aria-hidden="true" focusable="false" ${extra}>${ICONS[name]}</svg>`;
}
export function iconInner(name) { return ICONS[name]; }

/** Icon sitting in a soft round tile. */
export function iconTile(name, size = 64, bg = C.panel) {
  return `<span style="display:inline-flex;align-items:center;justify-content:center;width:${size}px;height:${size}px;border-radius:${Math.round(size * 0.28)}px;background:${bg};flex:none">${icon(name, Math.round(size * 0.68))}</span>`;
}

// ---------------------------------------------------------------------------
// Hero illustration: laptop + phone showing a calm Tax Connect dashboard,
// with three feature badges floating around it. viewBox 0 0 600 440.
// ---------------------------------------------------------------------------
export function heroIllustration({ width = 600, blob = C.redTint, id = 'h', lang = 'en' } = {}) {
  const t = lang === 'es'
    ? { bal: 'Saldo', upd: 'Al día', hist: 'Historial', pay: 'Pagar', ret: 'Declaración 2025', est: 'Pago estimado', plan: 'Plan de pagos' }
    : { bal: 'Balance', upd: 'Up to date', hist: 'History', pay: 'Pay', ret: '2025 return', est: 'Estimated payment', plan: 'Payment plan' };
  const h = Math.round(width * 440 / 600);
  return `<svg width="${width}" height="${h}" viewBox="0 0 600 440" role="img" aria-label="${lang === 'es' ? 'Ilustración de una computadora portátil y un teléfono que muestran una cuenta de Maryland Tax Connect' : 'Illustration of a laptop and phone showing a Maryland Tax Connect account'}">
  <defs>
    <filter id="${id}-sh" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="8" stdDeviation="10" flood-color="#1C2533" flood-opacity=".16"/></filter>
    <filter id="${id}-sh2" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="5" stdDeviation="6" flood-color="#1C2533" flood-opacity=".18"/></filter>
  </defs>
  <circle cx="300" cy="225" r="200" fill="${blob}"/>
  <circle cx="470" cy="95" r="34" fill="${C.gold}" opacity=".55"/>
  <!-- laptop -->
  <g filter="url(#${id}-sh)">
    <rect x="98" y="88" width="348" height="226" rx="14" fill="${C.ink}"/>
    <rect x="110" y="100" width="324" height="200" rx="4" fill="#fff"/>
    <path d="M62 314h420l-14 20a10 10 0 0 1-8 4H84a10 10 0 0 1-8-4z" fill="#C9CED6"/>
    <rect x="236" y="314" width="72" height="6" rx="3" fill="#AEB5C0"/>
  </g>
  <rect x="110" y="100" width="324" height="28" fill="${C.red}"/>
  <rect x="120" y="108" width="5" height="12" rx="1" fill="${C.gold}"/>
  <text x="132" y="119" font-family='"Public Sans",sans-serif' font-weight="800" font-size="12" fill="#fff">Maryland Tax Connect</text>
  <circle cx="418" cy="114" r="7" fill="#fff" opacity=".9"/>
  <!-- balance card -->
  <rect x="122" y="140" width="150" height="76" rx="9" fill="${C.panel}"/>
  <text x="134" y="160" font-family='"Public Sans",sans-serif' font-weight="600" font-size="10.5" fill="${C.inkSoft}">${t.bal}</text>
  <text x="134" y="188" font-family='"Public Sans",sans-serif' font-weight="800" font-size="24" fill="${C.ink}">$0.00</text>
  <rect x="134" y="196" width="${lang === 'es' ? 56 : 70}" height="14" rx="7" fill="#E3F1EA"/>
  <circle cx="142" cy="203" r="3" fill="${C.green}"/>
  <text x="149" y="207" font-family='"Public Sans",sans-serif' font-weight="700" font-size="8.5" fill="${C.green}">${t.upd}</text>
  <!-- chart card -->
  <rect x="282" y="140" width="140" height="76" rx="9" fill="${C.panel}"/>
  <rect x="296" y="182" width="14" height="22" rx="2" fill="${C.line}"/>
  <rect x="318" y="172" width="14" height="32" rx="2" fill="${C.gold}"/>
  <rect x="340" y="162" width="14" height="42" rx="2" fill="${C.red}"/>
  <rect x="362" y="168" width="14" height="36" rx="2" fill="${C.ink}" opacity=".85"/>
  <rect x="384" y="156" width="14" height="48" rx="2" fill="${C.red}"/>
  <!-- history rows -->
  <text x="122" y="238" font-family='"Public Sans",sans-serif' font-weight="700" font-size="10.5" fill="${C.ink}">${t.hist}</text>
  ${[0, 1, 2].map((i) => `
    <rect x="122" y="${246 + i * 17}" width="300" height="13" rx="4" fill="${i % 2 ? '#fff' : C.panel}"/>
    <circle cx="131" cy="${252.5 + i * 17}" r="3.2" fill="${[C.red, C.goldDeep, C.ink][i]}"/>
    <text x="140" y="${256 + i * 17}" font-family='"Public Sans",sans-serif' font-weight="600" font-size="8.5" fill="${C.ink}">${[t.ret, t.est, t.plan][i]}</text>
    <path d="M404 ${249.5 + i * 17}l3 3 6-6" fill="none" stroke="${C.green}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" transform="translate(0 ${i === 0 ? 1 : 1})"/>`).join('')}
  <!-- phone -->
  <g filter="url(#${id}-sh)">
    <rect x="420" y="168" width="104" height="196" rx="16" fill="${C.ink}"/>
    <rect x="428" y="182" width="88" height="168" rx="6" fill="#fff"/>
  </g>
  <rect x="428" y="182" width="88" height="22" rx="6" fill="${C.red}"/>
  <rect x="428" y="194" width="88" height="10" fill="${C.red}"/>
  <rect x="436" y="189" width="4" height="9" rx="1" fill="${C.gold}"/>
  <rect x="444" y="191" width="40" height="5" rx="2.5" fill="#fff" opacity=".9"/>
  <rect x="436" y="214" width="72" height="44" rx="7" fill="${C.panel}"/>
  <rect x="444" y="223" width="30" height="5" rx="2.5" fill="${C.inkSoft}" opacity=".6"/>
  <text x="444" y="248" font-family='"Public Sans",sans-serif' font-weight="800" font-size="15" fill="${C.ink}">$0.00</text>
  <rect x="436" y="266" width="72" height="8" rx="4" fill="${C.panel2}"/>
  <rect x="436" y="280" width="52" height="8" rx="4" fill="${C.panel2}"/>
  <rect x="436" y="318" width="72" height="22" rx="11" fill="${C.redDark}"/>
  <text x="472" y="333" text-anchor="middle" font-family='"Public Sans",sans-serif' font-weight="800" font-size="10" fill="#fff">${t.pay}</text>
  <!-- floating feature badges -->
  <g filter="url(#${id}-sh2)"><circle cx="78" cy="150" r="40" fill="#fff"/></g>
  <svg x="50" y="122" width="56" height="56" viewBox="0 0 64 64">${ICONS.file}</svg>
  <g filter="url(#${id}-sh2)"><circle cx="66" cy="282" r="36" fill="#fff"/></g>
  <svg x="41" y="257" width="50" height="50" viewBox="0 0 64 64">${ICONS.pay}</svg>
  <g filter="url(#${id}-sh2)"><circle cx="512" cy="100" r="40" fill="#fff"/></g>
  <svg x="484" y="72" width="56" height="56" viewBox="0 0 64 64">${ICONS.plan}</svg>
  <g filter="url(#${id}-sh2)"><circle cx="560" cy="300" r="30" fill="#fff"/></g>
  <svg x="539" y="279" width="42" height="42" viewBox="0 0 64 64">${ICONS.lock}</svg>
</svg>`;
}

/** Base CSS shared by document-style assets. */
export function baseCss() {
  return `${fontFaceCss()}
  *,*::before,*::after{box-sizing:border-box}
  html{-webkit-text-size-adjust:100%;text-size-adjust:100%}
  body{margin:0;font-family:${FONT_STACK};color:${C.ink};-webkit-font-smoothing:antialiased;font-feature-settings:"kern","liga"}
  a{color:${C.redDark}}
  img,svg{max-width:100%}`;
}

export function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
