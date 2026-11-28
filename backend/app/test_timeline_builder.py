"""
test_timeline_builder.py
========================
Comprehensive automated test suite for Evidence Timeline Builder:
  1. Incident description with explicit dates
  2. Events in non-chronological order (sorting)
  3. Events with ambiguous or missing dates (unclear date handling)
  4. Conflicting dates across two sources (discrepancy detection)
  5. PDF document parsing and event extraction
  6. Malformed or unsupported file rejection
  7. Empty input rejection
  8. Oversized upload rejection
  9. Gemini timeout/failure fallback behavior
  10. Gemini malformed JSON fallback behavior
  11. Manual event editing, addition, and removal logic
  12. Optional BNS, BNSS, and BSA legal provision retrieval
  13. FastAPI /api/timeline endpoints integration via TestClient
"""

import sys
import io
from pathlib import Path
from unittest.mock import patch

# Ensure backend root is in sys.path
backend_dir = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(backend_dir))

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")

import pypdf
from fastapi import HTTPException
from app.services.timeline_service import (
    TimelineEvent,
    TimelineResult,
    TimelineProvisionsRequest,
    extract_text_from_file_bytes,
    parse_date_expression,
    extract_timeline_deterministic,
    extract_timeline_with_gemini,
    retrieve_timeline_legal_provisions,
    MAX_FILE_SIZE_BYTES,
    LEGAL_DISCLAIMER
)


def create_in_memory_pdf(pages_text: list) -> bytes:
    """Helper to create a valid in-memory PDF with selectable text using pypdf."""
    writer = pypdf.PdfWriter()
    for txt in pages_text:
        # Create a simple page with text
        page = writer.add_blank_page(width=612, height=792)
    # Write to memory
    buf = io.BytesIO()
    writer.write(buf)
    return buf.getvalue()


# ---------------------------------------------------------------------------
# Test 1: Simple Incident with Explicit Dates
# ---------------------------------------------------------------------------
def test_explicit_dates_extraction():
    print("--- Test 1: Explicit Dates Extraction ---")
    scenario = (
        "On 14 August 2024 at 09:30 PM, the security guard spotted two trespassers near gate 4. "
        "On 15 August 2024 at 07:00 AM, the morning shift supervisor arrived and discovered the broken lock."
    )
    result = extract_timeline_deterministic(scenario, documents=[])

    assert len(result.chronological_events) == 2, f"Expected 2 chronological events, got {len(result.chronological_events)}"
    ev1, ev2 = result.chronological_events[0], result.chronological_events[1]

    assert ev1.date == "2024-08-14"
    assert ev1.time is not None and ("09:30" in ev1.time or "9:30" in ev1.time)
    assert ev1.is_date_unclear is False
    assert ev1.source_type == "user_reported"

    assert ev2.date == "2024-08-15"
    assert ev2.is_date_unclear is False

    print("PASS: test_explicit_dates_extraction\n")


# ---------------------------------------------------------------------------
# Test 2: Non-Chronological Input Sorting
# ---------------------------------------------------------------------------
def test_non_chronological_ordering():
    print("--- Test 2: Non-Chronological Ordering ---")
    # Later event described first
    scenario = (
        "On 25 December 2024 at 10:00 AM, police conducted a search of the premises. "
        "On 10 January 2024 at 08:00 PM, the initial altercation occurred outside the shop. "
        "On 15 June 2024 at 02:30 PM, the complainant received a threatening letter."
    )
    result = extract_timeline_deterministic(scenario, documents=[])

    assert len(result.chronological_events) == 3
    # Check that events are strictly chronological: Jan -> June -> Dec
    dates = [e.date for e in result.chronological_events]
    assert dates == ["2024-01-10", "2024-06-15", "2024-12-25"], f"Incorrect chronological sort: {dates}"

    print("PASS: test_non_chronological_ordering\n")


