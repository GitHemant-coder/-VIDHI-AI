import sys
from pathlib import Path

current_dir = Path(__file__).resolve().parent
backend_dir = current_dir.parent
sys.path.insert(0, str(backend_dir))

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")

from app.services.query_scope import (
    classify_query_scope,
    get_scope_response_message,
    QueryScopeResult,
)


def test_bns_queries():
    print("--- Testing BNS Queries ---")
    bns_test_cases = [
        # English
        ("What is the punishment for theft?", "en"),
        ("Which section deals with murder?", "en"),
        ("What is rape under Indian criminal law?", "en"),
        ("What is kidnapping under Indian criminal law?", "en"),
        ("What is the penalty for cheating?", "en"),
        ("Explain Section 103 of BNS", "en"),
        ("What does BNS say about robbery?", "en"),
        # Hindi
        ("बलात्कार की सजा क्या है?", "hi"),
        ("चोरी की सजा क्या है?", "hi"),
        ("हत्या के लिए कौनसी धारा है?", "hi"),
        ("खून की सजा क्या है?", "hi"),
        ("अपहरण क्या है?", "hi"),
        ("धोखाधड़ी के लिए कौनसी धारा है?", "hi"),
        # Marathi
        ("चोरीसाठी कोणते कलम आहे?", "mr"),
        ("हत्यासाठी शिक्षा काय आहे?", "mr"),
        ("चोरी म्हणजे काय?", "mr"),
        ("बलात्कार म्हणजे काय?", "mr"),
        ("अपहरण म्हणजे काय?", "mr"),
        ("दरोड्यासाठी कोणती शिक्षा आहे?", "mr"),
    ]

    for query, lang in bns_test_cases:
        res = classify_query_scope(query, lang)
        print(f"[{res.scope.upper()}] ({lang}) {query} -> {res.reason}")
        assert res.scope == "bns", f"Expected 'bns' for query '{query}', got '{res.scope}'"

    print("SUCCESS: All BNS queries correctly classified.\n")


def test_constitution_queries():
    print("--- Testing Constitution Queries ---")
    constitution_test_cases = [
        # English
        ("What is Article 21?", "en"),
        ("Explain Article 14.", "en"),
        ("What are Fundamental Rights?", "en"),
        ("Explain Directive Principles of State Policy.", "en"),
        ("What is the Preamble of the Constitution of India?", "en"),
        ("Explain the writ of habeas corpus under Article 32.", "en"),
        # Hindi
        ("संविधान का अनुच्छेद 21 क्या है?", "hi"),
        ("मूल अधिकार क्या हैं?", "hi"),
        ("भारतीय संविधान में समानता का अधिकार क्या है?", "hi"),
        ("मौलिक अधिकार और नीति निर्देशक तत्व क्या हैं?", "hi"),
        # Marathi
        ("संविधानातील मूलभूत हक्क कोणते आहेत?", "mr"),
        ("भारतीय राज्यघटनेतील कलम 21 काय आहे?", "mr"),
        ("घटनेचे कलम 14 स्पष्ट करा.", "mr"),
        ("राज्यघटनेतील मार्गदर्शक तत्त्वे कोणती आहेत?", "mr"),
    ]

    for query, lang in constitution_test_cases:
        res = classify_query_scope(query, lang)
        print(f"[{res.scope.upper()}] ({lang}) {query} -> {res.reason}")
        assert res.scope == "constitution", f"Expected 'constitution' for query '{query}', got '{res.scope}'"

    print("SUCCESS: All Constitution queries correctly classified.\n")


