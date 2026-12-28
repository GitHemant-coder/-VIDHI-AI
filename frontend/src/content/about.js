export const ABOUT_CONTENT = {
  title: 'About Vidhi',
  sections: [
    {
      id: 'team',
      heading: 'Team',
      body: "Built by the Vidhi AI team: Hemant Patil, Pragati Jadhav, Siddharth Nandekar, and Hindavi Patil, guided by Pallavi Ma'am.",
    },
    {
      id: 'why',
      heading: 'Why Vidhi exists',
      body: 'In 2024, India replaced its main criminal laws. The Indian Penal Code, the Code of Criminal Procedure, and the Indian Evidence Act gave way to the Bharatiya Nyaya Sanhita (BNS), the Bharatiya Nagarik Suraksha Sanhita (BNSS), and the Bharatiya Sakshya Adhiniyam (BSA). Many people, especially first-time complainants, students, and families, do not know which law now applies to their situation. Vidhi (the word means "law" or "rule" in Hindi and Sanskrit) is our attempt to close that gap.',
    },
    {
      id: 'what-does',
      heading: 'What Vidhi does',
      body: "You ask a question in English, Hindi, or Marathi. Vidhi retrieves the relevant provisions from its indexed legal database and uses Google's Gemini service to explain them in plain language. Each answer shows the section it relied on, so you can read the official text yourself. The app also compares older IPC sections with their BNS equivalents and gives step-by-step checklists for urgent situations, such as online fraud or a road accident.",
    },
    {
      id: 'what-does-not',
      heading: 'What Vidhi does not do',
      body: 'Vidhi does not give legal advice. Every answer is general information about the law. It does not replace a lawyer. For your own case, consult a qualified advocate or a legal aid service. Vidhi also cannot predict how a court will decide a matter.',
    },
    {
      id: 'sources',
      heading: 'Where the information comes from',
      body: 'Vidhi draws on the text of 358 BNS sections, 531 BNSS sections, and 170 BSA sections, together with the Constitution of India. Always check the official text before you act on an answer.',
    },
    {
      id: 'privacy',
      heading: 'Your privacy',
      body: "Vidhi retrieves relevant sections from its database of BNS, BNSS, BSA, and Constitution text, and sends your question along with those retrieved provisions to Google's Gemini service to generate plain-language answers and translations (in English, Hindi, and Marathi). Because your questions are sent to Gemini, please avoid entering Aadhaar numbers, bank details, passwords, or other sensitive identifiers. If you sign in with Google, we store your name, email address, and profile picture to identify your account. If you register with email, we store your email address and a hashed version of your password, never the password itself. A sign-in token in your browser keeps you logged in. If you are signed in, your question history is saved in our database so you can view it later, and you can delete individual items, clear your entire history, or delete your account at any time. We do not sell your data or show advertisements.",
    },
    {
      id: 'contact',
      heading: 'Contact and feedback',
      body: 'Found an error or have a suggestion? Write to us at patilhemant1103@gmail.com.',
    },
  ],
};
