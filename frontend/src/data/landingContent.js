/**
 * Static, verified sample data for the VIDHI-AI landing page sections.
 * No API calls are made from this file.
 */

export const SAMPLE_QUESTIONS = [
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
];

// Verified against data/processed/bns_sections.json
export const IPC_TO_BNS_COMPARISONS = [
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
];

export const AUDIENCE_CARDS = [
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
];

export const RIGHTS_TIPS = [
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
];
