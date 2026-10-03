import sys
import json
from pathlib import Path

# Add backend directory to sys.path for direct execution
current_dir = Path(__file__).resolve().parent
backend_dir = current_dir.parent
sys.path.insert(0, str(backend_dir))
from app.services.bnss_parser import parse_bnss_pdf


def test_bnss_parser():
    """
    Test script for verifying BNSS PDF section parsing.
    """
    project_root = backend_dir.parent
    bnss_pdf_path = project_root / "legal_documents" / "BNSS.pdf"
    output_json_path = project_root / "data" / "processed" / "bnss_sections.json"

    print(f"Loading and parsing BNSS from: {bnss_pdf_path.resolve()}\n")

    sections = parse_bnss_pdf(bnss_pdf_path, output_json_path)
    total_sections = len(sections)

    print("==================================================")
    print(f"SUCCESS: BNSS Section Parsing Completed")
    print(f"Total Parsed Sections: {total_sections}")
    print("==================================================\n")

    # Check for duplicated section numbers
    sec_numbers = [s["section_number"] for s in sections]
    unique_sec_numbers = set(sec_numbers)
    if len(sec_numbers) != len(unique_sec_numbers):
        print(f"WARNING: Duplicate section numbers found! Total: {len(sec_numbers)}, Unique: {len(unique_sec_numbers)}")
    else:
        print("VERIFICATION PASSED: No duplicate section numbers found!\n")

    # Print First 3 Sections
    print("==================================================")
    print("--- FIRST 3 PARSED SECTIONS ---")
    print("==================================================")
    for s in sections[:3]:
        print(f"Section {s['section_number']}: {s['section_title']} [{s['chapter_number']}: {s['chapter_title']}] (Pages: {s['source_pages']})")
        print(f"Text snippet: {s['text'][:150]}...\n")

    # Print One Middle Section
    middle_idx = total_sections // 2
    middle_sec = sections[middle_idx]
    print("==================================================")
    print(f"--- MIDDLE SECTION (Section {middle_sec['section_number']}) ---")
    print("==================================================")
    print(f"Section {middle_sec['section_number']}: {middle_sec['section_title']} [{middle_sec['chapter_number']}: {middle_sec['chapter_title']}] (Pages: {middle_sec['source_pages']})")
    print(f"Text snippet: {middle_sec['text'][:250]}...\n")

    # Print Last 3 Sections
    print("==================================================")
    print("--- LAST 3 PARSED SECTIONS ---")
    print("==================================================")
    for s in sections[-3:]:
        print(f"Section {s['section_number']}: {s['section_title']} [{s['chapter_number']}: {s['chapter_title']}] (Pages: {s['source_pages']})")
        print(f"Text snippet: {s['text'][:150]}...\n")


if __name__ == "__main__":
    test_bnss_parser()