def test_out_of_scope_queries():
    print("--- Testing Out-of-Scope Queries ---")
    out_of_scope_cases = [
        ("What is today's weather?", "en"),
        ("Give me a biryani recipe.", "en"),
        ("Write Python code.", "en"),
        ("What is 25 × 25?", "en"),
        ("Tell me a joke.", "en"),
        ("Who won yesterday's match?", "en"),
        ("How to bake chocolate cake?", "en"),
        ("What is the capital of France?", "en"),
        ("Solve 100 / 5", "en"),
    ]

    for query, lang in out_of_scope_cases:
        res = classify_query_scope(query, lang)
        print(f"[{res.scope.upper()}] ({lang}) {query} -> {res.reason}")
        assert res.scope == "out_of_scope", f"Expected 'out_of_scope' for query '{query}', got '{res.scope}'"

    print("SUCCESS: All Out-of-scope queries correctly classified.\n")


def test_bnss_queries():
    print("--- Testing BNSS Queries (Procedural / Routing Tests) ---")
    bnss_test_cases = [
        # 10 Required Test Cases from User Specification
        ("What is victim compensation?", "en"),
        ("Sections for Police report/charge-sheet after investigation?", "en"),
        ("Search Warrant", "en"),
        ("Who is the Public Prosecutor?", "en"),
        ("What is Anticipatory bail?", "en"),
        ("Can a person get bail before arrest?", "en"),
        ("What happens after police complete investigation?", "en"),
        ("Who can conduct prosecution on behalf of the State?", "en"),
        ("How does compensation to victims work?", "en"),
        ("What procedure is followed for issuing a warrant?", "en"),
        # Multilingual BNSS variations (Hindi & Marathi)
        ("गिरफ्तारी की प्रक्रिया क्या है?", "hi"),
        ("जमानत क्या है?", "hi"),
        ("पीड़ित को मुआवजा कैसे मिलता है?", "hi"),
        ("जांच पूरी होने के बाद पुलिस क्या करती है?", "hi"),
        ("सरकारी वकील की नियुक्ति कौन करता है?", "hi"),
        ("क्या गिरफ्तारी से पहले जमानत मिल सकती है?", "hi"),
        ("अटकेची प्रक्रिया काय आहे?", "mr"),
        ("जामीन म्हणजे काय?", "mr"),
        ("पीडिताला भरपाई कशी मिळते?", "mr"),
        ("तपास पूर्ण झाल्यावर पोलीस काय करतात?", "mr"),
        ("अटक करण्यापूर्वी जामीन मिळू शकतो का?", "mr"),
    ]

    for query, lang in bnss_test_cases:
        res = classify_query_scope(query, lang)
        print(f"[{res.scope.upper()}] ({lang}) {query} -> {res.reason}")
        assert res.scope == "bnss", f"Expected 'bnss' for query '{query}', got '{res.scope}' (reason: {res.reason})"

    print("SUCCESS: All BNSS queries correctly classified.\n")


def test_bsa_queries():
    print("--- Testing BSA Queries (Evidence Law / Routing Tests) ---")
    bsa_test_cases = [
        # English
        ("Admissibility of electronic records under BSA", "en"),
        ("What is section 63 of BSA?", "en"),
        ("When is a dying declaration admissible in evidence?", "en"),
        ("Who has the burden of proof in criminal trials?", "en"),
        ("What are the rules regarding confession made to police under BSA?", "en"),
        ("What is primary evidence and secondary evidence?", "en"),
        ("Can an accomplice be a competent witness?", "en"),
        ("What is an expert opinion under evidence law?", "en"),
        ("What does BSA say about leading questions?", "en"),
        # Hindi
        ("इलेक्ट्रॉनिक साक्ष्य की ग्राह्यता क्या है?", "hi"),
        ("मृत्युकालिक कथन कब ग्राह्य होता है?", "hi"),
        ("सबूत का भार किस पर होता है?", "hi"),
        ("पुलिस के सामने दी गई स्वीकारोक्ति क्या मान्य है?", "hi"),
        ("दस्तावेजी साक्ष्य क्या है?", "hi"),
        # Marathi
        ("इलेक्ट्रॉनिक पुरावा कधी ग्राह्य धरला जातो?", "mr"),
        ("मृत्युपूर्व जबाब पुरावा म्हणून कधी ग्राह्य असतो?", "mr"),
        ("पुराव्याचा भार कोणावर असतो?", "mr"),
        ("पोलीसांसमोर दिलेली कबुली ग्राह्य असते का?", "mr"),
        ("प्राथमिक आणि दुय्यम पुरावा म्हणजे काय?", "mr"),
    ]

    for query, lang in bsa_test_cases:
        res = classify_query_scope(query, lang)
        print(f"[{res.scope.upper()}] ({lang}) {query} -> {res.reason}")
        assert res.scope == "bsa", f"Expected 'bsa' for query '{query}', got '{res.scope}' (reason: {res.reason})"

    print("SUCCESS: All BSA queries correctly classified.\n")


