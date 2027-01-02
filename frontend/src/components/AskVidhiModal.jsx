import React, { useState, useEffect, useRef } from 'react';
import { 
  X, 
  Search, 
  Scale, 
  BookOpen, 
  AlertCircle, 
  ArrowRight, 
  Sparkles, 
  Globe, 
  ChevronDown, 
  RotateCcw, 
  CheckCircle2, 
  Copy, 
  Check, 
  FileText,
  ChevronRight,
  MessageSquare,
  ShieldAlert,
  ShieldCheck,
  Minimize2,
  Maximize2,
  Bookmark,
  Clock,
  Trash2,
  UploadCloud,
  FileUp,
  RefreshCw,
  ExternalLink,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  ArrowLeftRight,
  Download,
  Calendar,
  CheckSquare,
  Send
} from 'lucide-react';
import { authService } from '../services/auth';
import { apiFetch } from '../services/apiClient';
import { draftsAndNoticeService } from '../services/draftsAndNotice';

// Centralized API client handles base URL, timeouts, retries, and error mapping

const DISCLAIMERS = {
  en: 'Vidhi provides general legal information, not legal advice. For your specific situation, consult a qualified lawyer.',
  hi: 'विधि सामान्य कानूनी जानकारी प्रदान करता है, कानूनी सलाह नहीं। अपनी विशिष्ट स्थिति के लिए किसी योग्य वकील से परामर्श लें।',
  mr: 'विधी सामान्य कायदेशीर माहिती देते, कायदेशीर सल्ला नाही. तुमच्या विशिष्ट परिस्थितीसाठी पात्र वकिलाचा सल्ला घ्या.',
};

