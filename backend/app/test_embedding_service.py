import sys
from pathlib import Path

# Add backend directory to sys.path for direct execution
current_dir = Path(__file__).resolve().parent
backend_dir = current_dir.parent
sys.path.insert(0, str(backend_dir))

# Ensure UTF-8 output encoding for Windows terminal printing
if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")

from app.services.embedding_service import get_embedding_service, DEFAULT_MODEL_NAME


def test_embedding_service():
    """
    Test script for verifying lightweight multilingual embedding model ('intfloat/multilingual-e5-small').
    """
    english_query = "What is the punishment for murder?"
    legal_passage = "BNS Section 103 provides the punishment for murder."
    hindi_query = "हत्या के लिए क्या सजा है?"

    print(f"Initializing embedding service with model: {DEFAULT_MODEL_NAME}\n")
    service = get_embedding_service(DEFAULT_MODEL_NAME)

    # Encode items using appropriate E5 prefixes
    emb_eng_query = service.encode_queries(english_query)
    emb_passage = service.encode_passages(legal_passage)
    emb_hindi_query = service.encode_queries(hindi_query)

    embeddings = [emb_eng_query, emb_passage, emb_hindi_query]
    labels = [
        f"Query        : \"{english_query}\"",
        f"Passage      : \"{legal_passage}\"",
        f"Hindi Query  : \"{hindi_query}\""
    ]

    dimension = service.get_embedding_dimension()
    num_embeddings = len(embeddings)

    print("\n==================================================")
    print("SUCCESS: Text Embeddings Generated")
    print("==================================================")
    print(f"Model Name                   : {DEFAULT_MODEL_NAME}")
    print(f"Number of Embeddings         : {num_embeddings}")
    print(f"Embedding Dimension          : {dimension}")
    print("--------------------------------------------------")

    for label, emb in zip(labels, embeddings):
        first_few = [round(val, 6) for val in emb[:5]]
        print(f"{label}")
        print(f"  First 5 vector values: {first_few}")
        print("-" * 50)

    # Verification assertions
    assert num_embeddings == 3, f"Expected 3 embeddings, got {num_embeddings}"
    for idx, emb in enumerate(embeddings):
        assert len(emb) == dimension, f"Embedding {idx} length mismatch: expected {dimension}, got {len(emb)}"

    print("ALL VERIFICATIONS PASSED: Lightweight Multilingual E5 Embedding Service Ready.\n")


if __name__ == "__main__":
    test_embedding_service()
