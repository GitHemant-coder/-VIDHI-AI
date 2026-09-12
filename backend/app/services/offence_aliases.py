"""
Multilingual offence names for retrieval only. These are search labels, not
substitutes for the statute text. Keys are normalized English section titles.
"""

from typing import List

# Exact-title aliases (short primary offence titles / punishment titles).
TITLE_ALIASES = {
    "theft": ["theft", "चोरी", "चोरी"],
    "murder": ["murder", "हत्या", "खून", "खून"],
    "punishment for murder": [
        "punishment for murder",
        "हत्या की सजा",
        "हत्या के लिए सजा",
        "खून की सजा",
        "हत्यासाठी शिक्षा",
        "खुनाची शिक्षा",
    ],
    "rape": ["rape", "बलात्कार", "बलात्कार"],
    "kidnapping": ["kidnapping", "अपहरण", "अपहरण"],
}


def labels_for_title(title: str) -> List[str]:
    key = " ".join((title or "").strip().rstrip(".").lower().split())
    return list(TITLE_ALIASES.get(key, []))
