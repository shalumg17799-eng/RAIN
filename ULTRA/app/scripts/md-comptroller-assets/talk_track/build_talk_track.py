"""Build the Comptroller v2 oral demo talk track (.docx).

Calibri; spoken lines 12pt; highlighted-chip clicks as numbered purple pills
(#6A1B9A, badge #4A1170, purple used nowhere else); other clicks bold red;
italic-gray stage directions. Usage: python3 build_talk_track.py <out.docx>
"""
import re
import sys

from docx import Document
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Inches, Pt, RGBColor

OUT = sys.argv[1]
NAVY = RGBColor(0x0C, 0x49, 0x64)
TEAL = RGBColor(0x05, 0x96, 0xAE)
RED = RGBColor(0xC0, 0x00, 0x00)
GRAY = RGBColor(0x66, 0x66, 0x66)
INK = RGBColor(0x23, 0x1F, 0x20)
PURPLE = '6A1B9A'
PURPLE_DARK = '4A1170'

doc = Document()
for s in doc.sections:
    s.page_width, s.page_height = Inches(8.5), Inches(11)
    s.left_margin = s.right_margin = s.top_margin = s.bottom_margin = Inches(1)
st = doc.styles['Normal']
st.font.name = 'Calibri'
st.font.size = Pt(11)
st.element.rPr.rFonts.set(qn('w:eastAsia'), 'Calibri')


def border_left(p, color, sz=36):
    pPr = p._p.get_or_add_pPr()
    b = OxmlElement('w:pBdr')
    left = OxmlElement('w:left')
    left.set(qn('w:val'), 'single')
    left.set(qn('w:sz'), str(sz))
    left.set(qn('w:space'), '8')
    left.set(qn('w:color'), color)
    b.append(left)
    pPr.append(b)


def para(text='', size=11, bold=False, italic=False, color=INK, align=None, before=0, after=4):
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(before)
    p.paragraph_format.space_after = Pt(after)
    if align is not None:
        p.alignment = align
    if text:
        r = p.add_run(text)
        r.font.size = Pt(size)
        r.bold = bold
        r.italic = italic
        r.font.color.rgb = color
    return p


def h1(t): para(t, 16, True, color=NAVY, before=18, after=6)
def h2(t): para(t, 13, True, color=NAVY, before=12, after=4)
def meta(t): para(t, 11, True, color=TEAL, after=8)
def spoken(t): para(t, 12, color=INK, after=1)
def gap(): para('', after=4)
def stage(t): para(t, 11, italic=True, color=GRAY, before=4, after=4)
def click(t): para(t, 11, True, color=RED, before=4, after=4)
def timing(t): para(t, 11, True, color=TEAL, before=2, after=6)


def impact(t):
    p = para(t, 12, color=INK, before=4, after=4)
    border_left(p, '2E8B57')


def run_shaded(p, text, fill, size=10.5):
    r = p.add_run(text)
    r.bold = True
    r.font.size = Pt(size)
    r.font.color.rgb = RGBColor(0xFF, 0xFF, 0xFF)
    rPr = r._r.get_or_add_rPr()
    shd = OxmlElement('w:shd')
    shd.set(qn('w:val'), 'clear')
    shd.set(qn('w:color'), 'auto')
    shd.set(qn('w:fill'), fill)
    rPr.append(shd)
    return r


def chip(n, label):
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(6)
    p.paragraph_format.space_after = Pt(6)
    run_shaded(p, f' CHIP {n} ', PURPLE_DARK)
    run_shaded(p, f'  {label}  ', PURPLE, 11)


