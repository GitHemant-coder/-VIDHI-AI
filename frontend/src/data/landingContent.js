/**
 * Static, verified sample data for the VIDHI-AI landing page sections (EN / HI / MR).
 * No API calls are made from this file.
 */

export const SAMPLE_QUESTIONS_BY_LANG = {
  en: [
    {
      id: 'theft',
      question: 'What is the punishment for theft?',
      sectionRef: 'BNS Section 303',
      act: 'BNS',
      sectionNumber: '303',
      sampleAnswer:
        'Under Bharatiya Nyaya Sanhita (BNS) Section 303, whoever commits theft faces imprisonment up to 3 years, or a fine, or both (and stricter penalties for repeat convictions or theft of specific property).',
    },
    {
      id: 'murder',
      question: 'What is the punishment for murder under BNS?',
      sectionRef: 'BNS Section 103',
      act: 'BNS',
      sectionNumber: '103',
      sampleAnswer:
        'Under Bharatiya Nyaya Sanhita (BNS) Section 103, whoever commits murder is punishable with death or imprisonment for life, and is also liable to a fine.',
    },
    {
      id: 'efir',
      question: 'How do I report a cognizable offence to the police?',
      sectionRef: 'BNSS Section 173',
      act: 'BNSS',
      sectionNumber: '173',
      sampleAnswer:
        'Under Bharatiya Nagarik Suraksha Sanhita (BNSS) Section 173, information relating to a cognizable offence may be given orally or by electronic communication (e-FIR) to the officer in charge of a police station, regardless of jurisdiction (Zero FIR).',
    },
  ],
  hi: [
    {
      id: 'theft',
      question: 'चोरी के लिए क्या सज़ा है?',
      sectionRef: 'BNS धारा 303',
      act: 'BNS',
      sectionNumber: '303',
      sampleAnswer:
        'भारतीय न्याय संहिता (BNS) की धारा 303 के तहत, जो कोई चोरी करता है उसे 3 वर्ष तक के कारावास, या जुर्माने, या दोनों से दंडित किया जा सकता है (और बार-बार अपराध करने या विशेष संपत्ति की चोरी पर अधिक कठोर दंड है)।',
    },
    {
      id: 'murder',
      question: 'BNS के तहत हत्या की सज़ा क्या है?',
      sectionRef: 'BNS धारा 103',
      act: 'BNS',
      sectionNumber: '103',
      sampleAnswer:
        'भारतीय न्याय संहिता (BNS) की धारा 103 के तहत, जो कोई हत्या करता है उसे मृत्युदंड या आजीवन कारावास की सज़ा दी जाएगी और वह जुर्माने के लिए भी उत्तरदायी होगा।',
    },
    {
      id: 'efir',
      question: 'पुलिस को संज्ञेय अपराध की सूचना कैसे दें?',
      sectionRef: 'BNSS धारा 173',
      act: 'BNSS',
      sectionNumber: '173',
      sampleAnswer:
        'भारतीय नागरिक सुरक्षा संहिता (BNSS) की धारा 173 के तहत, किसी भी संज्ञेय अपराध की सूचना अधिकार क्षेत्र की परवाह किए बिना (ज़ीरो एफआईआर) मौखिक रूप से या इलेक्ट्रॉनिक माध्यम (ई-एफआईआर) से थाना प्रभारी को दी जा सकती है।',
    },
  ],
  mr: [
    {
      id: 'theft',
      question: 'चोरीसाठी काय शिक्षा आहे?',
      sectionRef: 'BNS कलम 303',
      act: 'BNS',
      sectionNumber: '303',
      sampleAnswer:
        'भारतीय न्याय संहिता (BNS) कलम 303 अंतर्गत, जो कोणी चोरी करतो त्याला 3 वर्षांपर्यंत कारावास, किंवा दंड, किंवा दोन्ही शिक्षा होऊ शकतात (आणि पुन्हा गुन्हा केल्यास किंवा विशिष्ट मालमत्तेच्या चोरीसाठी अधिक कठोर शिक्षा आहे).',
    },
    {
      id: 'murder',
      question: 'BNS अंतर्गत खुनाची शिक्षा काय आहे?',
      sectionRef: 'BNS कलम 103',
      act: 'BNS',
      sectionNumber: '103',
      sampleAnswer:
        'भारतीय न्याय संहिता (BNS) कलम 103 अंतर्गत, जो कोणी खून करतो त्याला मृत्युदंड किंवा जन्मठेपेची शिक्षा होईल आणि तो दंडासही पात्र राहील.',
    },
    {
      id: 'efir',
      question: 'पोलिसांकडे दखलपात्र गुन्ह्याची तक्रार कशी करावी?',
      sectionRef: 'BNSS कलम 173',
      act: 'BNSS',
      sectionNumber: '173',
      sampleAnswer:
        'भारतीय नागरिक सुरक्षा संहिता (BNSS) कलम 173 अंतर्गत, दखलपात्र गुन्ह्याची माहिती अधिकारक्षेत्राचा विचार न करता (झिरो एफआयआर) तोंडी किंवा इलेक्ट्रॉनिक माध्यमाद्वारे (ई-एफआयआर) पोलीस ठाण्याच्या प्रभारी अधिकाऱ्याला देता येते.',
    },
  ],
};

