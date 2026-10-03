import json
import re
from pathlib import Path


def validate_bnss_sections(data_path: Path, report_path: Path):
    """
    Validates the structured BNSS sections dataset and generates a validation report.
    """
    print(f"Loading dataset from: {data_path.resolve()}\n")

    if not data_path.exists():
        raise FileNotFoundError(f"Input dataset not found at {data_path}")

    with open(data_path, "r", encoding="utf-8") as f:
        sections = json.load(f)

    # 1. Total count of parsed sections
    total_sections = len(sections)

    # 2. Check for duplicate section numbers
    seen_sec_nums = {}
    duplicate_sections = []
    for idx, sec in enumerate(sections):
        sec_num = str(sec.get("section_number", "")).strip()
        if sec_num:
            if sec_num in seen_sec_nums:
                duplicate_sections.append({
                    "section_number": sec_num,
                    "first_index": seen_sec_nums[sec_num],
                    "duplicate_index": idx
                })
            else:
                seen_sec_nums[sec_num] = idx

    # 3. Check for missing fields
    missing_fields = []
    for idx, sec in enumerate(sections):
        sec_num = str(sec.get("section_number", "")).strip() if sec.get("section_number") is not None else ""
        sec_title = str(sec.get("section_title", "")).strip() if sec.get("section_title") is not None else ""
        sec_text = str(sec.get("text", "")).strip() if sec.get("text") is not None else ""
        chap_num = str(sec.get("chapter_number", "")).strip() if sec.get("chapter_number") is not None else ""
        chap_title = str(sec.get("chapter_title", "")).strip() if sec.get("chapter_title") is not None else ""

        issues = []
        if not sec_num:
            issues.append("missing_section_number")
        if not sec_title:
            issues.append("missing_section_title")
        if not sec_text:
            issues.append("empty_text")
        if not chap_num and not chap_title:
            issues.append("missing_chapter_info")

        if issues:
            missing_fields.append({
                "index": idx,
                "section_number": sec_num,
                "issues": issues
            })

    # 4. Check whether section numbers are generally in ascending order
    out_of_order_sections = []
    prev_num = None
    for idx, sec in enumerate(sections):
        sec_num_str = str(sec.get("section_number", "")).strip()
        match = re.match(r'^(\d+)', sec_num_str)
        if match:
            curr_num = int(match.group(1))
            if prev_num is not None and curr_num < prev_num:
                out_of_order_sections.append({
                    "index": idx,
                    "section_number": sec_num_str,
                    "previous_section_number": prev_num
                })
            prev_num = curr_num

    # 5. Check for suspicious records
    suspicious_records = []
    suspicious_keywords = ["ARRANGEMENT OF SECTIONS", "CLAUSES"]
    for idx, sec in enumerate(sections):
        sec_num_str = str(sec.get("section_number", "")).strip()
        sec_title = str(sec.get("section_title", "")).strip()
        sec_text = str(sec.get("text", "")).strip()

        reasons = []
        for kw in suspicious_keywords:
            if kw.lower() in sec_title.lower() or kw.lower() in sec_num_str.lower() or kw.lower() in sec_text[:200].lower():
                reasons.append(f"Contains '{kw}'")

        if sec_num_str and not re.match(r'^\d+[A-Z]?$', sec_num_str):
            reasons.append(f"Non-standard section_number: '{sec_num_str}'")

        if len(sec_text) < 15:
            reasons.append(f"Suspiciously short text ({len(sec_text)} chars)")

        if reasons:
            suspicious_records.append({
                "index": idx,
                "section_number": sec_num_str,
                "section_title": sec_title,
                "reasons": reasons
            })

    # 6. Verify specific BNSS sections (First, last, some important)
    required_sec_nums = ["1", "2", "10", "100", "200", "300", "400", "500", "531"]
    required_sections_found = {}

    sections_by_num = {str(s.get("section_number", "")).strip(): s for s in sections if s.get("section_number")}

    print("==================================================")
    print("--- REQUIRED BNSS SECTIONS VERIFICATION ---")
    print("==================================================")

    for req_sn in required_sec_nums:
        found = req_sn in sections_by_num
        required_sections_found[req_sn] = found
        if found:
            sec_obj = sections_by_num[req_sn]
            sn = sec_obj.get("section_number")
            st = sec_obj.get("section_title")
            chap = f"{sec_obj.get('chapter_number', '')} ({sec_obj.get('chapter_title', '')})"
            pages = sec_obj.get("source_pages", [])
            txt = sec_obj.get("text", "")
            first_150 = txt[:150].replace("\n", " ")

            print(f"Section Number : {sn}")
            print(f"Section Title  : {st}")
            print(f"Chapter        : {chap}")
            print(f"Source Page(s) : {pages}")
            print(f"First 150 Chars: {first_150}")
            print("-" * 50)
        else:
            print(f"Section Number : {req_sn} -> NOT FOUND!")
            print("-" * 50)

    # 7. Determine overall validation status
    all_required_found = all(required_sections_found.values())
    no_duplicates = len(duplicate_sections) == 0
    no_missing_fields = len(missing_fields) == 0
    no_suspicious = len(suspicious_records) == 0

    validation_status = "PASS" if (all_required_found and no_duplicates and no_missing_fields and no_suspicious) else "FAIL"

    # 8. Generate validation report JSON
    report = {
        "total_sections": total_sections,
        "duplicate_sections": duplicate_sections,
        "missing_fields": missing_fields,
        "out_of_order_sections": out_of_order_sections,
        "suspicious_records": suspicious_records,
        "required_sections_found": required_sections_found,
        "validation_status": validation_status
    }

    report_path.parent.mkdir(parents=True, exist_ok=True)
    with open(report_path, "w", encoding="utf-8") as f:
        json.dump(report, f, indent=4)

    print("\n==================================================")
    print("--- VALIDATION SUMMARY REPORT ---")
    print("==================================================")
    print(f"Total Parsed Sections  : {total_sections}")
    print(f"Duplicate Sections     : {len(duplicate_sections)}")
    print(f"Missing Field Records  : {len(missing_fields)}")
    print(f"Out of Order Sections  : {len(out_of_order_sections)}")
    print(f"Suspicious Records     : {len(suspicious_records)}")
    print(f"Required Sections Found: {sum(required_sections_found.values())}/{len(required_sec_nums)}")
    print(f"Validation Status      : {validation_status}")
    print(f"Report Saved To        : {report_path.resolve()}")
    print("==================================================\n")

    return report


if __name__ == "__main__":
    current_file = Path(__file__).resolve()
    project_root = current_file.parent.parent.parent
    bnss_sections_json = project_root / "data" / "processed" / "bnss_sections.json"
    report_json = project_root / "data" / "processed" / "bnss_validation_report.json"

    validate_bnss_sections(bnss_sections_json, report_json)
