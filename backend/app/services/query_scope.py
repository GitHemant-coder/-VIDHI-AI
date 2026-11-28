"""
Deterministic Legal Query Scope Guard / Router for VIDHI AI Legal Assistant.

This module deterministically classifies a user query into one of four scopes:
  1. 'bns'          -> Bharatiya Nyaya Sanhita, 2023 (criminal offences, punishments, BNS sections)
  2. 'constitution' -> Constitution of India (Articles, Fundamental Rights, DPSP, amendments)
  3. 'out_of_scope' -> Unrelated non-legal queries (weather, recipes, code, math, jokes, sports)
  4. 'uncertain'    -> Ambiguous/situational legal queries needing clarification

NO external LLM or Gemini API calls are used for classification.
Rule matching supports English, Hindi, and Marathi.
"""

import re
import unicodedata
from dataclasses import dataclass
from typing import Optional, Tuple


@dataclass
class QueryScopeResult:
    scope: str  # 'bns' | 'constitution' | 'out_of_scope' | 'uncertain'
    confidence: float
    reason: str


# ─── REGEX / KEYWORD DEFINITIONS ─────────────────────────────────────────────

# 1. OUT OF SCOPE PATTERNS
RE_MATH = re.compile(
    r"(?:\b\d+\s*(?:[\+\-\*\/×÷\^]|plus|minus|times|divided\s+by|multiplied\s+by)\s*\d+\b)"
    r"|(?:\b(?:solve|calculate|evaluate|square\s+root|derivative|integral)\b(?!\s+(?:sentence|punishment|fine)))",
    re.IGNORECASE,
)

RE_PROGRAMMING = re.compile(
    r"\b(?:python|javascript|typescript|react|html|css|sql|java|c\+\+|golang|rust|"
    r"write\s+code|debug|function|class\s+in|import\s+|npm|pip|compile|regex|algorithm|"
    r"code\s+snippet|print\(|console\.log)\b",
    re.IGNORECASE,
)

RE_WEATHER = re.compile(
    r"\b(?:weather|temperature|forecast|rain\s+today|humidity|climate|rainfall|"
    r"मौसम|तापमान|बारिश|हवामान|पाऊस)\b",
    re.IGNORECASE,
)

RE_RECIPES = re.compile(
    r"\b(?:recipe|biryani|cook|cooking|ingredients|how\s+to\s+make|bake|dish|"
    r"रेसिपी|बिरयानी|पाककृती|कसे\s+बनवायचे|बनाने\s+की\s+विधि|जेवण)\b",
    re.IGNORECASE,
)

RE_ENTERTAINMENT = re.compile(
    r"\b(?:tell\s+me\s+a\s+joke|tell\s+a\s+joke|joke|riddle|funny\s+story|"
    r"cricket\s+match|who\s+won|yesterday'?s\s+match|ipl|football|fifa|score|"
    r"movie\s+review|box\s+office|song\s+lyrics|chutkula|चुटकुला|गाणे|सिनेमा)\b",
    re.IGNORECASE,
)

RE_GENERAL_TRIVIA = re.compile(
    r"\b(?:capital\s+of|distance\s+between|tallest\s+building|speed\s+of\s+light|"
    r"who\s+is\s+(?:taylor\s+swift|elon\s+musk|messi|ronaldo))\b",
    re.IGNORECASE,
)


# 2. CONSTITUTION PATTERNS
RE_CONSTITUTION_CORE = re.compile(
    r"\b(?:constitution(?:\s+of\s+india)?|constitutional|constituent\s+assembly|"
    r"fundamental\s+rights?|fundamental\s+duties?|directive\s+principles?|dpsp|"
    r"preamble|basic\s+structure|writ\s+petition|habeas\s+corpus|mandamus|certiorari|"
    r"quo\s+warranto|constitutional\s+amendment|article\s+\d+[a-z]?)\b|"
    r"(?:संविधान|भारतीय\s+संविधान|राज्यघटना|भारतीय\s+राज्यघटना|घटनेचे|घटनेतील|"
    r"संवैधानिक|घटनात्मक|अनुच्छेद(?:\s+\d+[a-z]?)?|मूल\s+अधिकार|मौलिक\s+अधिकार|"
    r"मूलभूत\s+हक्क|मूलभूत\s+अधिकार|नीति\s+निर्देशक|मार्गदर्शक\s+तत्त्वे|मार्गदर्शक\s+तत्व|"
    r"समानता\s+का\s+अधिकार|समतेचा\s+हक्क|समतेचा\s+अधिकार|स्वातंत्र्याचा\s+हक्क|"
    r"स्वातंत्र्याचा\s+अधिकार|प्रस्तावना|सरनामा)",
    re.IGNORECASE,
)


