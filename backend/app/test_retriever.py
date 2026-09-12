import json
import sys
from pathlib import Path

current_dir = Path(__file__).resolve().parent
backend_dir = current_dir.parent
project_root = backend_dir.parent
sys.path.insert(0, str(backend_dir))

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")

from app.services.retriever import search_legal_sections

GOLD_PATH = project_root / "data" / "eval" / "bns_retrieval_gold.json"


def evaluate_retriever(gold_path: Path = GOLD_PATH, top_k: int = 5):
    """
    Strict BNS retrieval evaluation: expected section must be Rank 1.
    Also reports Hit@3 and Hit@5 for each gold query.
    """
    with open(gold_path, "r", encoding="utf-8") as f:
        gold = json.load(f)

    print("==================================================")
    print("--- BNS RETRIEVAL QUALITY EVALUATION ---")
    print("==================================================\n")

    hit1 = hit3 = hit5 = 0
    failures = []

    for case in gold:
        query = case["query"]
        expected = str(case["expected_section"])
        results = search_legal_sections(query, top_k=top_k)
        ranks = [str(r["section_number"]) for r in results]
        rank = ranks.index(expected) + 1 if expected in ranks else None

        print(f"ID       : {case['id']}")
        print(f"Language : {case['language']}")
        print(f"Query    : {query}")
        print(f"Expected : BNS Section {expected}")
        for i, res in enumerate(results, 1):
            marker = "  <-- expected" if str(res["section_number"]) == expected else ""
            print(
                f"  Rank {i}: Section {res['section_number']} | "
                f"{res['section_title']} | dist={round(res['distance'], 4)}{marker}"
            )
        print(f"Hit@1={rank == 1}  Hit@3={rank is not None and rank <= 3}  "
              f"Hit@5={rank is not None and rank <= 5}  Rank={rank}")
        print("-" * 50)

        if rank == 1:
            hit1 += 1
        if rank is not None and rank <= 3:
            hit3 += 1
        if rank is not None and rank <= 5:
            hit5 += 1
        if rank != 1:
            failures.append(
                f"{case['id']}: expected {expected} at rank 1, got {ranks}"
            )

    total = len(gold)
    print("\n==================================================")
    print("--- EVALUATION SUMMARY ---")
    print("==================================================")
    print(f"Queries : {total}")
    print(f"Hit@1   : {hit1}/{total}")
    print(f"Hit@3   : {hit3}/{total}")
    print(f"Hit@5   : {hit5}/{total}")
    print("==================================================\n")

    assert not failures, "Retrieval quality failures:\n" + "\n".join(failures)
    print("ALL GOLD QUERIES PASSED: expected section at Rank 1.\n")
    return {"total": total, "hit1": hit1, "hit3": hit3, "hit5": hit5}


def test_retriever():
    evaluate_retriever()


if __name__ == "__main__":
    test_retriever()