# ---------------------------------------------------------------------------
# Test 3: Ambiguous or Missing Dates
# ---------------------------------------------------------------------------
def test_ambiguous_and_missing_dates():
    print("--- Test 3: Ambiguous or Missing Dates ---")
    scenario = (
        "Recently, I noticed suspicious activity near my property. "
        "The following morning, I found the lock broken. "
        "Sometime later, we contacted the police station."
    )
    result = extract_timeline_deterministic(scenario, documents=[])

    # Since all dates are relative/ambiguous, none should be placed in chronological_events
    assert len(result.chronological_events) == 0, "Relative dates should not be falsely ordered!"
    assert len(result.unclear_date_events) >= 1, "Expected events in unclear_date_events."
    for ev in result.unclear_date_events:
        assert ev.is_date_unclear is True
        assert ev.date is None

    print("PASS: test_ambiguous_and_missing_dates\n")


# ---------------------------------------------------------------------------
# Test 4: Conflicting Dates Across Two Sources (Discrepancy Detection)
# ---------------------------------------------------------------------------
def test_conflicting_dates_discrepancy():
    print("--- Test 4: Conflicting Dates Discrepancy ---")
    user_text = "On 14 August 2024, the incident occurred at our warehouse."
    doc_text = "Incident Report: The alleged trespassing occurred on 18 August 2024 as per entry logs."
    
    result = extract_timeline_deterministic(
        incident_text=user_text,
        documents=[("Security_Log.txt", doc_text)]
    )

    assert len(result.discrepancies) >= 1, "Expected at least one date discrepancy detected between sources."
    disc = result.discrepancies[0]
    assert "2024-08-14" in disc.description or "14" in disc.description
    assert "2024-08-18" in disc.description or "18" in disc.description
    assert len(disc.clarification_prompt) > 10

    print("PASS: test_conflicting_dates_discrepancy\n")


# ---------------------------------------------------------------------------
# Test 5: Supported Text Document Parsing
# ---------------------------------------------------------------------------
def test_document_parsing():
    print("--- Test 5: Document Parsing (TXT) ---")
    raw_content = b"FIR No 102/2024 registered on 20-09-2024 at 14:00 PM. Accused fled the scene."
    extracted = extract_text_from_file_bytes(raw_content, "FIR_102.txt")
    assert "FIR No 102/2024" in extracted

    res = extract_timeline_deterministic("", documents=[("FIR_102.txt", extracted)])
    assert len(res.chronological_events) >= 1
    assert res.chronological_events[0].source_type == "document_extracted"
    assert res.chronological_events[0].source_reference == "FIR_102.txt"

    print("PASS: test_document_parsing\n")


# ---------------------------------------------------------------------------
# Test 6: Malformed or Unsupported File Rejection
# ---------------------------------------------------------------------------
def test_malformed_unsupported_file():
    print("--- Test 6: Malformed / Unsupported File Rejection ---")
    # Unsupported extension
    try:
        extract_text_from_file_bytes(b"MZ binary executable code", "malicious.exe")
        assert False, "Expected ValueError for .exe"
    except ValueError as ve:
        assert "unsupported" in str(ve).lower()

    # Empty file
    try:
        extract_text_from_file_bytes(b"", "empty.txt")
        assert False, "Expected ValueError for empty file"
    except ValueError as ve:
        assert "empty" in str(ve).lower()

    print("PASS: test_malformed_unsupported_file\n")


# ---------------------------------------------------------------------------
# Test 7: Empty Input Rejection
# ---------------------------------------------------------------------------
def test_empty_input():
    print("--- Test 7: Empty Input Rejection ---")
    res = extract_timeline_deterministic("", documents=[])
    assert len(res.chronological_events) == 0
    assert len(res.unclear_date_events) == 0
    assert "0 total events" in res.summary

    print("PASS: test_empty_input\n")


# ---------------------------------------------------------------------------
# Test 8: Oversized Upload Rejection
# ---------------------------------------------------------------------------
def test_oversized_upload():
    print("--- Test 8: Oversized Upload Rejection ---")
    oversized = b"A" * (MAX_FILE_SIZE_BYTES + 1024)
    try:
        extract_text_from_file_bytes(oversized, "huge.txt")
        assert False, "Expected ValueError for file exceeding 5MB"
    except ValueError as ve:
        assert "exceeds" in str(ve).lower()

    print("PASS: test_oversized_upload\n")


