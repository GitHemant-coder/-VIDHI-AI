"""
BNS Section Explorer Service.

Provides high-performance, read-only access to the validated Bharatiya Nyaya Sanhita (BNS)
structured dataset (data/processed/bns_sections.json).

Guarantees:
- Zero dependency on ChromaDB or Gemini.
- Zero mutation of the underlying dataset.
- Direct memory-indexed lookup of all 358 sections.
"""

import json
import logging
import re
from pathlib import Path
from typing import List, Optional, Dict, Any

logger = logging.getLogger("bns-explorer")

# Locate bns_sections.json relative to backend and project root
_service_dir = Path(__file__).resolve().parent
_backend_dir = _service_dir.parent.parent
_project_root = _backend_dir.parent

_PRIMARY_DATA_PATH = _project_root / "data" / "processed" / "bns_sections.json"
_FALLBACK_DATA_PATH = _backend_dir / "data" / "processed" / "bns_sections.json"

_SECTIONS_CACHE: List[Dict[str, Any]] = []
_SECTIONS_BY_NUM: Dict[str, Dict[str, Any]] = {}


def _load_dataset() -> None:
    global _SECTIONS_CACHE, _SECTIONS_BY_NUM
    if _SECTIONS_CACHE:
        return

    data_path = _PRIMARY_DATA_PATH if _PRIMARY_DATA_PATH.exists() else _FALLBACK_DATA_PATH
    if not data_path.exists():
        raise FileNotFoundError(
            f"BNS processed dataset not found at {_PRIMARY_DATA_PATH} or {_FALLBACK_DATA_PATH}"
        )

    with open(data_path, "r", encoding="utf-8") as f:
        data = json.load(f)

    if not isinstance(data, list):
        raise ValueError("Invalid format in bns_sections.json: Expected list of sections")

    _SECTIONS_CACHE = data
    _SECTIONS_BY_NUM = {}

    for item in data:
        sec_num = str(item.get("section_number", "")).strip()
        if sec_num:
            _SECTIONS_BY_NUM[sec_num.lower()] = item

    logger.info(f"Loaded {len(_SECTIONS_CACHE)} BNS sections from {data_path.name}")


# Pre-load on import
_load_dataset()


def get_total_bns_sections_count() -> int:
    """Returns total count of validated BNS sections."""
    return len(_SECTIONS_CACHE)


def _build_preview(text: str, max_chars: int = 200) -> str:
    """Creates clean preview snippet by collapsing multiple whitespace/newlines."""
    clean = " ".join(text.split())
    if len(clean) <= max_chars:
        return clean
    return clean[:max_chars].rstrip() + "..."


def get_bns_sections(query: Optional[str] = None) -> List[Dict[str, Any]]:
    """
    Returns available BNS section summaries.
    If query is provided, searches by section number and section title.
    """
    if not query or not query.strip():
        return [
            {
                "section_number": s["section_number"],
                "section_title": s.get("section_title", ""),
                "chapter_number": s.get("chapter_number", ""),
                "chapter_title": s.get("chapter_title", ""),
                "act": s.get("act", "BNS"),
                "act_name": s.get("act_name", "Bharatiya Nyaya Sanhita, 2023"),
                "preview": _build_preview(s.get("text", "")),
                "source_pages": s.get("source_pages", []),
            }
            for s in _SECTIONS_CACHE
        ]

    raw_q = query.strip()
    q_lower = raw_q.lower()

    # Extract clean number if user searched "section 103" or "sec 103"
    num_match = re.search(r"\b(\d+[A-Za-z]?)\b", q_lower)
    extracted_num = num_match.group(1) if num_match else None

    # Filter & rank
    exact_num_matches = []
    title_matches = []
    other_matches = []

    for s in _SECTIONS_CACHE:
        sec_num_str = str(s["section_number"]).strip().lower()
        title_str = s.get("section_title", "").lower()
        chapter_str = s.get("chapter_title", "").lower()

        # Check exact section number match
        if sec_num_str == q_lower or (extracted_num and sec_num_str == extracted_num):
            exact_num_matches.append(s)
            continue

        # Check section title match
        if q_lower in title_str:
            title_matches.append(s)
            continue

        # Check partial number match or chapter match
        if q_lower in sec_num_str or q_lower in chapter_str:
            other_matches.append(s)

    combined = exact_num_matches + title_matches + other_matches

    return [
        {
            "section_number": s["section_number"],
            "section_title": s.get("section_title", ""),
            "chapter_number": s.get("chapter_number", ""),
            "chapter_title": s.get("chapter_title", ""),
            "act": s.get("act", "BNS"),
            "act_name": s.get("act_name", "Bharatiya Nyaya Sanhita, 2023"),
            "preview": _build_preview(s.get("text", "")),
            "source_pages": s.get("source_pages", []),
        }
        for s in combined
    ]


def get_bns_section_by_number(section_number: str) -> Optional[Dict[str, Any]]:
    """
    Returns the complete structured record for a requested BNS section.
    Supports queries like "103", "section 103", "Section 103".
    """
    if not section_number:
        return None

    raw = section_number.strip().lower()
    # Strip common prefixes like 'section ' or 'sec '
    cleaned = re.sub(r"^(section|sec\.?)\s*", "", raw).strip()

    record = _SECTIONS_BY_NUM.get(cleaned) or _SECTIONS_BY_NUM.get(raw)
    if not record:
        return None

    return {
        "act": record.get("act", "BNS"),
        "act_name": record.get("act_name", "Bharatiya Nyaya Sanhita, 2023"),
        "chapter_number": record.get("chapter_number", ""),
        "chapter_title": record.get("chapter_title", ""),
        "section_number": record.get("section_number", cleaned),
        "section_title": record.get("section_title", ""),
        "text": record.get("text", ""),
        "source_pages": record.get("source_pages", []),
        "metadata": {
            "total_sections": len(_SECTIONS_CACHE),
            "source_document": "Bharatiya Nyaya Sanhita, 2023 Official Gazette",
            "verified": True,
        },
    }