def test_uncertain_queries():
    print("--- Testing Uncertain Queries ---")
    uncertain_cases = [
        ("Tell me about my case.", "en"),
        ("What section applies to my situation?", "en"),
        ("I have a legal problem.", "en"),
        ("My neighbour threatened me.", "en"),
        ("I need legal advice regarding my problem.", "en"),
        ("Can you help me with court?", "en"),
        ("मेरा केस क्या है?", "hi"),
        ("मेरी कानूनी समस्या है।", "hi"),
        ("माझी एक कायदेशीर समस्या आहे.", "mr"),
        ("शेजाऱ्याने धमकी दिली मला काय करावे?", "mr"),
    ]

    for query, lang in uncertain_cases:
        res = classify_query_scope(query, lang)
        print(f"[{res.scope.upper()}] ({lang}) {query} -> {res.reason}")
        assert res.scope == "uncertain", f"Expected 'uncertain' for query '{query}', got '{res.scope}'"

    print("SUCCESS: All Uncertain queries correctly classified.\n")


def test_pipeline_routing_isolation():
    print("--- Testing Pipeline Routing Isolation ---")
    # Verify mock or tracking that non-bns queries bypass BNS retrieval
    retrieval_called = False

    def mock_retrieval(query: str):
        nonlocal retrieval_called
        retrieval_called = True
        return [{"section_number": "103"}]

    def dispatch_query(query: str, lang: str = "en"):
        nonlocal retrieval_called
        retrieval_called = False
        scope_res = classify_query_scope(query, lang)
        if scope_res.scope == "bns":
            return mock_retrieval(query), scope_res.scope
        else:
            return [], scope_res.scope

    # Constitution must NOT enter retrieval
    res, sc = dispatch_query("What is Article 21?")
    assert not retrieval_called, "Retrieval was unexpectedly called for Constitution query!"
    assert sc == "constitution"

    # Out of scope must NOT enter retrieval
    res, sc = dispatch_query("What is 25 × 25?")
    assert not retrieval_called, "Retrieval was unexpectedly called for Out-of-scope query!"
    assert sc == "out_of_scope"

    # Uncertain must NOT enter retrieval
    res, sc = dispatch_query("My neighbour threatened me.")
    assert not retrieval_called, "Retrieval was unexpectedly called for Uncertain query!"
    assert sc == "uncertain"

    # BNS MUST enter retrieval
    res, sc = dispatch_query("What is the punishment for murder?")
    assert retrieval_called, "Retrieval was NOT called for BNS query!"
    assert sc == "bns"

    print("SUCCESS: Non-BNS queries successfully bypass BNS retrieval pipeline.\n")


def test_scope_response_messages():
    print("--- Testing Multilingual Scope Response Messages ---")
    for scope in ["constitution", "out_of_scope", "uncertain"]:
        for lang in ["en", "hi", "mr"]:
            full, short, tag = get_scope_response_message(scope, lang)
            assert len(full) > 20, f"Full answer too short for {scope}-{lang}"
            assert len(short) > 10, f"Short answer too short for {scope}-{lang}"
            assert len(tag) > 0, f"Tag missing for {scope}-{lang}"
    print("SUCCESS: All multilingual scope response messages generated properly.\n")


