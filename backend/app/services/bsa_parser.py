import os
import re
import json
from pathlib import Path
from typing import List, Dict, Any, Union

from app.services.pdf_extractor import extract_text_from_pdf

# Official statutory titles for BSA 2023 sections 1 to 170
BSA_SECTION_TITLES = {
    "1": "Short title, application and commencement.",
    "2": "Definitions.",
    "3": "Evidence may be given of facts in issue and relevant facts.",
    "4": "Relevancy of facts forming part of same transaction.",
    "5": "Facts which are occasion, cause or effect of facts in issue or relevant facts.",
    "6": "Motive, preparation and previous or subsequent conduct.",
    "7": "Facts necessary to explain or introduce fact in issue or relevant facts.",
    "8": "Things said or done by conspirator in reference to common design.",
    "9": "When facts not otherwise relevant become relevant.",
    "10": "Facts tending to enable Court to determine amount are relevant in suits for damages.",
    "11": "Facts relevant when right or custom is in question.",
    "12": "Facts showing existence of state of mind, or of body or bodily feeling.",
    "13": "Facts bearing on question whether act was accidental or intentional.",
    "14": "Existence of course of business when relevant.",
    "15": "Admission defined.",
    "16": "Admission by party to proceeding or his agent.",
    "17": "Admissions by persons whose position must be proved as against party to suit.",
    "18": "Admissions by persons expressly referred to by party to suit.",
    "19": "Proof of admissions against persons making them, and by or on their behalf.",
    "20": "When oral admissions as to contents of documents are relevant.",
    "21": "Admissions in civil cases when relevant.",
    "22": "Confession caused by inducement, threat or promise, when irrelevant in criminal proceeding.",
    "23": "Confession to police officer.",
    "24": "Consideration of proved confession affecting person making it and others jointly under trial for same offence.",
    "25": "Admissions not conclusive proof, but may estop.",
    "26": "Cases in which statement of relevant fact by person who is dead or cannot be found, etc., is relevant.",
    "27": "Relevancy of certain evidence for proving, in subsequent proceeding, truth of facts therein stated.",
    "28": "Entries in books of account including those maintained in an electronic form when relevant.",
    "29": "Relevancy of entry in public record or an electronic record made in performance of duty.",
    "30": "Relevancy of statements in maps, charts and plans.",
    "31": "Relevancy of statement as to fact of public nature contained in certain Acts or notifications.",
    "32": "Relevancy of statements as to any law contained in law books including an electronic or digital form.",
    "33": "What evidence to be given when statement forms part of a conversation, document, electronic record, book or series of letters or papers.",
    "34": "Previous judgments relevant to bar a second suit or trial.",
    "35": "Relevancy of certain judgments in probate, etc., jurisdiction.",
    "36": "Relevancy and effect of judgments, orders or decrees, other than those mentioned in section 35.",
    "37": "Judgments, orders or decrees, other than those mentioned in sections 34, 35 and 36, when relevant.",
    "38": "Fraud or collusion in obtaining judgment, or incompetency of Court, may be proved.",
    "39": "Opinions of experts.",
    "40": "Facts bearing upon opinions of experts.",
    "41": "Opinion as to handwriting and signature, when relevant.",
    "42": "Opinion as to electronic signature, when relevant.",
    "43": "Opinion as to existence of general custom or right, when relevant.",
    "44": "Opinion as to usages, tenets, etc., when relevant.",
    "45": "Opinion on relationship, when relevant.",
    "46": "Grounds of opinion, when relevant.",
    "47": "In civil cases character to prove conduct imputed, irrelevant.",
    "48": "In criminal cases previous good character relevant.",
    "49": "Evidence of character or previous sexual experience not relevant in certain cases.",
    "50": "Previous bad character not relevant, except in reply.",
    "51": "Fact judicially noticeable need not be proved.",
    "52": "Facts of which Court shall take judicial notice.",
    "53": "Facts admitted need not be proved.",
    "54": "Proof of facts by oral evidence.",
    "55": "Oral evidence must be direct.",
    "56": "Proof of contents of documents.",
    "57": "Primary evidence.",
    "58": "Secondary evidence.",
    "59": "Proof of documents by primary evidence.",
    "60": "Cases in which secondary evidence relating to documents may be given.",
    "61": "Electronic or digital record.",
    "62": "Special provisions as to evidence relating to electronic record.",
    "63": "Admissibility of electronic records.",
    "64": "Rules as to notice to produce.",
    "65": "Proof of signature and handwriting of person alleged to have signed or written document produced.",
    "66": "Proof as to electronic signature.",
    "67": "Proof of execution of document required by law to be attested.",
    "68": "Proof where no attesting witness found.",
    "69": "Admission of execution by party to attested document.",
    "70": "Proof when attesting witness denies execution.",
    "71": "Proof of document not required by law to be attested.",
    "72": "Comparison of signature, writing or seal with others admitted or proved.",
    "73": "Proof as to verification of digital signature.",
    "74": "Public and private documents.",
    "75": "Private documents.",
    "76": "Certified copies of public documents.",
    "77": "Proof of documents by production of certified copies.",
    "78": "Proof of other official documents.",
    "79": "Presumption as to genuineness of certified copies.",
    "80": "Presumption as to documents produced as record of evidence, etc.",
    "81": "Presumption as to Gazettes, newspapers, and other documents.",
    "82": "Presumption as to Gazettes in electronic or digital record.",
    "83": "Presumption as to maps or plans made by authority of Government.",
    "84": "Presumption as to collections of laws and reports of decisions.",
    "85": "Presumption as to powers-of-attorney.",
    "86": "Presumption as to electronic agreements.",
    "87": "Presumption as to electronic records and electronic signatures.",
    "88": "Presumption as to Electronic Signature Certificates.",
    "89": "Presumption as to certified copies of foreign judicial records.",
    "90": "Presumption as to books, maps and charts.",
    "91": "Presumption as to electronic messages.",
    "92": "Presumption as to due execution, etc., of documents not produced.",
    "93": "Presumption as to documents thirty years old.",
    "94": "Presumption as to electronic records five years old.",
    "95": "Evidence of terms of contracts, grants and other dispositions of property reduced to form of document.",
    "96": "Exclusion of evidence of oral agreement.",
    "97": "Exclusion of evidence to explain or amend ambiguous document.",
    "98": "Exclusion of evidence against application of document to existing facts.",
    "99": "Evidence as to document unmeaning in reference to existing facts.",
    "100": "Evidence as to application of language which can apply to one only of several persons or things.",
    "101": "Evidence as to application of language to one of two sets of facts, to neither of which the whole correctly applies.",
    "102": "Evidence as to meaning of illegible characters, etc.",
    "103": "Who may give evidence of agreement varying terms of document.",
    "104": "Burden of proof.",
    "105": "On whom burden of proof lies.",
    "106": "Burden of proof as to particular fact.",
    "107": "Burden of proving fact necessary to be proved to make evidence admissible.",
    "108": "Burden of proving that case of accused comes within exceptions.",
    "109": "Burden of proving fact especially within knowledge.",
    "110": "Burden of proving death of person known to have been alive within thirty years.",
    "111": "Burden of proving that person is alive who has not been heard of for seven years.",
    "112": "Burden of proof as to relationship in the cases of partners, landlord and tenant, principal and agent.",
    "113": "Burden of proof as to ownership.",
    "114": "Proof of good faith in transactions where one party is in relation of active confidence.",
    "115": "Birth during marriage, conclusive proof of legitimacy.",
    "116": "Presumption as to abetment of suicide by a married woman.",
    "117": "Presumption as to dowry death.",
    "118": "Court may presume existence of certain facts.",
    "119": "Presumption as to absence of consent in certain prosecution for rape.",
    "120": "Estoppel.",
    "121": "Estoppel of tenant and of licensee of person in possession.",
    "122": "Estoppel of acceptor of bill of exchange, bailee or licensee.",
    "123": "Who may testify.",
    "124": "Witness unable to communicate verbally.",
    "125": "Competency of husband and wife as witnesses in certain cases.",
    "126": "Judges and Magistrates.",
    "127": "Communications during marriage.",
    "128": "Evidence as to affairs of State.",
    "129": "Official communications.",
    "130": "Information as to commission of offences.",
    "131": "Professional communications.",
    "132": "Privilege not waived by volunteering evidence.",
    "133": "Confidential communications with legal advisers.",
    "134": "Production of title-deeds of witness not a party.",
    "135": "Production of documents or electronic records which another person, having possession, could refuse to produce.",
    "136": "Witness not excused from answering on ground that answer will criminate.",
    "137": "Accomplice.",
    "138": "Number of witnesses.",
    "139": "Order of production and examination of witnesses.",
    "140": "Judge to decide as to admissibility of evidence.",
    "141": "Examination of witnesses.",
    "142": "Order of examinations.",
    "143": "Cross-examination of person called to produce a document.",
    "144": "Witnesses to character.",
    "145": "Leading questions.",
    "146": "When leading questions must not be asked.",
    "147": "When leading questions may be asked.",
    "148": "Evidence as to matters in writing.",
    "149": "Cross-examination as to previous statements in writing.",
    "150": "Questions lawful in cross-examination.",
    "151": "When witness to be compelled to answer.",
    "152": "Court to decide when question shall be asked and when witness compelled to answer.",
    "153": "Question not to be asked without reasonable grounds.",
    "154": "Procedure of Court in case of question being asked without reasonable grounds.",
    "155": "Indecent and scandalous questions.",
    "156": "Questions intended to insult or annoy.",
    "157": "Exclusion of evidence to contradict answers to questions testing veracity.",
    "158": "Question by party to his own witness.",
    "159": "Impeaching credit of witness.",
    "160": "Questions tending to corroborate evidence of relevant fact, admissible.",
    "161": "Former statements of witness may be proved to corroborate later testimony as to same fact.",
    "162": "What matters may be proved in connection with proved statement relevant under section 26 or 27.",
    "163": "Refreshing memory.",
    "164": "Right of adverse party as to writing used to refresh memory.",
    "165": "Production of documents.",
    "166": "Giving, as evidence, of document called for and produced on notice.",
    "167": "Using, as evidence, of document production of which was refused on notice.",
    "168": "Judge's power to put questions or order production.",
    "169": "No new trial for improper admission or rejection of evidence.",
    "170": "Repeal and savings."
}

