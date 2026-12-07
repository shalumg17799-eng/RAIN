// English voiceover for the 60-second video, from the caption cues in lib/copy.mjs.
//
// Voice: ElevenLabs when app/.env holds a real API key (MDC_ELEVENLABS_API_KEY,
// else ELEVENLABS_API_KEY; it starts with `sk_`), speaking with MDC_VOICE_ID_EN, else ELEVENLABS_VOICE_ID,
// else the studio voice chosen for this video (DEFAULT_EL_VOICE). Without a
// valid key it falls back to the macOS system voice "Samantha", so the build
// never breaks; set MDC_REQUIRE_ELEVENLABS=1 to make a missing key an error.
//
// Each caption line is spoken at its cue start; a line that would overrun its
// window is re-rendered slightly faster. ElevenLabs lines are cached by
// voice, model, text, and speed in audio/.elevenlabs-cache, so rebuilding does
// not pay for the same line twice.
// Output: audio/voiceover_EN.wav (60 s, 48 kHz stereo), which mix.mjs ducks the
// music under. Run `node build.mjs --only=voice,audio,verify`.
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { CAPTIONS } from '../lib/copy.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const FFMPEG = fs.existsSync('/opt/homebrew/bin/ffmpeg') ? '/opt/homebrew/bin/ffmpeg' : 'ffmpeg';
const OUT = path.join(HERE, 'voiceover_EN.wav');
const ENV_FILE = path.resolve(HERE, '../../../.env');
try {
  if (fs.existsSync(ENV_FILE)) process.loadEnvFile(ENV_FILE);
} catch {
  /* an unreadable .env just means the system voice */
}

const SYSTEM_VOICE = process.env.MDC_SYSTEM_VOICE || 'Samantha';
const BASE_RATE = 168; // words per minute: unhurried, clear
const MAX_RATE = 205;

const DEFAULT_EL_VOICE = 'D3VCLJOhFBmI8f7VjA5S';
const EL = {
  key: process.env.MDC_ELEVENLABS_API_KEY || process.env.ELEVENLABS_API_KEY || '',
  voice: process.env.MDC_VOICE_ID_EN || process.env.ELEVENLABS_VOICE_ID || DEFAULT_EL_VOICE,
  model: process.env.ELEVENLABS_MODEL_ID || 'eleven_multilingual_v2',
};
const CACHE = path.join(HERE, '.elevenlabs-cache');
// ElevenLabs accepts a speaking speed of 0.7–1.2; past 1.15 delivery gets clipped.
const EL_SPEEDS = [1.0, 1.05, 1.1, 1.15];

/** Respell what a speech engine would misread; captions keep the written form. */
function spoken(text) {
  return text
    .replace(/\n/g, ' ')
    .replace(/MarylandComptroller\.gov\/IndividualTaxHub\.?/, 'Maryland Comptroller dot gov, slash Individual Tax Hub.')
    .replace(/eCheck/g, 'e-check')
    .replace(/\s+/g, ' ')
    .trim();
}

const duration = (f) => +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], { encoding: 'utf8' }).trim();

/** Which engine speaks. A key ID (no `sk_`) is rejected by ElevenLabs, so it counts as no key. */
function engine() {
  if (EL.key.startsWith('sk_')) return 'elevenlabs';
  const why = EL.key ? 'the ElevenLabs key in app/.env is a key ID, not an API key (it must start with sk_)' : 'no ElevenLabs API key in app/.env';
  if (process.env.MDC_REQUIRE_ELEVENLABS === '1') throw new Error(`ElevenLabs voiceover required, but ${why}.`);
  console.log(`  ${why}; using the system voice "${SYSTEM_VOICE}".`);
  return 'system';
}

