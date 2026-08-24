import sys
from pathlib import Path

# Add project root / backend directory to Python path if executed directly
current_dir = Path(__file__).resolve().parent
backend_dir = current_dir.parent
sys.path.insert(0, str(backend_dir))

from app.services.pdf_extractor import extract_text_from_pdf


def test_bns_pdf_extraction():
    """
    Test script to verify text extraction from BNS.pdf.
    """
    # Locate legal_documents/BNS.pdf relative to project root
    project_root = backend_dir.parent
    bns_pdf_path = project_root / "legal_documents" / "BNS.pdf"

    print(f"Loading PDF from: {bns_pdf_path.resolve()}\n")

    try:
        pages_data = extract_text_from_pdf(bns_pdf_path)
        total_pages = len(pages_data)

        print("==================================================")
        print(f"SUCCESS: Extracted text from BNS.pdf")
        print(f"Total Number of Pages: {total_pages}")
        print("==================================================\n")

        if total_pages >= 1:
            print("--- FIRST PAGE (Page 1) ---")
            print(pages_data[0]["text"][:1000])  # Print first 1000 chars preview
            print("\n" + "-" * 40 + "\n")

        if total_pages >= 2:
            print("--- SECOND PAGE (Page 2) ---")
            print(pages_data[1]["text"][:1000])  # Print first 1000 chars preview
            print("\n" + "-" * 40 + "\n")

        if total_pages >= 1:
            last_page = pages_data[-1]
            print(f"--- LAST PAGE (Page {last_page['page_number']}) ---")
            print(last_page["text"][:1000])  # Print first 1000 chars preview
            print("\n" + "-" * 40 + "\n")

    except Exception as e:
        print(f"ERROR extracting text from BNS.pdf: {e}")


if __name__ == "__main__":
    test_bns_pdf_extraction()
