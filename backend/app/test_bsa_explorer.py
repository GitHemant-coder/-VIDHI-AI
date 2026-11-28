"""
Permanent tests for BSA Section Explorer backend service, FastAPI endpoints,
data integrity, and ChromaDB vector store verification.
"""

import sys
from pathlib import Path

# Ensure backend directory is in sys.path
backend_dir = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(backend_dir))

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")

from fastapi import HTTPException
from app.main import list_bsa_sections, get_bsa_section
from app.services.bsa_explorer_service import (
    get_total_bsa_sections_count,
    get_bsa_sections,
    get_bsa_section_by_number
)
from app.services.vector_store import get_collection_count, BSA_COLLECTION_NAME


def test_bsa_data_integrity():
    """Verify total count (170), no duplicates, and essential sample sections."""
    total = get_total_bsa_sections_count()
    assert total == 170, f"Expected 170 BSA sections, got {total}"

    all_sections = get_bsa_sections()
    assert len(all_sections) == 170

    sec_nums = [s["section_number"] for s in all_sections]
    assert len(set(sec_nums)) == 170, "Duplicate BSA section numbers detected!"

    # Test Section 1
    sec1 = get_bsa_section_by_number("1")
    assert sec1 is not None, "BSA Section 1 not found"
    assert sec1["section_number"] == "1"
    assert "Short title" in sec1["section_title"]
    assert len(sec1["text"]) > 50
    assert 2 in sec1["source_pages"] or 1 in sec1["source_pages"] or len(sec1["source_pages"]) > 0

    # Test Section 23 (Confession to police officer)
    sec23 = get_bsa_section_by_number("23")
    assert sec23 is not None, "BSA Section 23 not found"
    assert sec23["section_number"] == "23"
    assert "Confession to police officer" in sec23["section_title"]
    assert "No confession made to a police officer shall be proved" in sec23["text"]
    assert sec23["metadata"]["total_sections"] == 170

    # Test Section 26 (Dying declaration / statement by person who is dead or cannot be found)
    sec26 = get_bsa_section_by_number("26")
    assert sec26 is not None, "BSA Section 26 not found"
    assert sec26["section_number"] == "26"
    assert "cannot be found" in sec26["section_title"].lower()
    assert "cause of his death" in sec26["text"] or "cause of that person's death" in sec26["text"]
    assert sec26["metadata"]["total_sections"] == 170

    # Test Section 63 (Admissibility of electronic records)
    sec63 = get_bsa_section_by_number("63")
    assert sec63 is not None, "BSA Section 63 not found"
    assert sec63["section_number"] == "63"
    assert "electronic records" in sec63["section_title"].lower()
    assert "electronic record" in sec63["text"].lower()
    assert len(sec63["source_pages"]) > 0

    # Test Section 104 (Burden of proof)
    sec104 = get_bsa_section_by_number("104")
    assert sec104 is not None, "BSA Section 104 not found"
    assert sec104["section_number"] == "104"
    assert "burden of proof" in sec104["section_title"].lower() or "burden of proving" in sec104["section_title"].lower()

    # Test Section 170 (Repeal and savings)
    sec170 = get_bsa_section_by_number("170")
    assert sec170 is not None, "BSA Section 170 not found"
    assert sec170["section_number"] == "170"
    assert "repeal" in sec170["section_title"].lower()

    print("PASS: test_bsa_data_integrity")
    sys.stdout.flush()


def test_bsa_search_functionality():
    """Verify query search by section number, title, and keywords."""
    # Search by number
    res_63 = get_bsa_sections(query="63")
    assert len(res_63) >= 1
    assert res_63[0]["section_number"] == "63"

    # Search with prefix "section 63"
    res_sec_63 = get_bsa_sections(query="section 63")
    assert len(res_sec_63) >= 1
    assert res_sec_63[0]["section_number"] == "63"

    # Search by title: electronic records
    res_elec = get_bsa_sections(query="electronic records")
    assert len(res_elec) >= 1
    elec_nums = [s["section_number"] for s in res_elec]
    assert "63" in elec_nums

    # Search by title: witness
    res_wit = get_bsa_sections(query="witness")
    assert len(res_wit) >= 1

    # Search by keyword: burden of proof
    res_burden = get_bsa_sections(query="burden of proof")
    assert len(res_burden) >= 1

    print("PASS: test_bsa_search_functionality")
    sys.stdout.flush()


def test_bsa_api_endpoint_handlers():
    """Verify FastAPI GET /api/bsa/sections and /api/bsa/sections/{section_number} handlers."""
    # List all sections handler
    all_data = list_bsa_sections(q=None)
    assert isinstance(all_data, list)
    assert len(all_data) == 170
    assert "section_number" in all_data[0]
    assert "preview" in all_data[0]

    # Search query handler
    search_data = list_bsa_sections(q="electronic")
    assert len(search_data) > 0
    assert any(s["section_number"] == "63" for s in search_data)

    # Get Section 63 handler
    item_63 = get_bsa_section("63")
    assert item_63["section_number"] == "63"
    assert "electronic records" in item_63["section_title"].lower()
    assert "text" in item_63
    assert item_63["metadata"]["total_sections"] == 170

    # Get Section 1 handler
    item_1 = get_bsa_section("1")
    assert item_1["section_number"] == "1"

    # Get Section 170 handler
    item_170 = get_bsa_section("170")
    assert item_170["section_number"] == "170"

    # Non-existent section -> 404 HTTPException
    try:
        get_bsa_section("9999")
        assert False, "Expected HTTPException 404 for section 9999"
    except HTTPException as e:
        assert e.status_code == 404
        assert "not found" in e.detail.lower()

    print("PASS: test_bsa_api_endpoint_handlers")
    sys.stdout.flush()


def test_chromadb_bsa_collection():
    """Verify that ChromaDB legal_sections_bsa collection contains exactly 170 records."""
    count = get_collection_count(collection_name=BSA_COLLECTION_NAME)
    assert count == 170, f"ChromaDB BSA collection count expected 170, got {count}"
    print(f"PASS: test_chromadb_bsa_collection (legal_sections_bsa count = {count})")
    sys.stdout.flush()


if __name__ == "__main__":
    print("==================================================")
    print("--- BSA EXPLORER VERIFICATION SUITE ---")
    print("==================================================")
    sys.stdout.flush()

    test_bsa_data_integrity()
    test_bsa_search_functionality()
    test_bsa_api_endpoint_handlers()
    test_chromadb_bsa_collection()

    print("==================================================")
    print("ALL BSA EXPLORER TESTS PASSED SUCCESSFULLY!")
    print("==================================================")
    sys.stdout.flush()
