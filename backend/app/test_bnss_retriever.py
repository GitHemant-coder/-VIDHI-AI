import os
import sys
import io
from pathlib import Path

backend_dir = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(backend_dir))

sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')
import logging
from colorama import init, Fore

from app.services.bnss_retriever import retrieve_bnss
from app.services.vector_store import get_collection_count, get_legal_sections_collection

init(autoreset=True)
logging.basicConfig(level=logging.ERROR)

def test_bnss_retrieval():
    print(Fore.CYAN + "="*50)
    print(Fore.CYAN + "--- BNSS RETRIEVAL TESTS ---")
    print(Fore.CYAN + "="*50)

    # 1. Check data integrity
    bns_count = get_collection_count(collection_name="legal_sections")
    bnss_collection = get_legal_sections_collection(collection_name="legal_sections_bnss")
    bnss_count = bnss_collection.count()
    
    print(f"BNS ChromaDB count: {bns_count} (Expected: 358)")
    print(f"BNSS ChromaDB count: {bnss_count} (Expected: 531)")
    print(Fore.CYAN + "-"*50)

    project_root = Path(__file__).resolve().parent.parent.parent
    gold_path = project_root / "data" / "eval" / "bnss_retrieval_gold.json"
    
    with open(gold_path, "r", encoding="utf-8") as f:
        gold = json.load(f)

    hit1 = hit3 = hit5 = 0
    failures = []

    for case in gold:
        query = case["query"]
        expected = str(case["expected_section"])
        results = retrieve_bnss(query, top_k=5)
        ranks = [str(r["section_number"]) for r in results]
        rank = ranks.index(expected) + 1 if expected in ranks else None

        print(Fore.YELLOW + f"ID       : {case['id']}")
        print(Fore.YELLOW + f"Language : {case['language']}")
        print(Fore.YELLOW + f"Query    : {query}")
        print(Fore.YELLOW + f"Expected : BNSS Section {expected}")
        
        for i, res in enumerate(results, 1):
            marker = "  <-- expected" if str(res["section_number"]) == expected else ""
            print(Fore.GREEN + f"  Rank {i}: Section {res['section_number']} | {res['section_title']} | dist={res.get('final_dist', res.get('distance', 0.0)):.4f}{marker}")
            
        print(f"Hit@1={rank == 1}  Hit@3={rank is not None and rank <= 3}  Hit@5={rank is not None and rank <= 5}  Rank={rank}")
        print(Fore.CYAN + "-"*50)

        if rank == 1:
            hit1 += 1
        if rank is not None and rank <= 3:
            hit3 += 1
        if rank is not None and rank <= 5:
            hit5 += 1
        if rank != 1:
            failures.append(f"{case['id']}: expected {expected} at rank 1, got {ranks}")

    total = len(gold)
    print("\n" + Fore.CYAN + "="*50)
    print(Fore.CYAN + "--- BNSS EVALUATION SUMMARY ---")
    print(Fore.CYAN + "="*50)
    print(f"Queries : {total}")
    print(f"Hit@1   : {hit1}/{total}")
    print(f"Hit@3   : {hit3}/{total}")
    print(f"Hit@5   : {hit5}/{total}")
    print(Fore.CYAN + "="*50 + "\n")

    assert not failures, "BNSS retrieval quality failures:\n" + "\n".join(failures)
    print(Fore.GREEN + "ALL BNSS GOLD QUERIES PASSED: expected section at Rank 1.\n")


if __name__ == "__main__":
    from pathlib import Path
    import json
    test_bnss_retrieval()
