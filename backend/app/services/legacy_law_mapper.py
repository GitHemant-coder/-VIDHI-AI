"""
Legacy Law Auto-Mapper (IPC / CrPC / IEA -> BNS / BNSS / BSA).

Detects legacy Indian criminal law references in user queries and maps them
to the corresponding 2023 statutory provisions, grounded in the local
BNS, BNSS, and BSA section datasets.
"""

import re
from typing import Optional, Dict, Any, Tuple

from app.services.bns_explorer_service import get_bns_section_by_number
from app.services.bnss_explorer_service import get_bnss_section_by_number
from app.services.bsa_explorer_service import get_bsa_section_by_number

# Curated mappings: (old_act, old_section_upper) -> (new_act, new_section, change_note)
LEGACY_LAW_MAPPINGS: Dict[Tuple[str, str], Tuple[str, str, str]] = {
    # ── IPC -> BNS ────────────────────────────────────────────────
    ("IPC", "34"): ("BNS", "3", "Common intention is consolidated under General Explanations in BNS Section 3(5)."),
    ("IPC", "120B"): ("BNS", "61", "Criminal conspiracy is carried forward with the same ingredients and penalties."),
    ("IPC", "141"): ("BNS", "189", "Unlawful assembly is retained under BNS Section 189 with updated structure."),
    ("IPC", "153A"): ("BNS", "196", "Promoting enmity between groups now explicitly includes electronic communication."),
    ("IPC", "299"): ("BNS", "100", "Definition of culpable homicide is retained unchanged in substance."),
    ("IPC", "300"): ("BNS", "101", "Definition of murder and its exceptions are retained in BNS Section 101."),
    ("IPC", "302"): ("BNS", "103", "Retains death or life imprisonment plus fine, and adds mob lynching by 5+ persons."),
    ("IPC", "304"): ("BNS", "105", "Culpable homicide not amounting to murder is carried forward with revised structure."),
    ("IPC", "304A"): ("BNS", "106", "Causing death by negligence increases maximum imprisonment to 5 years (up to 10 years for hit-and-run)."),
    ("IPC", "304B"): ("BNS", "80", "Dowry death definition and minimum 7-year to life imprisonment are retained."),
    ("IPC", "306"): ("BNS", "108", "Abetment of suicide is retained with imprisonment up to 10 years and fine."),
    ("IPC", "307"): ("BNS", "109", "Attempt to murder is carried forward with the same imprisonment and fine structure."),
    ("IPC", "323"): ("BNS", "115", "Voluntarily causing hurt retains up to 1 year imprisonment and raises maximum fine to ₹10,000."),
    ("IPC", "324"): ("BNS", "118", "Voluntarily causing hurt by dangerous weapons is consolidated under BNS Section 118."),
    ("IPC", "325"): ("BNS", "117", "Voluntarily causing grievous hurt is retained with up to 7 years imprisonment and fine."),
    ("IPC", "354"): ("BNS", "74", "Assault or criminal force to woman with intent to outrage modesty is retained (1–5 years)."),
    ("IPC", "354D"): ("BNS", "78", "Stalking (physical and electronic) is retained with the same penalties."),
    ("IPC", "363"): ("BNS", "137", "Punishment for kidnapping is retained under BNS Section 137."),
    ("IPC", "375"): ("BNS", "63", "Definition of rape is retained with age-of-consent alignment under BNS Section 63."),
    ("IPC", "376"): ("BNS", "64", "Punishment for rape retains minimum 10 years rigorous imprisonment up to life."),
    ("IPC", "376D"): ("BNS", "70", "Gang rape retains minimum 20 years to life imprisonment and adds severe penalties for minors."),
    ("IPC", "379"): ("BNS", "303", "Retains up to 3 years imprisonment/fine and adds community service for first-time petty theft under ₹5,000."),
    ("IPC", "392"): ("BNS", "309", "Punishment for robbery is carried forward under BNS Section 309."),
    ("IPC", "395"): ("BNS", "310", "Dacoity definition and punishment are consolidated under BNS Section 310."),
    ("IPC", "406"): ("BNS", "316", "Criminal breach of trust increases maximum imprisonment from 3 years to 5 years."),
    ("IPC", "420"): ("BNS", "318", "Cheating and dishonestly inducing delivery of property is consolidated under BNS Section 318 (specifically 318(4))."),
    ("IPC", "498A"): ("BNS", "85", "Cruelty by husband or relatives is carried forward under BNS Sections 85 and 86."),
    ("IPC", "499"): ("BNS", "356", "Defamation definition and punishment now include community service as an alternative penalty."),
    ("IPC", "500"): ("BNS", "356", "Defamation punishment is consolidated into BNS Section 356 with community service option."),
    ("IPC", "506"): ("BNS", "351", "Criminal intimidation is carried forward under BNS Section 351."),
    ("IPC", "509"): ("BNS", "79", "Word, gesture or act intended to insult the modesty of a woman is retained."),

    # ── CrPC -> BNSS ──────────────────────────────────────────────
    ("CrPC", "41"): ("BNSS", "35", "Police arrest without warrant rules are retained with mandatory DSP approval for offences <3 years involving seniors/infirm."),
    ("CrPC", "41A"): ("BNSS", "35", "Notice of appearance before police officer is integrated into BNSS Section 35(3)."),
    ("CrPC", "50"): ("BNSS", "47", "Person arrested to be informed of grounds of arrest and right to bail is retained."),
    ("CrPC", "57"): ("BNSS", "58", "24-hour limit on police detention without Magistrate order is retained."),
    ("CrPC", "144"): ("BNSS", "163", "Power to issue order in urgent cases of nuisance or apprehended danger is retained."),
    ("CrPC", "154"): ("BNSS", "173", "FIR registration now explicitly supports Zero FIR and electronic e-FIR within 3 days of signature."),
    ("CrPC", "161"): ("BNSS", "180", "Examination of witnesses by police now permits audio-video recording."),
    ("CrPC", "164"): ("BNSS", "183", "Recording of confessions and statements by Magistrate is retained with electronic/video safeguards."),
    ("CrPC", "167"): ("BNSS", "187", "Procedure when investigation cannot be completed in 24 hours; police custody can be staggered within initial 40/60 days."),
    ("CrPC", "173"): ("BNSS", "193", "Police report (charge sheet) adds mandatory 90-day progress updates to the victim/informant."),
    ("CrPC", "436"): ("BNSS", "478", "Right to bail in bailable offences is retained under BNSS Section 478."),
    ("CrPC", "436A"): ("BNSS", "479", "Maximum detention for undertrial prisoners adds earlier release (1/3rd sentence) for first-time offenders."),
    ("CrPC", "437"): ("BNSS", "480", "Grant of bail in non-bailable offences is retained under BNSS Section 480."),
    ("CrPC", "438"): ("BNSS", "482", "Anticipatory bail (direction for grant of bail to person apprehending arrest) is retained with streamlined conditions."),
    ("CrPC", "439"): ("BNSS", "483", "Special powers of High Court or Court of Session regarding bail are retained."),
    ("CrPC", "482"): ("BNSS", "528", "Saving of inherent powers of High Court is retained unchanged in substance."),

    # ── IEA -> BSA ────────────────────────────────────────────────
    ("IEA", "24"): ("BSA", "22", "Confession caused by inducement, threat or promise is retained with coercion explicitly included."),
    ("IEA", "25"): ("BSA", "23", "Confession to police officer not to be proved is consolidated under BSA Section 23."),
    ("IEA", "27"): ("BSA", "23", "Discovery of fact from information received from accused in custody is integrated into BSA Section 23 proviso."),
    ("IEA", "32"): ("BSA", "26", "Dying declaration and statements by persons who cannot be found are retained under BSA Section 26."),
    ("IEA", "45"): ("BSA", "39", "Opinions of experts now explicitly include examiners of electronic evidence."),
    ("IEA", "65B"): ("BSA", "63", "Admissibility of electronic records now requires a standardized certificate (Schedule) signed by both person in control and an expert."),
    ("IEA", "101"): ("BSA", "104", "Burden of proof principle is retained unchanged under BSA Section 104."),
    ("IEA", "113B"): ("BSA", "118", "Presumption as to dowry death is retained under BSA Section 118."),
    ("IEA", "118"): ("BSA", "124", "Who may testify as a witness is retained under BSA Section 124."),
}