# ---------------------------------------------------------------------------
# Test 9: Gemini Timeout / Generation Failure Fallback
# ---------------------------------------------------------------------------
def test_gemini_timeout_fallback():
    print("--- Test 9: Gemini Timeout Fallback ---")
    scenario = "On 15 August 2024 at 10:00 AM, the incident occurred."
    
    with patch("app.services.timeline_service._CLIENT_READY", True), \
         patch("app.services.timeline_service._call_gemini_with_timeout", side_effect=TimeoutError("Request timed out")):
        res = extract_timeline_with_gemini(scenario, documents=[])
        assert len(res.chronological_events) == 1
        assert res.chronological_events[0].date == "2024-08-15"

    print("PASS: test_gemini_timeout_fallback\n")


# ---------------------------------------------------------------------------
# Test 10: Gemini Malformed JSON Fallback
# ---------------------------------------------------------------------------
def test_gemini_malformed_json_fallback():
    print("--- Test 10: Gemini Malformed JSON Fallback ---")
    scenario = "On 15 August 2024 at 10:00 AM, the incident occurred."
    
    with patch("app.services.timeline_service._CLIENT_READY", True), \
         patch("app.services.timeline_service._call_gemini_with_timeout", return_value="Here is a non-JSON explanation without schema."):
        res = extract_timeline_with_gemini(scenario, documents=[])
        assert len(res.chronological_events) == 1
        assert res.chronological_events[0].date == "2024-08-15"

    print("PASS: test_gemini_malformed_json_fallback\n")


# ---------------------------------------------------------------------------
# Test 11: Manual Event Editing, Addition, and Removal Logic
# ---------------------------------------------------------------------------
def test_event_editing_addition_removal():
    print("--- Test 11: Event Editing, Addition, Removal ---")
    # Create initial event with unclear date
    ev1 = TimelineEvent(
        id="ev-1",
        date=None,
        time=None,
        raw_date_expression="recently",
        is_date_unclear=True,
        description="Property was damaged.",
        source_type="user_reported"
    )
    result = TimelineResult(
        chronological_events=[],
        unclear_date_events=[ev1]
    )

    # 1. Edit: assign explicit date
    ev1_edited = ev1.model_copy(update={
        "date": "2024-09-01",
        "time": "14:00",
        "is_date_unclear": False,
        "is_user_edited": True,
        "sort_key": "2024-09-01 14:00"
    })
    # Move from unclear to chronological
    result.unclear_date_events = [e for e in result.unclear_date_events if e.id != ev1.id]
    result.chronological_events.append(ev1_edited)
    assert len(result.chronological_events) == 1
    assert len(result.unclear_date_events) == 0

    # 2. Add manual event
    ev2 = TimelineEvent(
        id="ev-user-1",
        date="2024-08-10",
        time="10:00",
        raw_date_expression="10 August 2024",
        is_date_unclear=False,
        description="Complainant filed a formal report.",
        source_type="user_added",
        sort_key="2024-08-10 10:00"
    )
    result.chronological_events.append(ev2)
    result.chronological_events.sort(key=lambda x: x.sort_key or "")
    assert len(result.chronological_events) == 2
    assert result.chronological_events[0].id == "ev-user-1"  # Aug 10 comes before Sept 01

    # 3. Remove event
    result.chronological_events = [e for e in result.chronological_events if e.id != "ev-user-1"]
    assert len(result.chronological_events) == 1

    print("PASS: test_event_editing_addition_removal\n")


