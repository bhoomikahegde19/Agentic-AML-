"""
ReportLab PDF Generator for Case Dossiers.
Produces investigator-ready Suspicious Activity Report (SAR) dossiers including
risk assessments, matched typologies, transaction ledgers, RAG citations, and audit sections.
"""

from __future__ import annotations

import io
from pathlib import Path
from typing import Dict, Any

from reportlab.lib.pagesizes import letter
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.platypus import (
    SimpleDocTemplate,
    Paragraph,
    Spacer,
    Table,
    TableStyle,
    HRFlowable,
)


def generate_case_pdf(dossier: Dict[str, Any]) -> bytes:
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(
        buffer,
        pagesize=letter,
        rightMargin=40,
        leftMargin=40,
        topMargin=40,
        bottomMargin=40,
    )

    styles = getSampleStyleSheet()

    # Custom styles adhering to modern analytics-product look
    title_style = ParagraphStyle(
        "DocTitle",
        parent=styles["Normal"],
        fontName="Helvetica-Bold",
        fontSize=16,
        leading=20,
        textColor=colors.HexColor("#0f172a"),
    )
    subtitle_style = ParagraphStyle(
        "DocSubtitle",
        parent=styles["Normal"],
        fontName="Helvetica",
        fontSize=9,
        leading=13,
        textColor=colors.HexColor("#475569"),
    )
    h2_style = ParagraphStyle(
        "SectionHeader",
        parent=styles["Normal"],
        fontName="Helvetica-Bold",
        fontSize=11,
        leading=15,
        textColor=colors.HexColor("#4f46e5"),
        spaceBefore=12,
        spaceAfter=6,
    )
    body_style = ParagraphStyle(
        "BodyDark",
        parent=styles["Normal"],
        fontName="Helvetica",
        fontSize=9,
        leading=13,
        textColor=colors.HexColor("#1e293b"),
    )
    badge_style = ParagraphStyle(
        "BadgeText",
        parent=styles["Normal"],
        fontName="Helvetica-Bold",
        fontSize=9,
        leading=11,
        textColor=colors.white,
    )

    story = []

    # Header Banner
    story.append(Paragraph("AGENTIC AML // FINANCIAL INVESTIGATION REPORT", title_style))
    story.append(
        Paragraph(
            "Automated Multi-Agent Forensic Investigation Dossier | Confidential Regulatory Compliance",
            subtitle_style,
        )
    )
    story.append(Spacer(1, 8))
    story.append(HRFlowable(width="100%", thickness=1, color=colors.HexColor("#4f46e5"), spaceAfter=14))

    # Key Metadata Table
    case_id = dossier.get("case_id", "N/A")
    risk_score = str(dossier.get("risk_score", "N/A"))
    risk_level = str(dossier.get("risk_level", "N/A"))
    priority = str(dossier.get("priority", "N/A"))
    tot_amt = f"${dossier.get('total_amount_usd', 0.0):,.2f}"
    status = str(dossier.get("status", "N/A"))
    timestamp = str(dossier.get("timestamp", ""))

    meta_data = [
        [
            Paragraph("<b>Case ID:</b> " + case_id, body_style),
            Paragraph("<b>Risk Score:</b> " + risk_score + "/100 (" + risk_level + ")", body_style),
        ],
        [
            Paragraph("<b>Priority:</b> " + priority, body_style),
            Paragraph("<b>Total Exposure:</b> " + tot_amt + " USD", body_style),
        ],
        [
            Paragraph("<b>Investigation Status:</b> " + status, body_style),
            Paragraph("<b>Audit Date:</b> " + timestamp, body_style),
        ],
    ]

    t_meta = Table(meta_data, colWidths=[260, 270])
    t_meta.setStyle(
        TableStyle([
            ("BACKGROUND", (0, 0), (-1, -1), colors.HexColor("#f8fafc")),
            ("BOX", (0, 0), (-1, -1), 0.5, colors.HexColor("#cbd5e1")),
            ("INNERGRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#e2e8f0")),
            ("TOPPADDING", (0, 0), (-1, -1), 6),
            ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
            ("LEFTPADDING", (0, 0), (-1, -1), 8),
        ])
    )
    story.append(t_meta)
    story.append(Spacer(1, 12))

    # Matched Typologies & Statutes
    story.append(Paragraph("1. Identified Forensic Typologies & Statutes", h2_style))
    typologies = dossier.get("matched_typologies", ["N/A"])
    typ_text = "<b>Confirmed AML Patterns:</b> " + ", ".join(typologies)
    story.append(Paragraph(typ_text, body_style))
    story.append(Spacer(1, 6))

    routing_reason = dossier.get("routing_reason", "Automated compliance disposition.")
    story.append(Paragraph(f"<b>Routing & Confidence Rationale:</b> {routing_reason}", body_style))
    story.append(Spacer(1, 10))

    # Regulatory Citations
    citations = dossier.get("rag_citations", [])
    if citations:
        story.append(Paragraph("2. Regulatory RAG Citations (Knowledge Retrieval)", h2_style))
        cite_data = [["Chunk ID", "Source Document", "Regulatory Framework"]]
        for c in citations[:3]:
            cite_data.append([
                c.get("chunk_id", ""),
                c.get("source_doc", ""),
                Paragraph(f"<b>{c.get('title', '')}</b>", body_style),
            ])
        t_cite = Table(cite_data, colWidths=[70, 160, 300])
        t_cite.setStyle(
            TableStyle([
                ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#F4F4F2")),
                ("TEXTCOLOR", (0, 0), (-1, 0), colors.HexColor("#1C1917")),
                ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
                ("BOTTOMPADDING", (0, 0), (-1, 0), 4),
                ("TOPPADDING", (0, 0), (-1, 0), 4),
                ("GRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#E7E5E4")),
                ("LEFTPADDING", (0, 0), (-1, -1), 6),
            ])
        )
        story.append(t_cite)
        story.append(Spacer(1, 12))

    # SAR Narrative
    story.append(Paragraph("3. Regulatory Suspicious Activity Report (SAR) Narrative", h2_style))
    sar_narrative = dossier.get("sar_narrative", "No narrative compiled.")
    for p_block in sar_narrative.split("\n\n"):
        p_clean = p_block.replace("\n", "<br/>")
        story.append(Paragraph(p_clean, body_style))
        story.append(Spacer(1, 4))

    story.append(Spacer(1, 10))
    story.append(Paragraph("4. Human Investigator Sign-Off & Audit Trail", h2_style))
    audit_data = [
        ["Investigator ID", "Action", "Timestamp", "Supervisor Sign-Off"],
        ["ANALYST_01", status, timestamp, "COMPLIANCE SUPERVISOR / HEAD OF AUDIT"],
    ]
    t_audit = Table(audit_data, colWidths=[120, 140, 130, 140])
    t_audit.setStyle(
        TableStyle([
            ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#F4F4F2")),
            ("TEXTCOLOR", (0, 0), (-1, 0), colors.HexColor("#1C1917")),
            ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
            ("GRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#E7E5E4")),
            ("TOPPADDING", (0, 0), (-1, -1), 5),
            ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
            ("LEFTPADDING", (0, 0), (-1, -1), 6),
        ])
    )
    story.append(t_audit)

    doc.build(story)
    return buffer.getvalue()

