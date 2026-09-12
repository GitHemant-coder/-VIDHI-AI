"""
BNS Section Comparison Service.

Provides dedicated, read-only side-by-side structured comparison
of any two sections from Bharatiya Nyaya Sanhita, 2023.

Guarantees:
- Directly uses data/processed/bns_sections.json via bns_explorer_service.
- Zero dependency on ChromaDB, embeddings, or Gemini.
- Full validation for section presence and existence.
"""

import logging
from typing import Dict, Any, Tuple, Optional

from app.services.bns_explorer_service import get_bns_section_by_number

logger = logging.getLogger("bns-comparison")


class BnsComparisonError(Exception):
    """Base exception for BNS comparison errors."""
    pass


class BnsSectionNotFoundError(BnsComparisonError):
    """Raised when one or both sections cannot be found in the dataset."""
    def __init__(self, section_number: str, message: Optional[str] = None):
        self.section_number = section_number
        super().__init__(message or f"BNS Section '{section_number}' not found.")


def compare_sections(section1: Optional[str], section2: Optional[str]) -> Dict[str, Any]:
    """
    Compares two BNS sections by retrieving their complete structured records.
    
    Raises:
        ValueError: If either section1 or section2 parameter is missing or blank.
        BnsSectionNotFoundError: If either section cannot be found in the 358 BNS sections.
    """
    if not section1 or not str(section1).strip():
        raise ValueError("Parameter 'section1' is required.")
    if not section2 or not str(section2).strip():
        raise ValueError("Parameter 'section2' is required.")

    s1_clean = str(section1).strip()
    s2_clean = str(section2).strip()

    sec1 = get_bns_section_by_number(s1_clean)
    sec2 = get_bns_section_by_number(s2_clean)

    missing = []
    if sec1 is None:
        missing.append(s1_clean)
    if sec2 is None and s2_clean != s1_clean:
        missing.append(s2_clean)
    elif sec2 is None and s2_clean == s1_clean:
        # Same section number requested and both missing
        pass

    if missing:
        raise BnsSectionNotFoundError(
            section_number=", ".join(missing),
            message=f"BNS section(s) not found: {', '.join(missing)}. Please verify section numbers."
        )

    return {
        "section1": sec1,
        "section2": sec2
    }
