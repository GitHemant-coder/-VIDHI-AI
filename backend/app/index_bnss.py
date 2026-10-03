import json
import logging
from pathlib import Path
from tqdm import tqdm

from app.services.vector_store import get_legal_sections_collection
from app.services.embedding_service import get_embedding_service

# Setup logging
logging.basicConfig(level=logging.INFO, format='%(levelname)s: %(message)s')
logger = logging.getLogger(__name__)

def main():
    logger.info("Starting BNSS indexing process...")

    # Load BNSS dataset
    project_root = Path(__file__).resolve().parent.parent.parent
    bnss_data_path = project_root / "data" / "processed" / "bnss_sections.json"
    if not bnss_data_path.exists():
        logger.error(f"BNSS dataset not found at {bnss_data_path}")
        return

    with open(bnss_data_path, 'r', encoding='utf-8') as f:
        sections = json.load(f)

    logger.info(f"Loaded {len(sections)} sections from {bnss_data_path.name}.")
    
    if len(sections) != 531:
        logger.error(f"Validation failed: expected 531 records, got {len(sections)}.")
        return

    # Initialize Embedding service
    embedding_service = get_embedding_service()
    
    # Initialize ChromaDB collection for BNSS
    collection_name = "legal_sections_bnss"
    logger.info(f"Initializing ChromaDB collection: '{collection_name}'")
    collection = get_legal_sections_collection(collection_name=collection_name)
    
    # Prepare batch data
    ids = []
    documents = []
    embeddings = []
    metadatas = []
    
    logger.info("Encoding legal sections...")
    for sec in tqdm(sections, desc="Encoding BNSS"):
        sec_num = str(sec.get("section_number", ""))
        sec_id = f"BNSS_{sec_num}"
        
        chap_title = sec.get("chapter_title", "")
        sec_title = sec.get("section_title", "")
        text = sec.get("text", "")
        
        # Build passage for embedding
        passage = f"Section {sec_num}: {sec_title}\nChapter: {chap_title}\n\n{text}"
        
        # Generate embedding
        embedding = embedding_service.encode_passages(passage)
        
        # Metadata
        metadata = {
            "act": "BNSS",
            "section_number": sec_num,
            "section_title": sec_title,
            "chapter_title": chap_title,
            "source_pages": json.dumps(sec.get("source_pages", [])),
            "total_sections": 531
        }
        
        ids.append(sec_id)
        documents.append(passage)
        embeddings.append(embedding)
        metadatas.append(metadata)

    # Store in ChromaDB in batches
    BATCH_SIZE = 100
    logger.info("Storing records in ChromaDB...")
    
    for i in tqdm(range(0, len(ids), BATCH_SIZE), desc="Indexing BNSS"):
        collection.upsert(
            ids=ids[i:i+BATCH_SIZE],
            embeddings=embeddings[i:i+BATCH_SIZE],
            documents=documents[i:i+BATCH_SIZE],
            metadatas=metadatas[i:i+BATCH_SIZE]
        )

    # Verify count
    final_count = collection.count()
    logger.info(f"BNSS Indexing complete. Total records in '{collection_name}': {final_count}")
    
    if final_count == 531:
        logger.info("SUCCESS: BNSS indexing verified perfectly.")
    else:
        logger.error(f"WARNING: Collection count {final_count} does not match expected 531.")

if __name__ == "__main__":
    main()
