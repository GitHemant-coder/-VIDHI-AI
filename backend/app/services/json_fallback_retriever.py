"""
Deterministic keyword/title fallback retriever over data/processed/*.json
Used when ChromaDB collections are empty (e.g. fresh deployment without chroma.sqlite3)
or when vector embedding is unavailable.
"""
import json
import re
from pathlib import Path
from typing import List, Dict, Any

from app.services.offence_aliases import labels_for_title

PROJECT_ROOT = Path(__file__).resolve().parent.parent.parent.parent
PROCESSED_DIR = PROJECT_ROOT / "data" / "processed"

_ACT_FILES = {
    "bns": ("bns_sections.json", "Bharatiya Nyaya Sanhita, 2023"),
    "bnss": ("bnss_sections.json", "Bharatiya Nagarik Suraksha Sanhita, 2023"),
    "bsa": ("bsa_sections.json", "Bharatiya Sakshya Adhiniyam, 2023"),
}

_STOPWORDS = {
    "what", "is", "the", "for", "under", "in", "of", "and", "or", "to", "a", "an",
    "how", "when", "where", "which", "who", "whom", "with", "on", "by", "as", "are",
    "was", "were", "be", "been", "does", "do", "did", "can", "could", "should",
    "would", "about", "bns", "bnss", "bsa", "section", "sections", "act", "law",
    "punishment", "penalty", "procedure", "explain", "tell", "me", "please",
}

_CACHE: Dict[str, List[Dict[str, Any]]] = {}


def _load_sections(act: str) -> List[Dict[str, Any]]:
    if act in _CACHE:
        return _CACHE[act]
    filename, _ = _ACT_FILES[act]
    path = PROCESSED_DIR / filename
    if not path.exists():
        return []
    with open(path, "r", encoding="utf-8") as f:
        data = json.load(f)
    _CACHE[act] = data
    return data


def search_json_sections(act: str, query: str, top_k: int = 5) -> List[Dict[str, Any]]:
    sections = _load_sections(act.lower())
    if not sections or not query:
        return []

    _, default_act_name = _ACT_FILES[act.lower()]
    q_lower = query.lower()
    raw_tokens = re.findall(r"[\w\u0900-\u097f]+", q_lower, flags=re.UNICODE)
    tokens = [t for t in raw_tokens if t not in _STOPWORDS and len(t) > 1]
    if not tokens:
        tokens = [t for t in raw_tokens if len(t) > 1]

    # Explicit section number mention (e.g. "section 103", "63")
    explicit_nums = set(re.findall(r"\b\d+[a-z]?\b", q_lower))

    scored = []
    for sec in sections:
        sec_num = str(sec.get("section_number", "")).strip()
        title = str(sec.get("section_title", "")).strip()
        text = str(sec.get("text", "")).strip()
        title_l = title.lower()
        text_l = text.lower()

        score = 0.0
        if sec_num.lower() in explicit_nums:
            score += 50.0

        aliases_l = " ".join(labels_for_title(title)).lower()

        for tok in tokens:
            if tok in title_l:
                score += 10.0
            if tok in aliases_l:
                score += 8.0
            if tok in text_l:
                score += 2.0 + min(3.0, text_l.count(tok) * 0.5)

        # Boost shorter, primary section titles when matched
        if score > 0 and len(title_l.split()) <= 4:
            score += 2.0

        if score > 0:
            scored.append((score, sec))

    scored.sort(key=lambda item: item[0], reverse=True)

    results: List[Dict[str, Any]] = []
    for score, sec in scored[:top_k]:
        results.append({
            "id": f"{act.lower()}_{sec.get('section_number', '')}",
            "section_number": str(sec.get("section_number", "")),
            "section_title": str(sec.get("section_title", "")),
            "chapter_number": str(sec.get("chapter_number", "")),
            "chapter_title": str(sec.get("chapter_title", "")),
            "act_name": sec.get("act_name") or default_act_name,
            "source_pages": sec.get("source_pages") or [],
            "text": str(sec.get("text", "")),
            "distance": round(max(0.01, 1.0 / (1.0 + score / 10.0)), 4),
        })
    return results
