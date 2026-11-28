import sys
import unittest
from pathlib import Path

# Add backend directory to sys.path
backend_dir = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(backend_dir))

from app.services.bsa_retriever import retrieve_bsa


class TestBSARetriever(unittest.TestCase):
    """
    Retrieval evaluation suite for Bharatiya Sakshya Adhiniyam, 2023 (BSA).
    Evaluates Hit@1, Hit@3, Hit@5 for standard evidence provisions.
    """

    BENCHMARK_CASES = [
        {
            "query": "Admissibility of electronic records and digital certificates",
            "expected_sections": ["63", "61", "62"],
            "description": "Electronic records admissibility under BSA"
        },
        {
            "query": "Is confession made to police officer admissible in evidence?",
            "expected_sections": ["23", "22", "24"],
            "description": "Confession to police officer"
        },
        {
            "query": "Statement made by a dying person or person who is dead",
            "expected_sections": ["26"],
            "description": "Dying declaration"
        },
        {
            "query": "When are opinions of experts relevant in court?",
            "expected_sections": ["39", "40"],
            "description": "Expert opinion"
        },
        {
            "query": "On whom does the general burden of proof lie in a case?",
            "expected_sections": ["104", "105", "106"],
            "description": "Burden of proof"
        },
        {
            "query": "Testimony of an accomplice against accused",
            "expected_sections": ["137", "138"],
            "description": "Accomplice evidence"
        },
        {
            "query": "What constitutes primary evidence of a document?",
            "expected_sections": ["57", "56", "59"],
            "description": "Primary evidence"
        },
        {
            "query": "When can secondary evidence be given for documents?",
            "expected_sections": ["58", "60"],
            "description": "Secondary evidence"
        },
        {
            "query": "Who is competent to testify as a witness in court?",
            "expected_sections": ["123", "124", "125"],
            "description": "Witness competency"
        },
        {
            "query": "Rules regarding leading questions during examination",
            "expected_sections": ["145", "146", "147"],
            "description": "Leading questions"
        },
        {
            "query": "Witness refreshing memory from writing",
            "expected_sections": ["163", "164"],
            "description": "Refreshing memory"
        },
        {
            "query": "Motive preparation and previous or subsequent conduct",
            "expected_sections": ["6", "5", "7"],
            "description": "Motive and conduct"
        }
    ]

    def test_bsa_retrieval_benchmark(self):
        hit_1 = 0
        hit_3 = 0
        hit_5 = 0
        total = len(self.BENCHMARK_CASES)

        print("\n==================================================")
        print("--- BSA RETRIEVAL BENCHMARK EVALUATION ---")
        print("==================================================")

        for case in self.BENCHMARK_CASES:
            query = case["query"]
            expected = case["expected_sections"]
            desc = case["description"]

            results = retrieve_bsa(query, top_k=5)
            retrieved_nums = [r["section_number"] for r in results]

            h1 = any(e in retrieved_nums[:1] for e in expected)
            h3 = any(e in retrieved_nums[:3] for e in expected)
            h5 = any(e in retrieved_nums[:5] for e in expected)

            if h1:
                hit_1 += 1
            if h3:
                hit_3 += 1
            if h5:
                hit_5 += 1

            status = "HIT@1" if h1 else ("HIT@3" if h3 else ("HIT@5" if h5 else "MISS"))
            print(f"[{status}] Query: '{query}'")
            print(f"       Expected: {expected} | Retrieved: {retrieved_nums[:3]}")

        print("\n--------------------------------------------------")
        print(f"Hit@1: {hit_1}/{total} ({hit_1/total*100:.1f}%)")
        print(f"Hit@3: {hit_3}/{total} ({hit_3/total*100:.1f}%)")
        print(f"Hit@5: {hit_5}/{total} ({hit_5/total*100:.1f}%)")
        print("==================================================\n")

        self.assertGreaterEqual(hit_1, total - 1, f"Expected high Hit@1, got {hit_1}/{total}")
        self.assertEqual(hit_5, total, f"Expected 100% Hit@5, got {hit_5}/{total}")


if __name__ == "__main__":
    unittest.main()