// Verified against data/processed/bns_sections.json
export const IPC_TO_BNS_COMPARISONS_BY_LANG = {
  en: [
    {
      ipcCode: 'IPC Section 302',
      ipcTitle: 'Punishment for murder',
      bnsCode: 'BNS Section 103',
      bnsTitle: 'Punishment for murder.',
      bnsSectionNumber: '103',
      note: 'Carries forward death or life imprisonment plus fine, and adds specific provisions for mob lynching by a group of five or more persons.',
    },
    {
      ipcCode: 'IPC Section 379',
      ipcTitle: 'Punishment for theft',
      bnsCode: 'BNS Section 303',
      bnsTitle: 'Theft.',
      bnsSectionNumber: '303',
      note: 'Covers theft up to 3 years imprisonment/fine, and introduces community service for first-time petty theft under ₹5,000 upon return of property.',
    },
    {
      ipcCode: 'IPC Section 420',
      ipcTitle: 'Cheating and dishonestly inducing delivery of property',
      bnsCode: 'BNS Section 318',
      bnsTitle: 'Cheating.',
      bnsSectionNumber: '318',
      note: 'Consolidates cheating offences and punishment for cheating and dishonestly inducing delivery of property under one structured section.',
    },
    {
      ipcCode: 'IPC Section 323',
      ipcTitle: 'Punishment for voluntarily causing hurt',
      bnsCode: 'BNS Section 115',
      bnsTitle: 'Voluntarily causing hurt.',
      bnsSectionNumber: '115',
      note: 'Defines punishment for voluntarily causing hurt (imprisonment up to 1 year, or fine up to ₹10,000, or both).',
    },
  ],
  hi: [
    {
      ipcCode: 'IPC धारा 302',
      ipcTitle: 'हत्या के लिए दंड',
      bnsCode: 'BNS धारा 103',
      bnsTitle: 'हत्या के लिए दंड।',
      bnsSectionNumber: '103',
      note: 'मृत्युदंड या आजीवन कारावास और जुर्माने को जारी रखती है, तथा पांच या अधिक व्यक्तियों के समूह द्वारा मॉब लिंचिंग के लिए विशेष प्रावधान जोड़ती है।',
    },
    {
      ipcCode: 'IPC धारा 379',
      ipcTitle: 'चोरी के लिए दंड',
      bnsCode: 'BNS धारा 303',
      bnsTitle: 'चोरी।',
      bnsSectionNumber: '303',
      note: '3 वर्ष तक के कारावास/जुर्माने को कवर करती है और ₹5,000 से कम की पहली बार हुई छोटी चोरी में संपत्ति लौटाने पर सामुदायिक सेवा का प्रावधान जोड़ती है।',
    },
    {
      ipcCode: 'IPC धारा 420',
      ipcTitle: 'छल और बेईमानी से संपत्ति देने के लिए प्रेरित करना',
      bnsCode: 'BNS धारा 318',
      bnsTitle: 'छल (धोखाधड़ी)।',
      bnsSectionNumber: '318',
      note: 'धोखाधड़ी से जुड़े अपराधों और संपत्ति देने के लिए प्रेरित करने के दंड को एक सुव्यवस्थित धारा में समेकित करती है।',
    },
    {
      ipcCode: 'IPC धारा 323',
      ipcTitle: 'स्वेच्छा से चोट पहुंचाने के लिए दंड',
      bnsCode: 'BNS धारा 115',
      bnsTitle: 'स्वेच्छा से चोट पहुंचाना।',
      bnsSectionNumber: '115',
      note: 'स्वेच्छा से चोट पहुंचाने की सज़ा निर्धारित करती है (1 वर्ष तक का कारावास, या ₹10,000 तक का जुर्माना, या दोनों)।',
    },
  ],
  mr: [
    {
      ipcCode: 'IPC कलम 302',
      ipcTitle: 'खुनासाठी शिक्षा',
      bnsCode: 'BNS कलम 103',
      bnsTitle: 'खुनासाठी शिक्षा.',
      bnsSectionNumber: '103',
      note: 'मृत्युदंड किंवा जन्मठेप व दंडाची तरतूद कायम ठेवते आणि पाच किंवा अधिक व्यक्तींच्या जमावाने केलेल्या हत्येसाठी (मॉब लिंचिंग) स्वतंत्र तरतूद जोडते.',
    },
    {
      ipcCode: 'IPC कलम 379',
      ipcTitle: 'चोरीसाठी शिक्षा',
      bnsCode: 'BNS कलम 303',
      bnsTitle: 'चोरी.',
      bnsSectionNumber: '303',
      note: '3 वर्षांपर्यंत कारावास/दंड समाविष्ट करते आणि ₹5,000 पेक्षा कमी मूल्याच्या पहिल्या छोट्या चोरीत मालमत्ता परत केल्यास सामुदायिक सेवेची तरतूद देते.',
    },
    {
      ipcCode: 'IPC कलम 420',
      ipcTitle: 'फसवणूक आणि अप्रामाणिकपणे मालमत्ता देण्यास प्रवृत्त करणे',
      bnsCode: 'BNS कलम 318',
      bnsTitle: 'फसवणूक.',
      bnsSectionNumber: '318',
      note: 'फसवणुकीचे गुन्हे आणि फसवणूक करून मालमत्ता देण्यास प्रवृत्त केल्याबद्दलची शिक्षा एकाच सुसूत्र कलमात एकत्र करते.',
    },
    {
      ipcCode: 'IPC कलम 323',
      ipcTitle: 'स्वेच्छेने दुखापत केल्याबद्दल शिक्षा',
      bnsCode: 'BNS कलम 115',
      bnsTitle: 'स्वेच्छेने दुखापत करणे.',
      bnsSectionNumber: '115',
      note: 'स्वेच्छेने दुखापत केल्याबद्दल शिक्षा निश्चित करते (1 वर्षापर्यंत कारावास, किंवा ₹10,000 पर्यंत दंड, किंवा दोन्ही).',
    },
  ],
};

