# -*- coding: utf-8 -*-
import re
from docx import Document
from docx.shared import Pt, Cm
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml.ns import qn

SRC = r"C:\Users\zachary.liu\Desktop\6\2026shopify\2026-11-14-邮箱现状与本地化方案.md"
DST = r"C:\Users\zachary.liu\Desktop\6\2026shopify\2026-11-14-邮箱现状与本地化方案-v2.docx"
TICK = chr(96)

def set_font(run, size=None, bold=None, mono=False):
    name = "Consolas" if mono else "Calibri"
    run.font.name = name
    if not mono:
        rPr = run._element.get_or_add_rPr()
        rFonts = rPr.find(qn('w:rFonts'))
        if rFonts is None:
            rFonts = rPr.makeelement(qn('w:rFonts'), {})
            rPr.append(rFonts)
        rFonts.set(qn('w:eastAsia'), "Microsoft YaHei")
    if size:
        run.font.size = Pt(size)
    if bold is not None:
        run.bold = bold

def add_runs(par, text, size=10.5):
    pattern = r'(\*\*[^*]+\*\*|' + TICK + r'[^' + TICK + r']+' + TICK + r')'
    for tok in re.split(pattern, text):
        if not tok:
            continue
        if tok.startswith('**') and tok.endswith('**'):
            r = par.add_run(tok[2:-2]); set_font(r, size, True)
        elif tok.startswith(TICK) and tok.endswith(TICK) and len(tok) > 1:
            r = par.add_run(tok[1:-1]); set_font(r, size - 0.5, False, True)
        else:
            r = par.add_run(tok); set_font(r, size)

def split_row(line):
    s = line.strip()
    if s.startswith('|'):
        s = s[1:]
    if s.endswith('|'):
        s = s[:-1]
    return [c.strip() for c in s.split('|')]

doc = Document()
sec = doc.sections[0]
sec.left_margin = Cm(2.0); sec.right_margin = Cm(2.0)
sec.top_margin = Cm(2.0); sec.bottom_margin = Cm(2.0)

lines = open(SRC, encoding='utf-8').read().splitlines()
FENCE = TICK * 3
i = 0
while i < len(lines):
    line = lines[i].rstrip()
    if not line.strip():
        i += 1
        continue
    if line.startswith(FENCE):
        i += 1
        code = []
        while i < len(lines) and not lines[i].startswith(FENCE):
            code.append(lines[i]); i += 1
        i += 1
        p = doc.add_paragraph()
        p.paragraph_format.space_before = Pt(4); p.paragraph_format.space_after = Pt(8)
        p.paragraph_format.left_indent = Cm(0.5)
        r = p.add_run("\n".join(code)); set_font(r, 9, False, True)
        continue
    if line.startswith('|'):
        raw = []
        while i < len(lines) and lines[i].strip().startswith('|'):
            raw.append(lines[i]); i += 1
        header = split_row(raw[0])
        body = [split_row(r) for r in raw[1:] if not re.match(r'^\|[\s\-:|]+\|$', r.strip())]
        ncol = len(header)
        table = doc.add_table(rows=1, cols=ncol)
        table.style = 'Table Grid'
        for j, h in enumerate(header):
            cell = table.rows[0].cells[j]; cell.text = ''
            add_runs(cell.paragraphs[0], h, 9)
            for r in cell.paragraphs[0].runs:
                r.bold = True
        for row in body:
            cells = table.add_row().cells
            for j in range(ncol):
                val = row[j] if j < len(row) else ''
                cells[j].text = ''
                add_runs(cells[j].paragraphs[0], val, 9)
        doc.add_paragraph()
        continue
    if line.startswith('# '):
        p = doc.add_paragraph(); r = p.add_run(line[2:]); set_font(r, 18, True)
        p.paragraph_format.space_after = Pt(10); i += 1; continue
    if line.startswith('## '):
        p = doc.add_paragraph(); r = p.add_run(line[3:]); set_font(r, 14, True)
        p.paragraph_format.space_before = Pt(14); p.paragraph_format.space_after = Pt(6)
        i += 1; continue
    if line.startswith('### '):
        p = doc.add_paragraph(); r = p.add_run(line[4:]); set_font(r, 11.5, True)
        p.paragraph_format.space_before = Pt(10); p.paragraph_format.space_after = Pt(4)
        i += 1; continue
    if line.strip() in ('---', '***'):
        p = doc.add_paragraph(); r = p.add_run('—' * 20); set_font(r, 8)
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER; i += 1; continue
    if line.startswith('> '):
        p = doc.add_paragraph(); p.paragraph_format.left_indent = Cm(0.6)
        add_runs(p, line[2:], 9.5); i += 1; continue
    if line.startswith('- ') or line.startswith('* '):
        p = doc.add_paragraph(style='List Bullet'); add_runs(p, line[2:], 10); i += 1; continue
    if re.match(r'^\d+\. ', line):
        p = doc.add_paragraph(style='List Number')
        add_runs(p, re.sub(r'^\d+\. ', '', line), 10); i += 1; continue
    p = doc.add_paragraph(); add_runs(p, line, 10.5)
    p.paragraph_format.space_after = Pt(3); i += 1

doc.save(DST)
print("SAVED", DST)
d2 = Document(DST)
print("paragraphs:", len(d2.paragraphs), "tables:", len(d2.tables))
print("head:", " | ".join(p.text[:30] for p in d2.paragraphs[:8] if p.text.strip()))