/** One line from ElevenLabs as MP3, cached; neighbors are passed so the read flows line to line. */
async function elevenLabsLine(text, speed, previous, next) {
  const body = {
    text,
    model_id: EL.model,
    voice_settings: { stability: 0.5, similarity_boost: 0.8, style: 0.15, use_speaker_boost: true, speed },
    ...(previous ? { previous_text: previous } : {}),
    ...(next ? { next_text: next } : {}),
  };
  const hash = createHash('sha256').update(JSON.stringify([EL.voice, body])).digest('hex').slice(0, 16);
  const file = path.join(CACHE, `${hash}.mp3`);
  if (fs.existsSync(file)) return file;
  const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${EL.voice}?output_format=mp3_44100_128`, {
    method: 'POST',
    headers: { 'xi-api-key': EL.key, 'Content-Type': 'application/json', Accept: 'audio/mpeg' },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const detail = await res.text().catch(() => '');
    throw new Error(`ElevenLabs ${res.status} for voice ${EL.voice}: ${detail.slice(0, 300)}`);
  }
  fs.mkdirSync(CACHE, { recursive: true });
  fs.writeFileSync(file, Buffer.from(await res.arrayBuffer()));
  return file;
}

/** Render one caption line so it fits its window: faster speech first, then a light tempo lift. */
async function renderLine(eng, i, window, tmp) {
  const lines = CAPTIONS.en.map(([, , t]) => spoken(t));
  const text = lines[i];
  if (eng === 'system') {
    const file = path.join(tmp, `line${i}.aiff`);
    let rate = BASE_RATE;
    let dur = Infinity;
    while (rate <= MAX_RATE) {
      execFileSync('say', ['-v', SYSTEM_VOICE, '-r', String(rate), '-o', file, text]);
      dur = duration(file);
      if (dur <= window) break;
      rate += 8;
    }
    return { file, dur };
  }
  let file;
  let dur = Infinity;
  for (const speed of EL_SPEEDS) {
    file = await elevenLabsLine(text, speed, lines[i - 1], lines[i + 1]);
    dur = duration(file);
    if (dur <= window) return { file, dur };
  }
  // Still long at the fastest natural speed: lift the tempo up to 8%, pitch kept.
  const tempo = Math.min(1.08, dur / window);
  const fitted = path.join(tmp, `line${i}.wav`);
  execFileSync(FFMPEG, ['-hide_banner', '-loglevel', 'error', '-y', '-i', file, '-filter:a', `atempo=${tempo.toFixed(3)}`, fitted]);
  return { file: fitted, dur: duration(fitted) };
}

export async function buildVoiceover() {
  const eng = engine();
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'mdc-vo-'));
  const parts = [];
  let free = 0; // when the previous line finishes; lines never overlap
  for (const [i, [start, end]] of CAPTIONS.en.entries()) {
    const window = end - start - 0.2;
    const { file, dur } = await renderLine(eng, i, window, tmp);
    // Speak at the cue, or just after the previous line if that one ran long.
    const at = Math.max(start + 0.1, free + 0.18);
    free = at + dur;
    parts.push({ file, start: at, end: free, cue: [start, end] });
  }
  const last = parts[parts.length - 1];
  if (last.end > 59.8) throw new Error(`voiceover runs to ${last.end.toFixed(2)} s, past the 60 s video`);
  for (const p of parts) {
    const late = p.start - (p.cue[0] + 0.1);
    if (late > 0.05) console.log(`  a line starts ${late.toFixed(2)} s after its cue (previous line ran long)`);
  }

  // The script document reads these to state real timecodes, not estimates.
  fs.writeFileSync(path.join(HERE, 'voiceover_EN.timing.json'), JSON.stringify(parts.map((p, i) => ({ line: i + 1, text: CAPTIONS.en[i][2].replace(/\n/g, ' '), spoken: spoken(CAPTIONS.en[i][2]), cue: p.cue, start: +p.start.toFixed(2), end: +p.end.toFixed(2) })), null, 2));

  // Place every line at its cue, then a light vocal polish: rumble cut,
  // gentle compression, a touch of presence, and a 60 s stereo frame.
  const inputs = parts.flatMap((p) => ['-i', p.file]);
  const delays = parts.map((p, i) => `[${i}:a]aresample=48000,adelay=${Math.round(p.start * 1000)}:all=1[v${i}]`).join(';');
  const mix = parts.map((_, i) => `[v${i}]`).join('') + `amix=inputs=${parts.length}:normalize=0:duration=longest`;
  const polish = 'highpass=f=90,acompressor=threshold=-20dB:ratio=3:attack=8:release=120:makeup=2,equalizer=f=3200:t=q:w=1.2:g=2.5,apad=whole_dur=60,atrim=0:60,aformat=channel_layouts=stereo';
  execFileSync(FFMPEG, ['-hide_banner', '-loglevel', 'error', '-y', ...inputs, '-filter_complex', `${delays};${mix},${polish}[out]`, '-map', '[out]', '-ar', '48000', '-c:a', 'pcm_s16le', OUT], { stdio: 'inherit' });
  fs.rmSync(tmp, { recursive: true, force: true });
  const who = eng === 'elevenlabs' ? `ElevenLabs voice ${EL.voice}, ${EL.model}` : SYSTEM_VOICE;
  console.log(`  voiceover (${who}): ${parts.length} lines → ${path.basename(OUT)}`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await buildVoiceover();
