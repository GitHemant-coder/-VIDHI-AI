import json
import logging
from pathlib import Path
from tqdm import tqdm

from app.services.vector_store import get_legal_sections_collection, BSA_COLLECTION_NAME
from app.services.embedding_service import get_embedding_service

# Setup logging
logging.basicConfig(level=logging.INFO, format='%(levelname)s: %(message)s')
logger = logging.getLogger(__name__)

def index_bsa_sections():
    logger.info("Starting BSA indexing process...")

    # Load BSA dataset
    project_root = Path(__file__).resolve().parent.parent.parent
    bsa_data_path = project_root / "data" / "processed" / "bsa_sections.json"
    if not bsa_data_path.exists():
        logger.error(f"BSA dataset not found at {bsa_data_path}")
        return

    with open(bsa_data_path, 'r', encoding='utf-8') as f:
        sections = json.load(f)

    logger.info(f"Loaded {len(sections)} sections from {bsa_data_path.name}.")
    
    if len(sections) != 170:
        logger.error(f"Validation failed: expected 170 records, got {len(sections)}.")
        return

    # Initialize Embedding service
    embedding_service = get_embedding_service()
    
    # Initialize ChromaDB collection for BSA
    collection_name = BSA_COLLECTION_NAME
    logger.info(f"Initializing ChromaDB collection: '{collection_name}'")
    collection = get_legal_sections_collection(collection_name=collection_name)
    
    # Prepare batch data
    ids = []
    documents = []
    passages = []
    metadatas = []
    
    logger.info("Encoding legal sections...")
    for sec in tqdm(sections, desc="Encoding BSA"):
        sec_num = str(sec.get("section_number", ""))
        sec_id = f"BSA_{sec_num}"
        
        chap_num = sec.get("chapter_number", "")
        chap_title = sec.get("chapter_title", "")
        sec_title = sec.get("section_title", "")
        text = sec.get("text", "")
        
        # Build passage for embedding with chapter and title context
        passage = f"Section {sec_num}: {sec_title}\n{chap_num}: {chap_title}\n\n{text}"
        
        # Stored document
        stored_doc = text if text else f"Section {sec_num}. {sec_title}"
        
        # Metadata
        metadata = {
            "act": "BSA",
            "act_name": "Bharatiya Sakshya Adhiniyam, 2023",
            "chapter_number": chap_num,
            "chapter_title": chap_title,
            "section_number": sec_num,
            "section_title": sec_title,
            "source_pages": json.dumps(sec.get("source_pages", [])),
            "total_sections": 170
        }
        
        ids.append(sec_id)
        passages.append(passage)
        documents.append(stored_doc)
        metadatas.append(metadata)

    # Generate embeddings in batches
    embeddings = embedding_service.encode_passages(passages, batch_size=32)

    # Store in ChromaDB in batches
    BATCH_SIZE = 50
    logger.info("Storing records in ChromaDB...")
    
    for i in tqdm(range(0, len(ids), BATCH_SIZE), desc="Indexing BSA"):
        collection.upsert(
            ids=ids[i:i+BATCH_SIZE],
            embeddings=embeddings[i:i+BATCH_SIZE],
            documents=documents[i:i+BATCH_SIZE],
            metadatas=metadatas[i:i+BATCH_SIZE]
        )

    # Verify count
    final_count = collection.count()
    logger.info(f"BSA Indexing complete. Total records in '{collection_name}': {final_count}")
    
    if final_count == 170:
        logger.info("SUCCESS: BSA indexing verified perfectly (170/170 sections).")
    else:
        logger.error(f"WARNING: Collection count {final_count} does not match expected 170.")


if __name__ == "__main__":
    index_bsa_sections()
