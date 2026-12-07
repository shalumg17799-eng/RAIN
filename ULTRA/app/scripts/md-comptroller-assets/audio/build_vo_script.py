"""Voiceover script for the 60-second Maryland Tax Connect video (.docx).

Timecodes come from the built voiceover (audio/voiceover_EN.timing.json, written by
the `voice` step), so the script matches the finished cut. Spanish lines come from
lib/copy.mjs. Usage: python3 audio/build_vo_script.py audio/voiceover_EN.timing.json out.docx
"""
import json
import sys

from docx import Document
from docx.enum.section import WD_ORIENT
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_CELL_VERTICAL_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_BREAK
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Inches, Pt, RGBColor

TIMING, OUT = sys.argv[1], sys.argv[2]
lines = json.load(open(TIMING))

NAVY = RGBColor(0x1C, 0x25, 0x33)
RED = RGBColor(0xC8, 0x12, 0x2C)
GRAY = RGBColor(0x5B, 0x64, 0x72)
INK = RGBColor(0x23, 0x1F, 0x20)

# What is on screen while each line plays (from frames of the finished video).
SCREEN = [
    ('0:00', '0:06', 'Warm grey. Headline: “Your Maryland taxes, all in one place.” Five icons (return, payment, clock, calendar, chart) gather beside it.'),
    ('0:06', '0:10', 'Maryland red. “Meet Maryland Tax Connect.” A laptop and phone slide in showing the Tax Connect dashboard.'),
    ('0:10', '0:14', 'White. Card 1 pops in: “File your return. Online, step by step.”'),
    ('0:14', '0:18', 'Card 2 joins: “Make a payment, free with eCheck.”'),
    ('0:18', '0:22', 'Card 3 joins: “Set up a payment plan. Pay over time.”'),
    ('0:22', '0:32', 'Navy. Balance card counts down to $0.00, “Up to date.” Bar chart rises; filing history shows “2025 return, Filed.”'),
    ('0:32', '0:37', 'A counter rolls up to 4,000,000,000+. Records flow from a “30+ years old” system into Tax Connect.'),
    ('0:37', '0:42', 'Second line lands in red: “so you get clearer answers, faster.” Source note appears.'),
    ('0:42', '0:50', 'Pale gold. “Create your free account before filing season.” A sign-up form fills in and the button is pressed.'),
    ('0:50', '0:53', 'Maryland red. “Get started at” and the address types itself out.'),
    ('0:53', '0:56', 'Language pills appear: English, Español, 中文.'),
    ('0:56', '1:00', 'End card: Comptroller of Maryland wordmark, Maryland Tax Connect, the address, and the illustrative-draft note.'),
]

DIRECTION = [
    'Warm open. Smile in the voice. A slight lift on “one place.”',
    'The reveal. Brief beat before it; land “Tax Connect” with quiet confidence.',
    'Simple and crisp. Card 1 appears as you speak.',
    'A light lean on “free.” Say it e-check.',
    'Even and reassuring.',
    'Unhurried. Let “any time” settle; the balance card is still animating.',
    'Hold the number. Keep the thought open at the comma; it runs straight into the next line.',
    'The payoff for the filer. Resolve the sentence; small smile on “faster.”',
    'The call to action. Clear and friendly, not salesy.',
    'Slower, as if dictating. The address types out under you. Clear “dot” and “slash.”',
    'Inclusive. Give the three languages equal weight.',
    'Sign-off. Two separate beats with a pause between. Slowest line of the piece.',
]

