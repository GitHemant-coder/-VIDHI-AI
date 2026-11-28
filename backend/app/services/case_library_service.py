"""
Criminal Case Library Service.

Provides a local-first, structured repository for landmark Indian criminal-law
and criminal-procedure court decisions (Supreme Court of India).

Architecture:
  CaseRepository (Abstract Base Class)
      └── LocalCaseRepository (SQLite implementation using data/cases.db)
"""

import json
import sqlite3
import logging
from abc import ABC, abstractmethod
from pathlib import Path
from typing import List, Optional, Dict, Any

logger = logging.getLogger("case-library")

_service_dir = Path(__file__).resolve().parent
_backend_dir = _service_dir.parent.parent
_project_root = _backend_dir.parent

DB_DIR = _project_root / "data"
DB_DIR.mkdir(parents=True, exist_ok=True)
DB_PATH = DB_DIR / "cases.db"


SEED_CASES = [
    {
        "id": "dk_basu_1997",
        "case_name": "D.K. Basu v. State of West Bengal",
        "court": "Supreme Court of India",
        "year": 1997,
        "citation": "(1997) 1 SCC 416 / AIR 1997 SC 610",
        "case_number": "Writ Petition (Crl.) No. 592 of 1987",
        "category": "Arrest & Custody",
        "subcategory": "Custodial Violence & Arrest Guidelines",
        "facts_summary": "A letter regarding custodial deaths and violence in police stations was treated as a Writ Petition by the Supreme Court to address widespread police atrocities and custodial torture.",
        "legal_issue": "Whether fundamental rights under Articles 21 and 22 of the Constitution are violated by custodial violence, and what mandatory safeguards must be observed by law enforcement during arrest and detention.",
        "decision_summary": "The Supreme Court laid down 11 mandatory guidelines (D.K. Basu Guidelines) for police officers making arrests, including wearing clear identification, preparing an arrest memo, informing relatives, and mandatory medical examination.",
        "significance": "Landmark precedent establishing binding safeguards against custodial torture and unconstitutional detention, forming the statutory backbone of modern criminal procedure arrest rules.",
        "relevant_bns_sections": ["112", "198"],
        "relevant_bnss_sections": ["35", "36", "37", "40", "53"],
        "relevant_constitution_articles": ["21", "22"],
        "source_name": "Indian Kanoon / Supreme Court of India",
        "source_url": "https://indiankanoon.org/",
        "judgment_url": "https://indiankanoon.org/doc/501198/",
        "judgment_date": "1996-12-18",
        "verified": 1,
        "verified_date": "2026-10-03"
    },
    {
        "id": "arnesh_kumar_2014",
        "case_name": "Arnesh Kumar v. State of Bihar",
        "court": "Supreme Court of India",
        "year": 2014,
        "citation": "(2014) 8 SCC 273 / AIR 2014 SC 2756",
        "case_number": "Criminal Appeal No. 1277 of 2014",
        "category": "Arrest & Custody",
        "subcategory": "Preventing Unnecessary Arrests",
        "facts_summary": "The appellant sought anticipatory bail in matrimonial harassment proceedings. The Supreme Court observed routine, mechanical arrests by police without establishing statutory necessity.",
        "legal_issue": "Whether police officers can routinely arrest accused persons in offences punishable with imprisonment up to 7 years without satisfying statutory necessity criteria.",
        "decision_summary": "The Supreme Court mandated that police must satisfy a statutory checklist of necessity before making an arrest. Magistrates must independently verify compliance before authorizing judicial detention.",
        "significance": "Crucial precedent protecting individual liberty against arbitrary and mechanical police arrests in offences carrying less than 7 years imprisonment.",
        "relevant_bns_sections": ["85", "86"],
        "relevant_bnss_sections": ["35", "36", "187"],
        "relevant_constitution_articles": ["21"],
        "source_name": "Indian Kanoon / Supreme Court of India",
        "source_url": "https://indiankanoon.org/",
        "judgment_url": "https://indiankanoon.org/doc/175685797/",
        "judgment_date": "2014-07-02",
        "verified": 1,
        "verified_date": "2026-10-03"
    },
    {
        "id": "lalita_kumari_2014",
        "case_name": "Lalita Kumari v. Government of Uttar Pradesh",
        "court": "Supreme Court of India",
        "year": 2014,
        "citation": "(2014) 2 SCC 1 / AIR 2014 SC 187",
        "case_number": "Writ Petition (Crl.) No. 68 of 2008",
        "category": "FIR & Investigation",
        "subcategory": "Mandatory FIR Registration",
        "facts_summary": "A father filed a petition alleging police refused to register an FIR regarding his minor daughter's kidnapping despite receiving information disclosing a cognizable offence.",
        "legal_issue": "Whether registration of First Information Report (FIR) is mandatory upon receipt of information disclosing a cognizable offence.",
        "decision_summary": "A 5-Judge Constitution Bench held that registration of an FIR is mandatory if the information discloses a cognizable offence. Preliminary inquiry is allowed only in narrow, specified categories with strict timeframes.",
        "significance": "Definitive authority prohibiting police inaction or discretion in registering FIRs when a cognizable crime is reported.",
        "relevant_bns_sections": ["137", "140"],
        "relevant_bnss_sections": ["173", "174", "175"],
        "relevant_constitution_articles": ["21"],
        "source_name": "Supreme Court of India Official Portal",
        "source_url": "https://www.sci.gov.in/",
        "judgment_url": None,
        "judgment_date": "2013-11-12",
        "verified": 1,
        "verified_date": "2026-10-03"
    },
    {
        "id": "satender_antil_2022",
        "case_name": "Satender Kumar Antil v. Central Bureau of Investigation",
        "court": "Supreme Court of India",
        "year": 2022,
        "citation": "(2022) 10 SCC 51 / 2022 LiveLaw (SC) 577",
        "case_number": "Miscellaneous Application No. 5190 of 2021",
        "category": "Bail & Personal Liberty",
        "subcategory": "Bail Jurisprudence & Guidelines",
        "facts_summary": "The Supreme Court examined severe overcrowding of undertrial prisoners in Indian jails due to mechanical rejections of bail applications.",
        "legal_issue": "Whether the criminal justice system requires comprehensive bail guidelines and statutory bail reform to prevent unjustified undertrial detention.",
        "decision_summary": "The Supreme Court issued comprehensive guidelines categorizing offences into four groups (A, B, C, D) and directed strict adherence to the principle 'Bail is the rule, jail is the exception'.",
        "significance": "Primary contemporary landmark judgment reforming bail administration, undertrial rights, and speedy bail disposal across Indian courts.",
        "relevant_bns_sections": ["4", "303", "316"],
        "relevant_bnss_sections": ["478", "479", "480", "481"],
        "relevant_constitution_articles": ["21"],
        "source_name": "Supreme Court of India Official Portal",
        "source_url": "https://www.sci.gov.in/",
        "judgment_url": None,
        "judgment_date": "2022-07-11",
        "verified": 1,
        "verified_date": "2026-10-03"
    },
    {
        "id": "bhajan_lal_1992",
        "case_name": "State of Haryana v. Bhajan Lal",
        "court": "Supreme Court of India",
        "year": 1992,
        "citation": "1992 Supp (1) SCC 335 / AIR 1992 SC 604",
        "case_number": "Civil Appeal No. 5417 of 1990",
        "category": "FIR & Investigation",
        "subcategory": "Quashing of Malicious Proceedings",
        "facts_summary": "A criminal complaint alleging corruption was filed due to political rivalry. The High Court quashed the FIR, leading to an appeal in the Supreme Court.",
        "legal_issue": "What parameters govern the exercise of inherent powers by the High Court to quash an FIR or criminal proceedings to prevent abuse of legal process.",
        "decision_summary": "The Supreme Court laid down seven illustrative guidelines setting out when inherent powers can be exercised to quash frivolous, malicious, or legally unsustainable criminal proceedings.",
        "significance": "The most widely cited precedent in Indian criminal courts for quashing malicious or legally unfounded FIRs and prosecutions.",
        "relevant_bns_sections": ["318", "336"],
        "relevant_bnss_sections": ["173", "528"],
        "relevant_constitution_articles": ["226"],
        "source_name": "Indian Kanoon / Supreme Court of India",
        "source_url": "https://indiankanoon.org/",
        "judgment_url": "https://indiankanoon.org/doc/1033637/",
        "judgment_date": "1990-11-21",
        "verified": 1,
        "verified_date": "2026-10-03"
    },
    {
        "id": "nanavati_1962",
        "case_name": "K.M. Nanavati v. State of Maharashtra",
        "court": "Supreme Court of India",
        "year": 1962,
        "citation": "AIR 1962 SC 605 / 1962 Supp (1) SCR 567",
        "case_number": "Criminal Appeal No. 195 of 1960",
        "category": "Criminal Offences & Defences",
        "subcategory": "Grave and Sudden Provocation",
        "facts_summary": "A Naval officer shot dead his wife's lover after learning of her infidelity. The case led to the abolition of jury trials in India.",
        "legal_issue": "Whether the defence of 'grave and sudden provocation' applies when an act is committed after a cooling-off period of reflection.",
        "decision_summary": "The Supreme Court held that provocation must be both grave and sudden. A cooling-off period where reason has time to resume control negates the defence of sudden provocation.",
        "significance": "Foundational precedent defining culpable homicide versus murder and the legal limits of sudden provocation under Indian criminal law.",
        "relevant_bns_sections": ["101", "103", "105"],
        "relevant_bnss_sections": ["248", "251"],
        "relevant_constitution_articles": ["21"],
        "source_name": "Indian Kanoon / Supreme Court of India",
        "source_url": "https://indiankanoon.org/",
        "judgment_url": "https://indiankanoon.org/doc/1596139/",
        "judgment_date": "1961-11-24",
        "verified": 1,
        "verified_date": "2026-10-03"
    },
    {
        "id": "selvi_2010",
        "case_name": "Selvi v. State of Karnataka",
        "court": "Supreme Court of India",
        "year": 2010,
        "citation": "(2010) 7 SCC 263 / AIR 2010 SC 1974",
        "case_number": "Criminal Appeal No. 1267 of 2004",
        "category": "Evidence & Fair Trial",
        "subcategory": "Self-Incrimination & Involuntary Tests",
        "facts_summary": "Accused persons challenged the involuntary administration of narcoanalysis, polygraph, and brain mapping tests during criminal investigation.",
        "legal_issue": "Whether involuntary neuroscientific techniques violate the right against self-incrimination under Article 20(3) and personal liberty under Article 21.",
        "decision_summary": "The Supreme Court ruled that involuntary narcoanalysis, polygraph, and brain mapping violate Article 20(3) and bodily autonomy under Article 21. No forced scientific testing is permissible.",
        "significance": "Cornerstone constitutional judgment protecting suspects against involuntary lie-detection tests and forced self-incrimination.",
        "relevant_bns_sections": ["303", "316"],
        "relevant_bnss_sections": ["53", "175", "180"],
        "relevant_constitution_articles": ["20(3)", "21"],
        "source_name": "Indian Kanoon / Supreme Court of India",
        "source_url": "https://indiankanoon.org/",
        "judgment_url": "https://indiankanoon.org/doc/338008/",
        "judgment_date": "2010-05-05",
        "verified": 1,
        "verified_date": "2026-10-03"
    },
    {
        "id": "bachan_singh_1980",
        "case_name": "Bachan Singh v. State of Punjab",
        "court": "Supreme Court of India",
        "year": 1980,
        "citation": "(1980) 2 SCC 684 / AIR 1980 SC 898",
        "case_number": "Criminal Appeal No. 117 of 1979",
        "category": "Criminal Offences & Defences",
        "subcategory": "Capital Punishment & Rarest of Rare Doctrine",
        "facts_summary": "The constitutional validity of the death penalty for murder was challenged before a 5-Judge Constitution Bench.",
        "legal_issue": "Whether capital punishment for murder is constitutionally valid under Articles 14, 19, and 21 of the Constitution.",
        "decision_summary": "The Supreme Court upheld the constitutionality of the death penalty but established the 'Rarest of Rare Cases' doctrine, holding that death sentence should be awarded only when life imprisonment is completely inadequate after balancing aggravating and mitigating circumstances.",
        "significance": "Primary constitutional precedent governing capital sentencing jurisprudence in India.",
        "relevant_bns_sections": ["4", "103", "104"],
        "relevant_bnss_sections": ["258", "393"],
        "relevant_constitution_articles": ["14", "21"],
        "source_name": "Indian Kanoon / Supreme Court of India",
        "source_url": "https://indiankanoon.org/",
        "judgment_url": "https://indiankanoon.org/doc/307021/",
        "judgment_date": "1980-05-09",
        "verified": 1,
        "verified_date": "2026-10-03"
    },
    {
        "id": "zahira_sheikh_2004",
        "case_name": "Zahira Habibulla H. Sheikh v. State of Gujarat",
        "court": "Supreme Court of India",
        "year": 2004,
        "citation": "(2004) 4 SCC 158 / AIR 2004 SC 3114",
        "case_number": "Criminal Appeal No. 446-449 of 2004",
        "category": "Evidence & Fair Trial",
        "subcategory": "Witness Protection & Fair Retrial",
        "facts_summary": "Key eyewitnesses turned hostile due to severe intimidation during trial for a riot mass murder, leading to systemic acquittal of all accused.",
        "legal_issue": "What is the duty of the judicial system when criminal trial becomes compromised due to witness intimidation, and whether retrial can be ordered outside the state.",
        "decision_summary": "The Supreme Court set aside the acquittals, ordered a fresh trial outside Gujarat in Maharashtra, and established that a fair trial requires protecting witnesses and preventing miscarriage of justice.",
        "significance": "Landmark ruling establishing witness protection rights, judicial duty to ensure truth, and transfer of trial for fair administration of justice.",
        "relevant_bns_sections": ["103", "111", "230"],
        "relevant_bnss_sections": ["248", "355", "407"],
        "relevant_constitution_articles": ["21"],
        "source_name": "Indian Kanoon / Supreme Court of India",
        "source_url": "https://indiankanoon.org/",
        "judgment_url": "https://indiankanoon.org/doc/1958641/",
        "judgment_date": "2004-04-12",
        "verified": 1,
        "verified_date": "2026-10-03"
    },
    {
        "id": "maneka_gandhi_1978",
        "case_name": "Maneka Gandhi v. Union of India",
        "court": "Supreme Court of India",
        "year": 1978,
        "citation": "(1978) 1 SCC 248 / AIR 1978 SC 597",
        "case_number": "Writ Petition (Civil) No. 231 of 1977",
        "category": "Constitutional Rights & Criminal Procedure",
        "subcategory": "Procedure Established by Law & Personal Liberty",
        "facts_summary": "The petitioner's passport was impounded by the executive without disclosing reasons or offering a hearing opportunity.",
        "legal_issue": "Whether 'procedure established by law' under Article 21 requires any procedure enacted by legislature or one that is just, fair, and reasonable.",
        "decision_summary": "A 7-Judge Constitution Bench held that any law or procedure depriving a person of personal liberty under Article 21 must satisfy the test of being just, fair, and non-arbitrary.",
        "significance": "Transformed Indian constitutional law by reading procedural due process into Article 21, governing all state actions involving arrest, detention, and trial.",
        "relevant_bns_sections": ["4", "140"],
        "relevant_bnss_sections": ["35", "36", "478"],
        "relevant_constitution_articles": ["14", "19", "21"],
        "source_name": "Indian Kanoon / Supreme Court of India",
        "source_url": "https://indiankanoon.org/",
        "judgment_url": "https://indiankanoon.org/doc/1766147/",
        "judgment_date": "1978-01-25",
        "verified": 1,
        "verified_date": "2026-10-03"
    },
    {
        "id": "mukesh_2017",
        "case_name": "Mukesh & Anr. v. State for NCT of Delhi & Ors.",
        "court": "Supreme Court of India",
        "year": 2017,
        "citation": "(2017) 6 SCC 1 / AIR 2017 SC 2161",
        "case_number": "Criminal Appeal Nos. 607-608 of 2017",
        "category": "Criminal Offences & Defences",
        "subcategory": "Capital Sentencing & Aggravating Circumstances",
        "facts_summary": "The appellants challenged the death sentence awarded for the brutal gang rape and murder of a 23-year-old female medical student in Delhi (Nirbhaya Case).",
        "legal_issue": "Whether the aggravating circumstances and the brutal nature of the gang rape and murder justified confirmation of capital punishment under the 'Rarest of Rare' doctrine.",
        "decision_summary": "A 3-Judge Bench of the Supreme Court unanimously confirmed the death penalty, holding that the barbaric and depraved nature of the crime shocked the collective conscience of the nation and satisfied the rarest of rare threshold.",
        "significance": "Landmark capital punishment and sexual offence precedent defining the strict application of aggravating factors, forensic evidence, dying declarations, and sentencing proportionality in severe offences against women.",
        "relevant_bns_sections": ["64", "70", "103"],
        "relevant_bnss_sections": ["393", "404"],
        "relevant_constitution_articles": ["21"],
        "source_name": "Supreme Court of India Official Portal",
        "source_url": "https://www.sci.gov.in/",
        "judgment_url": None,
        "judgment_date": "2017-05-05",
        "pdf_filename": "Mukesh_vs_State_For_Nct_Of_Delhi_on_5_May_2017.PDF",
        "verified": 1,
        "verified_date": "2026-10-09"
    },
    {
        "id": "vishaka_1997",
        "case_name": "Vishaka & Ors. v. State of Rajasthan & Ors.",
        "court": "Supreme Court of India",
        "year": 1997,
        "citation": "(1997) 6 SCC 241 / AIR 1997 SC 3011",
        "case_number": "Writ Petition (Crl.) Nos. 666-70 of 1992",
        "category": "Constitutional Rights & Criminal Procedure",
        "subcategory": "Workplace Sexual Harassment & Prevention Guidelines",
        "facts_summary": "Social activists filed a PIL following the brutal gang rape of a social worker (Bhanwari Devi) in Rajasthan while performing her official duties against child marriage.",
        "legal_issue": "Whether the absence of enacted legislation to protect working women from sexual harassment violates fundamental rights under Articles 14, 19, and 21, and whether judicial guidelines can fill the legislative void.",
        "decision_summary": "The Supreme Court formulated the mandatory 'Vishaka Guidelines' defining sexual harassment and requiring employers to establish complaint mechanisms, applying international conventions (CEDAW) in the absence of domestic legislation.",
        "significance": "Foundational precedent creating enforceable norms against sexual harassment at workplaces, directly influencing subsequent statutory reforms (POSH Act and BNS Sections 74-78).",
        "relevant_bns_sections": ["74", "75", "78", "79"],
        "relevant_bnss_sections": ["173", "176"],
        "relevant_constitution_articles": ["14", "19(1)(g)", "21"],
        "source_name": "Indian Kanoon / Supreme Court of India",
        "source_url": "https://indiankanoon.org/",
        "judgment_url": "https://indiankanoon.org/doc/1031794/",
        "judgment_date": "1997-08-13",
        "pdf_filename": "Vishaka_Ors_vs_State_Of_Rajasthan_Ors_on_13_August_1997.PDF",
        "verified": 1,
        "verified_date": "2026-10-09"
    },
    {
        "id": "shah_bano_1985",
        "case_name": "Mohd. Ahmed Khan v. Shah Bano Begum & Ors.",
        "court": "Supreme Court of India",
        "year": 1985,
        "citation": "(1985) 2 SCC 556 / AIR 1985 SC 945",
        "case_number": "Criminal Appeal No. 103 of 1981",
        "category": "Criminal Offences & Defences",
        "subcategory": "Statutory Maintenance Rights & Secular Criminal Remedies",
        "facts_summary": "An indigent divorced Muslim woman claimed monthly maintenance under Section 125 of the Code of Criminal Procedure against her former husband.",
        "legal_issue": "Whether Section 125 CrPC (now BNSS Section 144) is a secular statutory remedy providing maintenance to a divorced woman unable to maintain herself, irrespective of personal religious laws.",
        "decision_summary": "A 5-Judge Constitution Bench ruled that Section 125 CrPC applies to all citizens regardless of religion. The obligation to provide maintenance to a destitute divorced wife is a moral and legal duty to prevent destitution.",
        "significance": "Historic precedent affirming that statutory criminal law provisions designed to prevent vagrancy and destitution override personal laws.",
        "relevant_bns_sections": ["85", "86"],
        "relevant_bnss_sections": ["144", "145", "147"],
        "relevant_constitution_articles": ["14", "21", "44"],
        "source_name": "Indian Kanoon / Supreme Court of India",
        "source_url": "https://indiankanoon.org/",
        "judgment_url": "https://indiankanoon.org/doc/823221/",
        "judgment_date": "1985-04-23",
        "pdf_filename": "Mohd_Ahmed_Khan_vs_Shah_Bano_Begum_And_Ors_on_23_April_1985.PDF",
        "verified": 1,
        "verified_date": "2026-10-09"
    },
    {
        "id": "sanjay_dutt_1995",
        "case_name": "Sanjay Dutt v. State of Maharashtra",
        "court": "Supreme Court of India",
        "year": 1995,
        "citation": "(1995) 6 SCC 189 / JT 1995 (7) 378",
        "case_number": "Criminal Appeal No. 1295 of 1995",
        "category": "Bail & Personal Liberty",
        "subcategory": "Special Statutes, Arms Possession & Statutory Bail Criteria",
        "facts_summary": "The appellant challenged the rejection of bail concerning unauthorized possession of weapons in a notified area during the 1993 Bombay blast investigations.",
        "legal_issue": "What principles govern the grant of bail under special criminal statutes and the interpretation of conscious possession of arms in notified security areas.",
        "decision_summary": "The Supreme Court examined the nature of unauthorized possession of arms and delineated the strict parameters governing bail under special penal laws versus ordinary procedural law.",
        "significance": "Crucial precedent regarding possession of prohibited arms, statutory presumptions in criminal law, and the strict conditions for bail under special criminal enactments.",
        "relevant_bns_sections": ["4", "111", "112"],
        "relevant_bnss_sections": ["478", "479", "480"],
        "relevant_constitution_articles": ["21"],
        "source_name": "Indian Kanoon / Supreme Court of India",
        "source_url": "https://indiankanoon.org/",
        "judgment_url": "https://indiankanoon.org/doc/1715096/",
        "judgment_date": "1995-10-16",
        "pdf_filename": "Sanjay_Dutt_vs_State_Of_Maharashtra_on_16_October_1995.PDF",
        "verified": 1,
        "verified_date": "2026-10-09"
    },
    {
        "id": "rg_kar_2024",
        "case_name": "In Re: Alleged Rape and Murder Incident of a Trainee Doctor in R.G. Kar Medical College and Hospital, Kolkata",
        "court": "Supreme Court of India",
        "year": 2024,
        "citation": "2024 INSC 616 / SMW (Crl) No. 2 of 2024",
        "case_number": "Suo Motu Writ Petition (Crl.) No. 2 of 2024",
        "category": "FIR & Investigation",
        "subcategory": "Suo Motu Judicial Oversight & Safety of Medical Professionals",
        "facts_summary": "The Supreme Court took suo motu cognizance of the horrific rape and murder of a postgraduate trainee doctor inside a state hospital in Kolkata and subsequent institutional mishandling.",
        "legal_issue": "What institutional safeguards and investigation protocols must be enforced to protect healthcare workers and ensure prompt, unbiased criminal investigation.",
        "decision_summary": "The Supreme Court transferred the investigation to the CBI, constituted a National Task Force for safety protocols, and emphasized zero tolerance for institutional cover-ups in grave offences against women.",
        "significance": "Key contemporary exercise of suo motu criminal jurisdiction by the Supreme Court to safeguard workplace safety, preserve crime scene integrity, and direct impartial CBI investigations.",
        "relevant_bns_sections": ["64", "66", "70", "103", "238"],
        "relevant_bnss_sections": ["173", "176", "183"],
        "relevant_constitution_articles": ["14", "19(1)(g)", "21"],
        "source_name": "Supreme Court of India Official Portal",
        "source_url": "https://www.sci.gov.in/",
        "judgment_url": None,
        "judgment_date": "2024-08-20",
        "pdf_filename": "In_Re__Alleged_Rape_And_Murder_Incident_vs_For_on_20_August_2024.PDF",
        "verified": 1,
        "verified_date": "2026-10-09"
    },
    {
        "id": "union_carbide_1991",
        "case_name": "Union Carbide Corporation v. Union of India",
        "court": "Supreme Court of India",
        "year": 1991,
        "citation": "(1991) 4 SCC 584 / 1991 SCR Supl. (1) 251",
        "case_number": "Review Petition (Civil) Nos. 229 of 1989",
        "category": "Criminal Offences & Defences",
        "subcategory": "Corporate Criminal Liability & Non-Compoundable Offences",
        "facts_summary": "Review petitions challenged the court-sanctioned settlement of the Bhopal Gas Disaster which had purported to quash all ongoing and future criminal proceedings against the corporation and its executives.",
        "legal_issue": "Whether criminal proceedings for non-compoundable grave criminal offences can be quashed or compounded as part of a civil compensation settlement.",
        "decision_summary": "A 5-Judge Constitution Bench revoked the quashing of criminal proceedings, holding that criminal liability for grave public disasters cannot be bargained away or extinguished through civil settlement.",
        "significance": "Seminal authority establishing that criminal prosecution for non-compoundable offences cannot be settled or extinguished through financial compromise, maintaining corporate accountability.",
        "relevant_bns_sections": ["105", "106", "110", "289"],
        "relevant_bnss_sections": ["359", "528"],
        "relevant_constitution_articles": ["21", "136", "142"],
        "source_name": "Indian Kanoon / Supreme Court of India",
        "source_url": "https://indiankanoon.org/",
        "judgment_url": "https://indiankanoon.org/doc/1449495/",
        "judgment_date": "1991-10-03",
        "pdf_filename": "Union_Carbide_Corporation_Etc_Etc_vs_Union_Of_India_Etc_Etc_on_3_October_1991.PDF",
        "verified": 1,
        "verified_date": "2026-10-09"
    },
    {
        "id": "harish_rana_2026",
        "case_name": "Harish Rana v. Union of India & Ors.",
        "court": "Supreme Court of India",
        "year": 2026,
        "citation": "2026 INSC 222 / MA No. 2238 of 2025",
        "case_number": "Miscellaneous Application No. 2238 of 2025 in SLP (C) No. 18225 of 2024",
        "category": "Constitutional Rights & Criminal Procedure",
        "subcategory": "Right to Die with Dignity, Passive Euthanasia & Article 21",
        "facts_summary": "The petitioner sought implementation of simplified guidelines and procedural safeguards for passive euthanasia and advance medical directives (Living Will) in terminal cases.",
        "legal_issue": "What procedures and medical board reviews are required to give effect to passive euthanasia under Article 21 without undue bureaucratic delay while preventing abuse.",
        "decision_summary": "The Supreme Court streamlined the procedure for execution and authentication of Living Wills and passive euthanasia, ensuring respect for bodily autonomy and dignified end-of-life care.",
        "significance": "Contemporary landmark decision on bodily autonomy, medical criminal non-liability for withholding life support in terminal situations, and procedural safeguards under Article 21.",
        "relevant_bns_sections": ["4", "105"],
        "relevant_bnss_sections": ["194", "196"],
        "relevant_constitution_articles": ["21"],
        "source_name": "Supreme Court of India (eSCR Portal)",
        "source_url": "https://digiscr.sci.gov.in/",
        "judgment_url": None,
        "judgment_date": "2026-03-11",
        "pdf_filename": "Harish_Rana_vs_Union_Of_India_on_11_March_2026.PDF",
        "verified": 1,
        "verified_date": "2026-10-09"
    }
]

