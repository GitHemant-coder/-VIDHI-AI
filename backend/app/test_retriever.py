import sys
from pathlib import Path

# Add backend directory to sys.path for direct execution
current_dir = Path(__file__).resolve().parent
backend_dir = current_dir.parent
sys.path.insert(0, str(backend_dir))

# Ensure UTF-8 output encoding for Windows terminal printing
if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")

from app.services.retriever import search_legal_sections


def test_retriever():
    """
    Test script for verifying semantic search retrieval across BNS sections.
    """
    test_queries = [
        "What is the punishment for murder?",
        "What is theft under Indian criminal law?",
        "हत्या के लिए क्या सजा है?"
    ]

    print("==================================================")
    print("--- BNS SEMANTIC SEARCH RETRIEVAL TEST ---")
    print("==================================================\n")

    for q_idx, query in enumerate(test_queries, 1):
        print(f"Query {q_idx}: \"{query}\"\n")
        results = search_legal_sections(query, top_k=5)

        for r_idx, res in enumerate(results, 1):
            sn = res["section_number"]
            st = res["section_title"]
            chap = f"{res['chapter_number']} ({res['chapter_title']})"
            dist = round(res["distance"], 6)

            print(f"Result {r_idx}:")
            print(f"  Section : {sn}")
            print(f"  Title   : {st}")
            print(f"  Chapter : {chap}")
            print(f"  Distance: {dist}")
            print()

        print("-" * 50)

    # Verification assertions
    # Requirement 10: Specifically check whether murder-related queries retrieve relevant murder/punishment provisions (Section 101/103)
    q1_results = search_legal_sections(test_queries[0], top_k=5)
    q1_sec_nums = [r["section_number"] for r in q1_results]
    print(f"Query 1 Top Section Numbers: {q1_sec_nums}")
    assert any(sec in q1_sec_nums for sec in ["101", "103"]), "Query 1 failed to retrieve Section 101 or 103!"

    # Query 2 (Theft query) retrieves theft/property offence provisions (e.g. 303, 306, 134, 111, 112)
    q2_results = search_legal_sections(test_queries[1], top_k=5)
    q2_sec_nums = [r["section_number"] for r in q2_results]
    print(f"Query 2 Top Section Numbers: {q2_sec_nums}")
    assert any(sec in q2_sec_nums for sec in ["303", "304", "305", "306", "134"]), "Query 2 failed to retrieve Theft provisions!"

    # Query 3 (Hindi murder query) should retrieve Section 101 or 103
    q3_results = search_legal_sections(test_queries[2], top_k=5)
    q3_sec_nums = [r["section_number"] for r in q3_results]
    print(f"Query 3 Top Section Numbers: {q3_sec_nums}")
    assert any(sec in q3_sec_nums for sec in ["101", "103", "104"]), "Query 3 failed to retrieve murder provisions!"

    print("\nSEMANTIC SEARCH TEST COMPLETE\n")


if __name__ == "__main__":
    test_retriever()
