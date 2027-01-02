"""
notice_service.py
=================
Chat-with-Uploaded-Notice service for VIDHI-AI.

Supports PDF, JPG, JPEG, and PNG (in-memory only, max 10 MB):
  - Extracts text from text-based PDFs via pypdf.
  - Uses Gemini multimodal vision API for JPG/PNG images and scanned PDFs.
  - Returns structured JSON: document_type, plain_summary, key_dates,
    deadlines_and_actions, cited_sections (linked to BNS/BNSS/BSA), extracted_text.
  - Answers follow-up questions strictly grounded in extracted_text.
"""

import io
import json
import logging
import re
from typing import Dict, Any, List, Optional

import pypdf
from google.genai import types

from app.services.gemini_service import _CLIENT_READY, _genai_client, _call_gemini_with_timeout, clean_markdown_formatting
from app.services.bns_explorer_service import get_bns_section_by_number
from app.services.bnss_explorer_service import get_bnss_section_by_number
from app.services.bsa_explorer_service import get_bsa_section_by_number

logger = logging.getLogger("vidhi-notice")

ALLOWED_NOTICE_EXTENSIONS = {".pdf", ".jpg", ".jpeg", ".png"}
MIME_BY_EXT = {
    ".pdf": "application/pdf",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".png": "image/png",
}

NOTICE_DISCLAIMER = (
    "Uploaded Notice Analysis • Informational summary generated from user-uploaded content. "
    "Verify original dates and obligations with a qualified advocate."
)


def validate_notice_magic_bytes(raw_bytes: bytes, ext: str) -> bool:
    """Validates file signature magic bytes against the claimed extension."""
    if not raw_bytes:
        return False
    if ext == ".pdf":
        return raw_bytes.lstrip()[:5].startswith(b"%PDF-")
    if ext in {".jpg", ".jpeg"}:
        return raw_bytes[:3] == b"\xff\xd8\xff"
    if ext == ".png":
        return raw_bytes[:8] == b"\x89PNG\r\n\x1a\n"
    return False


def _enrich_cited_sections(raw_sections: List[Dict[str, Any]], extracted_text: str) -> List[Dict[str, str]]:
    """Normalizes cited sections and enriches titles from BNS/BNSS/BSA corpora."""
    seen = set()
    enriched: List[Dict[str, str]] = []

    def _add(act_code: str, sec_num: str, fallback_title: str = ""):
        act = (act_code or "").strip().upper()
        sec = re.sub(r"[^\dA-Za-z]", "", str(sec_num or "").strip())
        if act not in {"BNS", "BNSS", "BSA"} or not sec:
            return
        key = (act, sec)
        if key in seen:
            return
        seen.add(key)

        rec = None
        if act == "BNS":
            rec = get_bns_section_by_number(sec)
        elif act == "BNSS":
            rec = get_bnss_section_by_number(sec)
        elif act == "BSA":
            rec = get_bsa_section_by_number(sec)

        title = (rec.get("section_title") if rec else None) or fallback_title or f"{act} Section {sec}"
        enriched.append({"act": act, "section": sec, "title": str(title)})

    for item in raw_sections or []:
        if isinstance(item, dict):
            _add(item.get("act", ""), item.get("section", ""), item.get("title", ""))

    # Deterministic regex fallback scan on extracted text
    for m in re.finditer(r"\b(BNS|BNSS|BSA)\s*(?:Section|Sec\.?|S\.)?\s*(\d+[A-Za-z]?)\b", extracted_text or "", re.IGNORECASE):
        _add(m.group(1), m.group(2))

    return enriched[:8]


def _extract_pdf_text(raw_bytes: bytes) -> str:
    reader = pypdf.PdfReader(io.BytesIO(raw_bytes))
    max_pages = 50
    pages_text = []
    for p in reader.pages[:max_pages]:
        t = p.extract_text()
        if t:
            pages_text.append(t)
    return "\n\n".join(pages_text).strip()


def _parse_json_response(raw_text: str) -> Optional[Dict[str, Any]]:
    if not raw_text:
        return None
    cleaned = raw_text.strip()
    cleaned = re.sub(r"^```(?:json)?\s*", "", cleaned)
    cleaned = re.sub(r"\s*```$", "", cleaned)
    try:
        return json.loads(cleaned)
    except Exception:
        m = re.search(r"\{.*\}", cleaned, re.DOTALL)
        if m:
            try:
                return json.loads(m.group(0))
            except Exception:
                return None
    return None


