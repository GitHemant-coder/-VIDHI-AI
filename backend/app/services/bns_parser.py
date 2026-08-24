import os
import re
import json
from pathlib import Path
from typing import List, Dict, Any, Union

from app.services.pdf_extractor import extract_text_from_pdf


def parse_bns_pdf(
    pdf_path: Union[str, Path],
    output_json_path: Union[str, Path, None] = None
) -> List[Dict[str, Any]]:
    """
    Parses Bharatiya Nyaya Sanhita (BNS) PDF into structured legal section records.

    Args:
        pdf_path (str | Path): Path to legal_documents/BNS.pdf
        output_json_path (str | Path | None): Path to save parsed sections JSON.
                                              Defaults to data/processed/bns_sections.json if None.

    Returns:
        List[Dict[str, Any]]: List of section dictionaries containing act metadata,
                              chapter info, section number, title, full text, and source pages.
    """
    pdf_path = Path(pdf_path)

    if not pdf_path.is_file():
        raise FileNotFoundError(f"PDF file not found at: {pdf_path.resolve()}")

    # Extract raw text page by page using the existing pdf_extractor
    raw_pages = extract_text_from_pdf(pdf_path)

    # Filtering out cover pages & Arrangement of Sections (pages 1 to 15)
    # The actual enacted text of BNS begins on Page 16 and ends on Page 111.
    body_pages = [p for p in raw_pages if 16 <= p["page_number"] <= 111]

    # Regex patterns
    chap_pattern = re.compile(r'^\s*CHAPTER\s+([IVXLCDM]+)\b', re.IGNORECASE)
    sec_pattern = re.compile(r'^\s*(\d+)\.[^\w]*(?=[A-Z])(.*)', re.UNICODE)

    current_chap_num = "CHAPTER I"
    current_chap_title = "PRELIMINARY"

    parsed_sections: List[Dict[str, Any]] = []
    current_sec: Union[Dict[str, Any], None] = None
    expect_chap_title = False

    def is_noise_line(line: str, page_num: int) -> bool:
        """Helper to filter page numbers, running headers, and footnotes."""
        l = line.strip()
        if not l:
            return True
        if l == str(page_num):  # Alone page numbers
            return True
        if "1st day of July, 2024" in l or "vide notification No." in l:  # Footnote noise
            return True
        if l in ("THE BHARATIYA NYAYA SANHITA, 2023", "ACT NO. 45 OF 2023", "ARRANGEMENT OF SECTIONS", "SECTIONS"):
            return True
        if l in ("________", "______", "_______"):
            return True
        return False

    for p in body_pages:
        page_num = p["page_number"]
        lines = p["text"].split("\n")

        for line in lines:
            if is_noise_line(line, page_num):
                continue

            stripped = line.strip()

            # Detect Chapter Header
            chap_match = chap_pattern.match(stripped)
            if chap_match:
                current_chap_num = f"CHAPTER {chap_match.group(1).upper()}"
                expect_chap_title = True
                continue

            if expect_chap_title:
                current_chap_title = stripped
                expect_chap_title = False
                continue

            # Detect Section Header
            sec_match = sec_pattern.match(stripped)
            if sec_match:
                sec_num = sec_match.group(1)
                remainder = sec_match.group(2).strip()

                # Extract title and text beginning
                title_match = re.split(r'(\.[\s\s\xa0\xad]*[\—\-\–]|\.\s|\.\—|\.\-\s|\s[\—\-\–])', remainder, maxsplit=1)
                if len(title_match) >= 3:
                    title = title_match[0].strip() + "."
                    content_start = title_match[2].strip()
                elif "." in remainder:
                    parts = remainder.split(".", 1)
                    title = parts[0].strip() + "."
                    content_start = parts[1].strip()
                else:
                    title = remainder
                    content_start = ""

                title = re.sub(r'\.\.$', '.', title)

                # Finalize previous section
                if current_sec:
                    current_sec["text"] = "\n".join(current_sec["_text_lines"]).strip()
                    del current_sec["_text_lines"]
                    parsed_sections.append(current_sec)

                current_sec = {
                    "act": "BNS",
                    "act_name": "Bharatiya Nyaya Sanhita, 2023",
                    "chapter_number": current_chap_num,
                    "chapter_title": current_chap_title,
                    "section_number": sec_num,
                    "section_title": title,
                    "text": "",
                    "source_pages": [page_num],
                    "_text_lines": [f"{sec_num}. {title} {content_start}".strip() if content_start else f"{sec_num}. {title}"]
                }
            else:
                if current_sec:
                    current_sec["_text_lines"].append(stripped)
                    if page_num not in current_sec["source_pages"]:
                        current_sec["source_pages"].append(page_num)

    # Finalize last section
    if current_sec:
        current_sec["text"] = "\n".join(current_sec["_text_lines"]).strip()
        del current_sec["_text_lines"]
        parsed_sections.append(current_sec)

    # Save output JSON file
    if output_json_path is None:
        project_root = pdf_path.resolve().parent.parent
        output_json_path = project_root / "data" / "processed" / "bns_sections.json"
    else:
        output_json_path = Path(output_json_path)

    # Create output directories if non-existent
    output_json_path.parent.mkdir(parents=True, exist_ok=True)

    with open(output_json_path, "w", encoding="utf-8") as f:
        json.dump(parsed_sections, f, indent=2, ensure_ascii=False)

    print(f"Successfully saved {len(parsed_sections)} sections to {output_json_path.resolve()}")
    return parsed_sections