# Chapter mappings based on official Act structure
CHAPTER_RANGES = [
    (1, 2, "CHAPTER I", "PRELIMINARY"),
    (3, 50, "CHAPTER II", "RELEVANCY OF FACTS"),
    (51, 53, "CHAPTER III", "FACTS WHICH NEED NOT BE PROVED"),
    (54, 55, "CHAPTER IV", "OF ORAL EVIDENCE"),
    (56, 94, "CHAPTER V", "OF DOCUMENTARY EVIDENCE"),
    (95, 103, "CHAPTER VI", "OF THE EXCLUSION OF THE ORAL BY DOCUMENTARY EVIDENCE"),
    (104, 119, "CHAPTER VII", "OF THE BURDEN OF PROOF"),
    (120, 122, "CHAPTER VIII", "ESTOPPEL"),
    (123, 138, "CHAPTER IX", "OF WITNESSES"),
    (139, 168, "CHAPTER X", "OF EXAMINATION OF WITNESSES"),
    (169, 169, "CHAPTER XI", "OF IMPROPER ADMISSION AND REJECTION OF EVIDENCE"),
    (170, 170, "CHAPTER XII", "REPEAL AND SAVINGS")
]


def get_chapter_for_section(sec_num: int):
    for start, end, chap_num, chap_title in CHAPTER_RANGES:
        if start <= sec_num <= end:
            return chap_num, chap_title
    return "CHAPTER I", "PRELIMINARY"


