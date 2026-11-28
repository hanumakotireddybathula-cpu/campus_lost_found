from docx import Document
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.section import WD_SECTION
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from reportlab.lib.pagesizes import A4
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, PageBreak, Table, TableStyle, KeepTogether
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.enums import TA_CENTER, TA_LEFT
from reportlab.lib.units import mm
from xml.sax.saxutils import escape
from pathlib import Path
import re
ROOT=Path(__file__).resolve().parents[1]
source=(ROOT/'docs/report-content.md').read_text()
# DOCX
D=Document(); sec=D.sections[0]; sec.top_margin=Inches(.75); sec.bottom_margin=Inches(.7); sec.left_margin=Inches(.85); sec.right_margin=Inches(.8)
styles=D.styles
styles['Normal'].font.name='Aptos'; styles['Normal'].font.size=Pt(10); styles['Normal'].font.color.rgb=RGBColor(36,21,47)
for name,size,color in [('Title',28,'24152F'),('Heading 1',18,'24152F'),('Heading 2',13,'9B5F59'),('Heading 3',11,'392545')]:
 st=styles[name]; st.font.name='Aptos Display'; st.font.size=Pt(size); st.font.bold=True; st.font.color.rgb=RGBColor.from_string(color)
header=sec.header.paragraphs[0]; header.text='SAI UNIVERSITY  |  SCHOOL OF COMPUTING AND DATA SCIENCE'; header.alignment=WD_ALIGN_PARAGRAPH.CENTER; header.runs[0].font.size=Pt(8); header.runs[0].font.color.rgb=RGBColor(140,130,144)
footer=sec.footer.paragraphs[0]; footer.alignment=WD_ALIGN_PARAGRAPH.CENTER; r=footer.add_run('CAMPUS LOST & FOUND PORTAL  •  WEB TECHNOLOGY PROJECT'); r.font.size=Pt(8); r.font.color.rgb=RGBColor(140,130,144)
# custom cover
p=D.add_paragraph(); p.alignment=WD_ALIGN_PARAGRAPH.CENTER; p.paragraph_format.space_before=Pt(65); rr=p.add_run('SAI UNIVERSITY'); rr.bold=True; rr.font.size=Pt(17); rr.font.color.rgb=RGBColor(36,21,47)
p=D.add_paragraph(); p.alignment=WD_ALIGN_PARAGRAPH.CENTER; rr=p.add_run('School of Computing and Data Science'); rr.font.size=Pt(11)
p=D.add_paragraph(); p.alignment=WD_ALIGN_PARAGRAPH.CENTER; p.paragraph_format.space_before=Pt(55); rr=p.add_run('CAMPUS LOST & FOUND\nPORTAL'); rr.bold=True; rr.font.size=Pt(30); rr.font.color.rgb=RGBColor(36,21,47)
p=D.add_paragraph(); p.alignment=WD_ALIGN_PARAGRAPH.CENTER; rr=p.add_run('Web Technology and Internet Programming\nIndividual Project Report'); rr.font.size=Pt(14); rr.font.color.rgb=RGBColor(155,95,89)
p=D.add_paragraph(); p.alignment=WD_ALIGN_PARAGRAPH.CENTER; p.paragraph_format.space_before=Pt(55); p.add_run('B.Tech Computer Science  |  Academic Year 2026–2027\n\nStudent Name: [ENTER YOUR FULL NAME]\nRegister Number: [ENTER REGISTER NUMBER]\nFaculty Guide: [ENTER FACULTY NAME]\n\nSubmission Deadline: 30 November 2026')
D.add_page_break()
# parse markdown basic; omit initial title block because cover done; skip report template note handled separately
lines=source.splitlines(); started=False; table_lines=[]; code=False
for line in lines:
    if line.startswith('## Declaration'): started=True
    if not started: continue
    if line.startswith('|'):
        table_lines.append(line); continue
    if table_lines:
        rows=[]
        for tl in table_lines:
            if re.match(r'^\|[\s:|-]+\|$',tl): continue
            cells=[c.strip() for c in tl.strip('|').split('|')]
            rows.append(cells)
        if rows:
            t=D.add_table(rows=0, cols=len(rows[0])); t.style='Light Shading Accent 1'
            for ri,row in enumerate(rows):
                cells=t.add_row().cells
                for ci,val in enumerate(row):
                    cells[ci].text=val
                    for run in cells[ci].paragraphs[0].runs:
                        run.font.size=Pt(8)
                        if ri==0: run.bold=True
        table_lines=[]; continue
    if line.startswith('```'):
        code=not code; continue
    if code: continue
    if not line.strip(): continue
    if line.startswith('> '):
        p=D.add_paragraph(); p.paragraph_format.left_indent=Inches(.2); r=p.add_run(line[2:]); r.italic=True; r.font.color.rgb=RGBColor(150,95,90); r.font.size=Pt(9); continue
    if line.startswith('# '): D.add_heading(line[2:],0)
    elif line.startswith('## '): D.add_heading(line[3:],1)
    elif line.startswith('### '): D.add_heading(line[4:],2)
    elif re.match(r'^\d+\. ',line): D.add_paragraph(re.sub(r'^\d+\. ','',line),style='List Number')
    elif line.startswith('- '): D.add_paragraph(line[2:],style='List Bullet')
    elif line.startswith('[') and line.endswith(']'):
        p=D.add_paragraph(); r=p.add_run(line); r.italic=True; r.font.color.rgb=RGBColor(160,90,85)
    else:
        txt=re.sub(r'\*\*(.*?)\*\*',r'\1',line); txt=txt.replace('`','')
        D.add_paragraph(txt)
