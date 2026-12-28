import os
import math
from typing import List, Union
from google import genai
from google.genai import types

_client = None
EMBED_MODEL = "gemini-embedding-001"
EMBED_DIM = 384  # Matches existing 384-dim ChromaDB setup


def _get_client():
    global _client
    if _client is None:
        api_key = os.getenv("GEMINI_API_KEY")
        if not api_key:
            raise RuntimeError("GEMINI_API_KEY is not set in environment variables.")
        _client = genai.Client(api_key=api_key)
    return _client


def _normalize(vec: List[float]) -> List[float]:
    norm = math.sqrt(sum(v * v for v in vec))
    return [v / norm for v in vec] if norm > 0 else vec


def get_embedding_model():
    """Compatibility helper called during FastAPI lifespan startup."""
    return _get_client()


def embed_query(text: str) -> List[float]:
    client = _get_client()
    clean_text = text.replace("query:", "").strip()
    res = client.models.embed_content(
        model=EMBED_MODEL,
        contents=clean_text,
        config=types.EmbedContentConfig(
            task_type="RETRIEVAL_QUERY",
            output_dimensionality=EMBED_DIM,
        ),
    )
    return _normalize(res.embeddings[0].values)


def embed_passage(text: str) -> List[float]:
    client = _get_client()
    clean_text = text.replace("passage:", "").strip()
    res = client.models.embed_content(
        model=EMBED_MODEL,
        contents=clean_text,
        config=types.EmbedContentConfig(
            task_type="RETRIEVAL_DOCUMENT",
            output_dimensionality=EMBED_DIM,
        ),
    )
    return _normalize(res.embeddings[0].values)


def embed_passages(texts: List[str], batch_size: int = 50) -> List[List[float]]:
    client = _get_client()
    all_embeddings: List[List[float]] = []
    for i in range(0, len(texts), batch_size):
        batch = [t.replace("passage:", "").strip() for t in texts[i : i + batch_size]]
        res = client.models.embed_content(
            model=EMBED_MODEL,
            contents=batch,
            config=types.EmbedContentConfig(
                task_type="RETRIEVAL_DOCUMENT",
                output_dimensionality=EMBED_DIM,
            ),
        )
        for emb in res.embeddings:
            all_embeddings.append(_normalize(emb.values))
    return all_embeddings


class EmbeddingService:
    """Class wrapper supporting both encode_* and embed_* method names."""
    def encode_query(self, text: str) -> List[float]:
        return embed_query(text)

    def encode_queries(self, texts: Union[str, List[str]]) -> Union[List[float], List[List[float]]]:
        if isinstance(texts, str):
            return embed_query(texts)
        return [embed_query(t) for t in texts]

    def encode_passage(self, text: str) -> List[float]:
        return embed_passage(text)

    def encode_passages(self, texts: Union[str, List[str]], batch_size: int = 50) -> Union[List[float], List[List[float]]]:
        if isinstance(texts, str):
            return embed_passage(texts)
        return embed_passages(texts, batch_size=batch_size)

    def embed_query(self, text: str) -> List[float]:
        return embed_query(text)

    def embed_queries(self, texts: Union[str, List[str]]) -> Union[List[float], List[List[float]]]:
        return self.encode_queries(texts)

    def embed_passage(self, text: str) -> List[float]:
        return embed_passage(text)

    def embed_passages(self, texts: Union[str, List[str]], batch_size: int = 50) -> Union[List[float], List[List[float]]]:
        return self.encode_passages(texts, batch_size=batch_size)


embedding_service = EmbeddingService()


def get_embedding_service() -> EmbeddingService:
    return embedding_service