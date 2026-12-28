import json
import logging
import re
from pathlib import Path
from typing import List, Dict, Any, Optional

from app.services.embedding_service import get_embedding_service
from app.services.json_fallback_retriever import search_json_sections
from app.services.vector_store import get_legal_sections_collection, BSA_COLLECTION_NAME

logger = logging.getLogger(__name__)

# General multilingual legal terms mapping for evidence concepts
BSA_TERMS = {
    "सबूत": "evidence proof admissible",
    "पुरावा": "evidence proof admissible",
    "साक्ष्य": "evidence testimony witness",
    "गवाह": "witness testimony testify",
    "साक्षीदार": "witness testimony testify",
    "स्वीकारोक्ति": "confession admission to police",
    "कबुली": "confession admission to police",
    "मृत्यु पूर्व कथन": "dying declaration statement person dead",
    "मृत्युपूर्व जबाब": "dying declaration statement person dead",
    "इलेक्ट्रॉनिक": "electronic digital record certificate admissibility",
    "दस्तावेज": "document primary secondary evidence",
    "कागदपत्रे": "document primary secondary evidence"
}


def enhance_bsa_query(query: str) -> str:
    enhanced = query
    for k, v in BSA_TERMS.items():
        if k in query:
            enhanced += f" {v}"
    return enhanced


import time

def retrieve_bsa(
    query: str,
    top_k: int = 5,
    collection_name: str = BSA_COLLECTION_NAME
) -> List[Dict[str, Any]]:
    """
    Retrieve top_k BSA sections relevant to the query from ChromaDB collection 'legal_sections_bsa'.
    Returns a list of structured dictionaries with metadata and scores.
    """
    t_start = time.perf_counter()
    try:
        enhanced_q = enhance_bsa_query(query)
        bsa_collection = get_legal_sections_collection(collection_name=collection_name)
        if bsa_collection.count() == 0:
            return search_json_sections("bsa", enhanced_q, top_k=top_k)

        embedding_service = get_embedding_service()
        query_emb = embedding_service.encode_queries(enhanced_q)

        n_search = max(top_k * 3, 15)
        results = bsa_collection.query(
            query_embeddings=[query_emb],
            n_results=n_search,
            include=["documents", "metadatas", "distances"]
        )

        retrieved_sections = []
        if results and results.get('ids') and len(results['ids']) > 0:
            ids = results['ids'][0]
            distances = results['distances'][0] if 'distances' in results else [0.0] * len(ids)
            metadatas = results['metadatas'][0] if 'metadatas' in results else [{}] * len(ids)
            documents = results['documents'][0] if 'documents' in results else [""] * len(ids)

            clean_q = re.sub(r'[^\w\s]', ' ', query.lower())
            query_terms = set([w for w in clean_q.split() if len(w) > 2])

            scored_results = []
            for i in range(len(ids)):
                meta = metadatas[i] or {}
                doc = documents[i] or ""
                dist = distances[i]

                title = meta.get('section_title', 'No Title')
                clean_title = re.sub(r'[^\w\s]', ' ', title.lower())

                # Title term overlap boost
                boost = 0.0
                for qt in query_terms:
                    if qt in clean_title:
                        boost += 0.03

                # Compute relevance score: standard metric from distance
                final_score = max(0.0, 1.0 - (dist - boost))

                pages = meta.get('source_pages', '[]')
                if isinstance(pages, str):
                    try:
                        pages = json.loads(pages)
                    except Exception:
                        pages = []

                scored_results.append({
                    "act": meta.get("act", "BSA"),
                    "act_name": meta.get("act_name", "Bharatiya Sakshya Adhiniyam, 2023"),
                    "chapter_number": meta.get("chapter_number", ""),
                    "chapter_title": meta.get("chapter_title", ""),
                    "section_number": str(meta.get("section_number", "")),
                    "section_title": title,
                    "text": doc,
                    "source_pages": pages,
                    "score": round(final_score, 4),
                    "distance": round(dist, 4)
                })

            # Sort by score descending (or distance ascending)
            scored_results.sort(key=lambda x: x["score"], reverse=True)
            retrieved_sections = scored_results[:top_k]

        elapsed = time.perf_counter() - t_start
        sec_nums = [s.get("section_number", "") for s in retrieved_sections]
        logger.info(f"BSA Retrieval: retrieved {len(retrieved_sections)} sections {sec_nums} in {elapsed:.4f}s")
        return retrieved_sections

    except Exception as e:
        logger.error(f"Error retrieving BSA sections: {e}", exc_info=True)
        return []
