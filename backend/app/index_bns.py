import sys
import json
from pathlib import Path

# Add backend directory to sys.path for direct execution
current_dir = Path(__file__).resolve().parent
backend_dir = current_dir.parent
sys.path.insert(0, str(backend_dir))

# Ensure UTF-8 output encoding for Windows terminal printing
if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")

from app.services.embedding_service import get_embedding_service
from app.services.vector_store import (
    get_legal_sections_collection,
    get_chroma_client,
    DEFAULT_DB_PATH,
    DEFAULT_COLLECTION_NAME,
)


def index_bns_sections(
    json_path: Path = None,
    db_path: Path = None,
    collection_name: str = DEFAULT_COLLECTION_NAME,
    batch_size: int = 32
):
    """
    Indexes validated BNS sections from bns_sections.json into ChromaDB using intfloat/multilingual-e5-small.
    """
    project_root = backend_dir.parent
    if json_path is None:
        json_path = project_root / "data" / "processed" / "bns_sections.json"
    if db_path is None:
        db_path = DEFAULT_DB_PATH

    print(f"Reading BNS sections from: {json_path.resolve()}")
    if not json_path.exists():
        raise FileNotFoundError(f"Processed BNS dataset not found at {json_path}")

    with open(json_path, "r", encoding="utf-8") as f:
        sections = json.load(f)

    total_sections = len(sections)
    print(f"Total BNS sections to process: {total_sections}\n")

    print("Initializing ChromaDB collection...")
    client = get_chroma_client(db_path=db_path)
    collection = get_legal_sections_collection(client=client, collection_name=collection_name)

    print("Initializing embedding service (intfloat/multilingual-e5-small)...")
    embedding_service = get_embedding_service()

    # Get existing IDs in collection to track duplicates / skipped records
    existing_ids = set()
    try:
        existing = collection.get()
        if existing and "ids" in existing and existing["ids"]:
            existing_ids = set(existing["ids"])
    except Exception:
        existing_ids = set()

    print(f"Current existing records in ChromaDB: {len(existing_ids)}")
    print("Indexing BNS sections...")

    sections_to_index = []
    skipped_count = 0

    for sec in sections:
        sec_num = str(sec.get("section_number", "")).strip()
        doc_id = f"BNS_section_{sec_num}"
        sections_to_index.append((doc_id, sec))

    indexed_count = 0

    if sections_to_index:
        for i in range(0, len(sections_to_index), batch_size):
            batch = sections_to_index[i : i + batch_size]
            batch_ids = []
            batch_passages = []
            batch_documents = []
            batch_metadatas = []

            for doc_id, sec in batch:
                sec_num = str(sec.get("section_number", "")).strip()
                sec_title = str(sec.get("section_title", "")).strip()
                text = str(sec.get("text", "")).strip()

                # Searchable text passage strongly representing title, offence name, chapter, and text
                chap_num = str(sec.get("chapter_number", "")).strip()
                chap_title = str(sec.get("chapter_title", "")).strip()
                clean_title = sec_title.rstrip('.')

                doc_text = (
                    f"Legal Provision: Section {sec_num} of Bharatiya Nyaya Sanhita (BNS) - Indian Criminal Law.\n"
                    f"Offence / Title: {clean_title}.\n"
                    f"Chapter {chap_num}: {chap_title}.\n"
                    f"Section Summary: Section {sec_num} ({clean_title}) defines and governs the criminal offence of {clean_title} under Indian criminal law.\n\n"
                    f"Legal Text:\n{text}"
                )

                # Metadata formatting for ChromaDB (primitive types)
                metadata = {
                    "act": sec.get("act", "BNS"),
                    "act_name": sec.get("act_name", "Bharatiya Nyaya Sanhita, 2023"),
                    "chapter_number": str(sec.get("chapter_number", "")),
                    "chapter_title": str(sec.get("chapter_title", "")),
                    "section_number": sec_num,
                    "section_title": sec_title,
                    "source_pages": json.dumps(sec.get("source_pages", []))
                }

                batch_ids.append(doc_id)
                batch_passages.append(doc_text)
                batch_documents.append(doc_text)
                batch_metadatas.append(metadata)

            # Generate embeddings with "passage: " prefix using E5 embedding service
            embeddings = embedding_service.encode_passages(batch_passages, batch_size=len(batch_passages))

            # Store in ChromaDB
            collection.upsert(
                ids=batch_ids,
                embeddings=embeddings,
                metadatas=batch_metadatas,
                documents=batch_documents
            )

            indexed_count += len(batch)
            progress = skipped_count + indexed_count
            print(f"Processed: {progress}/{total_sections}")

    else:
        print(f"Processed: {total_sections}/{total_sections}")

    final_count = collection.count()

    print("\n==================================================")
    print("--- BNS CHROMADB INDEXING SUMMARY ---")
    print("==================================================")
    print(f"Total BNS sections: {total_sections}")
    print(f"Successfully indexed: {indexed_count}")
    print(f"Skipped/duplicate: {skipped_count}")
    print(f"ChromaDB collection count: {final_count}")
    print("==================================================\n")

    assert final_count == total_sections, f"Expected final ChromaDB count {total_sections}, but got {final_count}"
    print("VERIFICATION PASSED: All 358 BNS sections indexed in ChromaDB successfully.\n")


if __name__ == "__main__":
    index_bns_sections()