def brief(lines):
    t = doc.add_table(rows=1, cols=1)
    t.alignment = WD_TABLE_ALIGNMENT.CENTER
    c = t.rows[0].cells[0]
    tcPr = c._tc.get_or_add_tcPr()
    shd = OxmlElement('w:shd')
    shd.set(qn('w:val'), 'clear')
    shd.set(qn('w:color'), 'auto')
    shd.set(qn('w:fill'), 'F2F7F9')
    tcPr.append(shd)
    bd = OxmlElement('w:tcBorders')
    for side, sz, col in [('top', 4, 'B7D7E0'), ('bottom', 4, 'B7D7E0'), ('right', 4, 'B7D7E0'), ('left', 36, '0596AE')]:
        e = OxmlElement(f'w:{side}')
        e.set(qn('w:val'), 'single')
        e.set(qn('w:sz'), str(sz))
        e.set(qn('w:color'), col)
        bd.append(e)
    tcPr.append(bd)
    p = c.paragraphs[0]
    r = p.add_run('PRESENTER BRIEF, read to yourself before this act, not aloud.')
    r.bold = True
    r.font.color.rgb = TEAL
    r.font.size = Pt(10.5)
    for ln in lines:
        q = c.add_paragraph()
        q.paragraph_format.space_after = Pt(3)
        m = re.match(r'^(.+?:)(\s.*)$', ln)
        if m and len(m.group(1)) < 40:
            a = q.add_run(m.group(1))
            a.bold = True
            a.font.size = Pt(10.5)
            a.font.color.rgb = INK
            b = q.add_run(m.group(2))
            b.font.size = Pt(10.5)
            b.font.color.rgb = INK
        else:
            b = q.add_run(ln)
            b.font.size = Pt(10.5)
            b.font.color.rgb = INK
    gap()


def table(headers, rows, widths=None, chip_col=None):
    t = doc.add_table(rows=1, cols=len(headers))
    t.style = 'Table Grid'
    for i, h in enumerate(headers):
        c = t.rows[0].cells[i]
        c.text = ''
        r = c.paragraphs[0].add_run(h)
        r.bold = True
        r.font.size = Pt(10)
        r.font.color.rgb = RGBColor(0xFF, 0xFF, 0xFF)
        tcPr = c._tc.get_or_add_tcPr()
        shd = OxmlElement('w:shd')
        shd.set(qn('w:val'), 'clear')
        shd.set(qn('w:color'), 'auto')
        shd.set(qn('w:fill'), '0C4964')
        tcPr.append(shd)
    for row in rows:
        cells = t.add_row().cells
        for i, v in enumerate(row):
            cells[i].text = ''
            p = cells[i].paragraphs[0]
            if chip_col is not None and i == chip_col and isinstance(v, tuple):
                kind, n, label = v
                if kind == 'chip':
                    run_shaded(p, f' CHIP {n} ', PURPLE_DARK, 9)
                    run_shaded(p, f' {label} ', PURPLE, 9.5)
                else:
                    r = p.add_run(label)
                    r.bold = True
                    r.font.color.rgb = RED
                    r.font.size = Pt(9.5)
            else:
                italic = isinstance(v, str) and v.startswith('_')
                r = p.add_run(v.strip('_') if isinstance(v, str) else str(v))
                r.font.size = Pt(9.5)
                r.italic = italic
    if widths:
        t.autofit = False
        grid = t._tbl.tblGrid
        for i, gc in enumerate(grid.findall(qn('w:gridCol'))):
            gc.set(qn('w:w'), str(int(widths[i] * 1440)))
        for row in t.rows:
            for i, w in enumerate(widths):
                row.cells[i].width = Inches(w)
    gap()


# ─── Script (spoken lines and impact beats are counted) ─────────────────────
SCRIPT = []


def S(sec, kind, payload):
    SCRIPT.append((sec, kind, payload))


sec = 'Opening'
for l in ['This is Stella.', 'She leads strategic communications', 'at the Comptroller’s Office.', 'A small team.', 'No added budget.', 'Her job:', 'get the office’s wins', 'in front of the people they help.']:
    S(sec, 'spoken', l)
S(sec, 'gap', None)
for l in ['Every story moves through 5 stages.', 'Gather. Create. Approve. Publish. Measure.', 'And not in a straight line.', 'Under the signals,', 'she sees how much work sits in each one.']:
    S(sec, 'spoken', l)
S(sec, 'timing', '[0:15]')

sec = 'Turn 1'
S(sec, 'h2', 'Turn 1: The Morning Brief  ·  Gather')
for l in ['Before Stella asks anything,', 'Ultra has read the repository,', 'the publishing log,', 'and the review history.']:
    S(sec, 'spoken', l)
