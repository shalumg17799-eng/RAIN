/** Declarations split out of SiteScene3D.tsx to keep it under 400 lines; behaviour unchanged. */
import * as THREE from 'three';

/** Hazard tints. Literal, and literal for the same reason as in MapCanvas: on a
 *  safety product these read as severity, not as brand, and must survive a
 *  client re-skin unchanged. */
export const HAZARD = {
  high: { fill: 0xdc2626, line: 0x991b1b },
  medium: { fill: 0xd97706, line: 0x92400e },
  low: { fill: 0x64748b, line: 0x475569 },
};

export const BOUNDARY = 0xef4444;

export const STEEL = { tank: 0xcbd5e1, structure: 0xb6c2d1, rack: 0x94a3b8, road: 0xd7dde5 };

/** Density ramp, matching the 2D heatmap's single-hue amber. A cool low end put
 *  a blue halo around every cluster, which on a site plan reads as water. */
export const DENSITY = [
  { at: 0, color: 0xfde68a },
  { at: 0.5, color: 0xfbbf24 },
  { at: 0.8, color: 0xf59e0b },
  { at: 1, color: 0xc2410c },
];

/** Camera distance, in metres, at which individual people replace the columns.
 *  The 3D analogue of the 2D map's zoom-15.6 heat/dot handoff, and tuned the
 *  same way — by eye, to the point where one marker can honestly stand for one
 *  person rather than for a smear of them. */
export const DOT_DISTANCE = 1400;

export function densityColor(ratio) {
  const t = Math.max(0, Math.min(1, ratio));
  let lo = DENSITY[0];
  let hi = DENSITY[DENSITY.length - 1];
  for (let i = 0; i < DENSITY.length - 1; i++) {
    if (t >= DENSITY[i].at && t <= DENSITY[i + 1].at) { lo = DENSITY[i]; hi = DENSITY[i + 1]; }
  }
  const span = hi.at - lo.at || 1;
  return new THREE.Color(lo.color).lerp(new THREE.Color(hi.color), (t - lo.at) / span);
}

/** Bounding-box centre of a polygon ring, which is how the 2D map places its
 *  zone labels — the two views therefore anchor to the same point. */
export function ringCentre(ring) {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  ring.forEach(([x, y]) => {
    minX = Math.min(minX, x); maxX = Math.max(maxX, x);
    minY = Math.min(minY, y); maxY = Math.max(maxY, y);
  });
  return [(minX + maxX) / 2, (minY + maxY) / 2];
}

/**
 * A text label as a screen-space sprite.
 *
 * `sizeAttenuation: false` keeps labels a constant size however far the camera
 * pulls back, which is what the 2D map's HTML markers do and what makes a label
 * legible on a 3 km site. `depthTest: false` keeps them out from behind the
 * steel — a name hidden inside a distillation column is a name nobody reads.
 */
export function labelSprite(title, sub, { tone = '#0f172a', bg = 'rgba(255,255,255,0.92)', size = 1 } = {}) {
  const pad = 12;
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  ctx.font = 'bold 30px ui-sans-serif, system-ui, sans-serif';
  const titleW = ctx.measureText(title).width;
  ctx.font = '24px ui-sans-serif, system-ui, sans-serif';
  const subW = sub ? ctx.measureText(sub).width : 0;

  canvas.width = Math.ceil(Math.max(titleW, subW) + pad * 2);
  canvas.height = sub ? 82 : 50;

  ctx.fillStyle = bg;
  ctx.strokeStyle = 'rgba(100,116,139,0.55)';
  ctx.lineWidth = 2;
  const r = 10;
  const w = canvas.width; const h = canvas.height;
  ctx.beginPath();
  ctx.moveTo(r, 0); ctx.lineTo(w - r, 0); ctx.quadraticCurveTo(w, 0, w, r);
  ctx.lineTo(w, h - r); ctx.quadraticCurveTo(w, h, w - r, h);
  ctx.lineTo(r, h); ctx.quadraticCurveTo(0, h, 0, h - r);
  ctx.lineTo(0, r); ctx.quadraticCurveTo(0, 0, r, 0);
  ctx.closePath(); ctx.fill(); ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = tone;
  ctx.font = 'bold 30px ui-sans-serif, system-ui, sans-serif';
  ctx.fillText(title, w / 2, 34);
  if (sub) {
    ctx.font = '24px ui-sans-serif, system-ui, sans-serif';
    ctx.fillStyle = 'rgba(71,85,105,0.9)';
    ctx.fillText(sub, w / 2, 68);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const material = new THREE.SpriteMaterial({
    map: texture, sizeAttenuation: false, depthTest: false, transparent: true,
  });
  const sprite = new THREE.Sprite(material);
  /** three.js defines `position` as a non-writable property, so it is set on the
   *  vector rather than assigned over. Chaining keeps the call sites one line. */
  sprite.at = (x, y, z) => { sprite.position.set(x, y, z); return sprite; };
  // Scale is in normalized screen units when attenuation is off: 0.13 of the
  // viewport for a typical zone name, scaled by the caller for emphasis.
  const unit = 0.00042 * size;
  sprite.scale.set(w * unit, h * unit, 1);
  sprite.renderOrder = 10;
  return sprite;
}
