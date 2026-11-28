"""
Unit and Integration Tests for Criminal Case Library & Non-Regression Verification.
"""

import sys
import unittest
from pathlib import Path

# Ensure backend root is in sys.path
backend_dir = Path(__file__).resolve().parent.parent
if str(backend_dir) not in sys.path:
    sys.path.insert(0, str(backend_dir))

from app.services.case_library_service import LocalCaseRepository, FutureExternalCaseSource, case_repository
from app.services.bns_explorer_service import get_bns_sections, get_bns_section_by_number
from app.services.bnss_explorer_service import get_bnss_sections, get_bnss_section_by_number

from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

class TestCaseLibrary(unittest.TestCase):

    def test_01_local_database_availability(self):
        """Verify local SQLite database initializes and provides seed records without external API."""
        repo = LocalCaseRepository()
        cases = repo.get_all()
        self.assertGreaterEqual(len(cases), 10, "Local database should contain at least 10 seed cases.")
        
        # Test FutureExternalCaseSource fallback
        ext_source = FutureExternalCaseSource(repo)
        self.assertFalse(ext_source.sync_external_cases(), "External sync should return False and fallback to local DB.")

    def test_02_list_cases_repository(self):
        """Test case_repository.get_all() returns array of cases."""
        data = case_repository.get_all()
        self.assertIsInstance(data, list)
        self.assertGreaterEqual(len(data), 10)
        
        # Check structure of first case
        case = data[0]
        self.assertIn("id", case)
        self.assertIn("case_name", case)
        self.assertIn("court", case)
        self.assertIn("year", case)
        self.assertIn("category", case)
        self.assertIn("facts_summary", case)
        self.assertIn("legal_issue", case)
        self.assertIn("decision_summary", case)
        self.assertIn("significance", case)
        self.assertIn("judgment_url", case)
        self.assertIn("has_pdf", case)
        self.assertIsInstance(case["relevant_bns_sections"], list)
        self.assertIsInstance(case["relevant_bnss_sections"], list)

    def test_03_get_case_by_id_valid(self):
        """Test case_repository.get_by_id for valid case ID."""
        case = case_repository.get_by_id("dk_basu_1997")
        self.assertIsNotNone(case)
        self.assertEqual(case["id"], "dk_basu_1997")
        self.assertEqual(case["case_name"], "D.K. Basu v. State of West Bengal")
        self.assertIn("35", case["relevant_bnss_sections"])
        self.assertIn("indiankanoon.org", case["judgment_url"])

    def test_04_get_case_by_id_invalid(self):
        """Test get_by_id for non-existent case ID returns None."""
        case = case_repository.get_by_id("non_existent_case_12345")
        self.assertIsNone(case)

    def test_05_category_filtering(self):
        """Test category filtering returns matching cases."""
        cases = case_repository.get_all(category="Arrest & Custody")
        self.assertGreaterEqual(len(cases), 2)
        for c in cases:
            self.assertEqual(c["category"], "Arrest & Custody")

    def test_06_search_cases(self):
        """Test search_cases with query 'guidelines'."""
        cases = case_repository.search("guidelines")
        self.assertGreaterEqual(len(cases), 1)
        names = [c["case_name"] for c in cases]
        self.assertTrue(any("Basu" in name or "Satender" in name or "Vishaka" in name for name in names))

    def test_07_get_categories(self):
        """Test get_categories returns distinct categories list."""
        categories = case_repository.get_categories()
        self.assertIsInstance(categories, list)
        self.assertIn("Arrest & Custody", categories)
        self.assertIn("Bail & Personal Liberty", categories)

    def test_08_non_regression_bns_bnss_explorers(self):
        """Verify BNS Explorer and BNSS Explorer data services remain intact."""
        # Test BNS sections count
        bns_sections = get_bns_sections()
        self.assertEqual(len(bns_sections), 358)

        # Test BNSS sections count
        bnss_sections = get_bnss_sections()
        self.assertEqual(len(bnss_sections), 531)

        # Test BNS section detail
        bns_sec = get_bns_section_by_number("103")
        self.assertIsNotNone(bns_sec)
        self.assertEqual(bns_sec["section_number"], "103")

        # Test BNSS section detail
        bnss_sec = get_bnss_section_by_number("36")
        self.assertIsNotNone(bnss_sec)
        self.assertEqual(bnss_sec["section_number"], "36")

    def test_09_case_pdf_endpoint_serving(self):
        """Verify GET /api/cases/{case_id}/pdf serves actual judgment PDF with application/pdf header."""
        res = client.get("/api/cases/mukesh_2017/pdf")
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.headers.get("content-type"), "application/pdf")
        self.assertTrue(len(res.content) > 1000)
        self.assertTrue(res.content.startswith(b"%PDF"))

    def test_10_case_without_pdf_returns_graceful_404(self):
        """Verify GET /api/cases/{case_id}/pdf returns 404 when no PDF is attached."""
        res = client.get("/api/cases/dk_basu_1997/pdf")
        self.assertEqual(res.status_code, 404)
        data = res.json()
        self.assertIn("No judgment PDF is attached", data["detail"])

    def test_11_nonexistent_case_pdf_returns_404(self):
        """Verify GET /api/cases/{case_id}/pdf returns 404 for unknown case ID."""
        res = client.get("/api/cases/unknown_case_9999/pdf")
        self.assertEqual(res.status_code, 404)
        data = res.json()
        self.assertIn("not found in Case Library", data["detail"])

    def test_12_all_attached_pdfs_verified_and_readable(self):
        """Verify all cases marked with has_pdf=True have readable files in legal_documents/."""
        all_cases = case_repository.get_all()
        cases_with_pdf = [c for c in all_cases if c.get("has_pdf")]
        self.assertGreaterEqual(len(cases_with_pdf), 7)
        for c in cases_with_pdf:
            res = client.get(f"/api/cases/{c['id']}/pdf")
            self.assertEqual(res.status_code, 200, f"Failed to serve PDF for case {c['id']}")
            self.assertEqual(res.headers.get("content-type"), "application/pdf")
            self.assertTrue(res.content.startswith(b"%PDF"))

    def test_13_harish_rana_specific_verification(self):
        """Verify Harish Rana 2026 case has PDF available and handles unindexed Kanoon link gracefully."""
        case = case_repository.get_by_id("harish_rana_2026")
        self.assertIsNotNone(case)
        self.assertTrue(case["has_pdf"])
        self.assertEqual(case["pdf_filename"], "Harish_Rana_vs_Union_Of_India_on_11_March_2026.PDF")
        
        # Test PDF serving
        pdf_res = client.get("/api/cases/harish_rana_2026/pdf")
        self.assertEqual(pdf_res.status_code, 200)
        self.assertEqual(pdf_res.headers.get("content-type"), "application/pdf")
        self.assertTrue(pdf_res.content.startswith(b"%PDF"))


if __name__ == "__main__":
    unittest.main()