S(sec, 'stage', '[Pause. Let the 3 signal cards and the 5 pipeline counts land.]')
for l in ['3 wins with no story.', '1 figure that doesn’t match.', 'And approvals:', 'her longest wait last quarter.']:
    S(sec, 'spoken', l)
S(sec, 'chip', (1, 'Show me our recent wins'))
for l in ['5 wins,', 'ranked by how many Marylanders they touch.', 'Every figure linked to its source.']:
    S(sec, 'spoken', l)
S(sec, 'click', '[Hover the “FY 2027 budget testimony” source chip on the Tax Connect card]')
for l in ['Tax Connect leads.', 'More than 3 million filers.', 'And no published story yet.']:
    S(sec, 'spoken', l)
S(sec, 'timing', '[1:00]')

sec = 'Turn 2'
S(sec, 'h2', 'Turn 2: One Trusted Figure  ·  Gather')
for l in ['But one number on that record', 'doesn’t agree with itself.']:
    S(sec, 'spoken', l)
S(sec, 'chip', (2, 'Check the mismatched figure'))
for l in ['Business accounts.', '3 sources.', '3 values.']:
    S(sec, 'spoken', l)
S(sec, 'stage', '[Pause. Let the reconciliation panel land.]')
for l in ['The public page says nearly 5,000.', 'That was launch day.', 'The deck says more than 150,000.', 'The dashboard, the system of record,', 'says 164,318.']:
    S(sec, 'spoken', l)
S(sec, 'click', '[Click Update the record]')
S(sec, 'click', '[Click Confirm update]')
for l in ['Fixed once,', 'at the record.', 'Every piece built from it', 'inherits the change.']:
    S(sec, 'spoken', l)
S(sec, 'timing', '[1:50]')

sec = 'Turn 3'
S(sec, 'h2', 'Turn 3: Who Needs to Hear This, and Where?  ·  Gather to Create')
S(sec, 'spoken', 'Now the real question.')
S(sec, 'chip', (3, 'Who needs to hear about Tax Connect, and where?'))
for l in ['4 audiences.', 'And they don’t share a channel.']:
    S(sec, 'spoken', l)
S(sec, 'stage', '[Pause. Point to the reach comparison bar.]')
for l in ['34,000 social followers.', 'More than 3 million filers.', 'Social alone reaches about 1%.', 'Remember that.']:
    S(sec, 'spoken', l)
S(sec, 'click', '[Hover the “Citizen email” channel chip on the families row]')
for l in ['Every channel is ranked,', 'with the reason.', 'Families: email, web, social video,', 'and a mailer for paper filers.', 'Business owners get their own segment.', 'Preparers hear first.', 'Legislators get the district view,', 'before session.']:
    S(sec, 'spoken', l)
S(sec, 'gap', None)
for l in ['Audience first.', 'Format second.']:
    S(sec, 'spoken', l)
S(sec, 'chip', (4, 'Build the plan'))
for l in ['Plan saved.', '4 audiences.', '7 pieces.', 'Preparers first.']:
    S(sec, 'spoken', l)
S(sec, 'timing', '[3:10]')

sec = 'Turn 4'
S(sec, 'h2', 'Turn 4: One Story, Built for Each Audience  ·  Create')
S(sec, 'chip', (5, 'Generate the package'))
S(sec, 'stage', '[Pause. Let the package land. The amber “Needs your attention” panel sits at the top.]')
for l in ['7 pieces.', '4 audiences.', '2 languages.', '1 record.']:
    S(sec, 'spoken', l)
for l in ['Every piece is checked:', 'sources,', 'taxpayer-first language,', 'plain language,', 'accessibility.']:
    S(sec, 'spoken', l)
S(sec, 'stage', '[Point to the panel’s two counts: 6 passed, 1 needs a rewrite.]')
for l in ['6 pass.', '1 needs a rewrite,', 'and it’s right at the top:', 'the flagged line,', 'and the suggested rewrite under it.']:
    S(sec, 'spoken', l)
S(sec, 'click', '[Click Preview on the Postal mailer tile, then click Flip to back]')
for l in ['A real, print-ready mailer.', 'For the 65,705 returns', 'still filed on paper.', 'The QR code goes to the Individual Tax Hub.']:
    S(sec, 'spoken', l)
