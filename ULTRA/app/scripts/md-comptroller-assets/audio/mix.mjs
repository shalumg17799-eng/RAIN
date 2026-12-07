// Audio for the 60-second video: original music, plus a voiceover when one exists.
//
//   1. compose_music.py writes audio/music_bed.wav (synthesized here, nothing to license).
//   2. If audio/voiceover_EN.wav exists, the music is ducked under the voice
//      (sidechain compression) and the voice sits on top; otherwise music alone.
//   3. The mix is loudness-normalised for web video (-16 LUFS integrated,
//      -1.5 dBTP) and swapped into both cuts. The picture is copied, never
//      re-encoded, so this step takes seconds and can be rerun freely.
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { out } from '../lib/render.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const FFMPEG = fs.existsSync('/opt/homebrew/bin/ffmpeg') ? '/opt/homebrew/bin/ffmpeg' : 'ffmpeg';
const MUSIC = path.join(HERE, 'music_bed.wav');
const VOICE = path.join(HERE, 'voiceover_EN.wav');
const MIX = path.join(HERE, 'mix_EN.wav');
const CUTS = ['02_video_60s_EN.mp4', '02_video_60s_EN_1080x1350.mp4'];

/** Two-pass EBU R128 loudness normalisation (linear), so the target is met exactly. */
function normalise(src, dst, I, TP) {
  const probe = spawnSync(FFMPEG, ['-hide_banner', '-i', src, '-af', `loudnorm=I=${I}:TP=${TP}:LRA=11:print_format=json`, '-f', 'null', '-'], { encoding: 'utf8' }).stderr;
  const m = JSON.parse(probe.match(/\{[^{}]*"input_i"[^{}]*\}/)[0]);
  const af = `loudnorm=I=${I}:TP=${TP}:LRA=11:measured_I=${m.input_i}:measured_TP=${m.input_tp}:measured_LRA=${m.input_lra}:measured_thresh=${m.input_thresh}:offset=${m.target_offset}:linear=true,aresample=48000`;
  ff(['-i', src, '-af', af, '-t', '60', '-c:a', 'pcm_s16le', dst]);
}

const ff = (args) => execFileSync(FFMPEG, ['-hide_banner', '-loglevel', 'error', '-y', ...args], { stdio: 'inherit' });

export async function buildAudio() {
  execFileSync('python3', [path.join(HERE, 'compose_music.py'), MUSIC], { stdio: 'inherit' });

  const hasVoice = fs.existsSync(VOICE);
  const PRE = path.join(HERE, 'premix_EN.wav');
  if (hasVoice) {
    // Music dips about 10 dB while the voice speaks and eases back between lines.
    ff([
      '-i', MUSIC, '-i', VOICE,
      '-filter_complex',
      '[1:a]aresample=48000,aformat=channel_layouts=stereo,apad=whole_dur=60,asplit=2[vo][key];' +
        '[0:a]volume=0.6[bed];' +
        '[bed][key]sidechaincompress=threshold=0.03:ratio=3.5:attack=60:release=600:makeup=1[ducked];' +
        '[ducked][vo]amix=inputs=2:duration=first:normalize=0[out]',
      '-map', '[out]', '-t', '60', '-c:a', 'pcm_s16le', PRE,
    ]);
  } else {
    fs.copyFileSync(MUSIC, PRE);
  }
  normalise(PRE, MIX, -16, -1.5);

  for (const cut of CUTS) {
    const src = out(cut);
    const tmp = src.replace(/\.mp4$/, '.tmp.mp4');
    ff([
      '-i', src, '-i', MIX,
      '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-ac', '2',
      '-af', 'apad', '-t', '60',
      '-metadata', 'title=Maryland Tax Connect (illustrative draft)',
      '-metadata', `comment=Illustrative draft. Comptroller of Maryland. Original music${hasVoice ? ' and voiceover' : ''}.`,
      '-movflags', '+faststart', tmp,
    ]);
    fs.renameSync(tmp, src);
    console.log(`  ${cut}: ${hasVoice ? 'voiceover + music' : 'music'} mixed in`);
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await buildAudio();
