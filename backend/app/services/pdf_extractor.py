import os
from pathlib import Path
from typing import List, Dict, Union
import pypdf


def extract_text_from_pdf(pdf_path: Union[str, Path]) -> List[Dict[str, Union[int, str]]]:
    """
    Extracts text page-by-page from a given PDF document.

    Args:
        pdf_path (str | Path): Absolute or relative path to the PDF file.

    Returns:
        List[Dict[str, Union[int, str]]]: A list of dictionaries containing page numbers and extracted text.
        Structure:
        [
            {
                "page_number": 1,
                "text": "Page content string..."
            },
            ...
        ]

    Raises:
        FileNotFoundError: If the provided pdf_path does not exist.
        Exception: If the PDF reading fails.
    """
    path = Path(pdf_path)

    if not path.is_file():
        raise FileNotFoundError(f"PDF file not found at: {path.resolve()}")

    extracted_pages = []

    # Open and read the PDF file
    reader = pypdf.PdfReader(str(path))
    
    for page_idx, page in enumerate(reader.pages, start=1):
        # Extract text from the page (returns empty string if page contains no text)
        page_text = page.extract_text() or ""
        
        extracted_pages.append({
            "page_number": page_idx,
            "text": page_text
        })

    return extracted_pages