# 3. UNCERTAIN / VAGUE SITUATIONAL PATTERNS
RE_UNCERTAIN_SITUATIONAL = re.compile(
    r"\b(?:tell\s+me\s+about\s+my\s+case|about\s+my\s+case|what\s+section\s+applies\s+to\s+my\s+situation|"
    r"to\s+my\s+situation|i\s+have\s+a\s+legal\s+problem|my\s+legal\s+problem|legal\s+problem|"
    r"my\s+neighbour\s+threatened\s+me|neighbour\s+threatened|neighbor\s+threatened|"
    r"someone\s+threatened\s+me|threatened\s+me|harassing\s+me|cheated\s+me|"
    r"what\s+should\s+i\s+do|how\s+to\s+file\s+a\s+case|help\s+with\s+my\s+case|need\s+legal\s+advice|"
    r"legal\s+advice|need\s+a\s+lawyer|can\s+you\s+help\s+me\s+with\s+court)\b|"
    r"(?:मेरा\s+केस|मेरी\s+स्थिति|मेरी\s+समस्या|कानूनी\s+समस्या|कानूनी\s+सलाह|"
    r"पड़ोसी\s+ने\s+धमकी\s+दी|मुझे\s+धमकी\s+दी|मुझे\s+क्या\s+करना\s+चाहिए|"
    r"माझा\s+केस|माझी\s+केस|माझी\s+परिस्थिती|माझी\s+समस्या|कायदेशीर\s+सल्ला|"
    r"कायदेशीर\s+समस्या|शेजाऱ्याने\s+धमकी\s+दिली|मला\s+धमकी\s+दिली|मी\s+काय\s+करावे)",
    re.IGNORECASE,
)

# Generic legal keywords indicating legal intent
RE_GENERIC_LEGAL = re.compile(
    r"\b(?:law|legal|court|lawyer|advocate|judge|fir|police|case|lawsuit|dispute|"
    r"notice|hearing|bail|warrant|petition|justice|rights?|section|act)\b|"
    r"(?:कानून|कानूनी|अदालत|न्यायालय|वकील|न्यायाधीश|पुलीस|पुलिस|मुकदमा|केस|"
    r"कायदा|कायदेशीर|पोलीस|दावा|न्याय|अधिकार)",
    re.IGNORECASE,
)


# 4. BNS & BNSS PATTERNS (Criminal law, offences, punishments, procedural law)
RE_BNSS_EXPLICIT = re.compile(
    r"\b(?:bnss|bharatiya\s+nagarik\s+suraksha\s+sanhita|crpc|code\s+of\s+criminal\s+procedure)\b|"
    r"(?:भारतीय\s+नागरिक\s+सुरक्षा\s+संहिता|बीएनएसएस|सीआरपीसी)",
    re.IGNORECASE,
)

RE_BNSS_PROCEDURAL_TERMS = re.compile(
    r"\b(?:arrest|procedure\s+for\s+arrest|arrest\s+procedure|duties\s+of\s+officer\s+making\s+arrest|"
    r"bail|anticipatory\s+bail|bail\s+bond|in\s+what\s+cases\s+bail\s+to\s+be\s+taken|grant\s+of\s+bail|cancellation\s+of\s+bail|"
    r"summons|how\s+is\s+a\s+summons\s+issued|form\s+of\s+summons|service\s+of\s+summons|warrant|search\s+warrant|"
    r"proceedings|criminal\s+proceedings|how\s+are\s+criminal\s+proceedings\s+conducted|electronic\s+mode|trial\s+and\s+proceedings|"
    r"investigation|police\s+custody|remand|judicial\s+remand|charge\s+sheet|fir|first\s+information\s+report|"
    r"cognizable|non-bailable|bailable|search\s+and\s+seizure|inquiry|committal)\b|"
    r"(?:गिरफ्तारी|अटक|अटकेची\s+प्रक्रिया|गिरफ्तारी\s+की\s+प्रक्रिया|"
    r"जमानत|जामीन|अग्रिम\s+जमानत|अग्रिम\s+जामीन|जामीन\s+म्हणजे\s+काय|जमानत\s+क्या\s+है|"
    r"समन|वारंट|समन\s+कैसे\s+जारी|समन\s+कसे\s+जारी|"
    r"कार्यवाही|आपराधिक\s+कार्यवाही|फौजदारी\s+कार्यवाही|कार्यवाही\s+कैसे\s+संचालित|कार्यवाही\s+कशी\s+चालविली|"
    r"जांच|तपास|चौकशी|पुलिस\s+हिरासत|पोलीस\s+कोठडी|रिमांड|चार्जशीट|एफआईआर|एफआयआर)",
    re.IGNORECASE,
)

