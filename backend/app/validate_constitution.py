import json
import re
from pathlib import Path


def validate_constitution_articles(data_path: Path, report_path: Path):
    """
    Validates the structured Constitution articles dataset and generates a validation report.
    """
    print(f"Loading Constitution dataset from: {data_path.resolve()}\n")

    if not data_path.exists():
        raise FileNotFoundError(f"Input dataset not found at {data_path}")

    with open(data_path, "r", encoding="utf-8") as f:
        articles = json.load(f)

    # 1. Total count of parsed articles
    total_articles = len(articles)

    # 2. Check for duplicate article numbers
    seen_art_nums = {}
    duplicate_articles = []
    for idx, art in enumerate(articles):
        art_num = str(art.get("article_number", "")).strip()
        if art_num:
            if art_num in seen_art_nums:
                duplicate_articles.append({
                    "article_number": art_num,
                    "first_index": seen_art_nums[art_num],
                    "duplicate_index": idx
                })
            else:
                seen_art_nums[art_num] = idx

    # 3. Check for missing fields
    missing_fields = []
    for idx, art in enumerate(articles):
        art_num = str(art.get("article_number", "")).strip() if art.get("article_number") is not None else ""
        art_title = str(art.get("article_title", "")).strip() if art.get("article_title") is not None else ""
        art_text = str(art.get("text", "")).strip() if art.get("text") is not None else ""
        part = str(art.get("part", "")).strip() if art.get("part") is not None else ""
        part_title = str(art.get("part_title", "")).strip() if art.get("part_title") is not None else ""

        issues = []
        if not art_num:
            issues.append("missing_article_number")
        if not art_title:
            issues.append("missing_article_title")
        if not art_text:
            issues.append("empty_text")
        if not part:
            issues.append("missing_part")

        if issues:
            missing_fields.append({
                "index": idx,
                "article_number": art_num,
                "issues": issues
            })

    # 4. Check whether article numbers are generally in ascending order
    out_of_order_articles = []
    prev_num = None
    for idx, art in enumerate(articles):
        art_num_str = str(art.get("article_number", "")).strip()
        match = re.match(r'^(\d+)', art_num_str)
        if match:
            curr_num = int(match.group(1))
            if prev_num is not None and curr_num < prev_num:
                out_of_order_articles.append({
                    "index": idx,
                    "article_number": art_num_str,
                    "previous_article_number": prev_num
                })
            prev_num = curr_num

    # 5. Check for suspicious records
    suspicious_records = []
    suspicious_keywords = ["ARRANGEMENT OF ARTICLES", "CONTENTS", "CLAUSES"]
    repealed_keywords = ["omitted", "repealed"]

    for idx, art in enumerate(articles):
        art_num_str = str(art.get("article_number", "")).strip()
        art_title = str(art.get("article_title", "")).strip()
        art_text = str(art.get("text", "")).strip()

        reasons = []
        for kw in suspicious_keywords:
            if kw.lower() in art_title.lower() or kw.lower() in art_num_str.lower():
                reasons.append(f"Contains '{kw}' in title/number")

        if art_num_str and not re.match(r'^\d+[A-Z]{0,2}(?:\-[A-Z])?$', art_num_str):
            reasons.append(f"Non-standard article_number: '{art_num_str}'")

        # Distinguish omitted/repealed from suspicious empty text
        is_omitted = any(rkw in art_title.lower() or rkw in art_text[:100].lower() for rkw in repealed_keywords)
        if len(art_text) < 15 and not is_omitted:
            reasons.append(f"Suspiciously short text ({len(art_text)} chars) without omitted/repealed notation")

        if len(art_text) > 40000:
            reasons.append(f"Suspiciously long text ({len(art_text)} chars)")

        if reasons:
            suspicious_records.append({
                "index": idx,
                "article_number": art_num_str,
                "article_title": art_title,
                "reasons": reasons
            })

    # 6. Check alphanumeric articles
    alphanumeric_articles = [
        str(art.get("article_number", "")).strip()
        for art in articles
        if any(c.isalpha() for c in str(art.get("article_number", "")).strip())
    ]

    # 7. Check repealed / omitted articles preserved
    repealed_omitted_articles = [
        art.get("article_number")
        for art in articles
        if any(rkw in str(art.get("article_title", "")).lower() or rkw in str(art.get("text", "")).lower() for rkw in repealed_keywords)
    ]

    # 8. Check representative key constitutional articles
    required_art_nums = ["1", "14", "19", "21", "21A", "32", "39A", "51A", "370", "395"]
    required_articles_found = {}
    articles_by_num = {str(a.get("article_number", "")).strip(): a for a in articles if a.get("article_number")}

    print("==================================================")
    print("--- REQUIRED CONSTITUTIONAL ARTICLES VERIFICATION ---")
    print("==================================================")
    for req_an in required_art_nums:
        found = req_an in articles_by_num
        required_articles_found[req_an] = found
        if found:
            art_obj = articles_by_num[req_an]
            an = art_obj.get("article_number")
            at = art_obj.get("article_title")
            part_info = f"{art_obj.get('part', '')} ({art_obj.get('part_title', '')})"
            pages = art_obj.get("source_pages", [])
            txt = art_obj.get("text", "")
            first_150 = txt[:150].replace("\n", " ")

            print(f"Article Number : {an}")
            print(f"Article Title  : {at}")
            print(f"Part           : {part_info}")
            print(f"Source Page(s) : {pages}")
            print(f"First 150 Chars: {first_150}")
            print("-" * 50)
        else:
            print(f"Article Number : {req_an} -> NOT FOUND!")
            print("-" * 50)

    # 9. Overall validation status
    all_required_found = all(required_articles_found.values())
    no_duplicates = len(duplicate_articles) == 0
    no_missing_fields = len(missing_fields) == 0
    no_suspicious = len(suspicious_records) == 0
    no_out_of_order = len(out_of_order_articles) == 0

    validation_status = "PASS" if (all_required_found and no_duplicates and no_missing_fields and no_suspicious and no_out_of_order) else "FAIL"

    # 10. Generate validation report JSON
    report = {
        "total_articles": total_articles,
        "first_article": articles[0]["article_number"] if articles else None,
        "last_article": articles[-1]["article_number"] if articles else None,
        "duplicate_articles_count": len(duplicate_articles),
        "duplicate_articles": duplicate_articles,
        "missing_fields_count": len(missing_fields),
        "missing_fields": missing_fields,
        "out_of_order_articles_count": len(out_of_order_articles),
        "out_of_order_articles": out_of_order_articles,
        "suspicious_records_count": len(suspicious_records),
        "suspicious_records": suspicious_records,
        "alphanumeric_articles_count": len(alphanumeric_articles),
        "repealed_omitted_articles_count": len(repealed_omitted_articles),
        "required_articles_found": required_articles_found,
        "validation_status": validation_status
    }

    report_path.parent.mkdir(parents=True, exist_ok=True)
    with open(report_path, "w", encoding="utf-8") as f:
        json.dump(report, f, indent=4)

    print("\n==================================================")
    print("--- CONSTITUTION VALIDATION SUMMARY REPORT ---")
    print("==================================================")
    print(f"Total Parsed Articles        : {total_articles}")
    print(f"Duplicate Articles           : {len(duplicate_articles)}")
    print(f"Missing Field Records        : {len(missing_fields)}")
    print(f"Out of Order Articles        : {len(out_of_order_articles)}")
    print(f"Suspicious Records           : {len(suspicious_records)}")
    print(f"Alphanumeric Articles Count  : {len(alphanumeric_articles)}")
    print(f"Repealed/Omitted Preserved   : {len(repealed_omitted_articles)}")
    print(f"Required Articles Found      : {sum(required_articles_found.values())}/{len(required_art_nums)}")
    print(f"Validation Status            : {validation_status}")
    print(f"Report Saved To              : {report_path.resolve()}")
    print("==================================================\n")

    return report


if __name__ == "__main__":
    current_file = Path(__file__).resolve()
    project_root = current_file.parent.parent.parent
    constitution_articles_json = project_root / "data" / "processed" / "constitution_articles.json"
    report_json = project_root / "data" / "processed" / "constitution_validation_report.json"

    validate_constitution_articles(constitution_articles_json, report_json)
