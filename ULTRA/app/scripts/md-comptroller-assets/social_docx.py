"""Builds 03_social_copy_EN-ES.docx (post copy EN + ES, alt text, character counts)."""
import json, os, re, sys
from docx import Document
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Inches, Pt, RGBColor

INK = RGBColor(0x1C, 0x25, 0x33)
SOFT = RGBColor(0x4A, 0x55, 0x65)
RED = RGBColor(0x98, 0x1B, 0x1E)
FONT = "Calibri"

data = json.load(open(sys.argv[1]))
outdir = os.path.dirname(data["out"])


def x_len(s):
    # X counts each URL / bare domain as 23 characters.
    urls = re.findall(r"(?:https?://)?[A-Za-z0-9-]+\.(?:gov|com|org)(?:/[^\s]*)?", s)
    n = len(s)
    for u in urls:
        n = n - len(u) + 23
    return n


def shade(cell, hex_):
    tcPr = cell._tc.get_or_add_tcPr()
    sh = OxmlElement("w:shd")
    sh.set(qn("w:val"), "clear"); sh.set(qn("w:color"), "auto"); sh.set(qn("w:fill"), hex_)
    tcPr.append(sh)


def set_widths(table, widths):
    table.autofit = False
    grid = table._tbl.tblGrid
    for gc, w in zip(grid.findall(qn("w:gridCol")), widths):
        gc.set(qn("w:w"), str(int(w * 1440)))
    for r_ in table.rows:
        for c, w in zip(r_.cells, widths):
            c.width = Inches(w)


def para(doc_or_cell, text="", size=11, bold=False, color=INK, italic=False, space_after=4, align=None):
    p = doc_or_cell.add_paragraph()
    if text:
        r = p.add_run(text); r.bold = bold; r.italic = italic; r.font.size = Pt(size); r.font.color.rgb = color; r.font.name = FONT
    p.paragraph_format.space_after = Pt(space_after)
    if align: p.alignment = align
    return p


doc = Document()
sec = doc.sections[0]
sec.page_width, sec.page_height = Inches(8.5), Inches(11)
for m in ("left_margin", "right_margin"): setattr(sec, m, Inches(0.8))
sec.top_margin, sec.bottom_margin = Inches(0.7), Inches(0.7)
st = doc.styles["Normal"]; st.font.name = FONT; st.font.size = Pt(11)
st.element.rPr.rFonts.set(qn("w:eastAsia"), FONT)

hdr = sec.header.paragraphs[0]
r = hdr.add_run("Comptroller of Maryland  ·  Maryland Tax Connect social set  ·  ILLUSTRATIVE DRAFT"); r.font.size = Pt(8.5); r.font.color.rgb = SOFT; r.bold = True
ftr = sec.footer.paragraphs[0]
r = ftr.add_run("Illustrative draft for review. Not posted. Copy marked EN is pre-authored; ES is a Latin American Spanish adaptation (usted) for review by the Spanish language reviewer."); r.font.size = Pt(8); r.font.color.rgb = SOFT

para(doc, "ILLUSTRATIVE DRAFT", 9, True, RED, space_after=2)
para(doc, "Maryland Tax Connect: social post set", 22, True, INK, space_after=2)
para(doc, "Post copy in English and Spanish, alt text for every image, and character counts for LinkedIn, Facebook, Instagram, and X.", 11.5, False, SOFT, space_after=10)

t = doc.add_table(rows=1, cols=4); t.style = "Table Grid"; t.alignment = WD_TABLE_ALIGNMENT.CENTER
for i, h in enumerate(["Platform", "Audience", "Image(s)", "Call to action"]):
    c = t.rows[0].cells[i]; c.text = ""; para(c, h, 10, True, RGBColor(255, 255, 255), space_after=0); shade(c, "1C2533")
for p in data["posts"]:
    row = t.add_row().cells
    vals = [p["platform"], p["audience"], "\n".join(f"{n} ({sz})" for n, sz, _ in p["images"]), "MarylandComptroller.gov/IndividualTaxHub" if "Instagram" not in p["platform"] else "Link in bio"]
    for i, v in enumerate(vals):
        row[i].text = ""; para(row[i], v, 9.5, i == 0, INK, space_after=0)
set_widths(t, [1.4, 1.7, 2.2, 1.6])
para(doc, "Character counts include spaces. X counts a link as 23 characters; both raw and X-weighted counts are shown. Hashtags are optional and kept few.", 9, False, SOFT, italic=True, space_after=6)

for p in data["posts"]:
    doc.add_page_break()
    para(doc, p["platform"], 18, True, INK, space_after=0)
    para(doc, "Audience: " + p["audience"], 10.5, False, SOFT, space_after=8)

    # images
    imgs = p["images"]
    it = doc.add_table(rows=1, cols=len(imgs)); it.alignment = WD_TABLE_ALIGNMENT.CENTER
    set_widths(it, [6.7 / len(imgs)] * len(imgs))
    for i, (name, sz, _) in enumerate(imgs):
        c = it.rows[0].cells[i]; c.text = ""
        pr = c.paragraphs[0]; pr.alignment = WD_ALIGN_PARAGRAPH.CENTER
        w = 4.0 if len(imgs) == 1 else 1.6
        pr.add_run().add_picture(os.path.join(outdir, name), width=Inches(w))
        para(c, f"{name}\n{sz} px", 8, False, SOFT, space_after=0, align=WD_ALIGN_PARAGRAPH.CENTER)

    para(doc, "", space_after=2)
    tb = doc.add_table(rows=1, cols=3); tb.style = "Table Grid"
    for i, h in enumerate(["", "English (EN)", "Spanish (ES)"]):
        c = tb.rows[0].cells[i]; c.text = ""; para(c, h, 10, True, RGBColor(255, 255, 255), space_after=0); shade(c, "1C2533")

    def row(label, en, es, small=False):
        cells = tb.add_row().cells
        for c in cells: c.text = ""
        para(cells[0], label, 9.5, True, INK, space_after=0); shade(cells[0], "F5F2ED")
        para(cells[1], en, 9.5 if small else 10.5, False, INK, space_after=0)
        para(cells[2], es, 9.5 if small else 10.5, False, INK, space_after=0)

    if p.get("cards"):
        for i in range(3):
            row(f"Card {i+1} text", p["cards"]["en"][i], p["cards"]["es"][i])
    row("Post copy" if not p.get("cards") else "Caption", p["en"], p["es"])
    lim = p["limit"]
    if p["platform"] == "X":
        row("Characters", f"{len(p['en'])} raw · {x_len(p['en'])} as counted by X (limit {lim})", f"{len(p['es'])} raw · {x_len(p['es'])} as counted by X (limit {lim})", True)
    else:
        row("Characters", f"{len(p['en'])} (limit {lim:,})", f"{len(p['es'])} (limit {lim:,})", True)
    row("Hashtags (optional)", p["tags"], p["tags"], True)
    for name, sz, alt in imgs:
        row("Alt text · " + name.replace("03_social_", "").replace(".png", ""), alt["en"], alt["es"], True)
    set_widths(tb, [1.3, 2.7, 2.7])

doc.core_properties.title = "Maryland Tax Connect social post set (illustrative draft)"
doc.core_properties.author = "Comptroller of Maryland (illustrative draft)"
doc.save(data["out"])
print("  wrote", data["out"])
