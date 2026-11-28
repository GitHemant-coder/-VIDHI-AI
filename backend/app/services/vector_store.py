import chromadb
from pathlib import Path
from typing import Optional

# Base paths
SERVICES_DIR = Path(__file__).resolve().parent
PROJECT_ROOT = SERVICES_DIR.parent.parent.parent
DEFAULT_DB_PATH = PROJECT_ROOT / "data" / "vector_db"
DEFAULT_COLLECTION_NAME = "legal_sections"
BNSS_COLLECTION_NAME = "legal_sections_bnss"
BSA_COLLECTION_NAME = "legal_sections_bsa"
CONSTITUTION_COLLECTION_NAME = "constitution_articles"


_chroma_clients: dict = {}
_collections_cache: dict = {}


def get_chroma_client(db_path: Optional[Path | str] = None) -> chromadb.ClientAPI:
    """
    Returns a persistent ChromaDB client targeting the specified path, cached to prevent repeated initialization.
    """
    target_path = Path(db_path) if db_path else DEFAULT_DB_PATH
    path_key = str(target_path.resolve())
    if path_key not in _chroma_clients:
        target_path.mkdir(parents=True, exist_ok=True)
        _chroma_clients[path_key] = chromadb.PersistentClient(path=str(target_path))
    return _chroma_clients[path_key]


def get_legal_sections_collection(
    client: Optional[chromadb.ClientAPI] = None,
    collection_name: str = DEFAULT_COLLECTION_NAME,
    db_path: Optional[Path | str] = None
) -> chromadb.Collection:
    """
    Retrieves or creates the specified ChromaDB collection (defaults to BNS 'legal_sections'),
    reusing cached collection instances.
    """
    target_path = Path(db_path) if db_path else DEFAULT_DB_PATH
    cache_key = f"{str(target_path.resolve())}::{collection_name}"
    if client is None and cache_key in _collections_cache:
        return _collections_cache[cache_key]

    if client is None:
        client = get_chroma_client(db_path=db_path)
    col = client.get_or_create_collection(name=collection_name)
    _collections_cache[cache_key] = col
    return col


def get_constitution_collection(
    client: Optional[chromadb.ClientAPI] = None,
    collection_name: str = CONSTITUTION_COLLECTION_NAME,
    db_path: Optional[Path | str] = None
) -> chromadb.Collection:
    """
    Retrieves or creates the dedicated Constitution ChromaDB collection ('constitution_articles'),
    reusing cached collection instances.
    """
    target_path = Path(db_path) if db_path else DEFAULT_DB_PATH
    cache_key = f"{str(target_path.resolve())}::{collection_name}"
    if client is None and cache_key in _collections_cache:
        return _collections_cache[cache_key]

    if client is None:
        client = get_chroma_client(db_path=db_path)
    col = client.get_or_create_collection(name=collection_name)
    _collections_cache[cache_key] = col
    return col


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
    target_path = Path(db_path) if db_path else DEFAULT_DB_PATH
    cache_key = f"{str(target_path.resolve())}::{collection_name}"
    _collections_cache.pop(cache_key, None)

    client = get_chroma_client(db_path=db_path)
    try:
        client.delete_collection(name=collection_name)
    except Exception:
        pass
    col = client.get_or_create_collection(name=collection_name)
    _collections_cache[cache_key] = col

