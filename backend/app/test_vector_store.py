import sys
from pathlib import Path

# Add backend directory to sys.path for direct execution
current_dir = Path(__file__).resolve().parent
backend_dir = current_dir.parent
sys.path.insert(0, str(backend_dir))

from app.services.vector_store import (
    get_chroma_client,
    get_legal_sections_collection,
    get_collection_count,
    DEFAULT_DB_PATH,
    DEFAULT_COLLECTION_NAME,
)


def test_vector_store():
    """
    Test script for verifying ChromaDB vector store initialization and setup.
    """
    print(f"Initializing ChromaDB persistent client at: {DEFAULT_DB_PATH.resolve()}\n")

    client = get_chroma_client(db_path=DEFAULT_DB_PATH)
    collection = get_legal_sections_collection(client=client, collection_name=DEFAULT_COLLECTION_NAME)

    collection_name = collection.name
    record_count = get_collection_count(collection_name=DEFAULT_COLLECTION_NAME, db_path=DEFAULT_DB_PATH)

    print("==================================================")
    print("SUCCESS: Vector Store Initialized Successfully")
    print("==================================================")
    print(f"Collection Name: {collection_name}")
    print(f"Current Record Count: {record_count}")
    print("==================================================\n")

    assert collection_name == DEFAULT_COLLECTION_NAME, f"Expected '{DEFAULT_COLLECTION_NAME}', got '{collection_name}'"
    assert record_count >= 0, f"Unexpected negative record count: {record_count}"
    print("ALL VERIFICATIONS PASSED: Vector Store configured as expected.\n")


if __name__ == "__main__":
    test_vector_store()
