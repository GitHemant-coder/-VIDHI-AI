Project Name:
⚖️ Vidhi – AI-Powered Legal Assistant for Indian Criminal Law****

Write a professional, clean and academic README suitable for a BE IT final-year major project.

Do NOT use Markdown heading symbols such as #, ## or ###.

Use emojis as visual section markers instead.

The README should contain the following sections:

⚖️ PROJECT TITLE

Vidhi – AI-Powered Legal Assistant for Indian Criminal Law

🤖 PROJECT OVERVIEW

Explain that Vidhi is a legal-information assistant designed to help users understand Indian criminal law in simple and understandable language.

The system uses Retrieval-Augmented Generation (RAG) so that future AI-generated responses are grounded in authoritative Indian legal documents rather than relying only on an LLM's internal knowledge.

Mention that the project is designed to support English, Hindi and Marathi.

Clearly state that Vidhi is an educational and legal-information tool and is not a substitute for a qualified lawyer.

🎯 PROBLEM STATEMENT

Explain the difficulties ordinary citizens face when trying to understand:

• Legal sections
• Punishments
• Criminal procedures
• Legal terminology
• FIR-related procedures
• Rights and legal processes

💡 PROJECT OBJECTIVES

Include these objectives:

• Simplify Indian criminal law for ordinary users
• Provide source-grounded legal information
• Support English, Hindi and Marathi
• Retrieve relevant legal provisions using semantic search
• Reduce hallucination using Retrieval-Augmented Generation
• Provide references to the relevant legal provisions
• Make legal information easier to understand

📚 CURRENT LEGAL CORPUS

Mention the legal sources currently collected for the project:

• Bharatiya Nyaya Sanhita, 2023 (BNS)
• Bharatiya Nagarik Suraksha Sanhita, 2023 (BNSS)
• Bharatiya Sakshya Adhiniyam, 2023 (BSA)
• Constitution of India – selected relevant provisions

Clearly state:

BNS is currently the first fully processed, validated and indexed legal corpus.

BNSS, BSA and Constitution integration are planned/in development.

🧠 AI AND RAG APPROACH

Explain the planned RAG workflow:

User Query
↓
Query Embedding
↓
Semantic Search
↓
Relevant Legal Sections
↓
LLM
↓
Grounded Legal Explanation
↓
Source Reference

Explain that the system retrieves relevant legal provisions before generating an explanation.

Clearly mark the LLM answer-generation layer as planned/in development because it has not been implemented yet.

🛠️ TECHNOLOGY STACK

Mention only technologies currently implemented or deliberately selected for the project:

• Python
• FastAPI
• REST API
• ChromaDB
• Sentence Transformers
• intfloat/multilingual-e5-small
• Python PDF processing
• React – planned frontend

Do not claim technologies or frameworks that have not yet been implemented.

📊 CURRENT PROJECT PROGRESS

Create a checklist using ✅ and ⏳.

Completed:

✅ Project structure
✅ FastAPI backend foundation
✅ BNS PDF extraction
✅ BNS legal section parsing
✅ BNS dataset validation
✅ 358 BNS sections successfully validated
✅ ChromaDB setup
✅ Multilingual embedding model setup
✅ 358 BNS sections indexed
✅ Initial BNS semantic retrieval

In Progress:

⏳ BNS retrieval quality improvements

Planned:

⏳ BNSS processing
⏳ BSA processing
⏳ Constitution processing
⏳ RAG answer generation
⏳ LLM integration
⏳ English/Hindi/Marathi response generation
⏳ React frontend
⏳ FIR guidance module
⏳ Legal document summarization
⏳ Legal document generator
⏳ Court case tracking
⏳ Lawyer appointment module

📁 PROJECT STRUCTURE

Show the current project structure in a clean code block:

AI Legal Assistant/
│
├── backend/
│   ├── app/
│   │   ├── services/
│   │   │   ├── pdf_extractor.py
│   │   │   ├── bns_parser.py
│   │   │   ├── embedding_service.py
│   │   │   ├── vector_store.py
│   │   │   └── retriever.py
│   │   └── main.py
│   └── requirements.txt
│
├── data/
│   └── processed/
│
├── legal_documents/
│
├── frontend/
│
└── README.md

🔍 CURRENT BNS RAG PIPELINE

Show:

BNS PDF
↓
Text Extraction
↓
Legal Section Parsing
↓
Validation
↓
384-Dimensional Multilingual Embeddings
↓
ChromaDB
↓
Semantic Retrieval

Mention that 358 BNS sections have currently been indexed.

🌐 LANGUAGE SUPPORT

Explain that the final system is intended to support:

🇬🇧 English
🇮🇳 Hindi
🇮🇳 Marathi

Users should eventually be able to ask legal questions in any of these three languages and receive understandable responses in the selected language.

⚠️ IMPORTANT LEGAL DISCLAIMER

State clearly:

Vidhi is developed for educational and informational purposes. It is not a substitute for professional legal advice, legal representation, or consultation with a qualified advocate. Users should consult a qualified legal professional for matters requiring legal advice or action.

🚀 FUTURE DEVELOPMENT

Mention:

• Multi-document criminal-law RAG
• English, Hindi and Marathi interaction
• FIR guidance
• Criminal procedure assistance
• Legal document summarization
• Legal document generation
• Court case tracking
• Lawyer appointment support
• Source citations
• Retrieval and answer evaluation
• Improved legal-query understanding

📌 DEVELOPMENT STATUS

End with a short statement:

Vidhi is currently under active development as a BE IT final-year major project. The current implementation focuses on building and validating the legal document retrieval foundation before integrating the LLM-based answer generation layer.