export const AUDIENCE_CARDS_BY_LANG = {
  en: [
    {
      id: 'students',
      title: 'Students',
      benefit: 'Compare old IPC sections with BNS 2023 side-by-side for exam and moot preparation.',
      ctaLabel: 'Open Compare Sections',
      target: 'compare',
    },
    {
      id: 'families',
      title: 'Families & First-Time Complainants',
      benefit: 'Get step-by-step emergency checklists and plain-language FIR filing guidance.',
      ctaLabel: 'Open What Should I Do Now',
      target: 'checklists',
    },
    {
      id: 'professionals',
      title: 'Working Professionals',
      benefit: 'Analyze case scenarios and build chronological evidence timelines in minutes.',
      ctaLabel: 'Open Case Analyzer',
      target: 'analyzer',
    },
    {
      id: 'seniors',
      title: 'Senior Citizens',
      benefit: 'Read clear explanations in English, Hindi, or Marathi with calm, high-contrast typography.',
      ctaLabel: 'Ask Vidhi Now',
      target: 'ask',
    },
  ],
  hi: [
    {
      id: 'students',
      title: 'विद्यार्थी',
      benefit: 'परीक्षा और मूट कोर्ट की तैयारी के लिए पुरानी IPC धाराओं की BNS 2023 से आमने-सामने तुलना करें।',
      ctaLabel: 'धारा तुलना खोलें',
      target: 'compare',
    },
    {
      id: 'families',
      title: 'परिवार और पहली बार शिकायत करने वाले',
      benefit: 'आपातकालीन स्थितियों के लिए चरण-दर-चरण चेकलिस्ट और सरल भाषा में FIR दर्ज करने का मार्गदर्शन पाएं।',
      ctaLabel: 'मुझे अभी क्या करना चाहिए खोलें',
      target: 'checklists',
    },
    {
      id: 'professionals',
      title: 'कामकाजी पेशेवर',
      benefit: 'मिनटों में केस परिस्थितियों का विश्लेषण करें और कालानुक्रमिक साक्ष्य टाइमलाइन बनाएं।',
      ctaLabel: 'केस एनालाइज़र खोलें',
      target: 'analyzer',
    },
    {
      id: 'seniors',
      title: 'वरिष्ठ नागरिक',
      benefit: 'शांत और स्पष्ट फ़ॉन्ट में English, हिन्दी या मराठी में आसान कानूनी व्याख्या पढ़ें।',
      ctaLabel: 'अभी विधि से पूछें',
      target: 'ask',
    },
  ],
  mr: [
    {
      id: 'students',
      title: 'विद्यार्थी',
      benefit: 'परीक्षा आणि मूट कोर्टच्या तयारीसाठी जुन्या IPC कलमांची BNS 2023 शी शेजारी-शेजारी तुलना करा.',
      ctaLabel: 'कलम तुलना उघडा',
      target: 'compare',
    },
    {
      id: 'families',
      title: 'कुटुंबे आणि पहिल्यांदा तक्रार करणारे',
      benefit: 'तातडीच्या परिस्थितीसाठी टप्प्याटप्प्याने कृती याद्या आणि सोप्या भाषेत FIR नोंदणीचे मार्गदर्शन मिळवा.',
      ctaLabel: 'मी आत्ता काय करावे उघडा',
      target: 'checklists',
    },
    {
      id: 'professionals',
      title: 'नोकरदार आणि व्यावसायिक',
      benefit: 'काही मिनिटांत प्रकरणाचे विश्लेषण करा आणि कालक्रमानुसार पुराव्याची टाइमलाइन तयार करा.',
      ctaLabel: 'केस ॲनालायझर उघडा',
      target: 'analyzer',
    },
    {
      id: 'seniors',
      title: 'ज्येष्ठ नागरिक',
      benefit: 'शांत आणि सुस्पष्ट अक्षरांत English, हिन्दी किंवा मराठी मध्ये सोपे कायदेशीर स्पष्टीकरण वाचा.',
      ctaLabel: 'आत्ता विधीला विचारा',
      target: 'ask',
    },
  ],
};

