# Maryland Tax Connect comms package (v2) generator

Builds the 7 illustrative-draft communication assets for the Comptroller of Maryland demo
(spec: `Persona-Demo-Spec_MD-Comptroller-StratComms_v2_2026-10-11.md`, Sections 5.2, 11, 12).

Output: `app/public/md-comptroller/v2/` (served by the prototype at `/md-comptroller/v2/<file>`).

## Run

```bash
cd app/scripts/md-comptroller-assets
npm install                       # once: playwright-core, qrcode, jsqr, pngjs
node build.mjs                    # everything (about 3 minutes; the video is most of it)
node build.mjs --only=mailer,thumbs,index,verify   # just some steps
SKIP_VIDEO_RENDER=1 node build.mjs                 # captions only, keep existing MP4s
```

Steps, in order: `web, social, email, mailer, bulletin, onepager, video, thumbs, index, verify`.
Thumbnails read the other outputs, so run `thumbs` after changing an asset; `index` rewrites
`index.html`, `manifest.json` and copies `BRAND-NOTES.md`; `verify` runs every automated check
(page counts and sizes, TrimBox, QR decode, ffprobe, PNG sizes, no horizontal scroll at
375/1000/1440 px, no election mention or officeholder name, draft mark present, word count).

## Requirements

- Node 20+ and a Playwright Chromium in `~/Library/Caches/ms-playwright/chromium-*`
  (or set `CHROMIUM_PATH`).
- `ffmpeg` / `ffprobe` (Homebrew), `pdftoppm` / `pdfinfo` / `pdftotext` (poppler).
- Python 3 with `python-docx` and `pypdf` (social copy deck; mailer TrimBox/BleedBox).

## Layout

| Path | What |
|---|---|
| `build.mjs` | Entry point |
| `lib/brand.mjs` | Palette, embedded Public Sans, text wordmark, draft badge, flat icons, hero illustration |
| `lib/copy.mjs` | All copy, EN + ES. Lines marked `VERBATIM` are spec 11.1 copy; do not edit them |
| `lib/render.mjs`, `lib/sheet.mjs`, `lib/qr.mjs` | Chromium rendering, Letter-sheet CSS, vector QR |
| `assets/*.mjs` | One module per asset, plus `thumbs` and `index` |
| `social_docx.py` | Builds `03_social_copy_EN-ES.docx` |
| `verify.mjs` | Automated checks |
| `fonts/` | Public Sans woff2 (SIL OFL, `OFL.txt`) |
| `BRAND-NOTES.md` | Brand decisions and gaps (copied into the output folder) |

The video is a deterministic HTML animation (`render(t)` in `assets/video.mjs`) captured frame by
frame (1800 frames at 30 fps) and piped to ffmpeg (H.264 high, yuv420p). The `audio` step then composes the original music
(`audio/compose_music.py`), mixes in `audio/voiceover_EN.wav` if present (music ducked under the voice),
normalizes to -16 LUFS, and swaps the soundtrack into both cuts without re-encoding the picture.
The `voice` step writes that voiceover from the English caption cues with ElevenLabs: the key comes from
`MDC_ELEVENLABS_API_KEY` (else `ELEVENLABS_API_KEY`) in `app/.env`, the voice from `MDC_VOICE_ID_EN`. Lines are
cached in `audio/.elevenlabs-cache/`. Without an `sk_` key it falls back to the macOS voice Samantha
(`MDC_SYSTEM_VOICE=<name>` to change it; `MDC_REQUIRE_ELEVENLABS=1` to fail instead). Rebuild the soundtrack with `node build.mjs --only=voice,audio,verify`,
or drop in a studio `audio/voiceover_EN.wav` and run `--only=audio,verify`.
Caption cues live in `lib/copy.mjs` (`CAPTIONS`) and feed the SRT/VTT files and the burned-in
captions on the 4:5 cut.

Hard rules (enforced by `verify`): every file carries an "Illustrative draft" mark; no officeholder
name anywhere (the draft-flagged one-pager uses the title only); no mention of elections.