S(sec, 'click', '[Click Close preview. Click Preview on the Citizen email tile, then click Businesses]')
for l in ['Same story,', '2 segments.', 'Individuals hear free and simple.', 'Businesses hear real-time balance.']:
    S(sec, 'spoken', l)
S(sec, 'click', '[Click Close preview. Click Review the rewrite on the amber Legislator one-pager tile]')
for l in ['The flag, in 3 steps.', 'What’s flagged:', 'the opening line leads with the office.', 'The suggested rewrite leads with', 'what every filer in the district', 'can now do.', 'Then one button to accept it.']:
    S(sec, 'spoken', l)
for l in ['And there’s 164,318.', 'Tagged “from record.”']:
    S(sec, 'spoken', l)
S(sec, 'click', '[Click Close preview]')
S(sec, 'stage', '[Accept with the highlighted chip. The Use this rewrite button does the same thing; the chip keeps the click sequence.]')
S(sec, 'chip', (6, 'Accept the rewrite'))
for l in ['The panel turns green.', 'All 7 pass.', 'The AI drafts and checks.', 'A person decides.']:
    S(sec, 'spoken', l)
S(sec, 'impact', 'For the office, that’s 1 record feeding every format, instead of 7 rewrites by hand.')
S(sec, 'timing', '[5:10]')

sec = 'Turn 5'
S(sec, 'h2', 'Turn 5: Approvals That Move  ·  Approve  ·  Deep Stop')
for l in ['Approve.', 'The longest wait in the whole process.']:
    S(sec, 'spoken', l)
S(sec, 'chip', (7, 'Send for approval'))
S(sec, 'stage', '[Pause. Let the board land. The table runs full width; supporting detail is folded away under it, and the actions sit in the bar at the bottom.]')
for l in ['Who approves what.', 'And where each piece stands.']:
    S(sec, 'spoken', l)
S(sec, 'click', '[Hover a Lucía Reyes cell on the Web article row]')
for l in ['Every reviewer has a reason.', 'Spanish review,', 'because there’s a Spanish version.', 'Routed by the office’s rules,', 'in parallel where the rules allow.']:
    S(sec, 'spoken', l)
for l in ['Projected all clear:', 'today, 4:15 PM.', 'Typical:', '4.5 days.']:
    S(sec, 'spoken', l)
S(sec, 'stage', '[Point to the amber at-risk line under the table.]')
for l in ['1 piece at risk.', 'The preparer bulletin', 'needs Marcus by Tuesday, 9 AM.', '6 items in his queue.']:
    S(sec, 'spoken', l)
S(sec, 'chip', (8, 'Nudge Marcus'))
for l in ['A reminder written for Marcus.', 'Only the 2 claims in his lane.', 'About 3 minutes.', 'He can approve from the message.']:
    S(sec, 'spoken', l)
S(sec, 'click', '[Click Send now]')
for l in ['Sent in Teams,', 'timed to when he usually reviews.']:
    S(sec, 'spoken', l)
S(sec, 'chip', (9, 'Approve my 7 pieces'))
for l in ['Stella signs off.', 'Lucía’s Spanish approvals tick in.', '3 pieces fully approved.']:
    S(sec, 'spoken', l)
S(sec, 'stage', '[Pause about 3 seconds. Wait for the phone toast, bottom right.]')
for l in ['And there’s Marcus.', 'Approved from his phone.', 'Risk cleared.']:
    S(sec, 'spoken', l)
S(sec, 'click', '[Click Audit trail, under the table, to expand it]')
for l in ['Same audit record.', 'Every route, reminder, and approval.']:
    S(sec, 'spoken', l)
S(sec, 'impact', 'For the office, 4.5 days in review becomes an afternoon. Without a single extra hire.')
S(sec, 'timing', '[7:00]')

sec = 'Turn 6'
S(sec, 'h2', 'Turn 6: Each Audience, on Its Own Schedule  ·  Publish')
S(sec, 'chip', (10, 'Schedule to channels'))
for l in ['Each audience,', 'on its own schedule.', 'Preparers Tuesday.', 'Businesses Wednesday.', 'Families Thursday,', 'with the mailer timed to the print cutoff.']:
    S(sec, 'spoken', l)
