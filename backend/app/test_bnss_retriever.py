import os
import sys
import io
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')
import logging
from colorama import init, Fore

from app.services.bnss_retriever import retrieve_bnss
from app.services.vector_store import get_collection_count, get_legal_sections_collection

init(autoreset=True)
logging.basicConfig(level=logging.ERROR)

def test_bnss_retrieval():
    print(Fore.CYAN + "="*50)
    print(Fore.CYAN + "--- BNSS RETRIEVAL TESTS ---")
    print(Fore.CYAN + "="*50)

    # 1. Check data integrity
    bns_count = get_collection_count(collection_name="legal_sections")
    bnss_collection = get_legal_sections_collection(collection_name="legal_sections_bnss")
    bnss_count = bnss_collection.count()
    
    print(f"BNS ChromaDB count: {bns_count} (Expected: 358)")
    print(f"BNSS ChromaDB count: {bnss_count} (Expected: 531)")
    print(Fore.CYAN + "-"*50)

    test_queries = [
        # English
        ("en", "What is the procedure for arrest?"),
        ("en", "What is bail?"),
        ("en", "How is a summons issued?"),
        ("en", "How are criminal proceedings conducted?"),
        # Hindi
        ("hi", "गिरफ्तारी की प्रक्रिया क्या है?"),
        ("hi", "जमानत किसे कहते हैं?"),
        # Marathi
        ("mr", "अटकेची प्रक्रिया काय आहे?"),
        ("mr", "जामीन म्हणजे काय?")
    ]

    for lang, query in test_queries:
        print(Fore.YELLOW + f"Language : {lang}")
        print(Fore.YELLOW + f"Query    : {query}")
        
        results = retrieve_bnss(query, top_k=5)
        
        if not results:
            print(Fore.RED + "  No results returned.")
        
        for rank, res in enumerate(results, start=1):
            sec_num = res.get('section_number')
            title = res.get('section_title')
            dist = res.get('distance')
            print(Fore.GREEN + f"  Rank {rank}: Section {sec_num} | {title} | dist={dist:.4f}")
        print(Fore.CYAN + "-"*50)

if __name__ == "__main__":
    test_bnss_retrieval()
