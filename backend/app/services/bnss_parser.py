import os
import re
import json
from pathlib import Path
from typing import List, Dict, Any, Union

from app.services.pdf_extractor import extract_text_from_pdf

def parse_bnss_pdf(
    pdf_path: Union[str, Path],
    output_json_path: Union[str, Path, None] = None
) -> List[Dict[str, Any]]:
    """
    Parses Bharatiya Nagarik Suraksha Sanhita (BNSS) PDF into structured legal section records.
    """
    pdf_path = Path(pdf_path)

    if not pdf_path.is_file():
        raise FileNotFoundError(f"PDF file not found at: {pdf_path.resolve()}")

    raw_pages = extract_text_from_pdf(pdf_path)

    body_pages = [p for p in raw_pages if 16 <= p["page_number"] <= 172]

    # Regex patterns
    chap_pattern = re.compile(r'^\s*CHAPTER\s+([IVXLCDM]+)\s*$', re.IGNORECASE)
    sec_pattern = re.compile(r'^\s*(\d+[A-Z]?)\.[^\w]*(?=[A-Za-z\(])(.*)', re.UNICODE)

    current_chap_num = "CHAPTER I"
    current_chap_title = "PRELIMINARY"

    parsed_sections: List[Dict[str, Any]] = []
    current_sec: Union[Dict[str, Any], None] = None
    expect_chap_title = False

    def is_noise_line(line: str, page_num: int) -> bool:
        l = line.strip()
        if not l:
            return True
        if l == str(page_num):
            return True
        if "1st day of July, 2024" in l or "vide notification No." in l:
            return True
        if l in ("THE BHARATIYA NAGARIK SURAKSHA SANHITA, 2023", "ACT NO. 46 OF 2023", "ARRANGEMENT OF SECTIONS", "SECTIONS"):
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
            
            if "THE FIRST SCHEDULE" in stripped:
                break # stop processing sections if schedule starts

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
                match_digits = re.search(r'\d+', sec_num)
                if match_digits and int(match_digits.group()) > 531:
                    if current_sec:
                        current_sec["_text_lines"].append(stripped)
                        if page_num not in current_sec["source_pages"]:
                            current_sec["source_pages"].append(page_num)
                    continue

                remainder = sec_match.group(2).strip()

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

                if current_sec:
                    current_sec["text"] = "\n".join(current_sec["_text_lines"]).strip()
                    del current_sec["_text_lines"]
                    parsed_sections.append(current_sec)

                current_sec = {
                    "act": "BNSS",
                    "act_name": "Bharatiya Nagarik Suraksha Sanhita, 2023",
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

    if output_json_path is None:
        project_root = pdf_path.resolve().parent.parent
        output_json_path = project_root / "data" / "processed" / "bnss_sections.json"
    else:
        output_json_path = Path(output_json_path)

    output_json_path.parent.mkdir(parents=True, exist_ok=True)

    with open(output_json_path, "w", encoding="utf-8") as f:
        json.dump(parsed_sections, f, indent=2, ensure_ascii=False)

    print(f"Successfully saved {len(parsed_sections)} sections to {output_json_path.resolve()}")
    return parsed_sections