def test_api_ask_endpoint_integration():
    print("--- Testing /api/ask Integration via TestClient ---")
    from fastapi.testclient import TestClient
    from unittest.mock import patch
    from app.main import app

    client = TestClient(app)

    with patch("app.services.gemini_service._CLIENT_READY", False):
        # 1. Constitution query
        resp = client.post("/api/ask", json={"question": "What is Article 21?", "language": "en"})
        assert resp.status_code == 200, f"Failed constitution query: {resp.text}"
        data = resp.json()
        assert data["scope"] == "constitution", f"Expected scope 'constitution', got {data['scope']}"
        assert data["sources"] == [], f"Expected empty sources, got {data['sources']}"
        assert data["gemini_used"] is False
        assert "Constitution of India" in data["answer"] or "Constitution" in data["answer"]

        # 2. Out of scope query
        resp = client.post("/api/ask", json={"question": "Give me a biryani recipe.", "language": "en"})
        assert resp.status_code == 200, f"Failed out_of_scope query: {resp.text}"
        data = resp.json()
        assert data["scope"] == "out_of_scope", f"Expected scope 'out_of_scope', got {data['scope']}"
        assert data["sources"] == []
        assert data["gemini_used"] is False

        # 3. Uncertain query
        resp = client.post("/api/ask", json={"question": "My neighbour threatened me.", "language": "en"})
        assert resp.status_code == 200, f"Failed uncertain query: {resp.text}"
        data = resp.json()
        assert data["scope"] == "uncertain", f"Expected scope 'uncertain', got {data['scope']}"
        assert data["sources"] == []
        assert data["gemini_used"] is False

        # 4. BNS query
        resp = client.post("/api/ask", json={"question": "What is the punishment for murder?", "language": "en"})
        assert resp.status_code == 200, f"Failed bns query: {resp.text}"
        data = resp.json()
        assert data["scope"] == "bns", f"Expected scope 'bns', got {data['scope']}"
        assert len(data["sources"]) > 0, f"Expected BNS sources, got {data['sources']}"
        assert str(data["sources"][0]["section_number"]) == "103"

        # 5. BNSS query (corpus-aware routed)
        resp = client.post("/api/ask", json={"question": "What is victim compensation?", "language": "en"})
        assert resp.status_code == 200, f"Failed bnss query: {resp.text}"
        data = resp.json()
        assert data["scope"] == "bnss", f"Expected scope 'bnss', got {data['scope']}"
        assert len(data["sources"]) > 0, f"Expected BNSS sources, got {data['sources']}"
        assert str(data["sources"][0]["section_number"]) in ["396", "397"]

        # 6. BSA query (corpus-aware routed)
        resp = client.post("/api/ask", json={"question": "Admissibility of electronic records under BSA Section 63", "language": "en"})
        assert resp.status_code == 200, f"Failed bsa query: {resp.text}"
        data = resp.json()
        assert data["scope"] == "bsa", f"Expected scope 'bsa', got {data['scope']}"
        assert len(data["sources"]) > 0, f"Expected BSA sources, got {data['sources']}"
        assert str(data["sources"][0]["section_number"]) == "63"

    print("SUCCESS: /api/ask correctly routes non-BNS queries with correct scope responses, BNS queries with BNS sources, BNSS queries with BNSS sources, and BSA queries with BSA sources.\n")


def run_all_tests():
    print("==================================================")
    print("--- RUNNING QUERY SCOPE ROUTER TEST SUITE ---")
    print("==================================================\n")
    test_bns_queries()
    test_bnss_queries()
    test_bsa_queries()
    test_constitution_queries()
    test_out_of_scope_queries()
    test_uncertain_queries()
    test_pipeline_routing_isolation()
    test_scope_response_messages()
    test_api_ask_endpoint_integration()
    print("==================================================")
    print("ALL QUERY SCOPE TESTS PASSED SUCCESSFULLY!")
    print("==================================================")


if __name__ == "__main__":
    run_all_tests()