S(sec, 'click', '[Click the LinkedIn post block, Wednesday]')
for l in ['Exactly what goes out,', 'through the tools the team already uses.']:
    S(sec, 'spoken', l)
S(sec, 'click', '[Click Close preview]')
for l in ['And look at the lock.', 'A person releases every piece.', 'Nothing is sent from this demo.']:
    S(sec, 'spoken', l)
S(sec, 'timing', '[7:45]')

sec = 'Turn 7'
S(sec, 'h2', 'Turn 7: What Worked, and What’s Next  ·  Measure')
S(sec, 'chip', (11, 'How did Tax Connect land?'))
for l in ['2 weeks later.', 'All 4 audiences reached.']:
    S(sec, 'spoken', l)
for l in ['Remember that 1%?', 'Email and mail', 'reached 9 times more people than social.']:
    S(sec, 'spoken', l)
for l in ['Preparers acted within 24 hours.', 'Business owners came in under plan.', 'So next time:', 'a notice inside Tax Connect business accounts.']:
    S(sec, 'spoken', l)
S(sec, 'click', '[Click Apply to the next plan]')
for l in ['Up next: eCheck results.', 'Plan pre-filled from what worked.']:
    S(sec, 'spoken', l)
S(sec, 'click', '[Click Back to briefing]')
S(sec, 'stage', '[Pause. Point to the pipeline counts under the signals.]')
for l in ['Every count has moved.', '16 pieces published.', 'Approvals back down to 2.']:
    S(sec, 'spoken', l)
S(sec, 'timing', '[8:40]')

sec = 'Close'
for l in ['Gather. Create. Approve. Publish. Measure.', '1 win.', '4 audiences.', '1 morning.']:
    S(sec, 'spoken', l)
S(sec, 'gap', None)
for l in ['The AI drafted, checked, routed, and nudged.', 'People approved and released.', 'The right message,', 'to the right audiences.', 'This is where it starts.']:
    S(sec, 'spoken', l)
S(sec, 'stage', '[Return to deck slide 9.]')
S(sec, 'timing', '[9:00]')

words = {}
for s_, k, p in SCRIPT:
    if k in ('spoken', 'impact'):
        words[s_] = words.get(s_, 0) + len(p.replace('“', '').replace('”', '').split())
total = sum(words.values())

# ─── Document ───────────────────────────────────────────────────────────────
para('Comptroller of Maryland', 24, True, color=NAVY, align=WD_ALIGN_PARAGRAPH.CENTER, before=120, after=4)
para('The Right Message, to the Right Audiences', 16, True, color=TEAL, align=WD_ALIGN_PARAGRAPH.CENTER, after=4)
para('Oral Demo Talk Track  ·  v7 (review flags, approval board, side questions)', 13, color=INK, align=WD_ALIGN_PARAGRAPH.CENTER, after=16)
for l in [
    '1 presenter  ·  1 persona (Stella R., Strategic Communications Lead)',
    '7 turns  ·  11 highlighted chips  ·  Gather, Create, Approve, Publish, Measure',
    f'~{total} spoken words  ·  ~{int(total / 2.3 // 60)}:{int(total / 2.3 % 60):02d} spoken at 2.3 words a second  ·  ~9:00 with clicks and screen loads',
    'Presenter drives the prototype at /login/comptroller. Reset demo (under the chat box) returns to the morning brief.',
]:
    para(l, 11, color=GRAY, align=WD_ALIGN_PARAGRAPH.CENTER, after=3)
doc.add_page_break()