if table_lines:
    pass
D.save(ROOT/'docs/Campus_Lost_and_Found_Project_Report_Draft.docx')
# PDF from markdown
pdf=ROOT/'docs/Campus_Lost_and_Found_Project_Report_Draft.pdf'
doc=SimpleDocTemplate(str(pdf),pagesize=A4,rightMargin=18*mm,leftMargin=18*mm,topMargin=18*mm,bottomMargin=18*mm)
base=getSampleStyleSheet(); base.add(ParagraphStyle(name='CoverTitle',parent=base['Title'],fontName='Helvetica-Bold',fontSize=25,leading=31,textColor=colors.HexColor('#24152f'),alignment=TA_CENTER,spaceAfter=14)); base.add(ParagraphStyle(name='H1x',parent=base['Heading1'],fontSize=16,leading=20,textColor=colors.HexColor('#24152f'),spaceBefore=14,spaceAfter=8)); base.add(ParagraphStyle(name='H2x',parent=base['Heading2'],fontSize=12,leading=15,textColor=colors.HexColor('#9b5f59'),spaceBefore=9,spaceAfter=5)); base.add(ParagraphStyle(name='Bodyx',parent=base['BodyText'],fontSize=8.7,leading=12,textColor=colors.HexColor('#30243a'),spaceAfter=5)); base.add(ParagraphStyle(name='Smallx',parent=base['BodyText'],fontSize=7.5,leading=10,textColor=colors.HexColor('#665b6b')))
story=[Spacer(1,35*mm),Paragraph('SAI UNIVERSITY',base['Heading2']),Paragraph('School of Computing and Data Science',base['Bodyx']),Spacer(1,25*mm),Paragraph('CAMPUS LOST &amp; FOUND<br/>PORTAL',base['CoverTitle']),Paragraph('Web Technology and Internet Programming<br/>Individual Project Report',base['Heading2']),Spacer(1,20*mm),Paragraph('B.Tech Computer Science  |  Academic Year 2026–2027<br/><br/>Student Name: [ENTER YOUR FULL NAME]<br/>Register Number: [ENTER REGISTER NUMBER]<br/>Faculty Guide: [ENTER FACULTY NAME]<br/><br/>Submission Deadline: 30 November 2026',base['Bodyx']),PageBreak()]
started=False; tbl=[]
def inline(t):
    t=escape(t).replace('**','').replace('`','')
    return t
for line in lines:
    if line.startswith('## Declaration'): started=True
    if not started: continue
    if line.startswith('|'):
        tbl.append(line); continue
    if tbl:
        rows=[]
        for tl in tbl:
            if re.match(r'^\|[\s:|-]+\|$',tl): continue
            rows.append([Paragraph(inline(c.strip()),base['Smallx']) for c in tl.strip('|').split('|')])
        if rows:
            widths=[(A4[0]-36*mm)/len(rows[0])]*len(rows[0]); t=Table(rows,colWidths=widths,repeatRows=1); t.setStyle(TableStyle([('BACKGROUND',(0,0),(-1,0),colors.HexColor('#e9e1d8')),('TEXTCOLOR',(0,0),(-1,0),colors.HexColor('#24152f')),('GRID',(0,0),(-1,-1),.35,colors.HexColor('#d8cfc5')),('VALIGN',(0,0),(-1,-1),'TOP'),('LEFTPADDING',(0,0),(-1,-1),5),('RIGHTPADDING',(0,0),(-1,-1),5),('TOPPADDING',(0,0),(-1,-1),5),('BOTTOMPADDING',(0,0),(-1,-1),5)])); story.append(t); story.append(Spacer(1,6))
        tbl=[]; continue
    if not line.strip() or line.startswith('```'): continue
    if line.startswith('> '): story.append(Paragraph('<i>'+inline(line[2:])+'</i>',base['Smallx']))
    elif line.startswith('## '): story.append(Paragraph(inline(line[3:]),base['H1x']))
    elif line.startswith('### '): story.append(Paragraph(inline(line[4:]),base['H2x']))
    elif re.match(r'^\d+\. ',line): story.append(Paragraph('• '+inline(re.sub(r'^\d+\. ','',line)),base['Bodyx']))
    elif line.startswith('- '): story.append(Paragraph('• '+inline(line[2:]),base['Bodyx']))
    elif line.startswith('[') and line.endswith(']'): story.append(Paragraph('<i>'+inline(line)+'</i>',base['Smallx']))
    else: story.append(Paragraph(inline(line),base['Bodyx']))
def page(canvas,doc):
    canvas.saveState(); canvas.setFont('Helvetica',7); canvas.setFillColor(colors.HexColor('#8c8290')); canvas.drawString(18*mm,10*mm,'SAI UNIVERSITY · CAMPUS LOST & FOUND PORTAL'); canvas.drawRightString(A4[0]-18*mm,10*mm,str(doc.page)); canvas.restoreState()
doc.build(story,onFirstPage=page,onLaterPages=page)
print('Created report DOCX and PDF')
