import re
from typing import Dict, Any, List

from app.services.offence_aliases import labels_for_title

# Keep embedding input within the multilingual-e5-small useful window.
# Long illustration catalogues (e.g. BNS 303) dilute the offence title.
MAX_STATUTE_CHARS_FOR_EMBEDDING = 1600


def normalize_title(title: str) -> str:
    return re.sub(r"\s+", " ", (title or "").strip()).rstrip(".")


def statute_excerpt_for_embedding(text: str) -> str:
    """
    Use official statute wording only. Drop illustration blocks that inflate
    embeddings; do not rewrite or paraphrase the legal text.
    """
    if not text:
        return ""

    without_illustrations = re.sub(
        r"(?is)\n\s*illustrations?\.\s*\n.*?(?=\n\s*\(\d+\)|\n\s*exception|\n\s*explanation|\Z)",
        "\n",
        text,
        count=1,
    )
    excerpt = without_illustrations.strip()
    if len(excerpt) > MAX_STATUTE_CHARS_FOR_EMBEDDING:
        excerpt = excerpt[:MAX_STATUTE_CHARS_FOR_EMBEDDING].rsplit(" ", 1)[0]
    return excerpt


def build_embedding_passage(section: Dict[str, Any]) -> str:
    """
    Title-weighted search passage. Stored separately from the authoritative
    statute document so retrieval can emphasize the offence name.
    """
    sec_num = str(section.get("section_number", "")).strip()
    title = normalize_title(str(section.get("section_title", "")))
    chapter_title = str(section.get("chapter_title", "")).strip()
    statute_text = str(section.get("text", "")).strip()
    excerpt = statute_excerpt_for_embedding(statute_text)

    lines: List[str] = [
        f"BNS Section {sec_num}. {title}.",
        f"Title: {title}.",
    ]
    if chapter_title:
        lines.append(f"Chapter: {chapter_title}.")

    labels = labels_for_title(title)
    if labels:
        lines.append("Offence names: " + "; ".join(labels) + ".")

    if excerpt:
        lines.append(excerpt)

    return "\n".join(lines)


def stored_legal_document(section: Dict[str, Any]) -> str:
    """Authoritative indexed document: original parsed statute text, unchanged."""
    return str(section.get("text", "")).strip()