# 4b. BSA PATTERNS (Law of evidence, admissibility, witness statements, electronic records, proof)
RE_BSA_EXPLICIT = re.compile(
    r"\b(?:bsa|bharatiya\s+sakshya\s+adhiniyam|evidence\s+act|indian\s+evidence\s+act|iea)\b|"
    r"(?:भारतीय\s+साक्ष्य\s+अधिनियम|बीएसए)",
    re.IGNORECASE,
)

RE_BSA_EVIDENCE_TERMS = re.compile(
    r"\b(?:evidence|law\s+of\s+evidence|rules?\s+of\s+evidence|"
    r"admissib(?:le|ility)|inadmissib(?:le|ility)|"
    r"electronic\s+record|electronic\s+evidence|digital\s+evidence|digital\s+record|"
    r"certificate\s+(?:under|for|regarding)\s+(?:electronic|section\s+63)|"
    r"witness|witnesses|testimony|testify|examination\s+of\s+witness|cross\s+examination|leading\s+question|"
    r"confession|admission|confession\s+to\s+police|"
    r"dying\s+declaration|statement\s+of\s+dying\s+person|"
    r"burden\s+of\s+proof|onus\s+of\s+proof|presumption\s+as\s+to|shall\s+presume|may\s+presume|"
    r"primary\s+evidence|secondary\s+evidence|documentary\s+evidence|oral\s+evidence|"
    r"expert\s+opinion|opinion\s+of\s+expert|handwriting\s+expert|fingerprint|"
    r"accomplice|hostile\s+witness|hearsay|res\s+gestae|facts?\s+in\s+issue|relevant\s+facts?|"
    r"relevancy\s+of\s+facts|privileged\s+communication|refreshing\s+memory|estoppel)\b|"
    r"(?:साक्ष्य|सबूत|पुरावा|साक्षी|साक्षीदार|गवाह|गवाही|"
    r"स्वीकारोक्ति|कबुली|मृत्युकालिक\s*कथन|मृत्युकालीन\s*कथन|मृत्यु\s*पूर्व\s*कथन|मृत्युपूर्व\s*कथन|मृत्युपूर्व\s*जबाब|मृत्युकालीन\s*जबाब|डाइंग\s*डिक्लेरेशन|"
    r"ग्राह्य|ग्राह्यता|अग्राह्य|अग्राह्यता|"
    r"सबूत\s*का\s*भार|सबूत\s*का\s*बोझ|पुराव्याचा\s*भार|पुराव्याचा\s*बोजा|साबितीचा\s*बोजा|"
    r"इलेक्ट्रॉनिक\s+साक्ष्य|डिजिटल\s+पुरावा|पुरावा\s+कायदा|"
    r"दस्तावेजी\s+साक्ष्य|प्राथमिक\s+साक्ष्य|द्वितीयक\s+साक्ष्य|"
    r"उलटतपासणी|सरतपासणी)",
    re.IGNORECASE,
)

RE_BNS_EXPLICIT = re.compile(
    r"\b(?:bns|bharatiya\s+nyaya\s+sanhita|ipc|indian\s+penal\s+code|"
    r"section\s+\d+[a-z]?|sec\.?\s*\d+[a-z]?)\b|"
    r"(?:भारतीय\s+न्याय\s+संहिता|बीएनएस|धारा\s+\d+|कलम\s+\d+)",
    re.IGNORECASE,
)

RE_LOST_PROPERTY = re.compile(
    r"\b(?:lost|misplaced|cannot\s+find|can'?t\s+find)\b",
    re.IGNORECASE,
)