h1('Reading Guide')
for t, d in [
    ('Spoken content', 'Calibri 12pt, near-black. One breath per line. Read down, look up.'),
    ('Highlighted chip', 'A numbered purple pill. Click the chip with that exact label; it is the one lit up in the chip row. Purple is used nowhere else. Plain chips beside it are side questions for Q&A; leave them on the main run.'),
    ('Other clicks', 'Bold red: hovers, previews, dialog buttons, Send now, and Back to briefing.'),
    ('Stage directions', 'Italic gray. Pauses and presenter notes. Not read aloud.'),
    ('Timing markers', 'Teal bold. Where the clock should be.'),
    ('Green bar', 'Organizational impact beat. Land it slowly.'),
    ('Presenter Brief', 'Shaded box with a teal label. Read it before the demo, never aloud.'),
]:
    p = para(after=3)
    a = p.add_run(t + ': ')
    a.bold = True
    a.font.color.rgb = NAVY
    p.add_run(d)
gap()
h2('The thread to carry')
for t, d in [
    ('PLANT (Turn 3)', '“Social alone reaches about 1%. Remember that.”'),
    ('CALLBACK (Turn 7)', '“Remember that 1%? Email and mail reached 9 times more people than social.”'),
    ('RESOLVE (Close)', '“The right message, to the right audiences.”'),
    ('Recurring principle', '“The AI drafts and checks. A person decides.” Planted in Turn 4, called back at the close.'),
]:
    p = para(after=3)
    a = p.add_run(t + ': ')
    a.bold = True
    a.font.color.rgb = TEAL
    p.add_run(d)
doc.add_page_break()

h1('Click Sequence at a Glance')
para('The presenter clicks only the highlighted chip, in order. Everything else is a red click on the card on screen.', 11, color=GRAY, after=8)
NOTES = {
    'Show me our recent wins': 'Ranked win cards',
    'Check the mismatched figure': '1 figure, 3 sources',
    'Update the record': 'Opens the confirm dialog',
    'Confirm update': 'Receipt: 164,318',
    'Who needs to hear about Tax Connect, and where?': 'Audience plan',
    'Build the plan': 'Plan saved',
    'Generate the package': '7 pieces by audience',
    'Accept the rewrite': 'Panel and badges green',
    'Review the rewrite': '3-step flag panel',
    'Postal mailer': 'Mailer, front and back',
    'Citizen email': 'Email, 2 segments',
    'Audit trail': 'Expands under the table',
    'Send for approval': 'Approval board',
    'Nudge Marcus': 'Nudge composer',
    'Send now': 'Toast: sent in Teams',
    'Approve my 7 pieces': 'Phone approval ~3 s later',
    'Schedule to channels': 'Week view, 4 lanes',
    'How did Tax Connect land?': 'Results by audience',
    'Apply to the next plan': 'eCheck is next',
    'Back to briefing': 'Pipeline counts updated',
}
rows = []
for s_, k, p in SCRIPT:
    if k == 'chip':
        c = ('chip', p[0], p[1])
    elif k == 'click':
        c = ('click', None, p.strip('[]'))
    else:
        continue
    note = next((v for key, v in NOTES.items() if key in c[2]), '')
    rows.append((s_, c, note))
table(['Turn', 'Click', 'What appears'], rows, widths=[0.9, 3.9, 1.7], chip_col=1)
doc.add_page_break()

