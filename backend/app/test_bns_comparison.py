"""
Permanent tests for BNS Section Comparison backend service, FastAPI endpoint,
data integrity, and ChromaDB vector store non-interference.
"""

import sys
from pathlib import Path

# Ensure backend directory is in sys.path
backend_dir = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(backend_dir))

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")

from fastapi import HTTPException
from app.main import compare_bns_sections_endpoint
from app.services.bns_explorer_service import (
    get_total_bns_sections_count,
    get_bns_section_by_number
)
from app.services.bns_comparison_service import (
    compare_sections,
    BnsSectionNotFoundError
)
from app.services.vector_store import get_collection_count, DEFAULT_COLLECTION_NAME


def test_required_sections_exist():
    """Verify Section 103, 105, and 303 exist in BNS dataset with accurate details."""
    total = get_total_bns_sections_count()
    assert total == 358, f"Expected 358 sections, found {total}"

    sec103 = get_bns_section_by_number("103")
    assert sec103 is not None, "Section 103 (Murder) missing!"
    assert sec103["section_number"] == "103"
    assert "Punishment for murder" in sec103["section_title"]
    assert "Whoever commits murder shall be punished with death" in sec103["text"]
    assert sec103["source_pages"] == [47]

    sec105 = get_bns_section_by_number("105")
    assert sec105 is not None, "Section 105 (Culpable homicide not amounting to murder) missing!"
    assert sec105["section_number"] == "105"
    assert "culpable homicide not amounting to murder" in sec105["section_title"].lower()
    assert len(sec105["text"]) > 50

    sec303 = get_bns_section_by_number("303")
    assert sec303 is not None, "Section 303 (Theft) missing!"
    assert sec303["section_number"] == "303"
    assert "Theft" in sec303["section_title"]

    print("PASS: test_required_sections_exist (103, 105, 303 verified)")
    sys.stdout.flush()


def test_comparison_service():
    """Verify bns_comparison_service comparison logic and error cases."""
    # Compare 103 and 105
    res = compare_sections("103", "105")
    assert res is not None
    assert "section1" in res and "section2" in res
    assert res["section1"]["section_number"] == "103"
    assert res["section2"]["section_number"] == "105"
    assert "death" in res["section1"]["text"]
    assert "culpable homicide" in res["section2"]["text"].lower()

    # Compare 303 and 304
    res_prop = compare_sections("303", "304")
    assert res_prop["section1"]["section_number"] == "303"
    assert res_prop["section2"]["section_number"] == "304"

    # Missing section -> BnsSectionNotFoundError
    try:
        compare_sections("103", "9999")
        assert False, "Expected BnsSectionNotFoundError for missing section 9999"
    except BnsSectionNotFoundError as e:
        assert "9999" in str(e)

    # Missing params -> ValueError
    try:
        compare_sections("", "105")
        assert False, "Expected ValueError for empty section1"
    except ValueError:
        pass

    try:
        compare_sections("103", None)
        assert False, "Expected ValueError for None section2"
    except ValueError:
        pass

    print("PASS: test_comparison_service (valid pairs, missing sections, empty params)")
    sys.stdout.flush()


def test_comparison_api_endpoint():
    """Verify FastAPI GET /api/bns/compare endpoint handler with 200, 400, and 404 responses."""
    # 200 OK: Valid comparison
    resp_200 = compare_bns_sections_endpoint(section1="103", section2="105")
    assert resp_200["section1"]["section_number"] == "103"
    assert resp_200["section2"]["section_number"] == "105"
    assert resp_200["section1"]["chapter_number"] == "CHAPTER VI"
    assert resp_200["section2"]["chapter_number"] == "CHAPTER VI"

    # 400 Bad Request: Missing section1
    try:
        compare_bns_sections_endpoint(section1="", section2="105")
        assert False, "Expected 400 for empty section1"
    except HTTPException as e:
        assert e.status_code == 400
        assert "required" in e.detail.lower()

    # 400 Bad Request: Missing section2
    try:
        compare_bns_sections_endpoint(section1="103", section2=None)
        assert False, "Expected 400 for None section2"
    except HTTPException as e:
        assert e.status_code == 400
        assert "required" in e.detail.lower()

    # 404 Not Found: Invalid section1
    try:
        compare_bns_sections_endpoint(section1="9999", section2="105")
        assert False, "Expected 404 for invalid section1"
    except HTTPException as e:
        assert e.status_code == 404
        assert "not found" in e.detail.lower()

    # 404 Not Found: Invalid section2
    try:
        compare_bns_sections_endpoint(section1="103", section2="8888")
        assert False, "Expected 404 for invalid section2"
    except HTTPException as e:
        assert e.status_code == 404
        assert "not found" in e.detail.lower()

    print("PASS: test_comparison_api_endpoint (200, 400, 404 response handlers)")
    sys.stdout.flush()


def test_data_integrity_and_chromadb():
    """Verify total BNS sections count is 358 and ChromaDB collection count is preserved."""
    total = get_total_bns_sections_count()
    assert total == 358, f"Expected 358 BNS sections, found {total}"

    chroma_count = get_collection_count(collection_name=DEFAULT_COLLECTION_NAME)
    assert chroma_count == 358, f"ChromaDB collection count changed! Expected 358, got {chroma_count}"

    print(f"PASS: test_data_integrity_and_chromadb (JSON=358, ChromaDB={chroma_count})")
    sys.stdout.flush()


if __name__ == "__main__":
    print("==================================================")
    print("--- BNS SECTION COMPARISON TEST SUITE ---")
    print("==================================================")
    sys.stdout.flush()

    test_required_sections_exist()
    test_comparison_service()
    test_comparison_api_endpoint()
    test_data_integrity_and_chromadb()

    print("==================================================")
    print("ALL BNS SECTION COMPARISON TESTS PASSED!")
    print("==================================================")
    sys.stdout.flush()