export const AskVidhiModal = ({ 
  isOpen, 
  onClose, 
  currentLang = 'en', 
  onSelectLang, 
  user = null, 
  onRequireLogin,
  initialTab = 'ask',
  onOpenConstitutionDoc = null,
  onOpenExplorerSection = null,
}) => {
  const [activeTab, setActiveTab] = useState(initialTab); // 'ask' | 'doc_analysis' | 'history' | 'bookmarks'
  const [query, setQuery] = useState('');
  const [selectedLang, setSelectedLang] = useState(currentLang);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingStage, setLoadingStage] = useState(1);
  const [detectedScope, setDetectedScope] = useState(null);
  const [askResult, setAskResult] = useState(null);
  const [isShortMode, setIsShortMode] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);
  const [copiedSection, setCopiedSection] = useState(null);
  const [langDropdownOpen, setLangDropdownOpen] = useState(false);
  const [expandedSectionId, setExpandedSectionId] = useState(null);
  const [bookmarkSaved, setBookmarkSaved] = useState(false);

  // History & Bookmarks state
  const [historyList, setHistoryList] = useState([]);
  const [bookmarksList, setBookmarksList] = useState([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);
  const [isLoadingBookmarks, setIsLoadingBookmarks] = useState(false);

  // Document / Notice Analysis state
  const [selectedFile, setSelectedFile] = useState(null);
  const [docAnalysisResult, setDocAnalysisResult] = useState(null);
  const [isAnalyzingDoc, setIsAnalyzingDoc] = useState(false);
  const [docError, setDocError] = useState(null);
  const [noticeQuestion, setNoticeQuestion] = useState('');
  const [noticeQaList, setNoticeQaList] = useState([]);
  const [isAskingNotice, setIsAskingNotice] = useState(false);

  // Legal Draft Generator state
  const [isDraftOpen, setIsDraftOpen] = useState(false);
  const [draftType, setDraftType] = useState('police_complaint');
  const [draftFacts, setDraftFacts] = useState('');
  const [draftSections, setDraftSections] = useState([]);
  const [draftForm, setDraftForm] = useState({
    applicant_name: '',
    recipient_name: '',
    incident_date: '',
    location: '',
    relief_sought: '',
  });
  const [draftPreview, setDraftPreview] = useState(null);
  const [isGeneratingDraft, setIsGeneratingDraft] = useState(false);
  const [isDownloadingPdf, setIsDownloadingPdf] = useState(false);
  const [draftError, setDraftError] = useState(null);

  const inputRef = useRef(null);
  const fileInputRef = useRef(null);
  const recognitionRef = useRef(null);

  // Voice Input & Output (Web Speech API)
  const SpeechRecognitionAPI =
    typeof window !== 'undefined' ? (window.SpeechRecognition || window.webkitSpeechRecognition) : null;
  const speechSynthesisSupported =
    typeof window !== 'undefined' && 'speechSynthesis' in window;
  const [isListening, setIsListening] = useState(false);
  const [speakingKey, setSpeakingKey] = useState(null);

  const getSpeechLocale = (langCode) => {
    if (langCode === 'hi') return 'hi-IN';
    if (langCode === 'mr') return 'mr-IN';
    return 'en-IN';
  };

  useEffect(() => {
    if (!isOpen) {
      if (recognitionRef.current) {
        try { recognitionRef.current.stop(); } catch {}
      }
      setIsListening(false);
      if (speechSynthesisSupported) {
        try { window.speechSynthesis.cancel(); } catch {}
      }
      setSpeakingKey(null);
    }
    return () => {
      if (recognitionRef.current) {
        try { recognitionRef.current.stop(); } catch {}
      }
      if (speechSynthesisSupported) {
        try { window.speechSynthesis.cancel(); } catch {}
      }
    };
  }, [isOpen, speechSynthesisSupported]);

  const handleToggleVoiceInput = () => {
    if (!SpeechRecognitionAPI) return;
    if (isListening && recognitionRef.current) {
      try { recognitionRef.current.stop(); } catch {}
      setIsListening(false);
      return;
    }

    try {
      const recognition = new SpeechRecognitionAPI();
      recognition.lang = getSpeechLocale(selectedLang);
      recognition.interimResults = true;
      recognition.maxAlternatives = 1;

      recognition.onstart = () => setIsListening(true);
      recognition.onresult = (event) => {
        let transcript = '';
        for (let i = 0; i < event.results.length; i += 1) {
          transcript += event.results[i][0].transcript;
        }
        setQuery(transcript.trim());
        if (errorMessage) setErrorMessage(null);
      };
      recognition.onerror = () => setIsListening(false);
      recognition.onend = () => setIsListening(false);

      recognitionRef.current = recognition;
      recognition.start();
    } catch {
      setIsListening(false);
    }
  };

  const handleToggleSpeak = (key, textToSpeak) => {
    if (!speechSynthesisSupported || !textToSpeak) return;
    try {
      if (speakingKey === key) {
        window.speechSynthesis.cancel();
        setSpeakingKey(null);
        return;
      }
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(textToSpeak);
      utterance.lang = getSpeechLocale(selectedLang);
      utterance.onend = () => setSpeakingKey(null);
      utterance.onerror = () => setSpeakingKey(null);
      setSpeakingKey(key);
      window.speechSynthesis.speak(utterance);
    } catch {
      setSpeakingKey(null);
    }
  };

  const handleOpenCitation = (actCode, sectionNumber) => {
    if (!onOpenExplorerSection || !sectionNumber) return;
    onClose();
    onOpenExplorerSection(actCode, String(sectionNumber));
  };

  const renderTextWithCitations = (text) => {
    if (!text) return null;
    const regex = /\b(BNS|BNSS|BSA)\s*(?:Section|Sec\.?|धारा|कलम)?\s*(\d+[A-Za-z]?)\b/gi;
    const parts = [];
    let lastIndex = 0;
    let match;
    let idx = 0;

    while ((match = regex.exec(text)) !== null) {
      if (match.index > lastIndex) {
        parts.push(text.slice(lastIndex, match.index));
      }
      const fullMatch = match[0];
      const actCode = match[1].toUpperCase();
      const secNum = match[2];
      parts.push(
        <button
          key={`cit-${idx++}-${secNum}`}
          type="button"
          onClick={() => handleOpenCitation(actCode, secNum)}
          title={`Open ${actCode} Section ${secNum} in Explorer`}
          className="inline-flex items-center gap-1 mx-0.5 px-2 py-0.5 rounded-md bg-amber-500/15 hover:bg-amber-500/30 text-amber-200 border border-amber-400/35 text-xs font-mono font-semibold transition-all cursor-pointer align-baseline"
        >
          <span>{fullMatch}</span>
          <ArrowRight className="w-3 h-3" />
        </button>
      );
      lastIndex = regex.lastIndex;
    }

    if (lastIndex < text.length) {
      parts.push(text.slice(lastIndex));
    }
    return parts.length > 0 ? parts : text;
  };

  // Sync initial tab when modal opens or tab changes
  useEffect(() => {
    if (isOpen && initialTab) {
      setActiveTab(initialTab);
    }
  }, [isOpen, initialTab]);

  // Clear private session data when user logs out
  useEffect(() => {
    if (!user) {
      setHistoryList([]);
      setBookmarksList([]);
      setDocAnalysisResult(null);
      setSelectedFile(null);
    }
  }, [user]);

  useEffect(() => {
    setSelectedLang(currentLang);
  }, [currentLang]);

  useEffect(() => {
    if (isOpen && activeTab === 'ask') {
      setTimeout(() => {
        if (inputRef.current) inputRef.current.focus();
      }, 100);
    }
  }, [isOpen, activeTab]);

  useEffect(() => {
    if (isOpen) {
      if (activeTab === 'history') {
        loadHistory();
      } else if (activeTab === 'bookmarks') {
        loadBookmarks();
      }
    }
  }, [isOpen, activeTab]);

  if (!isOpen) return null;

  const languages = [
    { code: 'en', label: 'English', native: 'English' },
    { code: 'hi', label: 'Hindi', native: 'हिन्दी' },
    { code: 'mr', label: 'Marathi', native: 'मराठी' },
  ];

  const activeLanguage = languages.find(l => l.code === selectedLang) || languages[0];

  const localizedContent = {
    en: {
      title: 'Ask Vidhi',
      tabAsk: 'Ask Law (BNS · BNSS · BSA)',
      tabDoc: 'Document Analysis',
      tabHistory: 'History',
      tabBookmarks: 'Saved Bookmarks',
      placeholder: 'Ask a question on Indian criminal & evidence law (e.g. Admissibility of electronic records under BSA / What is punishment for murder?)',
      buttonText: 'Search Law',
      exampleLabel: 'Sample legal inquiries:',
      examples: [
        'What is the punishment for murder under BNS?',
        'What is the procedure for arrest under BNSS?',
        'Admissibility of electronic records under BSA Section 63',
        'When is a dying declaration admissible in evidence?',
      ],
      answerHeading: 'Document-Grounded Legal Answer',
      shortAnswerHeading: 'Concise Summary (Short Answer)',
      shortAnswerBtn: 'Short Answer',
      fullAnswerBtn: 'Full Detailed Answer',
      legalSourceBanner: 'LEGAL SOURCE · BHARATIYA NYAYA SANHITA (BNS), 2023',
      primarySourceLabel: 'Primary Legal Source',
      additionalSourcesLabel: 'Additional Retrieved Sources',
      sourcesHeading: 'Retrieved Legal Source Documents',
      sourceLabel: 'Authoritative Source: Bharatiya Nyaya Sanhita, 2023',
      emptyQueryError: 'Please enter a legal question to query the indexed documents.',
      networkError: 'Unable to connect to VIDHI backend. Please ensure the server is running on port 8000.',
      noResults: 'No matching legal sections found in our indexed documents.',
      queryBadge: 'Legal Question',
      saveBookmark: 'Save Answer',
      savedBookmark: 'Saved!',
    },
    hi: {
      title: 'विधि से पूछें',
      tabAsk: 'कानून पूछें (BNS · BNSS · BSA)',
      tabDoc: 'दस्तावेज विश्लेषण',
      tabHistory: 'इतिहास',
      tabBookmarks: 'सहेजे गए उत्तर',
      placeholder: 'भारतीय आपराधिक व साक्ष्य कानून पर प्रश्न पूछें (उदा. इलेक्ट्रॉनिक साक्ष्य की ग्राह्यता / गिरफ्तारी की प्रक्रिया)',
      buttonText: 'कानून खोजें',
      exampleLabel: 'उदाहरण कानूनी प्रश्न:',
      examples: [
        'हत्या के लिए क्या सजा है (BNS)?',
        'गिरफ्तारी की प्रक्रिया क्या है (BNSS)?',
        'इलेक्ट्रॉनिक साक्ष्य की ग्राह्यता (BSA धारा 63)?',
        'मृत्युकालिक कथन (Dying Declaration) कब ग्राह्य है?',
      ],
      answerHeading: 'दस्तावेज-आधारित कानूनी उत्तर',
      shortAnswerHeading: 'संक्षिप्त कानूनी सारांश',
      shortAnswerBtn: 'संक्षिप्त उत्तर (Short Answer)',
      fullAnswerBtn: 'विस्तृत उत्तर (Full Answer)',
      legalSourceBanner: 'कानूनी स्रोत · भारतीय न्याय संहिता (BNS), 2023',
      primarySourceLabel: 'मुख्य कानूनी स्रोत',
      additionalSourcesLabel: 'अतिरिक्त प्राप्त धाराएं',
      sourcesHeading: 'संबंधित कानूनी स्रोत दस्तावेज',
      sourceLabel: 'प्रामाणिक स्रोत: भारतीय न्याय संहिता, 2023',
      emptyQueryError: 'कृपया कानूनी दस्तावेजों में खोजने के लिए प्रश्न दर्ज करें।',
      networkError: 'विधि बैकएंड से कनेक्ट करने में असमर्थ। कृपया सुनिश्चित करें कि सर्वर चालू है।',
      noResults: 'उपलब्ध कानूनी स्रोतों में कोई संबंधित धारा नहीं मिली।',
      queryBadge: 'आपका प्रश्न',
      saveBookmark: 'उत्तर सहेजें',
      savedBookmark: 'सहेजा गया!',
    },
    mr: {
      title: 'विधीला विचारा',
      tabAsk: 'कायदे विचारा (BNS · BNSS · BSA)',
      tabDoc: 'दस्तऐवज विश्लेषण',
      tabHistory: 'इतिहास',
      tabBookmarks: 'जतन केलेली उत्तरे',
      placeholder: 'भारतीय फौजदारी आणि पुरावा कायद्यावर प्रश्न विचारा (उदा. इलेक्ट्रॉनिक पुरावा / अटकेची प्रक्रिया)',
      buttonText: 'कायदे शोधा',
      exampleLabel: 'उदाहरणे:',
      examples: [
        'हत्यासाठी शिक्षा काय आहे (BNS)?',
        'अटकेची प्रक्रिया काय आहे (BNSS)?',
        'इलेक्ट्रॉनिक पुराव्याची ग्राह्यता (BSA कलम ६३)?',
        'मृत्युपूर्व जबाब कधी ग्राह्य धरला जातो?',
      ],
      answerHeading: 'दस्तऐवज-आधारित कायदेशीर उत्तर',
      shortAnswerHeading: 'थोडक्यात कायदेशीर सारांश',
      shortAnswerBtn: 'थोडक्यात उत्तर (Short Answer)',
      fullAnswerBtn: 'सविस्तर उत्तर (Full Answer)',
      legalSourceBanner: 'कायदेशीर स्रोत · भारतीय न्याय संहिता (BNS), २०२३',
      primarySourceLabel: 'मुख्य कायदेशीर स्रोत',
      additionalSourcesLabel: 'इतर संबंधित कलमे',
      sourcesHeading: 'संबंधित कायदेशीर स्रोत कलमे',
      sourceLabel: 'अधिकृत स्रोत: भारतीय न्याय संहिता, २०२३',
      emptyQueryError: 'कृपया कायदेशीर शोध घेण्यासाठी प्रश्न प्रविष्ट करा.',
      networkError: 'विधी बॅकएंडशी संपर्क साधता आला नाही. कृपया सर्व्हर तपासा.',
      noResults: 'उपलब्ध कायदेशीर स्रोतांमध्ये संबंधित कलम आढळले नाही.',
      queryBadge: 'तुमचा प्रश्न',
      saveBookmark: 'उत्तर जतन करा',
      savedBookmark: 'जतन झाले!',
    },
  };

  const t = localizedContent[selectedLang] || localizedContent.en;

  const handleAsk = async (questionText) => {
    if (isLoading) return;
    const q = (questionText || query).trim();
    if (!q) {
      setErrorMessage(t.emptyQueryError);
      return;
    }

    setIsLoading(true);
    setLoadingStage(1); // Stage 1: "Analyzing legal query..."
    setDetectedScope(null);
    setErrorMessage(null);
    setAskResult(null);
    setIsShortMode(false);
    setBookmarkSaved(false);

    try {
      const token = authService.getToken();
      const headers = { 'Content-Type': 'application/json' };
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      // 1. Instant scope check for UI Stage 2 routing feedback
      try {
        const scopeRes = await apiFetch('/api/scope', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ question: q }),
          timeoutMs: 4000,
          retries: 0,
        });
        const scopeData = await scopeRes.json();
        setDetectedScope(scopeData);
        setLoadingStage(2); // Stage 2: Scope Selected
        await new Promise(r => setTimeout(r, 450));
      } catch (scopeErr) {
        console.warn('Scope API call non-blocking fallback:', scopeErr);
      }

      // 2. Stage 3: Retrieving provisions
      setLoadingStage(3);

      const response = await apiFetch('/api/ask', {
        method: 'POST',
        headers,
        body: JSON.stringify({ question: q, language: selectedLang }),
      });

      // 3. Stage 4: Preparing grounded explanation
      setLoadingStage(4);
      await new Promise(r => setTimeout(r, 300));

      const data = await response.json();
      setAskResult(data);
      if (data.scope) {
        setDetectedScope({
          scope: data.scope,
          act_name: data.act_name || (data.scope === 'bnss' ? 'BNSS 2023' : data.scope === 'bsa' ? 'BSA 2023' : 'BNS 2023')
        });
      }

      setExpandedSectionId(null);
    } catch (err) {
      console.error('Ask Vidhi API error:', err);
      if (err.name === 'TimeoutError' || err.name === 'AbortError') {
        setErrorMessage('The legal research request exceeded the allowed time limit. Your query has been preserved—please click Retry to search again.');
      } else if (err.message && err.message.includes('fetch')) {
        setErrorMessage(t.networkError);
      } else {
        setErrorMessage(err.message || t.networkError);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleBookmarkSave = async () => {
    if (!askResult) return;
    try {
      await authService.addBookmark({
        question: askResult.question,
        answer: askResult.answer,
        short_answer: askResult.short_answer || '',
        language: askResult.language || selectedLang,
        grounding_tag: askResult.grounding_tag || '',
        sources: askResult.sources || []
      });
      setBookmarkSaved(true);
      setTimeout(() => setBookmarkSaved(false), 3000);
    } catch (e) {
      setErrorMessage(e.message || "Please log in to save bookmarks.");
    }
  };

  const loadHistory = async () => {
    setIsLoadingHistory(true);
    try {
      const list = await authService.getHistory();
      setHistoryList(list);
    } catch (e) {
      console.warn(e);
    } finally {
      setIsLoadingHistory(false);
    }
  };

  const loadBookmarks = async () => {
    setIsLoadingBookmarks(true);
    try {
      const list = await authService.getBookmarks();
      setBookmarksList(list);
    } catch (e) {
      console.warn(e);
    } finally {
      setIsLoadingBookmarks(false);
    }
  };

  const handleClearHistory = async () => {
    try {
      await authService.clearHistory();
      setHistoryList([]);
    } catch (err) {
      console.warn("Failed to clear history:", err);
    }
  };

  const handleDeleteHistoryItem = async (e, historyId) => {
    e.stopPropagation();
    try {
      await authService.deleteHistoryItem(historyId);
      setHistoryList(prev => prev.filter(h => h.id !== historyId));
    } catch (err) {
      console.warn("Failed to delete history item:", err);
    }
  };

  const handleDeleteBookmark = async (bId) => {
    try {
      await authService.removeBookmark(bId);
      setBookmarksList(prev => prev.filter(b => b.id !== bId));
    } catch (e) {
      console.warn(e);
    }
  };

  const handleRestoreHistoryItem = (item) => {
    setQuery(item.question);
    setAskResult({
      question: item.question,
      answer: item.answer,
      short_answer: item.short_answer,
      language: item.language,
      grounding_tag: item.grounding_tag,
      sources: item.sources || [],
      gemini_used: true
    });
    if (item.sources && item.sources.length > 0) {
      setExpandedSectionId(item.sources[0].section_number);
    }
    setActiveTab('ask');
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      setDocError(null);
      setDocAnalysisResult(null);
      setNoticeQaList([]);
      setNoticeQuestion('');
    }
  };

  const handleAnalyzeDocument = async () => {
    if (!selectedFile) return;
    setIsAnalyzingDoc(true);
    setDocError(null);
    setDocAnalysisResult(null);
    setNoticeQaList([]);

    try {
      const res = await draftsAndNoticeService.analyzeNotice(selectedFile, selectedLang);
      setDocAnalysisResult(res);
    } catch (e) {
      setDocError(e.message || "Failed to analyze notice.");
    } finally {
      setIsAnalyzingDoc(false);
    }
  };

  const handleAskNotice = async (e) => {
    e.preventDefault();
    if (!noticeQuestion.trim() || !docAnalysisResult?.extracted_text || isAskingNotice) return;
    const q = noticeQuestion.trim();
    setNoticeQuestion('');
    setIsAskingNotice(true);
    try {
      const res = await draftsAndNoticeService.askAboutNotice(q, docAnalysisResult.extracted_text, selectedLang);
      setNoticeQaList((prev) => [...prev, { question: q, answer: res.answer }]);
    } catch (err) {
      setNoticeQaList((prev) => [...prev, { question: q, answer: err.message || 'Failed to answer question.' }]);
    } finally {
      setIsAskingNotice(false);
    }
  };

  const handleOpenDraftGenerator = () => {
    if (!askResult) return;
    const summaryText = askResult.short_answer || askResult.answer || '';
    setDraftFacts(`${askResult.question}\n\n${summaryText}`.trim());
    setDraftSections(
      (askResult.sources || []).slice(0, 3).map((s) => ({
        act: (s.act || (askResult.scope === 'bnss' ? 'BNSS' : askResult.scope === 'bsa' ? 'BSA' : 'BNS')).toUpperCase(),
        section: String(s.section || s.section_number || ''),
        title: String(s.title || s.section_title || ''),
      }))
    );
    setDraftType(askResult.scope === 'bnss' ? 'police_complaint' : 'legal_notice');
    setDraftPreview(null);
    setDraftError(null);
    setIsDraftOpen(true);
  };

  const getDraftLanguageLabel = () => {
    if (selectedLang === 'hi') return 'Hindi';
    if (selectedLang === 'mr') return 'Marathi';
    return 'English';
  };

  const handlePreviewDraft = async () => {
    if (!draftFacts.trim()) {
      setDraftError('Please enter incident facts or summary.');
      return;
    }
    setIsGeneratingDraft(true);
    setDraftError(null);
    try {
      const res = await draftsAndNoticeService.previewDraft({
        draft_type: draftType,
        facts: draftFacts,
        language: getDraftLanguageLabel(),
        matched_sections: draftSections,
        ...draftForm,
      });
      setDraftPreview(res);
    } catch (err) {
      setDraftError(err.message || 'Failed to generate draft preview.');
    } finally {
      setIsGeneratingDraft(false);
    }
  };

  const handleDownloadDraftPdf = async () => {
    setIsDownloadingPdf(true);
    setDraftError(null);
    try {
      const blob = await draftsAndNoticeService.downloadDraftPdf({
        draft_type: draftType,
        facts: draftFacts,
        language: getDraftLanguageLabel(),
        matched_sections: draftSections,
        ...draftForm,
        draft_text: draftPreview?.draft_text || undefined,
      });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `VIDHI_${draftType}_Draft.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      setDraftError(err.message || 'Failed to download PDF.');
    } finally {
      setIsDownloadingPdf(false);
    }
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (isLoading) return;
    handleAsk(query);
  };

  const handleExampleClick = (ex) => {
    if (isLoading) return;
    setQuery(ex);
    handleAsk(ex);
  };

  const handleCopyText = (sectionNum, text) => {
    navigator.clipboard.writeText(text);
    setCopiedSection(sectionNum);
    setTimeout(() => setCopiedSection(null), 2000);
  };

  const handleReset = () => {
    setQuery('');
    setAskResult(null);
    setErrorMessage(null);
    setIsShortMode(false);
    setExpandedSectionId(null);
    setBookmarkSaved(false);
    if (inputRef.current) inputRef.current.focus();
  };

  const toggleExpand = (sectionNum) => {
    setExpandedSectionId(prev => prev === sectionNum ? null : sectionNum);
  };

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-2 sm:p-4 md:p-6 bg-black/90 backdrop-blur-2xl animate-fade-in">
      <div className="relative w-full vidhi-modal-shell frosted-panel h-[94vh] rounded-2xl border border-amber-500/30 shadow-2xl shadow-black overflow-hidden flex flex-col min-w-0">

        {/* ═══════════════ HEADER ═══════════════ */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-3 border-b border-white/10 bg-[#1D1915]/95 shrink-0">

          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-500/20 via-amber-900/10 to-transparent border border-amber-500/30 flex items-center justify-center shadow-md">
              <Scale className="w-4 h-4 text-legal-gold" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-serif text-lg font-bold tracking-wide text-legal-ivory">{t.title}</span>
                <span className="text-[9px] uppercase font-mono tracking-wider px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
                  <ShieldCheck className="w-2.5 h-2.5" /> VIDHI RAG • Document Grounded
                </span>
              </div>
              <p className="text-[10px] text-legal-ivory/50 font-sans tracking-wide">
                Document-Grounded Legal Assistant · BNS · BNSS · BSA
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {activeTab === 'ask' && askResult && (
              <button
                type="button"
                onClick={handleReset}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg glass-panel-subtle text-xs text-legal-ivory/70 hover:text-legal-gold border border-white/10 hover:border-amber-400/30 transition-all"
                title="New inquiry"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">New</span>
              </button>
            )}

            {/* Language Selector */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setLangDropdownOpen(!langDropdownOpen)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg glass-panel-subtle text-xs text-legal-ivory/90 hover:text-white border border-white/10 hover:border-amber-400/30 transition-all"
              >
                <Globe className="w-3.5 h-3.5 text-legal-gold" />
                <span className="font-medium text-[11px]">{activeLanguage.native}</span>
                <ChevronDown className={`w-3 h-3 text-legal-ivory/50 transition-transform ${langDropdownOpen ? 'rotate-180' : ''}`} />
              </button>

              {langDropdownOpen && (
                <div
                  className="absolute right-0 mt-1.5 w-32 py-1 rounded-xl glass-panel border border-white/15 shadow-2xl z-50 animate-fade-in"
                  onMouseLeave={() => setLangDropdownOpen(false)}
                >
                  {languages.map(l => (
                    <button
                      key={l.code}
                      onClick={() => {
                        setSelectedLang(l.code);
                        if (onSelectLang) onSelectLang(l.code);
                        setLangDropdownOpen(false);
                      }}
                      className={`w-full px-3 py-1.5 text-left text-xs flex items-center justify-between transition-colors ${
                        selectedLang === l.code
                          ? 'text-legal-gold bg-amber-500/15 font-semibold'
                          : 'text-legal-ivory/80 hover:text-white hover:bg-white/5'
                      }`}
                    >
                      <span>{l.native}</span>
                      <span className="text-[9px] font-mono text-legal-ivory/40 uppercase">{l.code}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button
              onClick={onClose}
              className="p-1.5 rounded-lg hover:bg-white/10 text-legal-ivory/70 hover:text-white transition-colors"
              aria-label="Close Assistant"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* ═══════════════ NAVIGATION TABS ═══════════════ */}
        <div className="flex items-center px-4 sm:px-6 py-2 border-b border-white/5 bg-[#211C18]/90 gap-2 shrink-0 overflow-x-auto">
          <button
            type="button"
            onClick={() => setActiveTab('ask')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-medium transition-all ${
              activeTab === 'ask'
                ? 'bg-amber-500/20 text-legal-gold border border-amber-500/40 shadow-sm'
                : 'text-legal-ivory/60 hover:text-legal-ivory hover:bg-white/5 border border-transparent'
            }`}
          >
            <Scale className="w-3.5 h-3.5" />
            <span>{t.tabAsk}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('doc_analysis')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-medium transition-all ${
              activeTab === 'doc_analysis'
                ? 'bg-amber-500/20 text-legal-gold border border-amber-500/40 shadow-sm'
                : 'text-legal-ivory/60 hover:text-legal-ivory hover:bg-white/5 border border-transparent'
            }`}
          >
            <FileUp className="w-3.5 h-3.5" />
            <span>{t.tabDoc}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('history')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-medium transition-all ${
              activeTab === 'history'
                ? 'bg-amber-500/20 text-legal-gold border border-amber-500/40 shadow-sm'
                : 'text-legal-ivory/60 hover:text-legal-ivory hover:bg-white/5 border border-transparent'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>{t.tabHistory}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('bookmarks')}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-medium transition-all ${
              activeTab === 'bookmarks'
                ? 'bg-amber-500/20 text-legal-gold border border-amber-500/40 shadow-sm'
                : 'text-legal-ivory/60 hover:text-legal-ivory hover:bg-white/5 border border-transparent'
            }`}
          >
            <Bookmark className="w-3.5 h-3.5" />
            <span>{t.tabBookmarks}</span>
          </button>
        </div>

        {/* ═══════════════ TAB BODY ═══════════════ */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-5 space-y-5 bg-gradient-to-b from-[#231F1A] to-[#1A1612]">

          {/* ══════════════════════════════════════════════════════════ */}
          {/* TAB 1: ASK LAW (BNS · BNSS · BSA)                           */}
          {/* ══════════════════════════════════════════════════════════ */}
          {activeTab === 'ask' && (
            <div className="space-y-5">
              {/* Persistent Legal Information Disclaimer */}
              <div className="px-3.5 py-2.5 rounded-xl border border-amber-500/20 bg-amber-950/15 flex items-start gap-2.5">
                <ShieldAlert className="w-4 h-4 text-legal-gold shrink-0 mt-0.5" />
                <p className={`text-xs text-legal-ivory/85 ${currentLang !== 'en' ? 'leading-[1.7]' : 'leading-relaxed'}`}>
                  {DISCLAIMERS[currentLang] || DISCLAIMERS.en}
                </p>
              </div>

              {/* Search Input */}
              <form onSubmit={handleFormSubmit} className="relative">
                <div className="relative rounded-2xl glass-panel border border-white/15 focus-within:border-amber-400/50 focus-within:shadow-[0_0_25px_rgba(197,168,128,0.15)] transition-all overflow-hidden p-1.5 bg-black/50">
                  <div className="flex items-center px-3 pt-2">
                    <Search className="w-5 h-5 text-legal-gold/80 shrink-0 mr-2.5" />
                    <input
                      ref={inputRef}
                      type="text"
                      value={query}
                      onChange={e => {
                        setQuery(e.target.value);
                        if (errorMessage) setErrorMessage(null);
                      }}
                      placeholder={t.placeholder}
                      className="w-full bg-transparent text-sm sm:text-base text-legal-ivory placeholder:text-legal-ivory/40 outline-none font-sans py-2"
                    />
                    {query && (
                      <button
                        type="button"
                        onClick={() => setQuery('')}
                        aria-label="Clear search query"
                        className="p-2 min-w-[44px] min-h-[44px] flex items-center justify-center text-legal-ivory/70 hover:text-legal-ivory transition-colors mr-1"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}

                    {/* Voice Input Mic Button (Web Speech API) */}
                    <button
                      type="button"
                      onClick={handleToggleVoiceInput}
                      disabled={!SpeechRecognitionAPI || isLoading}
                      aria-label={isListening ? 'Stop voice input' : 'Start voice input'}
                      title={
                        !SpeechRecognitionAPI
                          ? 'Voice input is not supported in this browser'
                          : isListening
                          ? 'Listening... Click to stop'
                          : `Speak in ${selectedLang === 'hi' ? 'Hindi' : selectedLang === 'mr' ? 'Marathi' : 'English'}`
                      }
                      className={`p-2 min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center transition-all shrink-0 ${
                        !SpeechRecognitionAPI
                          ? 'opacity-35 cursor-not-allowed text-legal-ivory/40'
                          : isListening
                          ? 'bg-amber-500/25 text-amber-300 border border-amber-400/50 animate-pulse'
                          : 'text-legal-gold/80 hover:text-legal-gold hover:bg-amber-500/10'
                      }`}
                    >
                      {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                    </button>
                  </div>

                  {isListening && (
                    <div className="px-3 pb-1 flex items-center gap-2 text-[11px] font-mono text-amber-300">
                      <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
                      <span>Listening ({getSpeechLocale(selectedLang)})... Speak now</span>
                    </div>
                  )}

                  <div className="flex items-center justify-between pt-2 pb-1 px-3 border-t border-white/5 mt-1">
                    <div className="flex items-center gap-2 text-[11px] text-legal-ivory/50">
                      <BookOpen className="w-3.5 h-3.5 text-legal-gold/70" />
                      <span>Document-Grounded Corpus (BNS · BNSS · BSA) · ChromaDB · E5 Multilingual</span>
                    </div>
                    <button
                      type="submit"
                      disabled={isLoading || !query.trim()}
                      className="flex items-center gap-2 px-5 py-2 rounded-xl bg-legal-ivory hover:bg-white disabled:opacity-40 text-legal-obsidian text-xs font-semibold shadow-lg transition-all duration-200 hover:scale-[1.02] active:scale-[0.98]"
                    >
                      <span>{isLoading ? 'Querying...' : t.buttonText}</span>
                      {!isLoading && <ArrowRight className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
              </form>

              {/* Example Queries */}
              {!askResult && !isLoading && (
                <div className="space-y-2">
                  <span className="text-[10px] font-mono uppercase tracking-widest text-legal-gold block">
                    {t.exampleLabel}
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {t.examples.map((ex, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => handleExampleClick(ex)}
                        className="px-3 py-1.5 rounded-xl glass-panel-subtle hover:bg-white/10 hover:border-amber-400/40 text-xs text-legal-ivory/80 hover:text-legal-ivory transition-all text-left border border-white/10"
                      >
                        {ex}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* ── Error ─────────────────────────────────────────────────── */}
              {errorMessage && (
                <div className="p-4 rounded-xl glass-panel border border-red-500/30 bg-red-950/20 text-xs text-red-200 flex items-start justify-between gap-3 animate-fade-in">
                  <div className="flex items-start gap-3">
                    <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                    <div className="flex-1">
                      <p className="font-semibold text-red-300">Unable to query legal sources</p>
                      <p className="mt-0.5 text-red-200/80 leading-relaxed">{errorMessage}</p>
                    </div>
                  </div>
                  {query && (
                    <button
                      type="button"
                      onClick={() => handleAsk(query)}
                      disabled={isLoading}
                      className="px-3 py-1.5 rounded-lg bg-red-500/20 hover:bg-red-500/30 text-red-200 border border-red-500/40 text-xs font-medium transition-all shrink-0 flex items-center gap-1.5 hover:scale-105 active:scale-95"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>Retry</span>
                    </button>
                  )}
                </div>
              )}

              {/* ── Loading (Dynamic Scope Routing & 4-Stage UX) ─────────── */}
              {isLoading && (
                <div className="p-8 rounded-2xl glass-panel border border-amber-400/20 flex flex-col items-center justify-center text-center space-y-4 animate-fade-in">
                  <div className="relative w-12 h-12">
                    <div className="absolute inset-0 rounded-full border-2 border-amber-400/20 animate-ping" />
                    <div className="w-12 h-12 rounded-full border-2 border-amber-400 border-t-transparent animate-spin" />
                  </div>

                  <div className="space-y-2 max-w-md">
                    {/* Stage 1 */}
                    {loadingStage === 1 && (
                      <>
                        <p className="font-serif text-base text-legal-ivory font-semibold">
                          Analyzing legal query...
                        </p>
                        <p className="text-xs text-legal-ivory/50">
                          Classifying statutory domain &amp; legal scope
                        </p>
                      </>
                    )}

                    {/* Stage 2 */}
                    {loadingStage === 2 && (
                      <>
                        <p className="font-serif text-base text-amber-300 font-semibold flex items-center justify-center gap-2">
                          <Sparkles className="w-4 h-4 text-legal-gold" />
                          {detectedScope?.scope === 'bnss' ? 'BNSS 2023 selected' :
                           detectedScope?.scope === 'bsa' ? 'BSA 2023 selected' :
                           detectedScope?.scope === 'bns' ? 'BNS 2023 selected' :
                           detectedScope?.scope === 'constitution' ? 'Constitution of India selected' :
                           detectedScope?.scope === 'out_of_scope' ? 'Out of scope query detected' :
                           'Legal source could not be determined'}
                        </p>
                        <p className="text-xs text-legal-ivory/60">
                          {detectedScope?.scope === 'bnss' ? 'Searching BNSS provisions...' :
                           detectedScope?.scope === 'bsa' ? 'Searching BSA provisions (law of evidence)...' :
                           detectedScope?.scope === 'bns' ? 'Searching BNS provisions...' :
                           detectedScope?.scope === 'constitution' ? 'Opening Constitution references...' :
                           detectedScope?.scope === 'out_of_scope' ? 'Evaluating query relevance...' :
                           'Please clarify your criminal law query...'}
                        </p>
                      </>
                    )}

                    {/* Stage 3 */}
                    {loadingStage === 3 && (
                      <>
                        <p className="font-serif text-base text-legal-ivory font-semibold">
                          Retrieving relevant legal provision...
                        </p>
                        <p className="text-xs text-legal-ivory/50">
                          {detectedScope?.scope === 'bnss'
                            ? 'Searching BNSS provisions...'
                            : detectedScope?.scope === 'bsa'
                            ? 'Searching BSA provisions (law of evidence)...'
                            : 'Searching BNS provisions...'}
                        </p>
                      </>
                    )}

                    {/* Stage 4 */}
                    {loadingStage === 4 && (
                      <>
                        <p className="font-serif text-base text-emerald-300 font-semibold flex items-center justify-center gap-2">
                          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                          Preparing grounded explanation...
                        </p>
                        <p className="text-xs text-legal-ivory/50">
                          Synthesizing statutory text &amp; generating clear guidance
                        </p>
                      </>
                    )}

                    {/* Subtle Loading Skeleton */}
                    <div className="w-full max-w-md space-y-2.5 pt-2" aria-hidden="true">
                      <div className="h-3 rounded-full bg-white/10 animate-pulse w-full" />
                      <div className="h-3 rounded-full bg-white/10 animate-pulse w-5/6 mx-auto" />
                      <div className="h-3 rounded-full bg-white/10 animate-pulse w-2/3 mx-auto" />
                    </div>

                    {/* Dynamic Footer Badge */}
                    <div className="pt-2">
                      <span className="text-[10px] font-mono px-3 py-1 rounded-full bg-black/40 text-legal-gold/80 border border-amber-500/20">
                        {detectedScope?.scope === 'bnss'
                          ? 'BNSS 2023 · ChromaDB · E5 Multilingual'
                          : detectedScope?.scope === 'bsa'
                          ? 'BSA 2023 · ChromaDB · E5 Multilingual'
                          : detectedScope?.scope === 'bns'
                          ? 'BNS 2023 · ChromaDB · E5 Multilingual'
                          : 'BNS · BNSS · BSA Corpus · ChromaDB · E5 Multilingual'}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* ── Results: Answer + Short Mode + Sources ─────────────────── */}
              {askResult && !isLoading && (
                <div className="space-y-5 animate-fade-in">

                  {/* Question badge */}
                  <div className="flex items-center justify-between gap-2 p-3.5 rounded-xl glass-panel border border-white/10 bg-black/40">
                    <div className="flex items-center gap-2 truncate">
                      <span className="text-[10px] font-mono uppercase tracking-widest px-2 py-0.5 rounded bg-amber-500/15 text-legal-gold border border-amber-500/30 font-semibold shrink-0">
                        {t.queryBadge}
                      </span>
                      <span className="font-serif text-sm text-legal-ivory italic truncate">
                        &ldquo;{askResult.question}&rdquo;
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={handleBookmarkSave}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all shrink-0 ${
                        bookmarkSaved
                          ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                          : 'glass-panel-subtle text-amber-200/90 border-amber-500/30 hover:bg-amber-500/20 hover:text-white'
                      }`}
                    >
                      <Bookmark className="w-3.5 h-3.5 text-legal-gold" />
                      <span>{bookmarkSaved ? t.savedBookmark : t.saveBookmark}</span>
                    </button>
                  </div>

                  {/* ── Legacy Law Mapping Banner (IPC/CrPC/IEA -> BNS/BNSS/BSA) ── */}
                  {askResult.legacy_mapping && (
                    <div className="p-3.5 sm:p-4 rounded-2xl glass-panel border border-amber-400/45 bg-gradient-to-r from-amber-500/15 via-[#1D1915]/90 to-[#1A1612] flex flex-wrap items-center justify-between gap-3 shadow-md">
                      <div className="space-y-1 flex-1 min-w-[220px]">
                        <div className="flex flex-wrap items-center gap-2 text-xs font-mono font-bold text-amber-200">
                          <ArrowLeftRight className="w-3.5 h-3.5 text-legal-gold shrink-0" />
                          <span>
                            Legacy mapping: {askResult.legacy_mapping.old_act} {askResult.legacy_mapping.old_section} → {askResult.legacy_mapping.new_act} {askResult.legacy_mapping.new_section}
                          </span>
                          {askResult.legacy_mapping.new_title && (
                            <span className="font-sans font-semibold text-legal-ivory/90">
                              ({askResult.legacy_mapping.new_title})
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-legal-ivory/80 leading-relaxed">
                          {askResult.legacy_mapping.change_note}
                        </p>
                      </div>
                      {onOpenExplorerSection && (
                        <button
                          type="button"
                          onClick={() => handleOpenCitation(askResult.legacy_mapping.new_act, askResult.legacy_mapping.new_section)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/40 text-xs font-semibold text-amber-200 transition-all shrink-0"
                        >
                          <span>Open {askResult.legacy_mapping.new_act} {askResult.legacy_mapping.new_section}</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  )}

                  {/* ── Constitution Scope Notice & Document Access ───────────── */}
                  {askResult.scope === 'constitution' && (
                    <div className="p-4 rounded-2xl glass-panel border border-amber-400/40 bg-gradient-to-br from-amber-950/25 via-[#1D1915]/90 to-[#1A1612] shadow-lg shadow-amber-950/20 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-white/10">
                        <div className="flex items-center gap-2.5">
                          <div className="w-6 h-6 rounded-lg bg-amber-500/20 border border-amber-500/40 flex items-center justify-center">
                            <BookOpen className="w-3.5 h-3.5 text-amber-300" />
                          </div>
                          <div>
                            <span className="text-[11px] font-mono font-bold uppercase tracking-widest text-amber-300 block">
                              The Constitution of India
                            </span>
                            <span className="text-[10px] text-legal-ivory/50 font-sans">
                              Semantic search is focused on criminal statutory acts (BNS &amp; BNSS). Browse the official Constitution document:
                            </span>
                          </div>
                        </div>

                        <span className="text-[9px] font-mono px-2.5 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-500/30">
                          Viewer Available
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-3 pt-0.5">
                        {onOpenConstitutionDoc && (
                          <button
                            type="button"
                            onClick={() => {
                              onClose();
                              onOpenConstitutionDoc();
                            }}
                            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/40 text-xs font-semibold text-amber-200 transition-all hover:scale-[1.02] active:scale-[0.98]"
                          >
                            <BookOpen className="w-4 h-4 text-amber-300" />
                            <span>Open Constitution Viewer</span>
                          </button>
                        )}
                        <a
                          href="/assets/Constitution.pdf"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-2 px-4 py-2 rounded-xl glass-panel-subtle hover:bg-white/10 border border-white/15 text-xs font-semibold text-legal-ivory/80 transition-all hover:text-white"
                        >
                          <ExternalLink className="w-3.5 h-3.5 text-legal-gold" />
                          <span>View PDF Directly</span>
                        </a>
                      </div>
                    </div>
                  )}

                  {/* ── Dynamic Legal Source Banner & Primary Source Card ───────── */}
                  {askResult.sources && askResult.sources.length > 0 && (
                    <div className="p-4 rounded-2xl glass-panel border border-amber-400/40 bg-gradient-to-br from-amber-950/25 via-[#1D1915]/90 to-[#1A1612] shadow-lg shadow-amber-950/20 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-white/10">
                        <div className="flex items-center gap-2.5">
                          <div className="w-6 h-6 rounded-lg bg-amber-500/20 border border-amber-500/40 flex items-center justify-center">
                            <Scale className="w-3.5 h-3.5 text-legal-gold" />
                          </div>
                          <div>
                            <span className="text-[11px] font-mono font-bold uppercase tracking-widest text-legal-gold block">
                              {askResult.scope === 'bnss'
                                ? 'LEGAL SOURCE · BHARATIYA NAGARIK SURAKSHA SANHITA (BNSS), 2023'
                                : askResult.scope === 'bsa'
                                ? 'LEGAL SOURCE · BHARATIYA SAKSHYA ADHINIYAM (BSA), 2023'
                                : askResult.scope === 'bns'
                                ? 'LEGAL SOURCE · BHARATIYA NYAYA SANHITA (BNS), 2023'
                                : `LEGAL SOURCE · ${askResult.act_name || 'STATUTORY CORPUS'}`}
                            </span>
                            <span className="text-[10px] text-legal-ivory/50 font-sans">
                              Statutory provisions retrieved directly from {askResult.act_name || (askResult.scope === 'bnss' ? 'Bharatiya Nagarik Suraksha Sanhita, 2023' : askResult.scope === 'bsa' ? 'Bharatiya Sakshya Adhiniyam, 2023' : 'Bharatiya Nyaya Sanhita, 2023')}
                            </span>
                          </div>
                        </div>

                        <span className="text-[9px] font-mono px-2.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
                          <ShieldCheck className="w-2.5 h-2.5" />
                          {askResult.grounding_tag || `Source: ${askResult.act_name || 'BNS/BNSS'} • Document Grounded`}
                        </span>
                      </div>

                      {/* Primary & Additional Retrieved Sections */}
                      <div className="space-y-2">
                        {/* Primary Source */}
                        {(() => {
                          const primary = askResult.sources[0];
                          const primarySec = primary.section || primary.section_number;
                          const primaryAct = (primary.act && ['BNS', 'BNSS', 'BSA'].includes(primary.act.toUpperCase()))
                            ? primary.act.toUpperCase()
                            : (askResult.scope === 'bnss' ? 'BNSS' : askResult.scope === 'bsa' ? 'BSA' : 'BNS');
                          const primarySummary = primary.summary || askResult.short_answer || '';

                          return (
                            <div className="p-3.5 rounded-xl bg-black/50 border border-amber-500/30 space-y-2.5">
                              <div className="flex flex-wrap items-start justify-between gap-3">
                                <div className="space-y-1 flex-1 min-w-0">
                                  <div className="flex flex-wrap items-center gap-2">
                                    <span className="text-xs font-mono font-bold px-2.5 py-0.5 rounded bg-amber-500/25 text-amber-200 border border-amber-500/40">
                                      {primaryAct} Section {primarySec}
                                    </span>
                                    <span className="text-[10px] font-sans font-semibold px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                                      {t.primarySourceLabel}
                                    </span>
                                  </div>
                                  <p className="font-serif text-base font-bold text-legal-ivory pt-0.5">
                                    {primary.title || primary.section_title}
                                  </p>
                                  {primarySummary && (
                                    <p className={`text-sm text-legal-ivory/95 font-sans ${currentLang !== 'en' ? 'leading-[1.7]' : 'leading-relaxed'}`}>
                                      {renderTextWithCitations(primarySummary)}
                                    </p>
                                  )}
                                  <p className="text-xs text-legal-gold/80 font-sans">
                                    {primary.chapter}
                                  </p>
                                </div>
                              </div>

                              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                                {onOpenExplorerSection && (
                                  <button
                                    type="button"
                                    onClick={() => handleOpenCitation(primaryAct, primarySec)}
                                    className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-xs font-semibold text-amber-200 border border-amber-400/40 transition-all"
                                  >
                                    <span>Read full {primaryAct} Section {primarySec}</span>
                                    <ArrowRight className="w-3.5 h-3.5" />
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => toggleExpand(primarySec)}
                                  className="px-3 py-1.5 min-h-[38px] rounded-lg glass-panel-subtle text-xs text-legal-ivory/80 hover:text-legal-gold border border-white/15 hover:border-amber-400/30 transition-all shrink-0"
                                >
                                  {expandedSectionId === primarySec ? 'Hide Bare Act text' : 'Show Bare Act text'}
                                </button>
                                {primarySummary && (
                                  <button
                                    type="button"
                                    onClick={() => handleToggleSpeak('primary', primarySummary)}
                                    disabled={!speechSynthesisSupported}
                                    title={
                                      !speechSynthesisSupported
                                        ? 'Voice playback is not supported in this browser'
                                        : speakingKey === 'primary'
                                        ? 'Stop playback'
                                        : 'Listen to summary'
                                    }
                                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[38px] rounded-lg border text-xs font-medium transition-all shrink-0 ${
                                      !speechSynthesisSupported
                                        ? 'opacity-35 cursor-not-allowed glass-panel-subtle border-white/10 text-legal-ivory/40'
                                        : speakingKey === 'primary'
                                        ? 'bg-amber-500/25 border-amber-400/50 text-amber-200'
                                        : 'glass-panel-subtle border-white/15 text-legal-ivory/80 hover:text-legal-gold hover:border-amber-400/30'
                                    }`}
                                  >
                                    {speakingKey === 'primary' ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                                    <span>{speakingKey === 'primary' ? 'Stop' : 'Listen'}</span>
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={handleOpenDraftGenerator}
                                  className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-lg bg-legal-ivory hover:bg-white text-legal-obsidian text-xs font-semibold shadow-sm transition-all shrink-0"
                                >
                                  <FileText className="w-3.5 h-3.5" />
                                  <span>Generate Draft →</span>
                                </button>
                              </div>
                            </div>
                          );
                        })()}

                        {/* Additional Sources List */}
                        {askResult.sources.length > 1 && (
                          <div className="pt-2 px-1">
                            <span className="text-[10px] font-mono uppercase tracking-wider text-legal-gold/70 block mb-1.5">
                              {t.additionalSourcesLabel} ({askResult.sources.length - 1}):
                            </span>
                            <ul className="space-y-1.5 text-xs text-legal-ivory/80 font-sans">
                              {askResult.sources.slice(1).map((s, idx) => {
                                const sourceAct = s.act_name || (askResult.scope === 'bnss' ? 'BNSS 2023' : askResult.scope === 'bsa' ? 'BSA 2023' : 'BNS 2023');
                                return (
                                  <li key={idx} className="flex items-center justify-between gap-2 py-0.5 px-2 rounded-lg bg-black/30 border border-white/5 hover:border-white/10">
                                    <div className="flex items-center gap-2 truncate">
                                      <span className="font-mono text-[10px] font-semibold px-1.5 py-0.5 rounded bg-white/5 text-amber-200/90 border border-white/10 shrink-0">
                                        {sourceAct} Section {s.section_number}
                                      </span>
                                      <span className="text-xs text-legal-ivory/90 truncate">
                                        — {s.section_title}
                                      </span>
                                    </div>
                                    <button
                                      type="button"
                                      onClick={() => toggleExpand(s.section_number)}
                                      className="text-[11px] font-mono text-legal-gold/70 hover:text-legal-gold underline shrink-0"
                                    >
                                      {expandedSectionId === s.section_number ? 'Hide' : 'View'}
                                    </button>
                                  </li>
                                );
                              })}
                            </ul>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* ── Document-Grounded Answer Panel ───────────────────────── */}
                  <div className="rounded-2xl glass-panel border border-amber-400/30 overflow-hidden shadow-lg shadow-amber-950/20">
                    {/* Answer header */}
                    <div className="px-4 sm:px-5 py-3 border-b border-white/10 bg-[#1D1915]/80 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-lg bg-amber-500/20 border border-amber-500/30 flex items-center justify-center">
                          <MessageSquare className="w-3.5 h-3.5 text-legal-gold" />
                        </div>
                        <span className="text-xs font-semibold text-legal-gold uppercase tracking-wider font-mono">
                          {isShortMode ? t.shortAnswerHeading : t.answerHeading}
                        </span>
                      </div>

                      <span className={`text-[9px] font-mono px-2 py-0.5 rounded border flex items-center gap-1 ${
                        askResult.scope === 'constitution'
                          ? 'bg-amber-500/10 text-amber-300 border-amber-500/30'
                          : askResult.scope === 'out_of_scope'
                          ? 'bg-rose-500/10 text-rose-300 border-rose-500/30'
                          : askResult.scope === 'uncertain'
                          ? 'bg-amber-500/10 text-amber-300 border-amber-500/30'
                          : 'bg-emerald-500/10 text-emerald-300 border-emerald-500/20'
                      }`}>
                        <ShieldCheck className="w-2.5 h-2.5" />
                        {askResult.grounding_tag || `Source: ${askResult.act_name || 'BNS/BNSS'} • Document Grounded`}
                      </span>
                    </div>

                    {/* Answer Content (Full vs Short) */}
                    <div className={`px-4 sm:px-5 py-4 text-sm text-legal-ivory/95 whitespace-pre-wrap font-sans bg-black/30 ${currentLang !== 'en' ? 'leading-[1.7]' : 'leading-relaxed'}`}>
                      {renderTextWithCitations(isShortMode ? (askResult.short_answer || askResult.answer) : askResult.answer)}
                    </div>

                    {/* Short Answer Toggle Button Bar */}
                    {askResult.short_answer && (
                      <div className="px-4 sm:px-5 py-2.5 bg-black/40 border-t border-white/5 flex items-center justify-between">
                        <button
                          type="button"
                          onClick={() => setIsShortMode(!isShortMode)}
                          className="flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/30 text-xs font-medium text-amber-200 transition-all hover:scale-[1.02] active:scale-[0.98]"
                        >
                          {isShortMode ? (
                            <>
                              <Maximize2 className="w-3.5 h-3.5 text-legal-gold" />
                              <span>{t.fullAnswerBtn}</span>
                            </>
                          ) : (
                            <>
                              <Minimize2 className="w-3.5 h-3.5 text-legal-gold" />
                              <span>{t.shortAnswerBtn}</span>
                            </>
                          )}
                        </button>

                        <span className="text-[11px] font-mono text-legal-ivory/50">
                          {askResult.grounding_tag || `Source: ${askResult.act_name || 'BNS/BNSS'} Section ${askResult.sources?.[0]?.section_number}`}
                        </span>
                      </div>
                    )}

                    {/* Disclaimer */}
                    <div className="px-4 sm:px-5 py-2.5 border-t border-white/5 bg-amber-950/10 flex items-start gap-2">
                      <ShieldAlert className="w-4 h-4 text-legal-gold shrink-0 mt-0.5" />
                      <p className={`text-xs text-legal-ivory/80 ${currentLang !== 'en' ? 'leading-[1.7]' : 'leading-relaxed'}`}>
                        {DISCLAIMERS[currentLang] || DISCLAIMERS.en}
                      </p>
                    </div>
                  </div>

                  {/* ── Source Documents / Sections ──────────────────────────── */}
                  {askResult.sources && askResult.sources.length > 0 && (
                    <div className="space-y-3">
                      <div className="flex items-center gap-2 text-[10px] font-mono uppercase tracking-widest text-legal-gold">
                        <BookOpen className="w-3.5 h-3.5" />
                        <span>{t.sourcesHeading} ({askResult.sources.length} Cited)</span>
                      </div>

                      {askResult.sources.map((src, index) => {
                        const secNum = src.section || src.section_number;
                        const isExpanded = expandedSectionId === secNum;
                        const isRankOne = index === 0;
                        const actCode = (src.act && ['BNS', 'BNSS', 'BSA'].includes(src.act.toUpperCase()))
                          ? src.act.toUpperCase()
                          : (askResult.scope === 'bnss' ? 'BNSS' : askResult.scope === 'bsa' ? 'BSA' : 'BNS');
                        const actAbbr = src.act_name || `${actCode} 2023`;
                        const actFullName = actCode === 'BSA'
                          ? 'Bharatiya Sakshya Adhiniyam, 2023'
                          : actCode === 'BNSS'
                          ? 'Bharatiya Nagarik Suraksha Sanhita, 2023'
                          : 'Bharatiya Nyaya Sanhita, 2023';
                        const cardSummary = src.summary || (isRankOne ? askResult.short_answer : '') || '';

                        return (
                          <div
                            key={secNum || index}
                            className={`rounded-2xl glass-panel border transition-all duration-300 overflow-hidden ${
                              isRankOne
                                ? 'border-amber-400/40 shadow-lg shadow-amber-950/20'
                                : 'border-white/10 hover:border-amber-400/30'
                            }`}
                          >
                            {/* Section card header & concise summary */}
                            <div className="p-4 sm:p-5 bg-[#1D1915]/60 space-y-3">
                              <div className="flex items-start justify-between gap-3">
                                <div className="space-y-1.5 flex-1">
                                  <div className="flex flex-wrap items-center gap-2">
                                    <span className="font-mono text-xs font-bold px-2.5 py-0.5 rounded-md bg-amber-500/20 text-amber-200 border border-amber-500/40">
                                      {actCode} Section {secNum}
                                    </span>
                                    {isRankOne && (
                                      <span className="text-[10px] font-sans font-semibold px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
                                        <CheckCircle2 className="w-3 h-3" /> Highest Relevance
                                      </span>
                                    )}
                                    <span className="text-[10px] font-mono text-legal-ivory/60">
                                      Similarity: {src.relevance_score}
                                    </span>
                                  </div>

                                  <h3 className="font-serif text-lg sm:text-xl font-bold text-legal-ivory tracking-tight pt-1">
                                    {src.title || src.section_title}
                                  </h3>

                                  {cardSummary && (
                                    <div className="flex items-start justify-between gap-2 pt-0.5">
                                      <p className={`text-sm text-legal-ivory/95 font-sans flex-1 ${currentLang !== 'en' ? 'leading-[1.7]' : 'leading-relaxed'}`}>
                                        {renderTextWithCitations(cardSummary)}
                                      </p>
                                      <button
                                        type="button"
                                        onClick={() => handleToggleSpeak(`source-${secNum}`, cardSummary)}
                                        disabled={!speechSynthesisSupported}
                                        aria-label={speakingKey === `source-${secNum}` ? 'Stop reading summary' : 'Listen to summary'}
                                        title={
                                          !speechSynthesisSupported
                                            ? 'Voice playback is not supported in this browser'
                                            : speakingKey === `source-${secNum}`
                                            ? 'Stop playback'
                                            : 'Listen to summary'
                                        }
                                        className={`p-2 rounded-lg border transition-all shrink-0 ${
                                          !speechSynthesisSupported
                                            ? 'opacity-35 cursor-not-allowed glass-panel-subtle border-white/10 text-legal-ivory/40'
                                            : speakingKey === `source-${secNum}`
                                            ? 'bg-amber-500/25 border-amber-400/50 text-amber-200'
                                            : 'glass-panel-subtle border-white/15 text-legal-gold/80 hover:text-legal-gold hover:border-amber-400/30'
                                        }`}
                                      >
                                        {speakingKey === `source-${secNum}` ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                                      </button>
                                    </div>
                                  )}

                                  <p className="text-xs text-legal-gold/90 font-sans">{src.chapter}</p>
                                </div>

                                <div className="flex items-center gap-1.5 text-legal-ivory/60 pt-1 shrink-0">
                                  <button
                                    type="button"
                                    onClick={() => handleCopyText(
                                      secNum,
                                      `${actAbbr} Section ${secNum}: ${src.title || src.section_title}\n\n${src.content}`
                                    )}
                                    className="p-2 rounded-lg hover:bg-white/10 text-legal-ivory/70 hover:text-legal-gold transition-colors"
                                    title="Copy statutory text"
                                    aria-label="Copy statutory text"
                                  >
                                    {copiedSection === secNum
                                      ? <Check className="w-4 h-4 text-emerald-400" />
                                      : <Copy className="w-4 h-4" />}
                                  </button>
                                </div>
                              </div>

                              {/* Direct Explorer Link + Optional Bare Act Toggle */}
                              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                                {onOpenExplorerSection && (
                                  <button
                                    type="button"
                                    onClick={() => onOpenExplorerSection(actCode, secNum)}
                                    className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-xs font-semibold text-amber-200 border border-amber-400/40 transition-all"
                                  >
                                    <span>Read full {actCode} Section {secNum}</span>
                                    <ArrowRight className="w-3.5 h-3.5" />
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => toggleExpand(secNum)}
                                  className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-xl glass-panel-subtle text-xs text-legal-ivory/80 hover:text-legal-gold border border-white/15 hover:border-amber-400/30 transition-all"
                                >
                                  <span>{isExpanded ? 'Hide Bare Act text' : 'Show Bare Act text'}</span>
                                  <ChevronRight className={`w-3.5 h-3.5 transition-transform duration-200 ${isExpanded ? 'rotate-90 text-legal-gold' : ''}`} />
                                </button>
                              </div>
                            </div>

                            {/* Section statutory text */}
                            <div className={`px-4 sm:px-5 pb-5 pt-1 text-xs sm:text-sm text-legal-ivory/85 border-t border-white/5 bg-black/40 ${isExpanded ? 'block' : 'hidden'}`}>
                              <div className="pt-3 pb-2 text-[11px] font-mono text-legal-ivory/50 uppercase tracking-wider flex items-center gap-1.5">
                                <FileText className="w-3.5 h-3.5 text-legal-gold" />
                                <span>Statutory Provision from {actFullName}:</span>
                              </div>

                              <div className="p-3.5 rounded-xl bg-black/60 border border-white/10 font-sans leading-relaxed text-legal-ivory/90 whitespace-pre-wrap selection:bg-amber-800/40">
                                {src.content}
                              </div>

                              <div className="mt-3.5 pt-2.5 border-t border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px] text-legal-ivory/50 font-sans">
                                <div className="flex items-center gap-1.5 text-legal-gold/90 font-medium">
                                  <BookOpen className="w-3.5 h-3.5" />
                                  <span>Authoritative Source: {actFullName}</span>
                                </div>
                                {src.source_pages && src.source_pages.length > 0 && (
                                  <span className="font-mono text-[10px] text-legal-ivory/40">
                                    PDF Gazette Page: {src.source_pages.join(', ')}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                </div>
              )}
            </div>
          )}

          {/* ══════════════════════════════════════════════════════════ */}
          {/* TAB 2: DOCUMENT ANALYSIS                                   */}
          {/* ══════════════════════════════════════════════════════════ */}
          {activeTab === 'doc_analysis' && (
            <div className="space-y-5 animate-fade-in">
              <div className="p-5 rounded-2xl glass-panel border border-white/15 bg-black/40 space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center">
                    <FileUp className="w-4 h-4 text-legal-gold" />
                  </div>
                  <div>
                    <h3 className="font-serif text-base font-bold text-legal-ivory">
                      Chat with Uploaded Notice / FIR
                    </h3>
                    <p className="text-xs text-legal-ivory/50">
                      Upload PDF, JPG, or PNG legal notices, court summons, or FIR copies (Max 10 MB)
                    </p>
                  </div>
                </div>

                {/* Upload box */}
                <div
                  onClick={() => fileInputRef.current?.click()}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    const file = e.dataTransfer?.files?.[0];
                    if (file) {
                      setSelectedFile(file);
                      setDocError(null);
                      setDocAnalysisResult(null);
                      setNoticeQaList([]);
                    }
                  }}
                  className="p-6 border-2 border-dashed border-white/15 hover:border-amber-500/40 rounded-2xl bg-black/30 flex flex-col items-center justify-center cursor-pointer transition-all hover:bg-black/50 text-center space-y-2"
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                  <UploadCloud className="w-8 h-8 text-legal-gold/70" />
                  <p className="text-sm font-semibold text-legal-ivory">
                    {selectedFile ? selectedFile.name : 'Click to select or drag & drop notice'}
                  </p>
                  <p className="text-xs text-legal-ivory/40">
                    Supported formats: PDF, JPG, PNG · Maximum 10 MB
                  </p>
                </div>

                {selectedFile && (
                  <div className="flex items-center justify-between pt-2">
                    <span className="text-xs font-mono text-legal-ivory/60">
                      File: {selectedFile.name} ({(selectedFile.size / 1024).toFixed(1)} KB)
                    </span>
                    <button
                      type="button"
                      disabled={isAnalyzingDoc}
                      onClick={handleAnalyzeDocument}
                      className="px-5 py-2 rounded-xl bg-legal-ivory hover:bg-white text-legal-obsidian font-semibold text-xs transition-all flex items-center gap-2 shadow-lg hover:scale-[1.02] disabled:opacity-40"
                    >
                      {isAnalyzingDoc ? (
                        <>
                          <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                          <span>Analyzing Document...</span>
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-3.5 h-3.5 text-legal-gold" />
                          <span>Analyze Document</span>
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>

              {docError && (
                <div className="p-4 rounded-xl glass-panel border border-red-500/30 bg-red-950/20 text-xs text-red-200 flex items-start gap-3">
                  <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                  <p>{docError}</p>
                </div>
              )}

              {docAnalysisResult && (
                <div className="space-y-4 animate-fade-in">
                  <div className="rounded-2xl glass-panel border border-amber-400/30 bg-[#1D1915]/90 overflow-hidden shadow-lg">
                    <div className="px-5 py-3 border-b border-white/10 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <FileText className="w-4 h-4 text-legal-gold" />
                        <span className="font-serif text-sm font-bold text-legal-ivory">
                          {docAnalysisResult.filename}
                        </span>
                      </div>
                      <span className="text-[10px] font-mono uppercase px-2.5 py-0.5 rounded bg-amber-500/20 text-amber-200 border border-amber-500/40">
                        {docAnalysisResult.document_type || 'Legal Document'}
                      </span>
                    </div>

                    <div className="p-5 space-y-4 bg-black/40">
                      {/* Plain Summary */}
                      <p className="text-sm text-legal-ivory/95 leading-relaxed font-sans">
                        {docAnalysisResult.plain_summary}
                      </p>

                      {/* Key Dates & Deadlines */}
                      {(docAnalysisResult.key_dates?.length > 0 || docAnalysisResult.deadlines_and_actions?.length > 0) && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {docAnalysisResult.key_dates?.length > 0 && (
                            <div className="p-3.5 rounded-xl bg-black/40 border border-white/10 space-y-2">
                              <div className="flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider text-legal-gold font-semibold">
                                <Calendar className="w-3.5 h-3.5" />
                                <span>Key Dates</span>
                              </div>
                              <ul className="space-y-1.5 text-xs text-legal-ivory/85">
                                {docAnalysisResult.key_dates.map((d, idx) => (
                                  <li key={idx} className="flex items-center justify-between gap-2">
                                    <span className="text-legal-ivory/65">{d.label}</span>
                                    <span className="font-mono text-amber-200">{d.date}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}

                          {docAnalysisResult.deadlines_and_actions?.length > 0 && (
                            <div className="p-3.5 rounded-xl bg-black/40 border border-white/10 space-y-2">
                              <div className="flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider text-emerald-300 font-semibold">
                                <CheckSquare className="w-3.5 h-3.5" />
                                <span>Deadlines &amp; Next Actions</span>
                              </div>
                              <ul className="space-y-1.5 text-xs text-legal-ivory/85">
                                {docAnalysisResult.deadlines_and_actions.map((actItem, idx) => (
                                  <li key={idx} className="flex items-start gap-2">
                                    <span className="text-emerald-400">•</span>
                                    <span>{actItem}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>
                      )}

                      {/* Clickable Cited Sections */}
                      {docAnalysisResult.cited_sections?.length > 0 && (
                        <div className="space-y-1.5">
                          <span className="text-[10px] font-mono uppercase tracking-wider text-legal-gold/80 block">
                            Cited Sections (Click to inspect in Explorer):
                          </span>
                          <div className="flex flex-wrap gap-2">
                            {docAnalysisResult.cited_sections.map((cs, idx) => (
                              <button
                                key={idx}
                                type="button"
                                onClick={() => handleOpenCitation(cs.act, cs.section)}
                                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-500/15 hover:bg-amber-500/30 text-amber-200 border border-amber-400/35 text-xs font-mono font-semibold transition-all"
                              >
                                <span>{cs.act} {cs.section}</span>
                                {cs.title && <span className="font-sans font-normal text-legal-ivory/80">— {cs.title}</span>}
                                <ArrowRight className="w-3 h-3" />
                              </button>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Follow-up Q&A Chat */}
                      {docAnalysisResult.extracted_text && (
                        <div className="pt-3 border-t border-white/10 space-y-3">
                          <span className="text-[10px] font-mono uppercase tracking-wider text-legal-gold block">
                            Ask Follow-Up Questions About This Notice
                          </span>

                          {noticeQaList.length > 0 && (
                            <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
                              {noticeQaList.map((qa, idx) => (
                                <div key={idx} className="p-3 rounded-xl bg-black/50 border border-white/10 space-y-1.5">
                                  <p className="text-xs font-semibold text-amber-200">Q: {qa.question}</p>
                                  <p className="text-xs text-legal-ivory/90 whitespace-pre-wrap leading-relaxed">{renderTextWithCitations(qa.answer)}</p>
                                </div>
                              ))}
                            </div>
                          )}

                          <form onSubmit={handleAskNotice} className="flex items-center gap-2">
                            <input
                              type="text"
                              value={noticeQuestion}
                              onChange={(e) => setNoticeQuestion(e.target.value)}
                              placeholder="Ask e.g., When do I need to appear? What is the penalty?"
                              className="flex-1 px-3.5 py-2 rounded-xl bg-black/50 border border-white/15 focus:border-amber-400/50 text-xs text-legal-ivory placeholder:text-legal-ivory/40 outline-none"
                            />
                            <button
                              type="submit"
                              disabled={isAskingNotice || !noticeQuestion.trim()}
                              className="px-4 py-2 rounded-xl bg-legal-ivory hover:bg-white disabled:opacity-40 text-legal-obsidian text-xs font-semibold inline-flex items-center gap-1.5 shrink-0"
                            >
                              {isAskingNotice ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                              <span>Ask</span>
                            </button>
                          </form>
                        </div>
                      )}
                    </div>

                    <div className="px-5 py-2.5 border-t border-white/10 bg-amber-950/15 flex items-center gap-2 text-[10px] text-legal-ivory/60">
                      <ShieldAlert className="w-3.5 h-3.5 text-amber-400/80 shrink-0" />
                      <span>{docAnalysisResult.disclaimer}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ══════════════════════════════════════════════════════════ */}
          {/* TAB 3: USER CHAT HISTORY                                   */}
          {/* ══════════════════════════════════════════════════════════ */}
          {activeTab === 'history' && (
            <div className="space-y-4 animate-fade-in">
              <div className="flex items-center justify-between pb-2 border-b border-white/10">
                <div className="flex items-center gap-2 text-xs font-mono uppercase text-legal-gold">
                  <Clock className="w-4 h-4" />
                  <span>Your Legal Inquiries History ({historyList.length})</span>
                </div>
                {historyList.length > 0 && (
                  <button
                    type="button"
                    onClick={handleClearHistory}
                    className="flex items-center gap-1 text-xs text-red-400/80 hover:text-red-300 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Clear All</span>
                  </button>
                )}
              </div>

              {isLoadingHistory ? (
                <div className="py-12 flex flex-col items-center justify-center text-center space-y-2">
                  <RefreshCw className="w-6 h-6 text-legal-gold animate-spin" />
                  <p className="text-xs text-legal-ivory/50">Loading inquiry history...</p>
                </div>
              ) : historyList.length === 0 ? (
                <div className="py-16 text-center text-legal-ivory/40 space-y-2">
                  <Clock className="w-8 h-8 mx-auto text-legal-gold/40" />
                  <p className="text-sm">No inquiry history found.</p>
                  <p className="text-xs">Ask any criminal law question to see it recorded here automatically.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {historyList.map(item => (
                    <div
                      key={item.id}
                      onClick={() => handleRestoreHistoryItem(item)}
                      className="p-4 rounded-xl glass-panel border border-white/10 hover:border-amber-500/40 bg-black/40 hover:bg-black/60 cursor-pointer transition-all space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-serif text-sm font-bold text-legal-ivory truncate max-w-[70%]">
                          {item.question}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-white/5 text-amber-200/80 border border-white/10">
                            {item.language}
                          </span>
                          <button
                            type="button"
                            onClick={(e) => handleDeleteHistoryItem(e, item.id)}
                            className="p-1 rounded hover:bg-red-500/20 text-legal-ivory/40 hover:text-red-300 transition-colors"
                            title="Delete this inquiry"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                      <p className="text-xs text-legal-ivory/70 line-clamp-2">
                        {item.short_answer || item.answer}
                      </p>
                      <div className="flex items-center justify-between pt-1 text-[10px] font-mono text-legal-ivory/40">
                        <span>{new Date(item.created_at).toLocaleString()}</span>
                        <span className="text-legal-gold hover:underline flex items-center gap-1">
                          Restore Inquiry →
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ══════════════════════════════════════════════════════════ */}
          {/* TAB 4: SAVED BOOKMARKS                                     */}
          {/* ══════════════════════════════════════════════════════════ */}
          {activeTab === 'bookmarks' && (
            <div className="space-y-4 animate-fade-in">
              <div className="flex items-center justify-between pb-2 border-b border-white/10">
                <div className="flex items-center gap-2 text-xs font-mono uppercase text-legal-gold">
                  <Bookmark className="w-4 h-4" />
                  <span>Saved Legal Answers ({bookmarksList.length})</span>
                </div>
              </div>

              {isLoadingBookmarks ? (
                <div className="py-12 flex flex-col items-center justify-center text-center space-y-2">
                  <RefreshCw className="w-6 h-6 text-legal-gold animate-spin" />
                  <p className="text-xs text-legal-ivory/50">Loading saved bookmarks...</p>
                </div>
              ) : bookmarksList.length === 0 ? (
                <div className="py-16 text-center text-legal-ivory/40 space-y-2">
                  <Bookmark className="w-8 h-8 mx-auto text-legal-gold/40" />
                  <p className="text-sm">No saved bookmarks yet.</p>
                  <p className="text-xs">Click &quot;Save Answer&quot; on any legal response to bookmark it for quick access.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {bookmarksList.map(b => (
                    <div
                      key={b.id}
                      className="p-4 rounded-xl glass-panel border border-amber-500/30 bg-[#1D1915]/90 space-y-2.5"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-amber-500/20 text-legal-gold border border-amber-500/30 font-bold">
                            Question
                          </span>
                          <h4 className="font-serif text-base font-bold text-legal-ivory pt-1">
                            {b.question}
                          </h4>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteBookmark(b.id)}
                          className="p-1.5 rounded-lg hover:bg-red-500/20 text-red-400 hover:text-red-300 transition-colors"
                          title="Remove bookmark"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="p-3 rounded-lg bg-black/50 border border-white/5 text-xs text-legal-ivory/85 leading-relaxed whitespace-pre-wrap">
                        {b.answer}
                      </div>

                      {b.sources && b.sources.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {b.sources.map((s, idx) => (
                            <span key={idx} className="text-[10px] font-mono px-2 py-0.5 rounded bg-white/5 text-amber-200/90 border border-white/10">
                              Section {s.section_number || s.section}: {s.section_title || s.title}
                            </span>
                          ))}
                        </div>
                      )}

                      <div className="flex items-center justify-between pt-1 text-[10px] font-mono text-legal-ivory/40">
                        <span>Saved: {new Date(b.created_at).toLocaleDateString()}</span>
                        <button
                          type="button"
                          onClick={() => handleRestoreHistoryItem(b)}
                          className="text-legal-gold hover:underline flex items-center gap-1"
                        >
                          Open in Ask Law →
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

        </div>

        {/* ═══════════════ FOOTER ═══════════════ */}
        <div className="px-6 py-3 border-t border-white/10 bg-[#1D1915]/95 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-legal-ivory/50 shrink-0">
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            <span>VIDHI RAG • Answers grounded in provided legal documents (BNS, BNSS &amp; BSA, 2023)</span>
          </div>
          <div className="flex items-center gap-3">
            <span>English · हिन्दी · मराठी Supported</span>
            <span>•</span>
            <span className="text-legal-gold font-medium">VIDHI Legal Tech</span>
          </div>
        </div>

        {/* ═══════════════ ONE-CLICK LEGAL DRAFT GENERATOR OVERLAY ═══════════════ */}
        {isDraftOpen && (
          <div className="fixed inset-0 z-[95] flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-xl animate-fade-in">
            <div className="relative w-full max-w-3xl max-h-[90vh] frosted-panel rounded-2xl border border-amber-400/40 shadow-2xl overflow-hidden flex flex-col bg-[#1D1915]">
              {/* Header */}
              <div className="px-5 py-3.5 border-b border-white/10 bg-[#1D1915]/95 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <FileText className="w-4 h-4 text-legal-gold" />
                  <h3 className="font-serif text-base font-bold text-legal-ivory">
                    One-Click Legal Draft Generator
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setIsDraftOpen(false)}
                  className="p-1.5 rounded-lg hover:bg-white/10 text-legal-ivory/70 hover:text-white"
                  aria-label="Close Draft Generator"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Body */}
              <div className="p-5 overflow-y-auto space-y-4 bg-[#231F1A]/90">
                {/* Draft Type Selector */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {[
                    { id: 'police_complaint', label: 'e-FIR / Police Complaint' },
                    { id: 'legal_notice', label: 'Legal Notice' },
                    { id: 'rti_application', label: 'RTI Application' },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        setDraftType(opt.id);
                        setDraftPreview(null);
                      }}
                      className={`px-3 py-2 rounded-xl text-xs font-semibold border transition-all ${
                        draftType === opt.id
                          ? 'bg-amber-500/20 text-amber-200 border-amber-400/50'
                          : 'bg-black/40 text-legal-ivory/70 border-white/10 hover:border-amber-400/30'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>

                {/* Optional Details */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <input
                    type="text"
                    value={draftForm.applicant_name}
                    onChange={(e) => setDraftForm((p) => ({ ...p, applicant_name: e.target.value }))}
                    placeholder="Your Name (optional)"
                    className="px-3 py-2 rounded-xl bg-black/50 border border-white/15 text-legal-ivory placeholder:text-legal-ivory/35 outline-none focus:border-amber-400/50"
                  />
                  <input
                    type="text"
                    value={draftForm.recipient_name}
                    onChange={(e) => setDraftForm((p) => ({ ...p, recipient_name: e.target.value }))}
                    placeholder="Recipient / Police Station / PIO (optional)"
                    className="px-3 py-2 rounded-xl bg-black/50 border border-white/15 text-legal-ivory placeholder:text-legal-ivory/35 outline-none focus:border-amber-400/50"
                  />
                  <input
                    type="text"
                    value={draftForm.incident_date}
                    onChange={(e) => setDraftForm((p) => ({ ...p, incident_date: e.target.value }))}
                    placeholder="Date of Incident (optional)"
                    className="px-3 py-2 rounded-xl bg-black/50 border border-white/15 text-legal-ivory placeholder:text-legal-ivory/35 outline-none focus:border-amber-400/50"
                  />
                  <input
                    type="text"
                    value={draftForm.location}
                    onChange={(e) => setDraftForm((p) => ({ ...p, location: e.target.value }))}
                    placeholder="Location / City (optional)"
                    className="px-3 py-2 rounded-xl bg-black/50 border border-white/15 text-legal-ivory placeholder:text-legal-ivory/35 outline-none focus:border-amber-400/50"
                  />
                </div>

                {/* Facts / Summary */}
                <div className="space-y-1">
                  <label className="text-[11px] font-mono uppercase tracking-wider text-legal-gold">
                    Incident Summary &amp; Facts
                  </label>
                  <textarea
                    rows={3}
                    value={draftFacts}
                    onChange={(e) => setDraftFacts(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-black/50 border border-white/15 text-xs text-legal-ivory outline-none focus:border-amber-400/50"
                  />
                </div>

                {/* Matched Sections */}
                {draftSections.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {draftSections.map((s, idx) => (
                      <span key={idx} className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-500/15 text-amber-200 border border-amber-400/30">
                        {s.act} Section {s.section}
                      </span>
                    ))}
                  </div>
                )}

                {draftError && (
                  <div className="p-3 rounded-xl bg-red-950/30 border border-red-500/40 text-xs text-red-200">
                    {draftError}
                  </div>
                )}

                {/* Draft Preview */}
                {draftPreview && (
                  <div className="space-y-1.5">
                    <span className="text-[11px] font-mono uppercase tracking-wider text-emerald-300 block">
                      Draft Preview (Editable before PDF download)
                    </span>
                    <textarea
                      rows={10}
                      value={draftPreview.draft_text}
                      onChange={(e) => setDraftPreview((p) => ({ ...p, draft_text: e.target.value }))}
                      className="w-full p-3.5 rounded-xl bg-black/60 border border-amber-400/30 text-xs font-mono text-legal-ivory/95 leading-relaxed outline-none"
                    />
                  </div>
                )}
              </div>

              {/* Footer Actions */}
              <div className="px-5 py-3.5 border-t border-white/10 bg-[#1D1915]/95 flex flex-wrap items-center justify-between gap-3">
                <span className="text-[10px] text-legal-ivory/50">
                  Review with a qualified advocate before filing.
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handlePreviewDraft}
                    disabled={isGeneratingDraft}
                    className="px-4 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/40 text-amber-200 text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-40"
                  >
                    {isGeneratingDraft ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                    <span>{isGeneratingDraft ? 'Generating...' : 'Generate Preview'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleDownloadDraftPdf}
                    disabled={isDownloadingPdf || !draftFacts.trim()}
                    className="px-4 py-2 rounded-xl bg-legal-ivory hover:bg-white text-legal-obsidian text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-40 shadow-lg"
                  >
                    {isDownloadingPdf ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />}
                    <span>{isDownloadingPdf ? 'Rendering PDF...' : 'Download PDF'}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
