"""
Permanent tests for BNS Section Explorer backend service, FastAPI endpoints,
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
from app.main import list_bns_sections, get_bns_section
from app.services.bns_explorer_service import (
    get_total_bns_sections_count,
    get_bns_sections,
    get_bns_section_by_number
)
from app.services.vector_store import get_collection_count, DEFAULT_COLLECTION_NAME


def test_bns_data_integrity():
    """Verify total count, no duplicates, and essential sample sections."""
    total = get_total_bns_sections_count()
    assert total == 358, f"Expected 358 sections, got {total}"

    all_sections = get_bns_sections()
    assert len(all_sections) == 358

    sec_nums = [s["section_number"] for s in all_sections]
    assert len(set(sec_nums)) == 358, "Duplicate section numbers detected!"

    # Test Section 1
    sec1 = get_bns_section_by_number("1")
    assert sec1 is not None, "Section 1 not found"
    assert sec1["section_number"] == "1"
    assert "Short title" in sec1["section_title"]
    assert len(sec1["text"]) > 50
    assert sec1["source_pages"] == [16]

    # Test Section 103 (Punishment for murder)
    sec103 = get_bns_section_by_number("103")
    assert sec103 is not None, "Section 103 not found"
    assert sec103["section_number"] == "103"
    assert "Punishment for murder" in sec103["section_title"]
    assert "Whoever commits murder shall be punished with death" in sec103["text"]
    assert "imprisonment for life" in sec103["text"]
    assert sec103["source_pages"] == [47]
    assert sec103["metadata"]["total_sections"] == 358

    # Test Section 303 (Theft)
    sec303 = get_bns_section_by_number("303")
    assert sec303 is not None, "Section 303 not found"
    assert sec303["section_number"] == "303"
    assert "Theft" in sec303["section_title"]
    assert "movable property" in sec303["text"]
    assert len(sec303["source_pages"]) > 0

    print("PASS: test_bns_data_integrity")
    sys.stdout.flush()


def test_bns_search_functionality():
    """Verify query search by section number, title, and partials."""
    # Search by number
    res_103 = get_bns_sections(query="103")
    assert len(res_103) >= 1
    assert res_103[0]["section_number"] == "103"

    # Search with prefix "section 103"
    res_sec_103 = get_bns_sections(query="section 103")
    assert len(res_sec_103) >= 1
    assert res_sec_103[0]["section_number"] == "103"

    # Search by title: murder
    res_murder = get_bns_sections(query="murder")
    assert len(res_murder) >= 1
    murder_nums = [s["section_number"] for s in res_murder]
    assert "101" in murder_nums
    assert "103" in murder_nums

    # Search by title: theft
    res_theft = get_bns_sections(query="theft")
    assert len(res_theft) >= 1
    theft_nums = [s["section_number"] for s in res_theft]
    assert "303" in theft_nums

    print("PASS: test_bns_search_functionality")
    sys.stdout.flush()


def test_bns_api_endpoint_handlers():
    """Verify FastAPI GET /api/bns/sections and /api/bns/sections/{section_number} handlers."""
    # List all sections handler
    all_data = list_bns_sections(q=None)
    assert isinstance(all_data, list)
    assert len(all_data) == 358
    assert "section_number" in all_data[0]
    assert "preview" in all_data[0]

    # Search query handler
    search_data = list_bns_sections(q="theft")
    assert len(search_data) > 0
    assert any(s["section_number"] == "303" for s in search_data)

    # Get Section 103 handler
    item_103 = get_bns_section("103")
    assert item_103["section_number"] == "103"
    assert "Punishment for murder" in item_103["section_title"]
    assert "text" in item_103
    assert item_103["source_pages"] == [47]
    assert item_103["metadata"]["total_sections"] == 358

    # Get Section 1 handler
    item_1 = get_bns_section("1")
    assert item_1["section_number"] == "1"

    # Get Section 303 handler
    item_303 = get_bns_section("303")
    assert item_303["section_number"] == "303"

    # Non-existent section -> 404 HTTPException
    try:
        get_bns_section("9999")
        assert False, "Expected HTTPException 404 for section 9999"
    except HTTPException as e:
        assert e.status_code == 404
        assert "not found" in e.detail.lower()

    print("PASS: test_bns_api_endpoint_handlers")
    sys.stdout.flush()


def test_chromadb_untouched():
    """Verify that existing ChromaDB legal_sections collection still contains exactly 358 records."""
    count = get_collection_count(collection_name=DEFAULT_COLLECTION_NAME)
    assert count == 358, f"ChromaDB collection count changed! Expected 358, got {count}"
    print(f"PASS: test_chromadb_untouched (legal_sections count = {count})")
    sys.stdout.flush()


if __name__ == "__main__":
    print("==================================================")
    print("--- BNS EXPLORER VERIFICATION SUITE ---")
    print("==================================================")
    sys.stdout.flush()

    test_bns_data_integrity()
    test_bns_search_functionality()
    test_bns_api_endpoint_handlers()
    test_chromadb_untouched()

    print("==================================================")
    print("ALL BNS EXPLORER TESTS PASSED SUCCESSFULLY!")
    print("==================================================")
    sys.stdout.flush()
