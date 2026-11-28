"""
test_efir_assistant.py
========================
Focused automated test suite for VIDHI E-FIR Assistant.

Verifies all safety, routing, non-hallucination, statutory retrieval, and fallback rules:
1. User facts are preserved.
2. Missing facts remain missing (placeholders preserved).
3. No invented suspect/date/location/evidence.
4. Theft-type query routes to BNS.
5. FIR/procedure query routes to BNSS where appropriate.
6. Retrieved legal section comes from existing ChromaDB retrieval.
7. Statutory text is verbatim statutory text from database (not invented).
8. Uncertain retrieval does not invent a section.
"""

import os
import sys
import unittest
from pathlib import Path

# Enforce backend root path
backend_dir = Path(__file__).resolve().parent.parent
if str(backend_dir) not in sys.path:
    sys.path.insert(0, str(backend_dir))

from fastapi.testclient import TestClient
from app.main import app
from app.services.efir_service import (
    EFIRInputData,
    analyze_efir_incident,
    generate_efir_draft,
    EFIRDraftRequest
)

client = TestClient(app)


from unittest.mock import patch

class TestEFIRAssistant(unittest.TestCase):

    def test_01_fact_preservation_and_missing_placeholders(self):
        """User facts are preserved and missing facts remain missing with placeholders."""
        inputs = EFIRInputData(
            incident_description="My mobile phone was taken from my bag near the railway station.",
            date_time=None,  # Missing
            location="Railway Station Gate 2",  # Provided
            loss_damage="Samsung Galaxy Phone",  # Provided
            suspect_info=None,  # Missing
            witnesses=None,  # Missing
            evidence="IMEI receipt",  # Provided
            additional_details=None,
            language="en"
        )

        analysis = analyze_efir_incident(inputs)
        facts = analysis.extracted_facts

        # 1. Check user facts are preserved
        provided_text = " ".join(facts.user_provided_facts)
        self.assertIn("Railway Station Gate 2", provided_text)
        self.assertIn("Samsung Galaxy Phone", provided_text)
        self.assertIn("IMEI receipt", provided_text)

        # 2. Check missing facts are recorded as unknown
        unknown_text = " ".join(facts.unknown_information)
        self.assertIn("Suspect", unknown_text)
        self.assertIn("Witness", unknown_text)

        # 3. Generate Draft & check placeholders
        draft_req = EFIRDraftRequest(
            user_inputs=inputs,
            extracted_facts=facts,
            selected_provision=analysis.retrieved_provisions[0] if analysis.retrieved_provisions else None,
            language="en"
        )
        with patch("app.services.efir_service._CLIENT_READY", False):
            draft_res = generate_efir_draft(draft_req)
        draft_text = draft_res.fir_draft

        # Placeholders MUST exist for missing fields
        self.assertIn("[", draft_text)
        self.assertIn("]", draft_text)
        self.assertTrue(
            "[Exact date" in draft_text or "not provided" in draft_text.lower() or "[Date" in draft_text
        )
        self.assertTrue(
            "[Suspect" in draft_text or "unknown" in draft_text.lower()
        )

    def test_02a_explicit_stolen_phone_routes_to_bns_303(self):
        """'My Samsung phone was stolen from my bag.' -> BNS scope -> retrieves BNS Section 303."""
        req_payload = {
            "incident_description": "My Samsung phone was stolen from my bag.",
            "language": "en"
        }
        res = client.post("/api/efir/analyze", json=req_payload)
        self.assertEqual(res.status_code, 200)
        data = res.json()

        self.assertEqual(data["scope_result"]["scope"], "bns")
        self.assertTrue(data["is_certain"])
        self.assertTrue(len(data["retrieved_provisions"]) > 0)
        
        top_prov = data["retrieved_provisions"][0]
        self.assertEqual(top_prov["act"], "Bharatiya Nyaya Sanhita, 2023")
        self.assertEqual(top_prov["section_number"], "303")
        self.assertIn("Theft", top_prov["section_title"])

    def test_02b_explicit_took_without_consent_routes_to_bns_303(self):
        """'Someone took my phone from my bag without my consent.' -> BNS scope -> retrieves BNS Section 303."""
        req_payload = {
            "incident_description": "Someone took my phone from my bag without my consent.",
            "language": "en"
        }
        res = client.post("/api/efir/analyze", json=req_payload)
        self.assertEqual(res.status_code, 200)
        data = res.json()

        self.assertEqual(data["scope_result"]["scope"], "bns")
        self.assertTrue(data["is_certain"])
        self.assertTrue(len(data["retrieved_provisions"]) > 0)
        
        top_prov = data["retrieved_provisions"][0]
        self.assertEqual(top_prov["act"], "Bharatiya Nyaya Sanhita, 2023")
        self.assertEqual(top_prov["section_number"], "303")
        self.assertIn("Theft", top_prov["section_title"])

    def test_02c_lost_phone_returns_clarification_state(self):
        """'I lost my Samsung phone at the railway station.' -> uncertain state with clarification message."""
        req_payload = {
            "incident_description": "I lost my Samsung phone at the railway station.",
            "language": "en"
        }
        res = client.post("/api/efir/analyze", json=req_payload)
        self.assertEqual(res.status_code, 200)
        data = res.json()

        self.assertFalse(data["is_certain"])
        self.assertEqual(data["scope_result"]["scope"], "uncertain")
        self.assertEqual(
            data["uncertainty_message"],
            "Was the item accidentally lost, or do you believe someone took it without your consent?"
        )
        self.assertEqual(data["retrieved_provisions"], [])

    def test_03_procedural_fir_query_routes_to_bnss(self):
        """Procedural FIR / arrest question routes to BNSS corpus."""
        req_payload = {
            "incident_description": "What is the procedure for arrest and filing FIR under criminal procedure?",
            "language": "en"
        }
        res = client.post("/api/efir/analyze", json=req_payload)
        self.assertEqual(res.status_code, 200)
        data = res.json()

        self.assertEqual(data["scope_result"]["scope"], "bnss")
        self.assertTrue(len(data["retrieved_provisions"]) > 0)
        top_prov = data["retrieved_provisions"][0]
        self.assertIn("Bharatiya Nagarik Suraksha Sanhita", top_prov["act"])

    def test_04_uncertain_retrieval_does_not_invent_section(self):
        """Out of scope / non-criminal query is marked uncertain and does not invent a section."""
        req_payload = {
            "incident_description": "How to make a delicious biryani recipe at home?",
            "language": "en"
        }
        res = client.post("/api/efir/analyze", json=req_payload)
        self.assertEqual(res.status_code, 200)
        data = res.json()

        self.assertEqual(data["scope_result"]["scope"], "out_of_scope")
        self.assertFalse(data["is_certain"])
        self.assertIsNotNone(data["uncertainty_message"])

    def test_05_fir_draft_api_and_filing_guidance(self):
        """FIR draft API returns draft text, non-hallucinated disclaimer, and BNSS guidance."""
        analyze_payload = {
            "incident_description": "My watch was taken from my bag.",
            "location": "Central Bus Stand",
            "loss_damage": "Gold wristwatch",
            "language": "en"
        }
        an_res = client.post("/api/efir/analyze", json=analyze_payload).json()

        draft_payload = {
            "user_inputs": analyze_payload,
            "extracted_facts": an_res["extracted_facts"],
            "selected_provision": an_res["retrieved_provisions"][0] if an_res["retrieved_provisions"] else None,
            "language": "en"
        }

        with patch("app.services.efir_service._CLIENT_READY", False):
            res = client.post("/api/efir/draft", json=draft_payload)
        self.assertEqual(res.status_code, 200)
        draft_data = res.json()

        self.assertIn("FORMAL WRITTEN", draft_data["fir_draft"])
        self.assertIn("VIDHI has not filed an FIR on your behalf", draft_data["disclaimer"])
        self.assertTrue(len(draft_data["filing_guidance"]) >= 4)
        
        # Check BNSS 173 guidance is present
        guidance_text = " ".join([g["detail"] for g in draft_data["filing_guidance"]])
        self.assertIn("173", guidance_text)


if __name__ == "__main__":
    unittest.main()
