import os
import re
import json
from pathlib import Path
from typing import List, Dict, Any, Union

from app.services.pdf_extractor import extract_text_from_pdf


def parse_constitution_pdf(
    pdf_path: Union[str, Path],
    output_json_path: Union[str, Path, None] = None
) -> List[Dict[str, Any]]:
    """
    Parses Constitution of India PDF into structured legal Article records.

    Args:
        pdf_path (str | Path): Path to legal_documents/Constitution.pdf
        output_json_path (str | Path | None): Path to save parsed articles JSON.
                                              Defaults to data/processed/constitution_articles.json if None.

    Returns:
        List[Dict[str, Any]]: List of article dictionaries containing:
                              article_number, article_title, text, part, part_title,
                              chapter, chapter_title, source_pages.
    """
    pdf_path = Path(pdf_path)
    if not pdf_path.is_file():
        raise FileNotFoundError(f"PDF file not found at: {pdf_path.resolve()}")

    # Extract raw text page by page using the existing pdf_extractor
    raw_pages = extract_text_from_pdf(pdf_path)

    # In Constitution.pdf:
    # Pages 1 to 32 contain Cover, Preface, List of Abbreviations, Table of Contents / Arrangement of Articles, and Preamble.
    # Page 33 is where Part I and Article 1 begin.
    # Page 283 is where Part XXII and Article 395 (the final article) conclude.
    # Page 284 begins the First Schedule.
    body_pages = [p for p in raw_pages if 33 <= p["page_number"] <= 283]

    # Footnote anchor pattern for the bottom of pages
    fn_anchor = re.compile(
        r'^\s*(?:[1-9]\b|1[0-5]\b)[\.\s]\s*(?:Subs\b|Ins\b|Added\b|Omitted\b|The\s+words|The\s+word|The\s+bracket|The\s+first|The\s+entry|See\b|Art\b|Arts\b|Certain\b|Notified\b|Cl\b|Cls\b|Sub-clause\b|Sub-heading\b|Paragraph\b|Original\b|In\s+exercise\b|Part\b|Vide\b|[1-9]\d*st\b|[1-9]\d*th\b)',
        re.IGNORECASE
    )

    # Part pattern: e.g. "PART I", "PART IVA", "1[PART IXB"
    part_pat = re.compile(
        r'^(?:\[?\d+\[|\*\s*\[|\d+\*\[|\[|\*|\uf02a)*\s*PART\s+([IVXLCDM]+[A-Z]?)\s*$',
        re.IGNORECASE
    )

    # Chapter pattern: e.g. "CHAPTER I.—GENERAL", "CHAPTER II. PARLIAMENT"
    chap_pat = re.compile(
        r'^(?:\[?\d+\[|\*\s*\[|\d+\*\[|\[|\*|\uf02a)*\s*CHAPTER\s+([IVXLCDM]+[A-Z]?)\.?\s*[\—\-\–\:]?\s*(.*)$',
        re.IGNORECASE
    )

    # Article pattern:
    # Handles:
    # "1. Name and territory of the Union."
    # "21. Protection of life and personal liberty."
    # "21A. Right to education."
    # "1[21A. Right to education."
    # "3*[239A. Creation of..."
    # "2[394A. Authoritative text..."
    # "384. [Council of Ministers of the Governors.]"
    # Note prefix strips:
    # "132A." -> 32A (removes superscript note digit 1)
    # "731D." -> 31D (removes superscript note digit 7)
    # "4268A." -> 268A (removes superscript note digit 4)
    # "3329A." -> 329A (removes superscript note digit 3)
    # "3359A." -> 359A (removes superscript note digit 3)
    # "371-I." -> 371-I
    # "243  ZI." -> 243ZI
    art_pat = re.compile(
        r'^(?:\[?\d+\[|\*\s*\[|\d+\*\[|\[|\*|\uf02a)*\s*(?:1(?=32A\.)|7(?=31D\.)|4(?=268A\.)|3(?=329A\.)|3(?=359A\.))?(\d+[A-Z]{0,2}(?:\s*[\-]\s*[A-Z]|\s+[A-Z]{1,2})?)\.\s+([^\n\r]+)$'
    )

    def clean_page_lines(page_dict):
        p_num = page_dict["page_number"]
        lines = page_dict["text"].splitlines()

        # Find the start of footnotes at the bottom of the page
        fn_indices = [i for i, l in enumerate(lines) if fn_anchor.match(l.strip())]
        first_fn = fn_indices[0] if fn_indices else len(lines)
        body = lines[:first_fn]

        cleaned = []
        for l in body:
            s = l.strip()
            if not s:
                continue
            if re.match(r'^\d+$', s):  # Standalone page number
                continue
            if "THE CONSTITUTION OF INDIA" in s:
                continue
            if s.startswith("(Part ") and s.endswith(")"):
                continue
            # Special PDF layout artifact on Page 283: 'India.' appeared above the Part XXII title block
            if p_num == 283 and s == "India.":
                continue
            cleaned.append((s, p_num))
        return cleaned

    def extract_title_and_body(text_rem: str):
        # Splits title from starting provision text at legal delimiter (.?, .—, .-, ., etc.)
        m_split = re.split(r'(\.[\s\xa0\xad]*[\—\-\–\?]+|\.\s|\.\—|\.\-\s|\s[\—\-\–\?])', text_rem, maxsplit=1)
        if len(m_split) >= 3:
            title = m_split[0].strip()
            body_start = m_split[2].strip()
        elif "." in text_rem:
            p = text_rem.split(".", 1)
            title = p[0].strip()
            body_start = p[1].strip()
        else:
            title = text_rem.strip()
            body_start = ""

        # Clean bracket wrappers e.g. [Compulsory acquisition of property.]
        title = title.strip("[]").strip()
        return title, body_start

    # Clean lines across all body pages
    all_lines = []
    for p in body_pages:
        all_lines.extend(clean_page_lines(p))

    current_part = "Part I"
    current_part_title = "The Union And Its Territory"
    current_chap = None
    current_chap_title = None

    expect_part_title = False
    expect_chap_title = False

    articles: List[Dict[str, Any]] = []
    current_article: Union[Dict[str, Any], None] = None

    for line, p_num in all_lines:
        # 1. Detect Part header
        m_part = part_pat.match(line)
        if m_part:
            part_num = m_part.group(1).upper()
            current_part = f"Part {part_num}"
            expect_part_title = True
            current_chap = None
            current_chap_title = None
            continue

        if expect_part_title:
            cleaned_title = re.sub(r'^(?:\[?\d+\[|\*\s*\[|\d+\*\[|\[|\*|\uf02a)*', '', line).strip("[]").strip().title()
            current_part_title = cleaned_title
            expect_part_title = False
            continue

        # 2. Detect Chapter header
        m_chap = chap_pat.match(line)
        if m_chap:
            chap_num = m_chap.group(1).upper()
            current_chap = f"Chapter {chap_num}"
            rem_chap = m_chap.group(2).strip()
            if rem_chap:
                cleaned_ctitle = re.sub(r'^(?:\[?\d+\[|\*\s*\[|\d+\*\[|\[|\*|\uf02a)*', '', rem_chap).strip("[]").strip().title()
                current_chap_title = cleaned_ctitle
                expect_chap_title = False
            else:
                expect_chap_title = True
            continue

        if expect_chap_title:
            cleaned_ctitle = re.sub(r'^(?:\[?\d+\[|\*\s*\[|\d+\*\[|\[|\*|\uf02a)*', '', line).strip("[]").strip().title()
            current_chap_title = cleaned_ctitle
            expect_chap_title = False
            continue

        # 3. Detect Article header
        m_art = art_pat.match(line)
        if m_art:
            raw_id = m_art.group(1)
            art_id = re.sub(r'\s+', '', raw_id)
            rem = m_art.group(2).strip()

            # Ignore false positives like footnote leakage
            if any(rem.startswith(w) for w in [
                "Subs", "Ins", "Added", "Omitted by", "The words", "Certain words",
                "Sub-clause", "Clause", "1st", "Section", "See"
            ]):
                if current_article:
                    current_article["_text_lines"].append(line)
                    if p_num not in current_article["source_pages"]:
                        current_article["source_pages"].append(p_num)
                continue

            title, body_start = extract_title_and_body(rem)

            if current_article:
                full_text = " ".join(current_article["_text_lines"]).strip()
                current_article["text"] = full_text
                del current_article["_text_lines"]
                articles.append(current_article)

            current_article = {
                "article_number": art_id,
                "article_title": title,
                "part": current_part,
                "part_title": current_part_title,
                "chapter": current_chap,
                "chapter_title": current_chap_title,
                "source_pages": [p_num],
                "_text_lines": [body_start] if body_start else []
            }
        else:
            if current_article:
                current_article["_text_lines"].append(line)
                if p_num not in current_article["source_pages"]:
                    current_article["source_pages"].append(p_num)

    # Append the last article (Article 395)
    if current_article:
        full_text = " ".join(current_article["_text_lines"]).strip()
        current_article["text"] = full_text
        del current_article["_text_lines"]
        articles.append(current_article)

    # Save to JSON if output path provided
    if output_json_path:
        out_path = Path(output_json_path)
        out_path.parent.mkdir(parents=True, exist_ok=True)
        with open(out_path, "w", encoding="utf-8") as f:
            json.dump(articles, f, indent=2, ensure_ascii=False)

    return articles
