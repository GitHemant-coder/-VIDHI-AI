import sys
import json
from pathlib import Path

# Add backend directory to sys.path for direct execution
current_dir = Path(__file__).resolve().parent
backend_dir = current_dir.parent
sys.path.insert(0, str(backend_dir))

from app.services.constitution_parser import parse_constitution_pdf


def test_constitution_parser():
    """
    Test script for verifying Constitution PDF Article parsing.
    """
    project_root = backend_dir.parent
    constitution_pdf_path = project_root / "legal_documents" / "Constitution.pdf"
    output_json_path = project_root / "data" / "processed" / "constitution_articles.json"

    print(f"Loading and parsing Constitution from: {constitution_pdf_path.resolve()}\n")

    articles = parse_constitution_pdf(constitution_pdf_path, output_json_path)
    total_articles = len(articles)

    print("==================================================")
    print("SUCCESS: Constitution Article Parsing Completed")
    print(f"Total Parsed Articles: {total_articles}")
    print("==================================================\n")

    # 1. Check for duplicate article numbers
    art_numbers = [a["article_number"] for a in articles]
    unique_art_numbers = set(art_numbers)
    if len(art_numbers) != len(unique_art_numbers):
        print(f"WARNING: Duplicate article numbers found! Total: {len(art_numbers)}, Unique: {len(unique_art_numbers)}")
        assert False, "Duplicate article numbers found"
    else:
        print("VERIFICATION PASSED: No duplicate article numbers found!\n")

    # 2. Check first and last article
    assert articles[0]["article_number"] == "1", f"Expected Article 1 first, got {articles[0]['article_number']}"
    assert articles[-1]["article_number"] == "395", f"Expected Article 395 last, got {articles[-1]['article_number']}"
    print(f"First Article: Article {articles[0]['article_number']} - {articles[0]['article_title']} ({articles[0]['part']})")
    print(f"Last Article : Article {articles[-1]['article_number']} - {articles[-1]['article_title']} ({articles[-1]['part']})\n")

    # 3. Check key articles isolation
    articles_by_num = {a["article_number"]: a for a in articles}
    key_articles = ["14", "19", "21", "21A", "32", "51A"]

    print("==================================================")
    print("--- KEY CONSTITUTIONAL ARTICLES VERIFICATION ---")
    print("==================================================")
    for k in key_articles:
        assert k in articles_by_num, f"Key Article {k} missing!"
        art = articles_by_num[k]
        assert len(art["article_title"]) > 0, f"Article {k} has empty title"
        assert len(art["text"]) > 15, f"Article {k} has suspiciously short text"
        print(f"Article {art['article_number']:>4}: {art['article_title']}")
        print(f"              Part: {art['part']} ({art['part_title']})")
        print(f"              Pages: {art['source_pages']}")
        print(f"              Snippet: {art['text'][:120]}...\n")

    # 4. Check that Schedules are NOT in Articles
    for a in articles:
        assert "SCHEDULE" not in a["article_number"], f"Schedule found as article: {a['article_number']}"
        assert not a["article_title"].startswith("SCHEDULE"), f"Schedule found as article title: {a['article_title']}"

    # 5. Check alphanumeric articles presence
    alphanumeric_articles = [a["article_number"] for a in articles if any(c.isalpha() for c in a["article_number"])]
    print(f"Alphanumeric Articles Detected: {len(alphanumeric_articles)}")
    assert "21A" in alphanumeric_articles, "Article 21A missing from alphanumeric articles"
    assert "39A" in alphanumeric_articles, "Article 39A missing from alphanumeric articles"
    assert "51A" in alphanumeric_articles, "Article 51A missing from alphanumeric articles"
    print("Sample Alphanumeric Articles:", alphanumeric_articles[:10], "...\n")

    print("==================================================")
    print("ALL CONSTITUTION PARSER TESTS PASSED")
    print("==================================================")


if __name__ == "__main__":
    test_constitution_parser()
