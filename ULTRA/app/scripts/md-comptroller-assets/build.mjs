#!/usr/bin/env node
// Builds the Comptroller of Maryland Tax Connect comms package (v2).
//   node app/scripts/md-comptroller-assets/build.mjs            # everything
//   node app/scripts/md-comptroller-assets/build.mjs --only=web,mailer
// Steps: web, video, voice, audio, social, email, mailer, bulletin, onepager, thumbs, index, verify
import fs from 'node:fs';
import { OUT, closeBrowser } from './lib/render.mjs';

const arg = process.argv.find((a) => a.startsWith('--only='));
const only = arg ? new Set(arg.slice(7).split(',')) : null;
const want = (k) => !only || only.has(k);

const steps = [
  ['web', async () => (await import('./assets/web.mjs')).buildWeb()],
  ['social', async () => (await import('./assets/social.mjs')).buildSocial()],
  ['email', async () => (await import('./assets/email.mjs')).buildEmail()],
  ['mailer', async () => (await import('./assets/mailer.mjs')).buildMailer()],
  ['bulletin', async () => (await import('./assets/bulletin.mjs')).buildBulletin()],
  ['onepager', async () => (await import('./assets/onepager.mjs')).buildOnePager()],
  ['video', async () => (await import('./assets/video.mjs')).buildVideo()],
  ['voice', async () => (await import('./audio/voiceover.mjs')).buildVoiceover()],
  ['audio', async () => (await import('./audio/mix.mjs')).buildAudio()],
  ['thumbs', async () => (await import('./assets/thumbs.mjs')).buildThumbs()],
  ['index', async () => (await import('./assets/index.mjs')).buildIndex()],
  ['verify', async () => (await import('./verify.mjs')).verify()],
];

fs.mkdirSync(OUT, { recursive: true });
const t0 = Date.now();
try {
  for (const [k, fn] of steps) {
    if (!want(k)) continue;
    const t = Date.now();
    console.log(`▸ ${k}`);
    await fn();
    console.log(`  done in ${((Date.now() - t) / 1000).toFixed(1)}s`);
  }
} finally {
  await closeBrowser();
}
console.log(`All done in ${((Date.now() - t0) / 1000).toFixed(1)}s → ${OUT}`);