# Patterns like "IPC 420", "IPC Section 302", "Sec. 438 CrPC", "Section 65B of IEA", "Indian Evidence Act 65B"
_ACT_ALIASES = {
    "IPC": r"(?:IPC|I\.P\.C\.|Indian\s+Penal\s+Code)",
    "CrPC": r"(?:CrPC|Cr\.P\.C\.|Code\s+of\s+Criminal\s+Procedure)",
    "IEA": r"(?:IEA|I\.E\.A\.|Indian\s+Evidence\s+Act|Evidence\s+Act)",
}

_ACT_PATTERNS = {
    act: [
        re.compile(rf"\b{alias}\s*(?:section|sec\.?|s\.|धारा|कलम)?\s*(\d+[A-Za-z]?)\b", re.IGNORECASE),
        re.compile(rf"\b(?:section|sec\.?|s\.|धारा|कलम)\s*(\d+[A-Za-z]?)\s*(?:of\s+)?{alias}\b", re.IGNORECASE),
    ]
    for act, alias in _ACT_ALIASES.items()
}


def _fetch_new_section(new_act: str, new_section: str) -> Optional[Dict[str, Any]]:
    if new_act == "BNS":
        return get_bns_section_by_number(new_section)
    if new_act == "BNSS":
        return get_bnss_section_by_number(new_section)
    if new_act == "BSA":
        return get_bsa_section_by_number(new_section)
    return None


def detect_legacy_law_reference(query: str) -> Optional[Dict[str, Any]]:
    """
    Detects an IPC / CrPC / IEA section reference in `query` and returns
    a grounded mapping dict to BNS / BNSS / BSA if found, else None.
    """
    if not query or not query.strip():
        return None

    for old_act, patterns in _ACT_PATTERNS.items():
        for pattern in patterns:
            match = pattern.search(query)
            if not match:
                continue
            old_sec = match.group(1).strip().upper()
            mapped = LEGACY_LAW_MAPPINGS.get((old_act, old_sec))
            if not mapped:
                continue

            new_act, new_sec, change_note = mapped
            sec_record = _fetch_new_section(new_act, new_sec)
            if not sec_record:
                continue

            return {
                "old_act": old_act,
                "old_section": old_sec,
                "new_act": new_act,
                "new_section": str(sec_record.get("section_number", new_sec)),
                "new_title": str(sec_record.get("section_title", "")),
                "change_note": change_note,
                "section_record": sec_record,
            }

    return None
