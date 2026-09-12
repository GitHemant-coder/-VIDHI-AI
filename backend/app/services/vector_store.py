import chromadb
from pathlib import Path
from typing import Optional

# Base paths
SERVICES_DIR = Path(__file__).resolve().parent
PROJECT_ROOT = SERVICES_DIR.parent.parent.parent
DEFAULT_DB_PATH = PROJECT_ROOT / "data" / "vector_db"
DEFAULT_COLLECTION_NAME = "legal_sections"
CONSTITUTION_COLLECTION_NAME = "constitution_articles"


def get_chroma_client(db_path: Optional[Path | str] = None) -> chromadb.ClientAPI:
    """
    Returns a persistent ChromaDB client targeting the specified path.
    """
    target_path = Path(db_path) if db_path else DEFAULT_DB_PATH
    target_path.mkdir(parents=True, exist_ok=True)
    return chromadb.PersistentClient(path=str(target_path))


def get_legal_sections_collection(
    client: Optional[chromadb.ClientAPI] = None,
    collection_name: str = DEFAULT_COLLECTION_NAME,
    db_path: Optional[Path | str] = None
) -> chromadb.Collection:
    """
    Retrieves or creates the specified ChromaDB collection (defaults to BNS 'legal_sections').
    """
    if client is None:
        client = get_chroma_client(db_path=db_path)
    return client.get_or_create_collection(name=collection_name)


def get_constitution_collection(
    client: Optional[chromadb.ClientAPI] = None,
    collection_name: str = CONSTITUTION_COLLECTION_NAME,
    db_path: Optional[Path | str] = None
) -> chromadb.Collection:
    """
    Retrieves or creates the dedicated Constitution ChromaDB collection ('constitution_articles').
    """
    if client is None:
        client = get_chroma_client(db_path=db_path)
    return client.get_or_create_collection(name=collection_name)


def get_collection_count(
    collection_name: str = DEFAULT_COLLECTION_NAME,
    db_path: Optional[Path | str] = None
) -> int:
    """
    Returns the total number of records currently stored in the collection.
    """
    collection = get_legal_sections_collection(collection_name=collection_name, db_path=db_path)
    return collection.count()


def clear_collection(
    collection_name: str = DEFAULT_COLLECTION_NAME,
    db_path: Optional[Path | str] = None
) -> None:
    """
    Clears all records by deleting and recreating the collection.
    """
    client = get_chroma_client(db_path=db_path)
    try:
        client.delete_collection(name=collection_name)
    except Exception:
        pass
    client.get_or_create_collection(name=collection_name)