RE_CRIMINAL_TERMS = re.compile(
    r"\b(?:theft|stolen|stole|robbery|dacoity|extortion|burglary|trespass|snatching|snatched|"
    r"someone\s+took|somebody\s+took|person\s+took|(?:took|taken|taking)\b.*?\bwithout\b.*?\bconsent|"
    r"(?:was|were|got)\s+taken|taken\s+from|taken\s+away|somebody\s+stole|someone\s+stole|"
    r"dishonest(?:ly)?\s+(?:took|taken|taking)|"
    r"murder|homicide|culpable\s+homicide|killing|killed|lynching|"
    r"rape|sexual\s+assault|gang\s+rape|stalking|voyeurism|modesty|molestation|"
    r"kidnapping|abduction|trafficking|hostage|"
    r"assault|hurt|grievous\s+hurt|criminal\s+force|acid\s+attack|"
    r"cheating|fraud|forgery|counterfeit|criminal\s+breach\s+of\s+trust|misappropriation|"
    r"defamation|libel|slander|criminal\s+intimidation|"
    r"riot|rioting|unlawful\s+assembly|affray|sedition|treason|waging\s+war|"
    r"abetment|abetted|criminal\s+conspiracy|conspiracy|attempt|common\s+intention|"
    r"self\s+defence|private\s+defence|insanity|unsound\s+mind|intoxication|"
    r"crime|crimes|offence|offences|punishment|punishments|penalty|penalties|criminal\s+liability|"
    r"imprisonment|fine|jail|dowry\s+death|cruelty)\b|"
    r"(?:चोरी|लूट|डकैती|जबरन\s+वसूली|अतिचार|छीनाझपटी|"
    r"हत्या|कत्ल|खून|मानव\s+वध|"
    r"बलात्कार|लैंगिक\s+हमला|गैंग\s+रेप|छेड़छाड़|स्त्री\s+की\s+लज्जा|"
    r"अपहरण|व्यपहरण|तस्करी|"
    r"मारपीट|चोट|गंभीर\s+चोट|आपराधिक\s+बल|हमला|"
    r"धोखा|धोखाधड़ी|जालसाजी|गबन|विश्वासघात|"
    r"मानहानि|आपराधिक\s+धमकी|दंगा|बलवा|गैरकानूनी\s+जमाव|"
    r"दुष्प्रेरण|आपराधिक\s+षड्यंत्र|षड्यंत्र|प्रयत्न|सामान्य\s+आशय|"
    r"आत्मरक्षा|निजी\s+प्रतिरक्षा|विकृतचित्त|"
    r"अपराध|सजा|दंड|कारावास|जेल|जुर्माना|दहेज\s+हत्या|क्रूरता|"
    r"जबरी\s+चोरी|दरोडा|मारहाण|इजा|जखम|फसवणूक|बनावट|खोटेपणा|बदनामी|"
    r"अपप्रेरणा|कट|कारस्थान|स्वसंरक्षण|खाजगी\s+बचाव|गुन्हा|शिक्षा|तुरुंगवास)",
    re.IGNORECASE,
)

RE_CRIMINAL_QUESTION_PHRASES = re.compile(
    r"\b(?:punishment\s+for|penalty\s+for|which\s+section|what\s+section|which\s+bns\s+section|"
    r"deals\s+with|applies\s+to\s+(?:theft|murder|rape|fraud|cheating|kidnapping)|"
    r"is\s+it\s+an?\s+offence|is\s+it\s+a\s+crime|definition\s+of)\b|"
    r"(?:की\s+सजा|की\s+सज़ा|के\s+लिए\s+सजा|के\s+लिए\s+सज़ा|के\s+लिए\s+दंड|"
    r"कौनसी\s+धारा|कौन\s+सी\s+धारा|किस\s+धारा|धारा\s+लागू|अपराध\s+है\s+क्या|"
    r"शिक्षा\s+काय|साठी\s+शिक्षा|कोणते\s+कलम|कोणत्या\s+कलमात|गुन्हा\s+आहे\s+का)",
    re.IGNORECASE,
)


# ─── NORMALIZATION ───────────────────────────────────────────────────────────

def normalize_text(text: str) -> str:
    """Normalize unicode and standardise whitespace."""
    norm = unicodedata.normalize("NFKC", text or "")
    # replace special typographic characters
    norm = norm.replace("–", "-").replace("—", "-").replace("’", "'").replace("“", '"').replace("”", '"')
    return norm.strip()


# ─── QUERY SCOPE CLASSIFICATION ──────────────────────────────────────────────

