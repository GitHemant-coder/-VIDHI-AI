import json
from pathlib import Path
from app.services.bsa_parser import parse_bsa_pdf
from app.validate_bsa import validate_bsa_sections


def test_bsa_parser():
    project_root = Path(__file__).resolve().parent.parent.parent
    pdf_path = project_root / "legal_documents" / "BSA.pdf"
    json_path = project_root / "data" / "processed" / "bsa_sections.json"
    report_path = project_root / "data" / "processed" / "bsa_validation_report.json"

    print("Step 1: Parsing BSA.pdf...")
    sections = parse_bsa_pdf(pdf_path, json_path)
    assert len(sections) == 170, f"Expected 170 sections, got {len(sections)}"

    print("Step 2: Validating parsed BSA dataset...")
    is_valid = validate_bsa_sections(json_path, report_path)
    assert is_valid, "Validation failed!"

    # Test key anchors
    sec_1 = next(s for s in sections if s["section_number"] == "1")
    assert "Short title" in sec_1["section_title"]
    assert sec_1["chapter_number"] == "CHAPTER I"

    sec_23 = next(s for s in sections if s["section_number"] == "23")
    assert "police officer" in sec_23["section_title"].lower() or "confession" in sec_23["section_title"].lower()

    sec_26 = next(s for s in sections if s["section_number"] == "26")
    assert "dead" in sec_26["section_title"].lower()

    sec_63 = next(s for s in sections if s["section_number"] == "63")
    assert "electronic" in sec_63["section_title"].lower()

    sec_170 = next(s for s in sections if s["section_number"] == "170")
    assert "Repeal" in sec_170["section_title"]

    print("SUCCESS: BSA parsing and validation passed with 170/170 sections perfectly verified!")


if __name__ == "__main__":
    test_bsa_parser()
