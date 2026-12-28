import json
import re
from pathlib import Path
from typing import List, Dict, Any, Optional, Tuple

from app.services.embedding_service import get_embedding_service, EmbeddingService
from app.services.json_fallback_retriever import search_json_sections
from app.services.offence_aliases import labels_for_title
from app.services.vector_store import get_legal_sections_collection, DEFAULT_COLLECTION_NAME, DEFAULT_DB_PATH

CANDIDATE_MULTIPLIER = 5
MIN_CANDIDATES = 20


def _normalize(text: str) -> str:
    text = (text or "").lower().replace("\u0902", "")
    return re.sub(r"[^\w\u0900-\u097f]+", " ", text, flags=re.UNICODE).strip()


def _title_key(title: str) -> str:
    return _normalize(title)


def _rerank_score(query: str, result: Dict[str, Any], all_titles: List[str]) -> float:
    """
    Lower is better. Starts from Chroma distance, then applies title/alias boosts
    so a generic query prefers the short primary section (303 Theft, 103 Punishment
    for murder) over longer qualified titles.
    """
    distance = float(result.get("distance") or 0.0)
    title = _title_key(str(result.get("section_title", "")))
    query_n = _normalize(query)
    query_tokens = set(query_n.split())

    boost = 0.0
    title_matched = False
    if title and title in query_n:
        boost += 0.14
        title_matched = True
        if len(title.split()) <= 3:
            boost += 0.04

    for alias in labels_for_title(result.get("section_title", "")):
        alias_n = _normalize(alias)
        if not alias_n:
            continue
        alias_tokens = [w for w in alias_n.split() if len(w) > 1]
        if alias_n in query_n or (len(alias_tokens) >= 2 and all(w in query_tokens for w in alias_tokens)):
            boost += 0.16
            title_matched = True
            break

    if title_matched:
        for other in all_titles:
            if not title or not other or title == other:
                continue
            if other.startswith(title + " "):
                extra = other[len(title) :].strip()
                extra_tokens = [t for t in extra.split() if len(t) > 2]
                extra_in_query = any(t in query_tokens for t in extra_tokens)
                if extra_in_query:
                    boost -= 0.06
                else:
                    boost += 0.10
            elif title.startswith(other + " "):
                extra = title[len(other) :].strip()
                extra_tokens = [t for t in extra.split() if len(t) > 2]
                extra_in_query = any(t in query_tokens for t in extra_tokens)
                if extra_in_query:
                    boost += 0.10
                else:
                    boost -= 0.08

    return distance - boost


def rerank_results(query: str, results: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
    titles = [_title_key(str(r.get("section_title", ""))) for r in results]
    scored: List[Tuple[float, int, Dict[str, Any]]] = []
    for idx, result in enumerate(results):
        scored.append((_rerank_score(query, result, titles), idx, result))
    scored.sort(key=lambda item: (item[0], item[1]))
    return [item[2] for item in scored]


MULTILINGUAL_EXPANSIONS = [
    (r"(?:खून|खुनासाठी|खुनाची|खुनाचा|हत्येसाठी|हत्या|वध)", "murder हत्या खून"),
    (r"(?:शिक्षा|सजा|दंड|दंडनीय)", "punishment सजा शिक्षा"),
    (r"(?:चोरी|चोरीसाठी|चोरीची)", "theft चोरी"),
    (r"(?:अपहरण|अपहरणासाठी)", "kidnapping abduction अपहरण"),
    (r"(?:बलात्कार|बलात्कारासाठी)", "rape बलात्कार"),
    (r"(?:फसवणूक|धोखाधडी)", "cheating fraud फसवणूक धोखाधड़ी"),
]


def expand_multilingual_legal_query(query: str) -> str:
    """Enriches natural Marathi/Hindi legal terminology for cross-lingual vector retrieval."""
    expanded = query
    for pattern, extra in MULTILINGUAL_EXPANSIONS:
        if re.search(pattern, query, flags=re.IGNORECASE):
            expanded += " " + extra
    return expanded.strip()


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
    Retrieves extra candidates and reranks by section-title specificity.
    """
    if embedding_service is None:
        embedding_service = get_embedding_service()

    expanded_query = expand_multilingual_legal_query(query)
    collection = get_legal_sections_collection(collection_name=collection_name, db_path=db_path)

    if collection.count() == 0:
        return search_json_sections("bns", expanded_query, top_k=top_k)

    query_embedding = embedding_service.encode_queries(expanded_query)

    n_candidates = max(top_k * CANDIDATE_MULTIPLIER, MIN_CANDIDATES)
    results = collection.query(
        query_embeddings=[query_embedding],
        n_results=n_candidates,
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

    return rerank_results(query, formatted_results)[:top_k]