def classify_query_scope_deterministic(query: str, lang: Optional[str] = None) -> QueryScopeResult:
    """
    Deterministically classify a user query into one of:
      - 'bns'
      - 'bnss'
      - 'constitution'
      - 'out_of_scope'
      - 'uncertain'
    
    Order of evaluation:
      1. Explicit Out-of-Scope (Math, Programming, Weather, Recipes, Jokes, Trivia) -> confidence 0.98.
      2. Uncertain / Vague Situational checks (personal queries like 'tell me about my case') -> confidence 0.95.
      3. Constitution checks (Articles, Fundamental Rights, Constitution terms) -> confidence 0.96.
      4. Explicit BNSS checks (BNSS/CrPC explicit mentions, procedural keywords) -> confidence 0.96.
      5. Explicit BNS checks (Specific criminal offences, punishments, BNS sections) -> confidence 0.95.
      6. Fallback (low confidence):
         - Generic legal intent without specifics -> 'uncertain' (confidence 0.70)
         - Unclassified non-legal text -> 'out_of_scope' (confidence 0.70)
    """
    norm_q = normalize_text(query)
    if not norm_q:
        return QueryScopeResult(
            scope="out_of_scope",
            confidence=1.0,
            reason="Empty query."
        )

    # ── Tier 1: Check Out-of-Scope non-legal queries ─────────────────────────
    if (
        RE_MATH.search(norm_q)
        or RE_PROGRAMMING.search(norm_q)
        or RE_WEATHER.search(norm_q)
        or RE_RECIPES.search(norm_q)
        or RE_ENTERTAINMENT.search(norm_q)
        or RE_GENERAL_TRIVIA.search(norm_q)
    ):
        return QueryScopeResult(
            scope="out_of_scope",
            confidence=0.98,
            reason="Query matches non-legal domain (math, programming, weather, recipe, entertainment, or trivia)."
        )

    # ── Tier 2: Check Uncertain / Ambiguous Personal Situations ──────────────
    # (e.g. "Tell me about my case", "My neighbour threatened me", "I lost my phone")
    # Must precede BNS so vague statements aren't blindly routed to retrieval.
    if RE_LOST_PROPERTY.search(norm_q) and not RE_CRIMINAL_TERMS.search(norm_q):
        return QueryScopeResult(
            scope="uncertain",
            confidence=0.95,
            reason="Property reported as lost or misplaced without explicit indication of theft; clarification required."
        )

    if RE_UNCERTAIN_SITUATIONAL.search(norm_q):
        # Unless it specifically asks for a statutory definition, section number, or punishment
        has_specific_crime = RE_CRIMINAL_TERMS.search(norm_q)
        has_question_phrase = RE_CRIMINAL_QUESTION_PHRASES.search(norm_q)
        has_explicit_bns = RE_BNS_EXPLICIT.search(norm_q)

        # If it's a specific question asking section or punishment for an offence, route to BNS
        # e.g., "What is the punishment for theft?" has crime and phrase, not uncertain.
        # But "My neighbour threatened me" has crime-like word "threatened", but matches uncertain situational.
        if (has_question_phrase or has_explicit_bns) and has_specific_crime and not re.search(r"\b(?:my\s+(?:case|situation|problem)|threatened\s+me)\b", norm_q, re.I):
            pass  # Let BNS handle it
        else:
            return QueryScopeResult(
                scope="uncertain",
                confidence=0.95,
                reason="Query is ambiguous or situational legal context requiring user clarification."
            )

    # ── Tier 3: Check Constitution queries ───────────────────────────────────
    # (Articles, Fundamental Rights, Constitution of India, etc.)
    has_constitution = bool(RE_CONSTITUTION_CORE.search(norm_q))
    has_bns_named = bool(re.search(r"\b(?:bns|bharatiya\s+nyaya\s+sanhita|ipc|indian\s+penal\s+code)\b|(?:भारतीय\s+न्याय\s+संहिता|बीएनएस)", norm_q, re.I))

    # If it refers to Constitution / Articles / Fundamental Rights and doesn't explicitly target BNS code
    if has_constitution and not has_bns_named:
        return QueryScopeResult(
            scope="constitution",
            confidence=0.96,
            reason="Query refers to the Constitution of India, constitutional Articles, or Fundamental Rights."
        )

    # ── Tier 4a: Check BSA queries (Evidence Law / Admissibility / Witnesses / Electronic Records) ──
    has_bsa_explicit = bool(RE_BSA_EXPLICIT.search(norm_q))
    has_bsa_evidence = bool(RE_BSA_EVIDENCE_TERMS.search(norm_q))

    if has_bsa_explicit or has_bsa_evidence:
        return QueryScopeResult(
            scope="bsa",
            confidence=0.96,
            reason="Query relates to the law of evidence, witness testimony, admissibility, electronic records, or Bharatiya Sakshya Adhiniyam (BSA) provisions."
        )

    # ── Tier 4b: Check BNSS queries (Procedural Law / Arrest / Bail / Summons / Proceedings) ──
    has_bnss_explicit = bool(RE_BNSS_EXPLICIT.search(norm_q))
    has_bnss_procedural = bool(RE_BNSS_PROCEDURAL_TERMS.search(norm_q))

    if has_bnss_explicit or has_bnss_procedural:
        return QueryScopeResult(
            scope="bnss",
            confidence=0.96,
            reason="Query relates to criminal procedure, arrest, bail, summons, or Bharatiya Nagarik Suraksha Sanhita (BNSS) provisions."
        )

    # ── Tier 4c: Check BNS queries (Substantive Criminal Law / Offences / Punishments) ─────────
    has_bns_explicit = bool(RE_BNS_EXPLICIT.search(norm_q))
    has_crime_terms = bool(RE_CRIMINAL_TERMS.search(norm_q))
    has_criminal_phrase = bool(RE_CRIMINAL_QUESTION_PHRASES.search(norm_q))

    if has_bns_explicit or (has_crime_terms and has_criminal_phrase) or has_crime_terms:
        # Check if the query is asking about criminal law / offences
        return QueryScopeResult(
            scope="bns",
            confidence=0.95,
            reason="Query relates to criminal offences, punishments, or Bharatiya Nyaya Sanhita (BNS) provisions."
        )

    # ── Tier 5: Fallback Analysis (Low Confidence) ───────────────────────────
    # If generic legal words are present, but neither BNS offence nor Constitution Article matched
    if RE_GENERIC_LEGAL.search(norm_q):
        return QueryScopeResult(
            scope="uncertain",
            confidence=0.70,
            reason="Query contains general legal terminology but lacks sufficient specifics for deterministic routing."
        )

    # Unclassified query (requires semantic corpus-aware verification)
    return QueryScopeResult(
        scope="out_of_scope",
        confidence=0.70,
        reason="Query does not relate to Indian criminal law or supported statutory legal documents."
    )