h1('Side Questions for Q&A')
para('Plain chips offered beside the highlighted one. Not part of the main run. Each answers from the same figures, changes nothing on screen, and offers the highlighted chip again so the demo picks up where it left off. Typing the question works too.', 11, color=GRAY, after=8)
table(['Offered at', 'Side question', 'What it answers'], [
    ('Morning brief', 'Why did approvals take so long last quarter?', '4.5 days, mostly waiting; parallel review'),
    ('Morning brief', 'What’s in the pipeline right now?', 'What the 5 counts mean; 2 blocked drafts'),
    ('Turn 1', 'Tell me about the other untold wins', 'MyCOMConnect and free eCheck'),
    ('Turn 1', 'Why lead with Tax Connect?', '3M+ filers, first filing season'),
    ('Turn 2', 'Which materials quote the old figures?', 'Public page and legislative deck'),
    ('Turn 2', 'Why trust the dashboard number?', 'System of record, as of Oct 11, 2026'),
    ('Turn 3', 'Why not just post on social?', '34K followers vs 3M+ filers; the mailer'),
    ('Turn 3', 'Why do preparers go first?', '4,000 practitioners, bulletin Tuesday 9 AM'),
    ('Turn 3 (plan)', 'Which languages will the pieces be in?', 'EN and ES; Lucía reviews 5 Spanish versions'),
    ('Turn 4', 'Why was the one-pager flagged?', 'Taxpayer-first lead; the rewrite'),
    ('Turn 4', 'What do the checks look for?', 'Sourced, taxpayer-first, grade 7, accessible'),
    ('Turn 4 (accepted)', 'Who reviews which piece?', 'The approval rules, reviewer by reviewer'),
    ('Turn 5', 'Why is the bulletin at risk?', 'Marcus’s queue and Friday absence'),
    ('Turn 5', 'Can someone else review the bulletin?', 'Backup reviewer J. Park'),
    ('Turn 5 (nudge)', 'What does Marcus need to check?', 'The 2 claims, about 3 minutes'),
    ('Turn 5 (approved)', 'What’s still waiting on Dana?', 'Video, mailer, one-pager; about 3:40 PM'),
    ('Turn 6', 'Who releases each piece?', 'A person, in the team’s own tools'),
    ('Turn 6', 'Why is the mailer timed to Thursday?', 'Print cutoff; paper filers'),
    ('Turn 7', 'Did the mailer reach paper filers?', '65,705 delivered, 3,950 scans, 1,120 accounts'),
    ('Turn 7', 'Why did LinkedIn come in under plan?', '4,600 vs 6,600; business email carried it'),
    ('Turn 7', 'What’s the next story?', 'eCheck results'),
], widths=[1.4, 2.7, 2.4])
doc.add_page_break()

h1('Plain-Language Glossary for the Presenter')
table(['Term', 'What it means', 'Why it matters here'], [
    ('_The setting_', '', ''),
    ('Maryland Tax Connect', 'The state’s new online tax portal, live for every individual filer since September 1, 2026', 'The win the whole demo tells. Real and public.'),
    ('Individual Tax Hub', 'The real web page where filers start', 'The call to action on every piece and the mailer’s QR code'),
    ('Filing season', 'The months people file their returns', 'Families must hear the story before it opens'),
    ('_The five stages_', '', ''),
    ('Gather, Create, Approve, Publish, Measure', 'Where a story can stall between the office and the people it helps', 'The deck’s story. The pipeline cards count the work in each; work moves back and forth, so they are counts, not a progress bar.'),
    ('System of record', 'The one source the office trusts for a number', 'The program dashboard; why 164,318 wins in Turn 2'),
    ('Taxpayer-first', 'Lead with what people can now do, not with the office', 'The rule behind the one-pager flag in Turn 4'),
    ('_People (all illustrative)_', '', ''),
    ('Stella R.', 'Strategic Communications Lead', 'The persona; she reviews every piece last'),
    ('Marcus Bell', 'Policy and Legal reviewer', 'The at-risk reviewer; approves from his phone'),
    ('Dana Ortiz', 'Front office reviewer', 'Video, mailer, one-pager; still in review at the end, on track'),
    ('Lucía Reyes', 'Spanish language reviewer', 'Reviews every Spanish version'),
    ('_The numbers_', '', ''),
    ('164,318', 'Business accounts in the record (illustrative)', 'Fixed in Turn 2, shown “from record” on the one-pager'),
    ('3M+ / 65,705 / 34K', 'Filers / paper returns this season / social followers (all real)', 'Why social alone reaches about 1%'),
    ('4:15 PM vs 4.5 days', 'Projected all clear vs typical review time (illustrative)', 'The approval board’s headline'),
    ('Pipeline counts', 'Items in each phase across all stories (illustrative)', 'Under the signals; they move as the story moves, forward or back'),
], widths=[1.5, 2.5, 2.5])
table(['Capability tag', 'In plain English'], [
    ('Proactive Intelligence', 'It flags the untold wins before anyone asks'),
    ('Converged Conversation', 'One question, answered across every source'),
    ('Friction Observability', 'It finds the number that disagrees and fixes it once'),
    ('Predictive Intelligence', 'It predicts reach by audience, and which approval will be late'),
    ('Anomaly Detection', 'It checks every piece before a person reads it'),
    ('Automated Action', 'It builds, routes, nudges, and schedules; a person approves'),
], widths=[2.0, 4.5])
doc.add_page_break()

