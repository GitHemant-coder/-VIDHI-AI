import json
from pathlib import Path
from typing import List, Dict, Any, Optional

from app.services.embedding_service import get_embedding_service, EmbeddingService
from app.services.vector_store import get_legal_sections_collection, DEFAULT_COLLECTION_NAME, DEFAULT_DB_PATH


def search_legal_sections(
    query: str,
    top_k: int = 5,
    collection_name: str = DEFAULT_COLLECTION_NAME,
    db_path: Optional[Path] = DEFAULT_DB_PATH,
    embedding_service: Optional[EmbeddingService] = None
) -> List[Dict[str, Any]]:
    """
    Performs semantic vector search over ChromaDB 'legal_sections' collection.
    Applies 'query: ' E5 prefixing to the input query before embedding generation.
    """
    if embedding_service is None:
        embedding_service = get_embedding_service()

    # Generate query embedding using E5 query prefix
    query_embedding = embedding_service.encode_queries(query)

    # Access ChromaDB collection
    collection = get_legal_sections_collection(collection_name=collection_name, db_path=db_path)

    # Perform vector similarity search
    results = collection.query(
        query_embeddings=[query_embedding],
        n_results=top_k,
        include=["documents", "metadatas", "distances"]
    )

    formatted_results = []
    if results and "ids" in results and results["ids"] and results["ids"][0]:
        ids = results["ids"][0]
        documents = results.get("documents", [[]])[0]
        metadatas = results.get("metadatas", [[]])[0]
        distances = results.get("distances", [[]])[0]

        for doc_id, doc_text, meta, dist in zip(ids, documents, metadatas, distances):
            source_pages = meta.get("source_pages")
            if isinstance(source_pages, str):
                try:
                    source_pages = json.loads(source_pages)
                except Exception:
                    pass

            formatted_results.append({
                "id": doc_id,
                "section_number": meta.get("section_number", ""),
                "section_title": meta.get("section_title", ""),
                "chapter_number": meta.get("chapter_number", ""),
                "chapter_title": meta.get("chapter_title", ""),
                "act": meta.get("act", "BNS"),
                "act_name": meta.get("act_name", ""),
                "source_pages": source_pages,
                "distance": dist,
                "metadata": meta,
                "text": doc_text
            })

    return formatted_results
