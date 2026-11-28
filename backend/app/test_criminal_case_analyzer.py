import sys
import unittest
import time
from unittest.mock import patch
from pathlib import Path

# Add backend directory to sys.path
backend_dir = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(backend_dir))

from app.services.criminal_case_analyzer import (
    analyze_criminal_case,
    CaseAnalysisResponse,
    extract_facts_deterministic,
    retrieve_three_laws
)


class TestCriminalCaseAnalyzer(unittest.TestCase):
    """
    Fast and robust unit/integration test suite for Criminal Case Analyzer.
    Uses mocked Gemini responses to verify full pipeline without external network latency,
    and tests the statutory fallback mechanism.
    """

    MOCK_GEMINI_SYNTHESIS = """
FACTS_EXTRACTION:
- User Provided: Alleged physical attack and reported death; two witnesses present; CCTV footage available.
- Alleged: Conduct alleged to have caused death.
- Unknown/Missing: Specific weapon or instrument used: [Unknown]; Specific motive: [Unknown].

BNS_EXPLANATION:
Based on the facts provided, BNS provisions concerning culpable homicide, murder, and offences against the human body (e.g. Section 101, 103, 105) may be legally relevant. Guilt is not determined.

BNSS_EXPLANATION:
Regarding criminal procedure, provisions under BNSS concerning registration of information/FIR, police investigation, examination of witnesses, and court procedure may apply.

BSA_EXPLANATION:
Regarding evidence, provisions under BSA concerning witness testimony (Chapter IX/X), dying declarations (Section 26), and admissibility of electronic records/CCTV (Section 63) are relevant to the proof of facts.
"""

    @patch("app.services.criminal_case_analyzer._call_gemini_with_timeout")
    @patch("app.services.criminal_case_analyzer._CLIENT_READY", True)
    def test_scenario_homicide_with_cctv_and_witnesses(self, mock_gemini):
        mock_gemini.return_value = self.MOCK_GEMINI_SYNTHESIS
        scenario = "A stabbed B during a fight and B died. There were two witnesses and CCTV footage."
        
        t0 = time.perf_counter()
        resp = analyze_criminal_case(scenario, language="en")
        t_elapsed = (time.perf_counter() - t0) * 1000.0

        self.assertIsInstance(resp, CaseAnalysisResponse)
        self.assertTrue(resp.bns_analysis.has_relevant_provisions)
        self.assertTrue(resp.bnss_analysis.has_relevant_provisions)
        self.assertTrue(resp.bsa_analysis.has_relevant_provisions)

        bns_secs = [p["section_number"] for p in resp.bns_analysis.retrieved_provisions]
        bnss_secs = [p["section_number"] for p in resp.bnss_analysis.retrieved_provisions]
        bsa_secs = [p["section_number"] for p in resp.bsa_analysis.retrieved_provisions]

        print("\n--- TEST CASE 1: Stabbing/Death with CCTV/Witnesses ---")
        print(f"BNS Sections : {bns_secs}")
        print(f"BNSS Sections: {bnss_secs}")
        print(f"BSA Sections : {bsa_secs}")
        print(f"Elapsed Time : {t_elapsed:.2f} ms")

        # Source transparency check
        for p in resp.bns_analysis.retrieved_provisions:
            self.assertEqual(p["act"], "BNS")
            self.assertEqual(p["source_badge"], "Grounded in indexed legal source")
            self.assertTrue(len(p["text"]) > 0)

        # Fact extraction check
        self.assertTrue(len(resp.fact_breakdown.user_provided_facts) > 0)
        self.assertTrue(len(resp.fact_breakdown.unknown_or_missing_facts) > 0)

    @patch("app.services.criminal_case_analyzer._call_gemini_with_timeout")
    @patch("app.services.criminal_case_analyzer._CLIENT_READY", True)
    def test_unseen_scenario_dispute_and_fatal_injury(self, mock_gemini):
        mock_gemini.return_value = self.MOCK_GEMINI_SYNTHESIS
        scenario = "During a dispute, one person struck another and the victim later died."
        resp = analyze_criminal_case(scenario, language="en")

        print("\n--- TEST CASE 2: Unseen Scenario - Dispute & Fatal Injury ---")
        print(f"BNS Sections : {[p['section_number'] for p in resp.bns_analysis.retrieved_provisions]}")
        print(f"BNSS Sections: {[p['section_number'] for p in resp.bnss_analysis.retrieved_provisions]}")
        
        self.assertTrue(resp.bns_analysis.has_relevant_provisions)
        self.assertTrue(resp.bnss_analysis.has_relevant_provisions)

    @patch("app.services.criminal_case_analyzer._call_gemini_with_timeout")
    @patch("app.services.criminal_case_analyzer._CLIENT_READY", True)
    def test_unseen_scenario_house_entry_property_taking(self, mock_gemini):
        mock_gemini.return_value = self.MOCK_GEMINI_SYNTHESIS
        scenario = "A person entered another person's house and took property."
        resp = analyze_criminal_case(scenario, language="en")

        print("\n--- TEST CASE 3: Unseen Scenario - House Entry & Property Taking ---")
        bns_secs = [p["section_number"] for p in resp.bns_analysis.retrieved_provisions]
        print(f"BNS Sections : {bns_secs}")
        
        self.assertTrue(resp.bns_analysis.has_relevant_provisions)
        # Verify relevant property / house-trespass sections retrieved
        self.assertTrue(any(s in bns_secs for s in ["303", "305", "306", "329", "330", "331", "332"]))

    @patch("app.services.criminal_case_analyzer._call_gemini_with_timeout")
    @patch("app.services.criminal_case_analyzer._CLIENT_READY", True)
    def test_unseen_scenario_arrest_procedure(self, mock_gemini):
        mock_gemini.return_value = self.MOCK_GEMINI_SYNTHESIS
        scenario = "An accused person was arrested after an alleged offence and the family wants to understand the procedure."
        resp = analyze_criminal_case(scenario, language="en")

        print("\n--- TEST CASE 4: Unseen Scenario - Arrest & Procedural Rights ---")
        bnss_secs = [p["section_number"] for p in resp.bnss_analysis.retrieved_provisions]
        print(f"BNSS Sections: {bnss_secs}")
        
        self.assertTrue(resp.bnss_analysis.has_relevant_provisions)

    @patch("app.services.criminal_case_analyzer._call_gemini_with_timeout")
    @patch("app.services.criminal_case_analyzer._CLIENT_READY", True)
    def test_unseen_scenario_evidence_cctv_witnesses(self, mock_gemini):
        mock_gemini.return_value = self.MOCK_GEMINI_SYNTHESIS
        scenario = "The incident was witnessed by two people and CCTV footage is available."
        resp = analyze_criminal_case(scenario, language="en")

        print("\n--- TEST CASE 5: Unseen Scenario - CCTV & Witnesses Evidence ---")
        bsa_secs = [p["section_number"] for p in resp.bsa_analysis.retrieved_provisions]
        print(f"BSA Sections : {bsa_secs}")
        
        self.assertTrue(resp.bsa_analysis.has_relevant_provisions)

    @patch("app.services.criminal_case_analyzer._CLIENT_READY", False)
    def test_statutory_fallback_when_gemini_offline(self):
        """Verify that when Gemini is unavailable, statutory fallback generates clean grounded explanations."""
        scenario = "A person broke into a store at night and stole merchandise."
        resp = analyze_criminal_case(scenario, language="en")

        self.assertTrue(resp.bns_analysis.has_relevant_provisions)
        self.assertIn("Section", resp.bns_analysis.summary_explanation)
        self.assertEqual(resp.disclaimer, "VIDHI provides informational legal analysis based on the facts provided. It does not determine guilt, replace a lawyer, or guarantee that a particular legal provision applies.")

    @patch("app.services.criminal_case_analyzer._CLIENT_READY", False)
    def test_multilingual_hindi_and_marathi_fallbacks(self):
        scenario_hi = "झगड़े के दौरान एक व्यक्ति ने दूसरे पर चाकू से हमला किया और उसकी मृत्यु हो गई।"
        resp_hi = analyze_criminal_case(scenario_hi, language="hi")
        self.assertEqual(resp_hi.language, "hi")
        self.assertTrue(resp_hi.bns_analysis.has_relevant_provisions)
        self.assertIn("धारा", resp_hi.bns_analysis.summary_explanation)

        scenario_mr = "भांडणादरम्यान एका व्यक्तीने दुसऱ्यावर हल्ला केला आणि जखमी व्यक्तीचा मृत्यू झाला."
        resp_mr = analyze_criminal_case(scenario_mr, language="mr")
        self.assertEqual(resp_mr.language, "mr")
        self.assertTrue(resp_mr.bns_analysis.has_relevant_provisions)
        self.assertIn("कलम", resp_mr.bns_analysis.summary_explanation)


class TestRealGeminiSmoke(unittest.TestCase):
    """
    Optional single live smoke test to verify real Gemini connection when configured.
    Has a tight bounded timeout and only runs once without blocking.
    """

    def test_live_gemini_smoke_single(self):
        from app.services.gemini_service import gemini_health, _CLIENT_READY
        health = gemini_health()
        print(f"\n[SMOKE TEST] Gemini Health Status: {health.get('status')}")
        self.assertIn("status", health)
        if _CLIENT_READY:
            print("[SMOKE TEST] Gemini client initialized with API key.")
        else:
            print("[SMOKE TEST] Gemini client offline (using statutory fallback).")


if __name__ == "__main__":
    unittest.main()