import os, subprocess
ES = json.loads(subprocess.run(['node', '-e', "import('./lib/copy.mjs').then(m=>console.log(JSON.stringify(m.CAPTIONS.es.map(c=>c[2].replace(/\\n/g,' ')))))"], cwd=os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'), capture_output=True, text=True, check=True).stdout)


def tc(s):
    m, sec = divmod(s, 60)
    return f'{int(m)}:{sec:04.1f}'


doc = Document()
sec = doc.sections[0]
sec.orientation = WD_ORIENT.LANDSCAPE
sec.page_width, sec.page_height = Inches(11), Inches(8.5)
for side in ('left_margin', 'right_margin'):
    setattr(sec, side, Inches(0.7))
sec.top_margin = sec.bottom_margin = Inches(0.6)
base = doc.styles['Normal']
base.font.name = 'Calibri'
base.font.size = Pt(11)
base.element.rPr.rFonts.set(qn('w:eastAsia'), 'Calibri')

foot = sec.footer.paragraphs[0]
foot.alignment = WD_ALIGN_PARAGRAPH.CENTER
r = foot.add_run('Maryland Tax Connect · 60-second video · Voiceover script · Illustrative draft for review')
r.font.size = Pt(8.5)
r.font.color.rgb = GRAY


def para(text='', size=11, bold=False, color=INK, italic=False, after=4, before=0, align=None):
    p = doc.add_paragraph()
    p.paragraph_format.space_after = Pt(after)
    p.paragraph_format.space_before = Pt(before)
    if align is not None:
        p.alignment = align
    if text:
        run = p.add_run(text)
        run.font.size = Pt(size)
        run.bold = bold
        run.italic = italic
        run.font.color.rgb = color
    return p


def shade(cell, fill):
    tcPr = cell._tc.get_or_add_tcPr()
    shd = OxmlElement('w:shd')
    shd.set(qn('w:val'), 'clear')
    shd.set(qn('w:color'), 'auto')
    shd.set(qn('w:fill'), fill)
    tcPr.append(shd)


def margins(cell, top=80, bottom=80, left=110, right=110):
    tcPr = cell._tc.get_or_add_tcPr()
    m = OxmlElement('w:tcMar')
    for k, v in (('top', top), ('bottom', bottom), ('start', left), ('end', right)):
        e = OxmlElement(f'w:{k}')
        e.set(qn('w:w'), str(v))
        e.set(qn('w:type'), 'dxa')
        m.append(e)
    tcPr.append(m)


def widths(table, inches):
    table.autofit = False
    grid = table._tbl.tblGrid
    for i, gc in enumerate(grid.findall(qn('w:gridCol'))):
        gc.set(qn('w:w'), str(int(inches[i] * 1440)))
    for row in table.rows:
        for i, w in enumerate(inches):
            row.cells[i].width = Inches(w)


def cell_text(cell, text, size=10, bold=False, color=INK, italic=False):
    p = cell.paragraphs[0]
    p.paragraph_format.space_after = Pt(0)
    run = p.add_run(text)
    run.font.size = Pt(size)
    run.bold = bold
    run.italic = italic
    run.font.color.rgb = color
    return p


def header_row(table, labels, fill='1C2533'):
    for i, h in enumerate(labels):
        c = table.rows[0].cells[i]
        shade(c, fill)
        margins(c)
        cell_text(c, h, 9.5, True, RGBColor(0xFF, 0xFF, 0xFF))
    tr = table.rows[0]._tr
    trPr = tr.get_or_add_trPr()
    th = OxmlElement('w:tblHeader')
    th.set(qn('w:val'), 'true')
    trPr.append(th)


words = sum(len(l['spoken'].split()) for l in lines)
talk = sum(l['end'] - l['start'] for l in lines)

# ─── Page 1: title and the clean read ───────────────────────────────────────
bar = para(after=2)
for color in ('FDC22E', '1C2533', 'C8122C'):
    run = bar.add_run('▌')
    run.font.size = Pt(22)
    run.font.color.rgb = RGBColor.from_string(color)
para('Maryland Tax Connect · 60-Second Video', 24, True, NAVY, after=0)
para('Voiceover script', 16, False, RED, after=6)
para(
    f'1:00 runtime  ·  12 lines  ·  {words} words  ·  {talk:.0f} s of speech  ·  English voiceover, English and Spanish captions  ·  Illustrative draft',
    10.5, False, GRAY, after=14,
)

para('The read', 13, True, NAVY, after=6)
para('The whole script as the narrator reads it, top to bottom. Timecodes are where each line starts in the finished cut.', 10, False, GRAY, italic=True, after=8)
read = doc.add_table(rows=0, cols=2)
read.alignment = WD_TABLE_ALIGNMENT.LEFT
for l in lines:
    row = read.add_row().cells
    margins(row[0], 40, 40, 0, 120)
    margins(row[1], 40, 40, 0, 0)
    cell_text(row[0], tc(l['start']), 11, True, RED)
    p = cell_text(row[1], l['spoken'], 14, False, INK)
    p.paragraph_format.line_spacing = 1.15
widths(read, [0.8, 8.8])
para(after=8)
note = para(after=0)
r = note.add_run('Read it as one warm, unhurried thought. ')
r.bold = True
r.font.size = Pt(10.5)
r.font.color.rgb = NAVY
r = note.add_run('Lines 7 and 8 are one sentence split across two screens: keep the thought open at the comma. Line 10 is the address, spoken the way people type it.')
r.font.size = Pt(10.5)
r.font.color.rgb = INK

# ─── Page 2: timecoded script ───────────────────────────────────────────────
para().add_run().add_break(WD_BREAK.PAGE)
para('Timecoded script', 13, True, NAVY, after=2)
para(
    'Window = time on screen for that caption. Voice timings are from the current cut; a studio read should land inside the same windows.',
    9.5, False, GRAY, italic=True, after=6,
)
t = doc.add_table(rows=1, cols=5)
t.style = 'Table Grid'
header_row(t, ['#', 'Voice in → out', 'On screen', 'Voiceover', 'Direction'])
for i, l in enumerate(lines):
    row = t.add_row().cells
    for c in row:
        margins(c, 45, 45, 90, 90)
        c.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.TOP
    if i % 2:
        for c in row:
            shade(c, 'F6F4F1')
    cell_text(row[0], str(l['line']), 11, True, RED)
    p = cell_text(row[1], f"{tc(l['start'])} → {tc(l['end'])}", 10, True, NAVY)
    r2 = row[1].add_paragraph()
    r2.paragraph_format.space_after = Pt(0)
    run = r2.add_run(f"{l['end'] - l['start']:.1f} s of {l['cue'][1] - l['cue'][0]:.1f} s window")
    run.font.size = Pt(8.5)
    run.font.color.rgb = GRAY
    s0, s1, desc = SCREEN[i]
    cell_text(row[2], f'{s0}–{s1}  ', 8.5, True, GRAY)
    row[2].paragraphs[0].add_run(desc).font.size = Pt(9)
    cell_text(row[3], l['spoken'], 11, True, INK)
    if l['spoken'] != l['text']:
        cap = row[3].add_paragraph()
        cap.paragraph_format.space_after = Pt(0)
        rr = cap.add_run(f"Caption reads: {l['text']}")
        rr.font.size = Pt(8.5)
        rr.italic = True
        rr.font.color.rgb = GRAY
    cell_text(row[4], DIRECTION[i], 9, False, INK, italic=True)
widths(t, [0.3, 1.3, 3.05, 2.75, 2.2])

# ─── Page 3: pronunciation, voice, recording ────────────────────────────────
para().add_run().add_break(WD_BREAK.PAGE)
para('Pronunciation', 13, True, NAVY, after=6)
pron = doc.add_table(rows=1, cols=3)
pron.style = 'Table Grid'
header_row(pron, ['Word', 'Say', 'Note'])
for word, say, why in [
    ('Maryland', 'MARE-uh-lund', 'Three light syllables; never “Mary Land.”'),
    ('Comptroller', 'kun-TROH-ler', 'The p is silent; this is the standard pronunciation of the title.'),
    ('eCheck', 'EE-check', 'Two words to the ear: “e-check.”'),
    ('Tax Connect', 'TAX kuh-NECT', 'The product name; equal weight on both words.'),
    ('MarylandComptroller.gov/IndividualTaxHub', '“Maryland Comptroller dot gov, slash Individual Tax Hub”', 'Read as typed. A short breath before “slash.”'),
    ('4 billion', '“four billion”', 'Not “four thousand million.” Keep “more than” in front of it.'),
]:
    row = pron.add_row().cells
    for c in row:
        margins(c)
    cell_text(row[0], word, 10.5, True, NAVY)
    cell_text(row[1], say, 10.5, False, RED)
    cell_text(row[2], why, 10, False, INK)
widths(pron, [2.9, 3.0, 3.7])

para('Voice and tone', 13, True, NAVY, before=14, after=4)
for b in [
    'Warm, plain, and confident: a helpful neighbor, not an announcer. This follows the Maryland Digital Service voice: conversational, short sentences, no jargon.',
    'Taxpayer first. The script never names an officeholder and never mentions an election. Keep it that way in any rewrite.',
    'Pace about 150 words a minute overall, with air between lines. The music fills the gaps.',
    'One narrator, any gender. A mature, neutral American accent suits the agency.',
]:
    p = para(b, 10.5, after=3)
    p.style = doc.styles['List Bullet']

para('Recording and delivery', 13, True, NAVY, before=10, after=4)
for b in [
    'Record each line as its own take, named VO_01.wav to VO_12.wav: 48 kHz, 24-bit, mono, dry (no music, no reverb), with half a second of room tone at each end.',
    'Each line must fit its speak window in the timecoded script. Line 10 (the address) has the least room: 2.7 s on screen, so it may run up to 0.8 s into the next picture; that is expected.',
    'Delivered mix: voice about 18 dB above the music while speaking; the music dips about 12 dB under the voice and eases back between lines. Final loudness −16 LUFS, peaks below −1.5 dBTP.',
    'Drop-in: a finished 60-second voiceover_EN.wav in scripts/md-comptroller-assets/audio/ replaces the default voice. Run node build.mjs --only=audio,verify to remix both cuts.',
    'The voice in the current cut is an ElevenLabs studio voice (multilingual v2 model), read at the caption cues above. A recorded narrator can replace it by dropping in voiceover_EN.wav.',
]:
    p = para(b, 10.5, after=3)
    p.style = doc.styles['List Bullet']

# ─── Page 4: Spanish captions ───────────────────────────────────────────────
para().add_run().add_break(WD_BREAK.PAGE)
para('Spanish captions (reference)', 13, True, NAVY, after=2)
para(
    'The voiceover is English. Spanish speakers read these captions (02_video_60s_ES.srt), which follow the same cues. A Spanish voiceover can be recorded from this column later.',
    10, False, GRAY, italic=True, after=8,
)
es = doc.add_table(rows=1, cols=3)
es.style = 'Table Grid'
header_row(es, ['#', 'English', 'Español'])
for i, l in enumerate(lines):
    row = es.add_row().cells
    for c in row:
        margins(c)
    if i % 2:
        for c in row:
            shade(c, 'F6F4F1')
    cell_text(row[0], str(l['line']), 10.5, True, RED)
    cell_text(row[1], l['text'], 10.5, False, INK)
    cell_text(row[2], ES[i], 10.5, False, INK)
widths(es, [0.4, 4.5, 4.7])
para('Spanish lines are a draft translation and need the Spanish-language reviewer before use.', 9.5, False, GRAY, italic=True, before=6)

doc.save(OUT)
print('saved', OUT, words, 'words', round(talk, 1), 's speech')