def is_noise_line(line: str, page_num: int) -> bool:
    l = line.strip()
    if not l:
        return True
    if l == str(page_num):
        return True
    if "THE GAZETTE OF INDIA EXTRAORDINARY" in l:
        return True
    if "MINISTRY OF LAW AND JUSTICE" in l:
        return True
    if "1st day of July, 2024" in l or "vide notification No." in l:
        return True
    if l in ("THE BHARATIYA SAKSHYA ADHINIYAM, 2023", "NO. 47 OF 2023", "ARRANGEMENT OF SECTIONS", "SECTIONS"):
        return True
    if l.startswith("_______") or l.startswith("------"):
        return True
    if "EXTRAORDINARY" in l or "PUBLISHED BY AUTHORITY" in l or "REGISTERED NO." in l:
        return True
    return False


def parse_bsa_pdf(
    pdf_path: Union[str, Path],
    output_json_path: Union[str, Path, None] = None
) -> List[Dict[str, Any]]:
    """
    Parses Bharatiya Sakshya Adhiniyam (BSA) PDF into structured legal section records.
    """
    pdf_path = Path(pdf_path)
    if not pdf_path.is_file():
        raise FileNotFoundError(f"PDF file not found at: {pdf_path.resolve()}")

    raw_pages = extract_text_from_pdf(pdf_path)

    # Pages 1 to 45 contain sections 1 to 170.
    body_pages = [p for p in raw_pages if 1 <= p["page_number"] <= 45]

    sec_start_pattern = re.compile(r'^\s*(\d+)\s*\.\s*(.*)', re.UNICODE)

    parsed_sections: List[Dict[str, Any]] = []
    current_sec: Union[Dict[str, Any], None] = None
    expected_sec_num = 1

    for p in body_pages:
        page_num = p["page_number"]
        lines = p["text"].split("\n")

        for line in lines:
            if is_noise_line(line, page_num):
                continue

            stripped = line.strip()
            if "THE SCHEDULE" in stripped:
                break

            # Check if this line starts a new section
            sec_match = sec_start_pattern.match(stripped)
            is_new_section = False
            if sec_match:
                candidate_num_str = sec_match.group(1)
                try:
                    candidate_num = int(candidate_num_str)
                    # We expect strictly sequential section numbers 1 to 170
                    if candidate_num == expected_sec_num:
                        is_new_section = True
                except ValueError:
                    pass

            if is_new_section:
                sec_num = str(expected_sec_num)
                sec_num_int = expected_sec_num
                expected_sec_num += 1

                chap_num, chap_title = get_chapter_for_section(sec_num_int)
                title = BSA_SECTION_TITLES.get(sec_num, f"Section {sec_num}")

                remainder = sec_match.group(2).strip()

                if current_sec:
                    # Finalize text
                    # Remove side-note fragments from bottom if present
                    text_content = "\n".join(current_sec["_text_lines"]).strip()
                    current_sec["text"] = text_content
                    del current_sec["_text_lines"]
                    parsed_sections.append(current_sec)

                current_sec = {
                    "act": "BSA",
                    "act_name": "Bharatiya Sakshya Adhiniyam, 2023",
                    "chapter_number": chap_num,
                    "chapter_title": chap_title,
                    "section_number": sec_num,
                    "section_title": title,
                    "text": "",
                    "source_pages": [page_num],
                    "_text_lines": [f"{sec_num}. {title}\n{remainder}".strip() if remainder else f"{sec_num}. {title}"]
                }
            else:
                if current_sec:
                    # Ignore standalone chapter markers that appear inline
                    if re.match(r'^(PART\s+[IVXLCDM]+|CHAPTER\s+[IVXLCDM]+)$', stripped, re.IGNORECASE):
                        continue
                    current_sec["_text_lines"].append(stripped)
                    if page_num not in current_sec["source_pages"]:
                        current_sec["source_pages"].append(page_num)

    # Finalize last section (170)
    if current_sec:
        current_sec["text"] = "\n".join(current_sec["_text_lines"]).strip()
        del current_sec["_text_lines"]
        parsed_sections.append(current_sec)

    if output_json_path is None:
        project_root = pdf_path.resolve().parent.parent
        output_json_path = project_root / "data" / "processed" / "bsa_sections.json"
    else:
        output_json_path = Path(output_json_path)

    output_json_path.parent.mkdir(parents=True, exist_ok=True)

    with open(output_json_path, "w", encoding="utf-8") as f:
        json.dump(parsed_sections, f, indent=2, ensure_ascii=False)

    print(f"Successfully saved {len(parsed_sections)} sections to {output_json_path.resolve()}")
    return parsed_sections