def classify_query_scope_semantic(
    query: str,
    lang: Optional[str] = None,
    margin: float = 0.02,
    max_legal_dist: float = 0.395,
    max_generic_legal_dist: float = 0.44
) -> QueryScopeResult:
    """
    Performs corpus-aware semantic scope detection across BNS ('legal_sections'),
    BNSS ('legal_sections_bnss'), and BSA ('legal_sections_bsa') ChromaDB collections
    using the existing multilingual-e5-small embedding model.
    """
    from app.services.embedding_service import get_embedding_service
    from app.services.vector_store import get_legal_sections_collection

    norm_q = normalize_text(query)
    try:
        emb_service = get_embedding_service()
        bns_col = get_legal_sections_collection(collection_name="legal_sections")
        bnss_col = get_legal_sections_collection(collection_name="legal_sections_bnss")
        bsa_col = get_legal_sections_collection(collection_name="legal_sections_bsa")

        q_emb = emb_service.encode_queries(norm_q)
        bns_res = bns_col.query(query_embeddings=[q_emb], n_results=3)
        bnss_res = bnss_col.query(query_embeddings=[q_emb], n_results=3)
        bsa_res = bsa_col.query(query_embeddings=[q_emb], n_results=3)

        bns_dist = bns_res["distances"][0][0] if bns_res.get("distances") and bns_res["distances"][0] else 999.0
        bnss_dist = bnss_res["distances"][0][0] if bnss_res.get("distances") and bnss_res["distances"][0] else 999.0
        bsa_dist = bsa_res["distances"][0][0] if bsa_res.get("distances") and bsa_res["distances"][0] else 999.0

        has_legal_intent = bool(RE_GENERIC_LEGAL.search(norm_q))
        effective_max_dist = max_generic_legal_dist if has_legal_intent else max_legal_dist
        best_dist = min(bns_dist, bnss_dist, bsa_dist)

        # If all semantic distances exceed the legal relevance threshold, query is genuinely out-of-scope
        if best_dist > effective_max_dist:
            return QueryScopeResult(
                scope="out_of_scope",
                confidence=0.88,
                reason=f"Semantic vector distance exceeds legal threshold in BNS ({bns_dist:.4f}), BNSS ({bnss_dist:.4f}), and BSA ({bsa_dist:.4f})."
            )

        candidates = [
            ("bns", bns_dist, bns_res, "BNS"),
            ("bnss", bnss_dist, bnss_res, "BNSS"),
            ("bsa", bsa_dist, bsa_res, "BSA"),
        ]
        candidates.sort(key=lambda x: x[1])

        winner_scope, winner_dist, winner_res, winner_name = candidates[0]
        runner_scope, runner_dist, _, runner_name = candidates[1]
        diff = runner_dist - winner_dist

        if diff > margin:
            top_title = winner_res["metadatas"][0][0].get("section_title", "") if winner_res.get("metadatas") and winner_res["metadatas"][0] else ""
            sec_num = winner_res["metadatas"][0][0].get("section_number", "") if winner_res.get("metadatas") and winner_res["metadatas"][0] else ""
            return QueryScopeResult(
                scope=winner_scope,
                confidence=0.92,
                reason=f"Corpus-aware semantic routing: {winner_name} is more relevant ({winner_name} dist={winner_dist:.4f} vs {runner_name} dist={runner_dist:.4f}, margin={diff:+.4f}, top match: Sec {sec_num} {top_title})."
            )
        else:
            return QueryScopeResult(
                scope="uncertain",
                confidence=0.65,
                reason=f"Corpus-aware semantic routing: Ambiguous/close relevance between {candidates[0][3]} ({winner_dist:.4f}) and {candidates[1][3]} ({runner_dist:.4f}). Clarification required."
            )

    except Exception as ex:
        import logging
        logging.getLogger("vidhi-query-scope").warning(f"Semantic multi-corpus scope detection failed: {ex}")
        return QueryScopeResult(
            scope="uncertain" if RE_GENERIC_LEGAL.search(norm_q) else "out_of_scope",
            confidence=0.70,
            reason="Semantic vector routing unavailable; falling back to rule-based classification."
        )


