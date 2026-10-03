import os
import json
import logging
from pathlib import Path
from colorama import init, Fore

from app.services.vector_store import get_legal_sections_collection, get_collection_count
from app.services.embedding_service import get_embedding_service

init(autoreset=True)
logging.basicConfig(level=logging.INFO, format='%(message)s')
logger = logging.getLogger(__name__)

def run_tests():
    print(Fore.CYAN + "="*50)
    print(Fore.CYAN + "--- BNSS EMBEDDINGS VALIDATION TEST ---")
    print(Fore.CYAN + "="*50)

    # 1. Test embedding model loads successfully & dimension
    try:
        embedding_service = get_embedding_service()
        dim = embedding_service.get_embedding_dimension()
        if dim == 384:
            print(Fore.GREEN + f"PASS: Embedding model loaded successfully. Dimension = {dim}")
        else:
            print(Fore.RED + f"FAIL: Embedding model loaded but dimension is {dim} (expected 384)")
    except Exception as e:
        print(Fore.RED + f"FAIL: Failed to load embedding model. {e}")
        return

    # 2. Test BNSS JSON count
    project_root = Path(__file__).resolve().parent.parent.parent
    bnss_data_path = project_root / "data" / "processed" / "bnss_sections.json"
    try:
        with open(bnss_data_path, 'r', encoding='utf-8') as f:
            sections = json.load(f)
        if len(sections) == 531:
            print(Fore.GREEN + "PASS: BNSS JSON record count is 531")
        else:
            print(Fore.RED + f"FAIL: BNSS JSON record count is {len(sections)} (expected 531)")
    except Exception as e:
        print(Fore.RED + f"FAIL: Failed to load BNSS JSON. {e}")

    # 3. Test BNS ChromaDB collection count (must be 358)
    try:
        bns_count = get_collection_count(collection_name="legal_sections")
        if bns_count == 358:
            print(Fore.GREEN + "PASS: BNS ChromaDB collection 'legal_sections' count is 358")
        else:
            print(Fore.RED + f"FAIL: BNS ChromaDB collection 'legal_sections' count is {bns_count} (expected 358)")
    except Exception as e:
        print(Fore.RED + f"FAIL: Failed to check BNS ChromaDB collection. {e}")

    # 4. Test BNSS ChromaDB collection count (must be 531)
    try:
        bnss_collection = get_legal_sections_collection(collection_name="legal_sections_bnss")
        bnss_count = bnss_collection.count()
        if bnss_count == 531:
            print(Fore.GREEN + "PASS: BNSS ChromaDB collection 'legal_sections_bnss' exists and count is 531")
        else:
            print(Fore.RED + f"FAIL: BNSS ChromaDB collection 'legal_sections_bnss' count is {bnss_count} (expected 531)")
    except Exception as e:
        print(Fore.RED + f"FAIL: Failed to check BNSS ChromaDB collection. {e}")

    # 5. Check metadata, legal text, section numbers for a sample
    try:
        sample = bnss_collection.get(limit=1)
        if sample and len(sample["ids"]) > 0:
            doc = sample["documents"][0]
            meta = sample["metadatas"][0]
            sec_id = sample["ids"][0]
            
            if "act" in meta and meta["act"] == "BNSS" and "section_number" in meta:
                print(Fore.GREEN + f"PASS: Metadata preserved. Sample ID: {sec_id}")
            else:
                print(Fore.RED + f"FAIL: Metadata missing or incorrect. Meta: {meta}")
                
            if len(doc) > 0 and "Section" in doc:
                print(Fore.GREEN + "PASS: Legal text exists in documents.")
            else:
                print(Fore.RED + f"FAIL: Document text suspicious. Doc snippet: {doc[:50]}")
        else:
            print(Fore.RED + "FAIL: Could not retrieve a sample from BNSS collection.")
    except Exception as e:
        print(Fore.RED + f"FAIL: Failed to retrieve sample. {e}")

    print(Fore.CYAN + "="*50)
    print(Fore.CYAN + "--- BASIC SEMANTIC RETRIEVAL TEST ---")
    print(Fore.CYAN + "="*50)

    test_queries = [
        "How is a summons issued?",
        "What is the procedure for arrest?",
        "What is bail?",
        "How are criminal proceedings conducted?"
    ]

    for q in test_queries:
        print(f"\nQuery: '{q}'")
        try:
            q_emb = embedding_service.encode_queries(q)
            results = bnss_collection.query(
                query_embeddings=[q_emb],
                n_results=1
            )
            
            if results and results['ids'] and len(results['ids'][0]) > 0:
                top_id = results['ids'][0][0]
                top_dist = results['distances'][0][0]
                top_meta = results['metadatas'][0][0]
                print(Fore.GREEN + f"  -> Top Match: {top_id} | {top_meta.get('section_title', 'No Title')} | dist={top_dist:.4f}")
            else:
                print(Fore.RED + f"  -> No results returned for query.")
        except Exception as e:
            print(Fore.RED + f"  -> Error executing query: {e}")

    print(Fore.CYAN + "="*50)

if __name__ == "__main__":
    run_tests()
