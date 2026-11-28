import json
import re
from pathlib import Path


def validate_bsa_sections(data_path: Path, report_path: Path):
    """
    Validates the structured BSA sections dataset and generates a validation report.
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

    # 4. Check whether section numbers are strictly 1 to 170 in order
    out_of_order_sections = []
    prev_num = None
    for idx, sec in enumerate(sections):
        sec_num_str = str(sec.get("section_number", "")).strip()
        match = re.match(r'^(\d+)', sec_num_str)
        if match:
            curr_num = int(match.group(1))
            if prev_num is not None and curr_num != prev_num + 1:
                out_of_order_sections.append({
                    "index": idx,
                    "section_number": sec_num_str,
                    "previous_section_number": prev_num
                })
            prev_num = curr_num

    # 5. Check for suspicious records
    suspicious_records = []
    for idx, sec in enumerate(sections):
        sec_num_str = str(sec.get("section_number", "")).strip()
        sec_text = str(sec.get("text", "")).strip()

        reasons = []
        if len(sec_text) < 15:
            reasons.append(f"Suspiciously short text ({len(sec_text)} chars)")

        if reasons:
            suspicious_records.append({
                "index": idx,
                "section_number": sec_num_str,
                "reasons": reasons
            })

    # Summary validation result
    is_valid = (
        total_sections == 170
        and len(duplicate_sections) == 0
        and len(missing_fields) == 0
        and len(out_of_order_sections) == 0
        and len(suspicious_records) == 0
    )

    report = {
        "act": "BSA",
        "act_name": "Bharatiya Sakshya Adhiniyam, 2023",
        "total_sections_parsed": total_sections,
        "expected_sections_count": 170,
        "is_valid": is_valid,
        "duplicates_count": len(duplicate_sections),
        "duplicates": duplicate_sections,
        "missing_fields_count": len(missing_fields),
        "missing_fields": missing_fields,
        "out_of_order_count": len(out_of_order_sections),
        "out_of_order": out_of_order_sections,
        "suspicious_records_count": len(suspicious_records),
        "suspicious_records": suspicious_records
    }

    report_path.parent.mkdir(parents=True, exist_ok=True)
    with open(report_path, "w", encoding="utf-8") as f:
        json.dump(report, f, indent=2, ensure_ascii=False)

    print("==================================================")
    print("BSA DATASET VALIDATION REPORT")
    print("==================================================")
    print(f"Total Sections Parsed : {total_sections} (Expected: 170)")
    print(f"Duplicates            : {len(duplicate_sections)}")
    print(f"Missing Fields        : {len(missing_fields)}")
    print(f"Out of Order Sections : {len(out_of_order_sections)}")
    print(f"Suspicious Records    : {len(suspicious_records)}")
    print(f"Dataset Valid         : {'PASSED' if is_valid else 'FAILED'}")
    print(f"Report saved to       : {report_path.resolve()}")
    print("==================================================\n")

    return is_valid


if __name__ == "__main__":
    project_root = Path(__file__).resolve().parent.parent.parent
    data_path = project_root / "data" / "processed" / "bsa_sections.json"
    report_path = project_root / "data" / "processed" / "bsa_validation_report.json"
    validate_bsa_sections(data_path, report_path)
