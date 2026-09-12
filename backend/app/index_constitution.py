import sys
import json
import re
from pathlib import Path

# Add backend directory to sys.path for direct execution
current_dir = Path(__file__).resolve().parent
backend_dir = current_dir.parent
sys.path.insert(0, str(backend_dir))

# Ensure UTF-8 output encoding for Windows terminal printing
if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")

from app.services.embedding_service import get_embedding_service
from app.services.vector_store import (
    get_constitution_collection,
    get_legal_sections_collection,
    get_chroma_client,
    DEFAULT_DB_PATH,
    CONSTITUTION_COLLECTION_NAME,
)

MAX_ARTICLE_TEXT_CHARS_FOR_EMBEDDING = 1600


def build_constitution_embedding_passage(article: dict) -> str:
    """
    Builds a title- and provision-weighted passage for intfloat/multilingual-e5-small.
    Enables accurate semantic matching on both Article number queries
    (e.g., 'Article 21', 'Article 21A', 'कलम २१') and legal concept queries.
    """
    art_num = str(article.get("article_number", "")).strip()
    art_title = re.sub(r"\s+", " ", str(article.get("article_title", "")).strip()).rstrip(".")
    part = str(article.get("part", "")).strip()
    part_title = str(article.get("part_title", "")).strip()
    full_text = str(article.get("text", "")).strip()

    lines = [
        f"Article {art_num}. {art_title}.",
        f"Constitution of India Article {art_num}: {art_title}.",
    ]
    if part and part_title:
        lines.append(f"{part}: {part_title}.")
    elif part:
        lines.append(f"{part}.")

    if full_text:
        excerpt = full_text
        if len(excerpt) > MAX_ARTICLE_TEXT_CHARS_FOR_EMBEDDING:
            excerpt = excerpt[:MAX_ARTICLE_TEXT_CHARS_FOR_EMBEDDING].rsplit(" ", 1)[0]
        lines.append(excerpt)

    return "\n".join(lines)


def index_constitution_articles(
    json_path: Path = None,
    db_path: Path = None,
    collection_name: str = CONSTITUTION_COLLECTION_NAME,
    batch_size: int = 32,
):
    """
    Indexes validated Constitution articles from constitution_articles.json
    into a dedicated ChromaDB collection ('constitution_articles') using intfloat/multilingual-e5-small.
    Idempotent: uses upsert with deterministic IDs.
    """
    project_root = backend_dir.parent
    if json_path is None:
        json_path = project_root / "data" / "processed" / "constitution_articles.json"
    if db_path is None:
        db_path = DEFAULT_DB_PATH

    print("==================================================")
    print("--- CONSTITUTION CHROMADB INDEXING PIPELINE ---")
    print("==================================================")
    print(f"Reading Constitution articles from: {json_path.resolve()}")
    if not json_path.exists():
        raise FileNotFoundError(f"Processed Constitution dataset not found at {json_path}")

    with open(json_path, "r", encoding="utf-8") as f:
        articles = json.load(f)

    total_articles = len(articles)
    print(f"Total Constitution articles to process: {total_articles}")

    print("\nInitializing ChromaDB persistent client...")
    client = get_chroma_client(db_path=db_path)
    collection = get_constitution_collection(client=client, collection_name=collection_name, db_path=db_path)

    # Verify existing BNS collection is untouched
    bns_collection = get_legal_sections_collection(client=client, db_path=db_path)
    bns_count_before = bns_collection.count()
    print(f"Verified protected BNS collection count ('legal_sections'): {bns_count_before}")

    print("Initializing embedding service (intfloat/multilingual-e5-small)...")
    embedding_service = get_embedding_service()

    print(f"\nIndexing {total_articles} Constitution articles into collection '{collection_name}'...")

    articles_to_index = []
    for art in articles:
        art_num = str(art.get("article_number", "")).strip()
        doc_id = f"constitution_article_{art_num}"
        articles_to_index.append((doc_id, art))

    indexed_count = 0

    for i in range(0, len(articles_to_index), batch_size):
        batch = articles_to_index[i : i + batch_size]
        batch_ids = []
        batch_passages = []
        batch_documents = []
        batch_metadatas = []

        for doc_id, art in batch:
            art_num = str(art.get("article_number", "")).strip()
            art_title = str(art.get("article_title", "")).strip()
            part = str(art.get("part", "")).strip()
            part_title = str(art.get("part_title", "")).strip()
            chapter = str(art.get("chapter", "")) if art.get("chapter") is not None else ""
            chapter_title = str(art.get("chapter_title", "")) if art.get("chapter_title") is not None else ""
            full_text = str(art.get("text", "")).strip()

            embedding_passage = build_constitution_embedding_passage(art)

            metadata = {
                "corpus": "constitution",
                "article_number": art_num,
                "article_title": art_title,
                "part": part,
                "part_title": part_title,
                "chapter": chapter,
                "chapter_title": chapter_title,
                "source_pages": json.dumps(art.get("source_pages", [])),
            }

            batch_ids.append(doc_id)
            batch_passages.append(embedding_passage)
            batch_documents.append(full_text)
            batch_metadatas.append(metadata)

        # Generate embeddings with "passage: " prefix using E5 embedding service
        embeddings = embedding_service.encode_passages(batch_passages, batch_size=len(batch_passages))

        # Idempotent upsert into ChromaDB
        collection.upsert(
            ids=batch_ids,
            embeddings=embeddings,
            metadatas=batch_metadatas,
            documents=batch_documents,
        )

        indexed_count += len(batch)
        print(f"Processed: {indexed_count}/{total_articles}")

    final_count = collection.count()
    bns_count_after = bns_collection.count()

    print("\n==================================================")
    print("--- CONSTITUTION CHROMADB INDEXING SUMMARY ---")
    print("==================================================")
    print(f"Target Collection Name    : {collection_name}")
    print(f"Total Articles Processed  : {total_articles}")
    print(f"Successfully Upserted     : {indexed_count}")
    print(f"Constitution Record Count : {final_count}")
    print(f"BNS Collection Count      : {bns_count_after} (protected)")
    print("==================================================\n")

    assert final_count == total_articles, f"Expected {total_articles} records in '{collection_name}', got {final_count}"
    assert bns_count_after == 358, f"Expected 358 BNS records, but got {bns_count_after}!"
    print("SUCCESS: All Constitution articles indexed with zero BNS regressions.\n")

    return final_count


if __name__ == "__main__":
    index_constitution_articles()
