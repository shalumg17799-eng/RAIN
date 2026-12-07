import QRCode from 'qrcode';
import { HUB_URL } from './brand.mjs';

/** Vector QR (SVG string) for the Individual Tax Hub. Quiet zone handled by caller (margin). */
export async function qrSvg({ url = HUB_URL, margin = 0, dark = '#1A1A1A' } = {}) {
  const svg = await QRCode.toString(url, { type: 'svg', errorCorrectionLevel: 'M', margin, color: { dark, light: '#FFFFFF' } });
  return svg.replace('<svg ', '<svg role="img" aria-label="QR code that opens MarylandComptroller.gov/IndividualTaxHub" shape-rendering="crispEdges" ');
}