export const RIGHTS_TIPS_BY_LANG = {
  en: [
    {
      id: 'zero-fir',
      title: 'Right to File a Zero FIR',
      body: 'Police cannot refuse to register a cognizable complaint just because the incident happened outside their station area.',
      ref: 'BNSS Section 173',
      tag: 'General Information',
    },
    {
      id: 'arrest-grounds',
      title: 'Right to Know Grounds of Arrest',
      body: 'Anyone arrested must be informed promptly of the full particulars of the offence and the grounds for arrest.',
      ref: 'BNSS Section 47',
      tag: 'General Information',
    },
    {
      id: 'magistrate-24h',
      title: 'Production Before Magistrate in 24 Hours',
      body: 'An arrested person cannot be detained in police custody beyond 24 hours without an order from a Magistrate.',
      ref: 'BNSS Section 58',
      tag: 'General Information',
    },
    {
      id: 'free-fir-copy',
      title: 'Right to a Free Copy of the FIR',
      body: 'The complainant or informant is entitled to receive a copy of the recorded First Information Report free of cost.',
      ref: 'BNSS Section 173(2)',
      tag: 'General Information',
    },
    {
      id: 'electronic-evidence',
      title: 'Electronic Records Are Admissible',
      body: 'Messages, emails, and digital recordings can be submitted as evidence when accompanied by a valid certificate.',
      ref: 'BSA Section 63',
      tag: 'General Information',
    },
  ],
  hi: [
    {
      id: 'zero-fir',
      title: 'ज़ीरो FIR दर्ज करने का अधिकार',
      body: 'पुलिस केवल इस आधार पर संज्ञेय अपराध की शिकायत दर्ज करने से मना नहीं कर सकती कि घटना उनके थाना क्षेत्र के बाहर हुई है।',
      ref: 'BNSS धारा 173',
      tag: 'सामान्य जानकारी',
    },
    {
      id: 'arrest-grounds',
      title: 'गिरफ्तारी का कारण जानने का अधिकार',
      body: 'गिरफ्तार किए गए किसी भी व्यक्ति को तुरंत अपराध का पूरा विवरण और गिरफ्तारी के कारण बताना अनिवार्य है।',
      ref: 'BNSS धारा 47',
      tag: 'सामान्य जानकारी',
    },
    {
      id: 'magistrate-24h',
      title: '24 घंटे के भीतर मजिस्ट्रेट के सामने पेशी',
      body: 'मजिस्ट्रेट के आदेश के बिना किसी भी गिरफ्तार व्यक्ति को 24 घंटे से अधिक पुलिस हिरासत में नहीं रखा जा सकता।',
      ref: 'BNSS धारा 58',
      tag: 'सामान्य जानकारी',
    },
    {
      id: 'free-fir-copy',
      title: 'FIR की निःशुल्क प्रति का अधिकार',
      body: 'शिकायतकर्ता या सूचना देने वाले व्यक्ति को दर्ज की गई प्रथम सूचना रिपोर्ट (FIR) की एक प्रति निःशुल्क पाने का अधिकार है।',
      ref: 'BNSS धारा 173(2)',
      tag: 'सामान्य जानकारी',
    },
    {
      id: 'electronic-evidence',
      title: 'इलेक्ट्रॉनिक रिकॉर्ड साक्ष्य के रूप में मान्य',
      body: 'संदेश, ईमेल और डिजिटल रिकॉर्डिंग वैध प्रमाण-पत्र के साथ न्यायालय में साक्ष्य के रूप में प्रस्तुत किए जा सकते हैं।',
      ref: 'BSA धारा 63',
      tag: 'सामान्य जानकारी',
    },
  ],
  mr: [
    {
      id: 'zero-fir',
      title: 'झिरो FIR नोंदवण्याचा अधिकार',
      body: 'घटना त्यांच्या पोलीस ठाण्याच्या हद्दीबाहेर घडली आहे केवळ या कारणावरून पोलीस दखलपात्र तक्रार नोंदवण्यास नकार देऊ शकत नाहीत.',
      ref: 'BNSS कलम 173',
      tag: 'सामान्य माहिती',
    },
    {
      id: 'arrest-grounds',
      title: 'अटकेचे कारण जाणून घेण्याचा अधिकार',
      body: 'अटक केलेल्या कोणत्याही व्यक्तीला गुन्ह्याचा संपूर्ण तपशील आणि अटकेची कारणे त्वरित कळवणे बंधनकारक आहे.',
      ref: 'BNSS कलम 47',
      tag: 'सामान्य माहिती',
    },
    {
      id: 'magistrate-24h',
      title: '24 तासांत दंडाधिकाऱ्यांसमोर हजर करणे',
      body: 'दंडाधिकाऱ्यांच्या आदेशाशिवाय कोणत्याही अटक केलेल्या व्यक्तीस 24 तासांपेक्षा अधिक काळ पोलीस कोठडीत ठेवता येत नाही.',
      ref: 'BNSS कलम 58',
      tag: 'सामान्य माहिती',
    },
    {
      id: 'free-fir-copy',
      title: 'FIR ची मोफत प्रत मिळण्याचा अधिकार',
      body: 'तक्रारदार किंवा माहिती देणाऱ्या व्यक्तीला नोंदवलेल्या प्रथम माहिती अहवालाची (FIR) प्रत मोफत मिळण्याचा अधिकार आहे.',
      ref: 'BNSS कलम 173(2)',
      tag: 'सामान्य माहिती',
    },
    {
      id: 'electronic-evidence',
      title: 'इलेक्ट्रॉनिक नोंदी पुरावा म्हणून ग्राह्य',
      body: 'संदेश, ईमेल आणि डिजिटल रेकॉर्डिंग वैध प्रमाणपत्रासह न्यायालयात पुरावा म्हणून सादर करता येतात.',
      ref: 'BSA कलम 63',
      tag: 'सामान्य माहिती',
    },
  ],
};

// Backwards-compatible default exports (English)
export const SAMPLE_QUESTIONS = SAMPLE_QUESTIONS_BY_LANG.en;
export const IPC_TO_BNS_COMPARISONS = IPC_TO_BNS_COMPARISONS_BY_LANG.en;
export const AUDIENCE_CARDS = AUDIENCE_CARDS_BY_LANG.en;
export const RIGHTS_TIPS = RIGHTS_TIPS_BY_LANG.en;