LEGAL_DOCUMENTS_DIR = (_project_root / "legal_documents").resolve()


# ============================================================================
# ARCHITECTURE ABSTRACTION
# ============================================================================

class CaseRepository(ABC):
    """
    Abstract Base Class / Interface for Criminal Case Repository.
    """
    @abstractmethod
    def get_all(
        self, 
        category: Optional[str] = None, 
        year: Optional[int] = None, 
        court: Optional[str] = None, 
        query: Optional[str] = None
    ) -> List[Dict[str, Any]]:
        pass

    @abstractmethod
    def get_by_id(self, case_id: str) -> Optional[Dict[str, Any]]:
        pass

    @abstractmethod
    def search(self, query: str) -> List[Dict[str, Any]]:
        pass

    @abstractmethod
    def get_categories(self) -> List[str]:
        pass


class LocalCaseRepository(CaseRepository):
    """
    Local SQLite Implementation of CaseRepository.
    Persists data in data/cases.db.
    """

    def __init__(self, db_path: Path = DB_PATH):
        self.db_path = db_path
        self._init_db()

    def _get_connection(self) -> sqlite3.Connection:
        conn = sqlite3.connect(self.db_path)
        conn.row_factory = sqlite3.Row
        return conn

    def _init_db(self):
        with self._get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute("""
                CREATE TABLE IF NOT EXISTS cases (
                    id TEXT PRIMARY KEY,
                    case_name TEXT NOT NULL,
                    court TEXT NOT NULL,
                    year INTEGER NOT NULL,
                    citation TEXT,
                    case_number TEXT,
                    category TEXT NOT NULL,
                    subcategory TEXT,
                    facts_summary TEXT NOT NULL,
                    legal_issue TEXT NOT NULL,
                    decision_summary TEXT NOT NULL,
                    significance TEXT NOT NULL,
                    relevant_bns_sections TEXT,
                    relevant_bnss_sections TEXT,
                    relevant_constitution_articles TEXT,
                    source_name TEXT,
                    source_url TEXT,
                    judgment_url TEXT,
                    judgment_date TEXT,
                    pdf_filename TEXT,
                    verified INTEGER DEFAULT 1,
                    verified_date TEXT,
                    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
                    updated_at TEXT DEFAULT CURRENT_TIMESTAMP
                );
            """)

            # Ensure columns exist if table was already created earlier
            cursor.execute("PRAGMA table_info(cases);")
            existing_cols = {row["name"] for row in cursor.fetchall()}
            if "pdf_filename" not in existing_cols:
                cursor.execute("ALTER TABLE cases ADD COLUMN pdf_filename TEXT;")
            if "judgment_date" not in existing_cols:
                cursor.execute("ALTER TABLE cases ADD COLUMN judgment_date TEXT;")

            # Sync dataset into SQLite cases table (Upsert on conflict ID)
            logger.info(f"Syncing {len(SEED_CASES)} verified landmark criminal cases into SQLite...")
            for item in SEED_CASES:
                cursor.execute("""
                    INSERT INTO cases (
                        id, case_name, court, year, citation, case_number,
                        category, subcategory, facts_summary, legal_issue,
                        decision_summary, significance, relevant_bns_sections,
                        relevant_bnss_sections, relevant_constitution_articles,
                        source_name, source_url, judgment_url, judgment_date,
                        pdf_filename, verified, verified_date
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                    ON CONFLICT(id) DO UPDATE SET
                        case_name=excluded.case_name,
                        court=excluded.court,
                        year=excluded.year,
                        citation=excluded.citation,
                        case_number=excluded.case_number,
                        category=excluded.category,
                        subcategory=excluded.subcategory,
                        facts_summary=excluded.facts_summary,
                        legal_issue=excluded.legal_issue,
                        decision_summary=excluded.decision_summary,
                        significance=excluded.significance,
                        relevant_bns_sections=excluded.relevant_bns_sections,
                        relevant_bnss_sections=excluded.relevant_bnss_sections,
                        relevant_constitution_articles=excluded.relevant_constitution_articles,
                        source_name=excluded.source_name,
                        source_url=excluded.source_url,
                        judgment_url=excluded.judgment_url,
                        judgment_date=excluded.judgment_date,
                        pdf_filename=excluded.pdf_filename,
                        verified=excluded.verified,
                        verified_date=excluded.verified_date,
                        updated_at=CURRENT_TIMESTAMP;
                """, (
                    item["id"],
                    item["case_name"],
                    item["court"],
                    item["year"],
                    item.get("citation"),
                    item.get("case_number"),
                    item["category"],
                    item.get("subcategory"),
                    item["facts_summary"],
                    item["legal_issue"],
                    item["decision_summary"],
                    item["significance"],
                    json.dumps(item.get("relevant_bns_sections", [])),
                    json.dumps(item.get("relevant_bnss_sections", [])),
                    json.dumps(item.get("relevant_constitution_articles", [])),
                    item.get("source_name"),
                    item.get("source_url"),
                    item.get("judgment_url"),
                    item.get("judgment_date"),
                    item.get("pdf_filename"),
                    item.get("verified", 1),
                    item.get("verified_date")
                ))
            conn.commit()

    def _format_row(self, row: sqlite3.Row) -> Dict[str, Any]:
        data = dict(row)
        for json_col in ["relevant_bns_sections", "relevant_bnss_sections", "relevant_constitution_articles"]:
            if data.get(json_col):
                try:
                    data[json_col] = json.loads(data[json_col])
                except Exception:
                    data[json_col] = []
            else:
                data[json_col] = []

        # Determine PDF availability dynamically
        pdf_name = data.get("pdf_filename")
        if pdf_name and pdf_name.strip():
            safe_name = Path(pdf_name).name
            target_file = (LEGAL_DOCUMENTS_DIR / safe_name).resolve()
            data["has_pdf"] = (
                target_file.is_relative_to(LEGAL_DOCUMENTS_DIR) 
                and target_file.exists() 
                and target_file.is_file()
            )
        else:
            data["has_pdf"] = False

        return data

    def get_all(
        self, 
        category: Optional[str] = None, 
        year: Optional[int] = None, 
        court: Optional[str] = None, 
        query: Optional[str] = None
    ) -> List[Dict[str, Any]]:
        sql = "SELECT * FROM cases WHERE 1=1"
        params = []

        if category and category.strip() and category.lower() != "all":
            sql += " AND LOWER(category) = LOWER(?)"
            params.append(category.strip())

        if year:
            sql += " AND year = ?"
            params.append(int(year))

        if court and court.strip():
            sql += " AND LOWER(court) LIKE LOWER(?)"
            params.append(f"%{court.strip()}%")

        if query and query.strip():
            q_str = f"%{query.strip()}%"
            sql += """ AND (
                LOWER(case_name) LIKE LOWER(?) OR 
                LOWER(citation) LIKE LOWER(?) OR 
                LOWER(category) LIKE LOWER(?) OR 
                LOWER(legal_issue) LIKE LOWER(?) OR 
                LOWER(facts_summary) LIKE LOWER(?) OR
                LOWER(significance) LIKE LOWER(?)
            )"""
            params.extend([q_str] * 6)

        sql += " ORDER BY year DESC, case_name ASC"

        with self._get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute(sql, params)
            rows = cursor.fetchall()
            return [self._format_row(r) for r in rows]

    def get_by_id(self, case_id: str) -> Optional[Dict[str, Any]]:
        if not case_id:
            return None
        sql = "SELECT * FROM cases WHERE id = ? OR LOWER(id) = LOWER(?);"
        with self._get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute(sql, (case_id, case_id))
            row = cursor.fetchone()
            if not row:
                return None
            return self._format_row(row)

    def search(self, query: str) -> List[Dict[str, Any]]:
        return self.get_all(query=query)

    def get_categories(self) -> List[str]:
        sql = "SELECT DISTINCT category FROM cases WHERE category IS NOT NULL ORDER BY category ASC;"
        with self._get_connection() as conn:
            cursor = conn.cursor()
            cursor.execute(sql)
            rows = cursor.fetchall()
            return [r[0] for r in rows]


class FutureExternalCaseSource:
    """
    Placeholder abstraction for optional future external case API sync.
    Ensures runtime fallback to LocalCaseRepository if external source is down.
    """
    def __init__(self, local_repo: LocalCaseRepository):
        self.local_repo = local_repo

    def sync_external_cases(self) -> bool:
        logger.info("External case source sync not configured. Relying on local database.")
        return False


# Default Singleton Repository Instance
case_repository: CaseRepository = LocalCaseRepository()
