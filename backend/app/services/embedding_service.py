from typing import List, Union, Optional
from sentence_transformers import SentenceTransformer

# Constant configuration for embedding model
DEFAULT_MODEL_NAME = "intfloat/multilingual-e5-small"


class EmbeddingService:
    """
    Multilingual text embedding service utilizing 'intfloat/multilingual-e5-small' for legal search.
    Supports E5 prefix semantics ('query: ' for search queries, 'passage: ' for document passages).
    """
    _instance: Optional["EmbeddingService"] = None

    def __init__(self, model_name: str = DEFAULT_MODEL_NAME):
        print(f"Loading embedding model: '{model_name}'...")
        self.model_name = model_name
        self.model = SentenceTransformer(model_name)
        print(f"Model '{model_name}' loaded successfully. Dimension: {self.get_embedding_dimension()}")

    @classmethod
    def get_instance(cls, model_name: str = DEFAULT_MODEL_NAME) -> "EmbeddingService":
        """
        Singleton instance accessor to prevent redundant model reloads.
        """
        if cls._instance is None or cls._instance.model_name != model_name:
            cls._instance = cls(model_name=model_name)
        return cls._instance

    def encode_queries(
        self,
        queries: Union[str, List[str]],
        batch_size: int = 32,
        normalize_embeddings: bool = True,
        show_progress_bar: bool = False
    ) -> Union[List[float], List[List[float]]]:
        """
        Encodes user search queries by prepending 'query: ' required by E5 models.
        """
        return self.encode(
            texts=queries,
            prefix="query: ",
            batch_size=batch_size,
            normalize_embeddings=normalize_embeddings,
            show_progress_bar=show_progress_bar
        )

    def encode_passages(
        self,
        passages: Union[str, List[str]],
        batch_size: int = 32,
        normalize_embeddings: bool = True,
        show_progress_bar: bool = False
    ) -> Union[List[float], List[List[float]]]:
        """
        Encodes document sections/passages by prepending 'passage: ' required by E5 models.
        """
        return self.encode(
            texts=passages,
            prefix="passage: ",
            batch_size=batch_size,
            normalize_embeddings=normalize_embeddings,
            show_progress_bar=show_progress_bar
        )

    def encode(
        self,
        texts: Union[str, List[str]],
        prefix: str = "",
        batch_size: int = 32,
        normalize_embeddings: bool = True,
        show_progress_bar: bool = False
    ) -> Union[List[float], List[List[float]]]:
        """
        Encodes a string or list of text strings into normalized vector embeddings.
        """
        is_single = isinstance(texts, str)
        text_list = [texts] if is_single else texts

        prefixed_texts = [f"{prefix}{t}" for t in text_list] if prefix else text_list

        embeddings = self.model.encode(
            prefixed_texts,
            batch_size=batch_size,
            normalize_embeddings=normalize_embeddings,
            show_progress_bar=show_progress_bar,
            convert_to_numpy=True
        )

        embedding_list = embeddings.tolist()
        return embedding_list[0] if is_single else embedding_list

    def get_embedding_dimension(self) -> int:
        """
        Returns sentence embedding vector dimension (384 for multilingual-e5-small).
        """
        if hasattr(self.model, "get_embedding_dimension"):
            return self.model.get_embedding_dimension()
        return self.model.get_sentence_embedding_dimension()


def get_embedding_service(model_name: str = DEFAULT_MODEL_NAME) -> EmbeddingService:
    """
    Helper function to access the active EmbeddingService singleton.
    """
    return EmbeddingService.get_instance(model_name=model_name)