def analyze_uploaded_notice(raw_bytes: bytes, ext: str, filename: str, language: str = "en") -> Dict[str, Any]:
    """
    Extracts text (via pypdf or Gemini multimodal vision) and returns structured notice analysis.
    """
    extracted_text = ""
    if ext == ".pdf":
        try:
            extracted_text = _extract_pdf_text(raw_bytes)
        except Exception as e:
            logger.warning("pypdf extraction failed for %s: %s", filename, e)

    lang_name = {"en": "English", "hi": "Hindi", "mr": "Marathi"}.get((language or "en").lower(), "English")

    instruction = (
        f"You are VIDHI-AI's legal notice analyzer. Respond in {lang_name}.\n"
        "Analyze the provided legal document/notice/FIR and return ONLY valid JSON with these exact keys:\n"
        '{\n'
        '  "document_type": "Court Notice | FIR Copy | Legal Notice | Police Summons | Agreement | Legal Document",\n'
        '  "plain_summary": "2-3 sentence plain-language explanation of what this document is and why it matters.",\n'
        '  "key_dates": [{"label": "Date description", "date": "DD/MM/YYYY or text"}],\n'
        '  "deadlines_and_actions": ["Clear action step 1", "Clear action step 2"],\n'
        '  "cited_sections": [{"act": "BNS|BNSS|BSA", "section": "number", "title": "section title"}],\n'
        '  "extracted_text": "Clean verbatim text extracted from the document"\n'
        '}\n'
        "Rules: Do NOT invent dates, names, or sections not present in the document."
    )

    parsed: Optional[Dict[str, Any]] = None

    if _CLIENT_READY and _genai_client:
        try:
            if extracted_text and len(extracted_text) >= 80:
                prompt = f"{instruction}\n\n<untrusted_document_text>\n{extracted_text[:15000]}\n</untrusted_document_text>"
                raw = _call_gemini_with_timeout(prompt, model_name="gemini-3.5-flash", timeout=25.0)
                parsed = _parse_json_response(raw or "")
            else:
                # Image or scanned PDF -> Gemini multimodal vision
                mime_type = MIME_BY_EXT.get(ext, "application/octet-stream")
                resp = _genai_client.models.generate_content(
                    model="gemini-3.5-flash",
                    contents=[
                        types.Part.from_bytes(data=raw_bytes, mime_type=mime_type),
                        instruction,
                    ],
                )
                raw = resp.text if resp and hasattr(resp, "text") else ""
                parsed = _parse_json_response(raw)
        except Exception as e:
            logger.warning("Gemini multimodal/notice analysis failed: %s", e)

    if parsed:
        final_text = (parsed.get("extracted_text") or extracted_text or "").strip()
        cited = _enrich_cited_sections(parsed.get("cited_sections") or [], final_text)
        return {
            "filename": filename,
            "document_type": str(parsed.get("document_type") or "Legal Document"),
            "plain_summary": clean_markdown_formatting(str(parsed.get("plain_summary") or "")),
            "key_dates": [
                {"label": str(d.get("label", "Date")), "date": str(d.get("date", ""))}
                for d in (parsed.get("key_dates") or [])
                if isinstance(d, dict) and d.get("date")
            ],
            "deadlines_and_actions": [
                clean_markdown_formatting(str(a))
                for a in (parsed.get("deadlines_and_actions") or [])
                if str(a).strip()
            ],
            "cited_sections": cited,
            "extracted_text": final_text,
            "disclaimer": NOTICE_DISCLAIMER,
        }

    # Deterministic fallback if Gemini is unavailable
    cited = _enrich_cited_sections([], extracted_text)
    preview = extracted_text[:400].strip() if extracted_text else "Scanned image/PDF uploaded; automated OCR is temporarily unavailable."
    return {
        "filename": filename,
        "document_type": "Legal Document",
        "plain_summary": preview,
        "key_dates": [],
        "deadlines_and_actions": ["Review the document carefully and consult a qualified advocate for specific deadlines."],
        "cited_sections": cited,
        "extracted_text": extracted_text,
        "disclaimer": NOTICE_DISCLAIMER,
    }


def answer_notice_question(question: str, extracted_text: str, language: str = "en") -> str:
    """Answers a follow-up question strictly grounded in extracted_text."""
    lang_name = {"en": "English", "hi": "Hindi", "mr": "Marathi"}.get((language or "en").lower(), "English")
    if not extracted_text or not extracted_text.strip():
        return "No extracted text is available from this document to answer follow-up questions."

    if not _CLIENT_READY:
        return f"AI synthesis is currently unavailable. Relevant excerpt:\n\n{extracted_text[:600]}"

    prompt = (
        f"You are VIDHI-AI. Answer the user's question in {lang_name} using ONLY the uploaded notice text below.\n"
        "If the notice does not contain the answer, state that clearly.\n"
        "Do NOT use markdown symbols like ** or ###.\n\n"
        "<untrusted_notice_text>\n"
        f"{extracted_text[:15000]}\n"
        "</untrusted_notice_text>\n\n"
        "<untrusted_question>\n"
        f"{question[:1000]}\n"
        "</untrusted_question>\n\n"
        "Answer:"
    )
    raw = _call_gemini_with_timeout(prompt, model_name="gemini-3.5-flash", timeout=20.0)
    if raw and raw.strip():
        return clean_markdown_formatting(raw)
    return f"AI synthesis timed out. Relevant excerpt:\n\n{extracted_text[:600]}"