h1('The Demo: One Morning, Five Stages')
meta('~8:40 on screen  |  7 turns  |  Strategic Communications Lead  |  1 presenter')
brief([
    'Who / altitude / stakes: Stella leads strategic communications for the Comptroller’s Office. She writes and edits herself, on a small team with no added budget. She is on the hook for getting the office’s wins to taxpayers, businesses, tax preparers, and legislators.',
    'Scenario: one morning, one real win (Maryland Tax Connect), taken through all 5 stages. Under the priority signals, 5 pipeline cards count the work in each phase across all stories; they change when you return to the briefing at the end.',
    'Turns 1–2 (Gather): the brief surfaces untold wins; one figure disagrees across 3 sources; she fixes it once at the record.',
    'Turn 3 (Gather to Create): 4 audiences who do not share a channel; social alone reaches about 1%. Build the plan.',
    'Turn 4 (Create): 7 pieces grouped by audience, all real files. An amber panel at the top holds the one flagged piece: the flagged line, the suggested rewrite, and the button. Preview the mailer and email, review the one-pager’s 3-step flag, then accept with the chip.',
    'Turn 5 (Approve, the deep stop): the approval board, table at full width. The at-risk line sits under it; reviewer briefs, piece timeline, and audit trail are collapsed sections; actions are in the bottom bar. Nudge Marcus, approve, and Marcus approves from his phone about 3 seconds later. Counts go 0/6/1, then 3/3/1, then 4/3/0.',
    'Turns 6–7 (Publish, Measure): schedule by audience with a release lock; results by audience; apply to the next plan; back to the briefing to show the counts moved.',
    'The one message: the right message reaches the right audiences, and a person decides at every gate.',
    'Side questions: each turn also offers 1 to 3 plain chips, such as “Why not just post on social?” or “Can someone else review the bulletin?”. Skip them on the main run. In Q&A, click one: it answers from the same figures, changes nothing, and offers the highlighted chip again, so the run resumes where it left off. The full list is on the Side Questions page.',
    'The 60-second video now carries an English voiceover. If you open it in a preview, the sound is on.',
    'Delivery notes: let the approval board land before speaking. Wait for the phone toast; do not talk over it. If something stalls, any chip label typed in the box jumps to that step; Reset demo (under the chat box) starts the morning again.',
    'In plain English (this act): system of record = the number the office trusts; taxpayer-first = lead with what people can do; held for approval = scheduled, waiting on a reviewer. See the Glossary for the rest.',
])
h2('Persona Introduction')
cur = None
for s_, k, p in SCRIPT:
    if s_ == 'Close' and cur != 'Close':
        h2('Close')
    cur = s_
    {
        'spoken': spoken,
        'gap': lambda _: gap(),
        'stage': stage,
        'click': click,
        'timing': timing,
        'impact': impact,
        'h2': h2,
        'chip': lambda pp: chip(*pp),
    }[k](p)
doc.add_page_break()

h1('Word Count Audit')
target = {'Opening': 15, 'Turn 1': 45, 'Turn 2': 50, 'Turn 3': 80, 'Turn 4': 130, 'Turn 5': 110, 'Turn 6': 45, 'Turn 7': 55, 'Close': 20}
rows = []
for k, w in words.items():
    t = w / 2.3
    rows.append((k, str(w), f'{int(t // 60)}:{int(t % 60):02d}', f'{target[k] // 60}:{target[k] % 60:02d} on screen'))
rows.append(('Total', str(total), f'{int(total / 2.3 // 60)}:{int(total / 2.3 % 60):02d}', '~8:40 on screen + 0:20 close'))
table(['Section', 'Spoken words', 'Spoken time (2.3 wps)', 'Spec slot'], rows, widths=[1.3, 1.3, 1.8, 2.1])
para('Only spoken lines and impact beats are counted. Chips, clicks, stage directions, the Presenter Brief, and the glossary are not. The gap between spoken time and the on-screen slot is click, load, and pause time, which this demo needs: the board and the phone toast must be allowed to land.', 10, color=GRAY)
doc.save(OUT)
print('words', words, 'total', total)
