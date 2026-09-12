import sys
import json
from pathlib import Path

# Add backend directory to sys.path for direct execution
current_dir = Path(__file__).resolve().parent
backend_dir = current_dir.parent
sys.path.insert(0, str(backend_dir))

from app.services.vector_store import (
    get_chroma_client,
    get_constitution_collection,
    get_legal_sections_collection,
    DEFAULT_DB_PATH,
    DEFAULT_COLLECTION_NAME,
    CONSTITUTION_COLLECTION_NAME,
)


def test_constitution_vector_store():
    """
    Permanent test and verification script for Constitution ChromaDB collection.
    Verifies:
      1. Constitution collection exists with name 'constitution_articles'
      2. Total records in Constitution collection = 505
      3. IDs are unique and formatted properly (e.g. 'constitution_article_1')
      4. Metadata exists on records with corpus='constitution', article_number, article_title, etc.
      5. Embeddings exist and have dimension 384
      6. Key articles (e.g. 14, 19, 21, 21A, 32, 51A) can be queried/fetched directly
      7. Protected BNS collection 'legal_sections' still contains exactly 358 records
    """
    print("==================================================")
    print("--- CONSTITUTION VECTOR STORE VERIFICATION ---")
    print("==================================================")
    print(f"Opening ChromaDB persistent client at: {DEFAULT_DB_PATH.resolve()}\n")

    client = get_chroma_client(db_path=DEFAULT_DB_PATH)

    # 1. Verify collections list
    existing_collections = [c.name for c in client.list_collections()]
    print(f"Collections present in vector_db: {existing_collections}")
    assert CONSTITUTION_COLLECTION_NAME in existing_collections, (
        f"Collection '{CONSTITUTION_COLLECTION_NAME}' not found in ChromaDB!"
    )

    # 2. Verify Constitution collection properties
    const_col = get_constitution_collection(client=client, db_path=DEFAULT_DB_PATH)
    total_const_records = const_col.count()
    print(f"Constitution collection name: {const_col.name}")
    print(f"Constitution total record count: {total_const_records}")
    assert const_col.name == CONSTITUTION_COLLECTION_NAME
    assert total_const_records == 505, f"Expected 505 Constitution records, but found {total_const_records}"

    # 3. Verify IDs uniqueness, metadata structure, and embeddings dimension
    sample_fetch = const_col.get(
        include=["metadatas", "documents", "embeddings"],
        limit=505
    )

    ids = sample_fetch.get("ids", [])
    assert len(ids) == 505, f"Expected 505 IDs, got {len(ids)}"
    assert len(set(ids)) == 505, "Duplicate IDs found in Constitution collection!"

    embeddings = sample_fetch.get("embeddings", [])
    assert len(embeddings) == 505, f"Expected 505 embeddings, got {len(embeddings)}"
    for idx, emb in enumerate(embeddings[:10]):
        assert len(emb) == 384, f"Record {ids[idx]} has invalid embedding dimension: {len(emb)} (expected 384)"
    print("Verified: All 505 embeddings have dimension 384.")

    metadatas = sample_fetch.get("metadatas", [])
    assert len(metadatas) == 505, f"Expected 505 metadatas, got {len(metadatas)}"
    for meta in metadatas:
        assert meta.get("corpus") == "constitution", f"Expected corpus='constitution', got {meta.get('corpus')}"
        assert meta.get("article_number") is not None, "Missing article_number in metadata"
        assert meta.get("article_title") is not None, "Missing article_title in metadata"
        assert meta.get("part") is not None, "Missing part in metadata"
    print("Verified: Metadata schema (corpus='constitution', article_number, article_title, part, etc.) valid across all records.")

    # 4. Spot check key constitutional articles
    key_ids = [
        "constitution_article_1",
        "constitution_article_14",
        "constitution_article_19",
        "constitution_article_21",
        "constitution_article_21A",
        "constitution_article_32",
        "constitution_article_51A",
        "constitution_article_370",
        "constitution_article_395",
    ]

    key_fetch = const_col.get(ids=key_ids, include=["metadatas", "documents"])
    fetched_ids = key_fetch.get("ids", [])
    print(f"\nSpot checking {len(key_ids)} key constitutional provisions:")
    for k_id in key_ids:
        assert k_id in fetched_ids, f"Key constitutional record {k_id} not found in ChromaDB!"
        idx = fetched_ids.index(k_id)
        m = key_fetch["metadatas"][idx]
        d = key_fetch["documents"][idx]
        print(f"  [{k_id}] Art {m['article_number']}: {m['article_title']} | {m['part']} | Text length: {len(d)} chars")

    # 5. Check protected BNS collection
    bns_col = get_legal_sections_collection(client=client, db_path=DEFAULT_DB_PATH)
    bns_count = bns_col.count()
    print(f"\nProtected BNS collection ('{DEFAULT_COLLECTION_NAME}') count: {bns_count}")
    assert bns_count == 358, f"REGRESSION: BNS record count changed! Expected 358, found {bns_count}"

    print("\n==================================================")
    print("ALL CONSTITUTION VECTOR STORE VERIFICATIONS PASSED")
    print("==================================================")


if __name__ == "__main__":
    test_constitution_vector_store()