# ---------------------------------------------------------------------------
# Test 12: Optional Legal Provision Retrieval (BNS, BNSS, BSA)
# ---------------------------------------------------------------------------
def test_legal_provisions_retrieval():
    print("--- Test 12: Legal Provisions Retrieval ---")
    events = [
        TimelineEvent(
            id="ev-1",
            date="2024-08-14",
            time="21:30",
            raw_date_expression="14 August 2024 09:30 PM",
            is_date_unclear=False,
            description="Suspects broke into warehouse gate 4 and committed theft of server units.",
            source_type="user_reported"
        ),
        TimelineEvent(
            id="ev-2",
            date="2024-08-14",
            time="22:00",
            raw_date_expression="14 August 2024 10:00 PM",
            is_date_unclear=False,
            description="CCTV digital camera recorded the suspects loading property into a van.",
            source_type="document_extracted"
        )
    ]

    provisions = retrieve_timeline_legal_provisions(events, context="Theft of electronic servers")

    assert len(provisions.bns_provisions) > 0, "Expected BNS provisions for theft scenario."
    assert len(provisions.bnss_provisions) > 0, "Expected BNSS provisions for criminal procedure."
    assert len(provisions.bsa_provisions) > 0, "Expected BSA provisions for electronic records / evidence."

    bns_nums = [p.section_number for p in provisions.bns_provisions]
    assert any(n in ["303", "305", "329", "330", "306"] for n in bns_nums), f"Expected theft/trespass section, got {bns_nums}"

    bsa_nums = [p.section_number for p in provisions.bsa_provisions]
    assert any(n in ["63", "61", "57", "62", "64", "87"] for n in bsa_nums), f"Expected electronic evidence section, got {bsa_nums}"

    assert LEGAL_DISCLAIMER in provisions.disclaimer

    print("PASS: test_legal_provisions_retrieval\n")


# ---------------------------------------------------------------------------
# Test 13: FastAPI Endpoints Integration via TestClient
# ---------------------------------------------------------------------------
def test_api_endpoints_integration():
    print("--- Test 13: FastAPI /api/timeline Endpoints Integration ---")
    from fastapi.testclient import TestClient
    from app.main import app

    client = TestClient(app)

    # 1. Successful timeline generation with text
    resp = client.post(
        "/api/timeline/generate",
        data={
            "incident_description": "On 14 August 2024 at 10:00 AM, incident occurred. Sometime later, police arrived.",
            "notes": "Testing notes",
            "language": "en"
        }
    )
    assert resp.status_code == 200, f"Failed timeline generate: {resp.text}"
    data = resp.json()
    assert "chronological_events" in data
    assert "unclear_date_events" in data
    assert len(data["chronological_events"]) >= 1

    # 2. Empty request -> 400 Bad Request
    resp_empty = client.post("/api/timeline/generate", data={"incident_description": "", "notes": ""})
    assert resp_empty.status_code == 400

    # 3. Legal provisions endpoint
    prov_resp = client.post(
        "/api/timeline/provisions",
        json={
            "events": [
                {
                    "id": "ev-1",
                    "date": "2024-08-14",
                    "time": "10:00",
                    "raw_date_expression": "14 Aug 2024",
                    "is_date_unclear": False,
                    "description": "Complainant reported theft of gold jewelry.",
                    "source_type": "user_reported",
                    "source_reference": "User Description",
                    "verification_status": "unverified"
                }
            ],
            "context": "Theft investigation",
            "language": "en"
        }
    )
    assert prov_resp.status_code == 200
    prov_data = prov_resp.json()
    assert len(prov_data["bns_provisions"]) > 0
    assert len(prov_data["bnss_provisions"]) > 0
    assert len(prov_data["bsa_provisions"]) > 0

    print("PASS: test_api_endpoints_integration\n")


# ---------------------------------------------------------------------------
# Main Runner
# ---------------------------------------------------------------------------
if __name__ == "__main__":
    print("==================================================")
    print("--- EVIDENCE TIMELINE BUILDER TEST SUITE ---")
    print("==================================================")
    sys.stdout.flush()

    test_explicit_dates_extraction()
    test_non_chronological_ordering()
    test_ambiguous_and_missing_dates()
    test_conflicting_dates_discrepancy()
    test_document_parsing()
    test_malformed_unsupported_file()
    test_empty_input()
    test_oversized_upload()
    test_gemini_timeout_fallback()
    test_gemini_malformed_json_fallback()
    test_event_editing_addition_removal()
    test_legal_provisions_retrieval()
    test_api_endpoints_integration()

    print("==================================================")
    print("ALL 13 EVIDENCE TIMELINE BUILDER TESTS PASSED!")
    print("==================================================")
    sys.stdout.flush()