def classify_query_scope(query: str, lang: Optional[str] = None, use_semantic_fallback: bool = True) -> QueryScopeResult:
    """
    Hybrid Query Scope Router for VIDHI AI Legal Assistant:
      Step 1: Fast deterministic checks (out_of_scope, personal uncertain, constitution, explicit BNS/BNSS).
      Step 2: If query is uncertain or unclassified, uses corpus-aware semantic routing over BNS & BNSS.
    """
    det_res = classify_query_scope_deterministic(query, lang)
    if not use_semantic_fallback or det_res.confidence >= 0.95:
        return det_res

    # Perform corpus-aware semantic scope detection for uncertain / unclassified queries
    return classify_query_scope_semantic(query, lang)


# ─── MULTILINGUAL CONTROLLED MESSAGES ────────────────────────────────────────

def get_scope_response_message(scope: str, language: str = "en") -> Tuple[str, str, str]:
    """
    Returns (full_answer, short_answer, grounding_tag) for controlled responses.
    Languages supported: 'en', 'hi', 'mr'.
    """
    lang = language.lower() if language else "en"

    if scope == "constitution":
        if lang == "hi":
            full = (
                "विधि (VIDHI) का सिमेंटिक सर्च और एआई रिट्रीवल वर्तमान में भारतीय न्याय संहिता, 2023 (BNS) "
                "पर केंद्रित है। भारत के संविधान के अनुच्छेदों और मूल अधिकारों के लिए सिमेंटिक सर्च अभी सक्षम नहीं है। "
                "आप संविधान व्यूअर के माध्यम से सीधे भारत के संविधान का आधिकारिक दस्तावेज देख व पढ़ सकते हैं।"
            )
            short = "संविधान सिमेंटिक सर्च अभी सक्षम नहीं है। आधिकारिक दस्तावेज संविधान व्यूअर में उपलब्ध है।"
            tag = "Scope: Constitution Notice"
        elif lang == "mr":
            full = (
                "विधी (VIDHI) चे सिमेंटिक सर्च आणि एआय रिट्रीव्हल सध्या भारतीय न्याय संहिता, 2023 (BNS) "
                "वर केंद्रित आहे. भारताच्या संविधानासाठी सिमेंटिक शोध आणि इंडेक्सिंग अद्याप सक्षम केलेले नाही. "
                "आपण संविधान व्ह्यूअर वापरून भारताचे संविधान थेट वाचू शकता."
            )
            short = "संविधान सिमेंटिक सर्च अद्याप सक्षम नाही. आपण संविधान व्ह्यूअरमध्ये दस्तऐवज पाहू शकता."
            tag = "Scope: Constitution Notice"
        else:
            full = (
                "VIDHI's semantic search and retrieval pipeline is currently focused on the Bharatiya Nyaya Sanhita, 2023 (BNS). "
                "Semantic indexing for the Constitution of India (Articles and Fundamental Rights) is not enabled yet. "
                "You can inspect and browse the official Constitution of India document directly using the Constitution Viewer."
            )
            short = "Constitution semantic search is not enabled yet. The document is available in the Constitution Viewer."
            tag = "Scope: Constitution Notice"

    elif scope == "out_of_scope":
        if lang == "hi":
            full = (
                "यह प्रश्न कार्यक्षेत्र से बाहर (Out of Scope) है। विधि (VIDHI) वर्तमान में भारतीय आपराधिक कानून "
                "और संबंधित वैधानिक दस्तावेजों (भारतीय न्याय संहिता, 2023) पर केंद्रित है। "
                "कृपया भारतीय आपराधिक कानून, अपराधों, सजाओं या बीएनएस धाराओं से संबंधित प्रश्न पूछें।"
            )
            short = "प्रश्न कार्यक्षेत्र से बाहर है। विधि केवल भारतीय आपराधिक कानून (BNS 2023) में सहायता प्रदान करती है।"
            tag = "Scope: Out of Scope"
        elif lang == "mr":
            full = (
                "हा प्रश्न कार्यकक्षेबाहेर (Out of Scope) आहे. विधी (VIDHI) सध्या भारतीय फौजदारी कायदा "
                "आणि संबंधित कायदेशीर दस्तऐवजांवर (भारतीय न्याय संहिता, 2023) केंद्रित आहे. "
                "कृपया भारतीय फौजदारी कायदा, गुन्हे, शिक्षा किंवा बीएनएस कलमांशी संबंधित प्रश्न विचारा."
            )
            short = "प्रश्न कार्यकक्षेबाहेर आहे. विधी केवळ भारतीय फौजदारी कायद्यासाठी (BNS 2023) सहाय्य करते."
            tag = "Scope: Out of Scope"
        else:
            full = (
                "This query is out of scope. VIDHI currently focuses on Indian criminal-law assistance and related "
                "statutory legal documents (Bharatiya Nyaya Sanhita, 2023). "
                "Please ask questions related to Indian criminal law, offences, penalties, or BNS sections."
            )
            short = "Query is out of scope. VIDHI currently focuses on Indian criminal law (BNS 2023)."
            tag = "Scope: Out of Scope"

    elif scope == "uncertain":
        if lang == "hi":
            full = (
                "आपका प्रश्न कानूनी विषय से संबंधित प्रतीत होता है, लेकिन सटीक जानकारी देने के लिए अधिक विशिष्ट विवरण की आवश्यकता है। "
                "कृपया अधिक संदर्भ प्रदान करें, जैसे कि विशिष्ट अपराध (उदा. चोरी, मारपीट, धोखाधड़ी), स्थिति, या बीएनएस धारा जिसके बारे में आप जानना चाहते हैं।"
            )
            short = "कृपया अधिक विवरण प्रदान करें ताकि विधि (VIDHI) आपकी सटीक बीएनएस धारा या कानूनी प्रावधान खोजने में मदद कर सके।"
            tag = "Scope: Clarification Required"
        elif lang == "mr":
            full = (
                "आपला प्रश्न कायदेशीर विषयाशी संबंधित वाटतो, परंतु अचूक माहिती देण्यासाठी अधिक स्पष्ट तपशीलाची आवश्यकता आहे. "
                "कृपया अधिक संदर्भ द्या, जसे की विशिष्ट गुन्हा (उदा. चोरी, मारहाण, फसवणूक), परिस्थिती किंवा बीएनएस कलम ज्याबद्दल आपल्याला माहिती हवी आहे."
            )
            short = "कृपया अधिक तपशील द्या जेणेकरून विधी (VIDHI) आपल्याला योग्य बीएनएस तरतूद शोधण्यात मदत करू शकेल."
            tag = "Scope: Clarification Required"
        else:
            full = (
                "Your query appears to be legal-related, but requires more specific details before searching statutory provisions. "
                "Please provide more context, such as the specific offence (e.g., theft, assault, cheating), factual situation, "
                "or BNS section you are inquiring about."
            )
            short = "Please provide more specific details about the offence, situation, or BNS section."
            tag = "Scope: Clarification Required"

    else:
        full = ""
        short = ""
        tag = ""

    return full, short, tag
