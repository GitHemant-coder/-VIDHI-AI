// Static India-specific emergency & legal action checklists in EN, HI, and MR.
// General informational guidance only — no invented URLs or unverified statutory section numbers.

export const CHECKLIST_UI_TEXT = {
  en: {
    title: "What Should I Do Right Now?",
    subtitle: "Quick, step-by-step action checklists for urgent legal situations.",
    disclaimer: "General informational guidance only — not a substitute for a qualified lawyer. In immediate danger, call 112.",
    backButton: "Back to All Scenarios",
    resetButton: "Reset Checklist",
    progressLabel: "completed",
    ofLabel: "of",
    tipLabel: "Tip:",
    stepsSuffix: "steps",
    doneBadge: "Done",
    quickLinkHeading: "Need more help with next steps?",
    openEfirLabel: "Open E-FIR Guide",
    openAskVidhiLabel: "Ask Vidhi",
    helplineBadgePrefix: "Helpline:"
  },
  hi: {
    title: "मुझे अभी क्या करना चाहिए?",
    subtitle: "आपातकालीन कानूनी स्थितियों के लिए त्वरित, चरण-दर-चरण कार्य सूची।",
    disclaimer: "केवल सामान्य जानकारी के लिए — यह किसी योग्य वकील का विकल्प नहीं है। तत्काल खतरे में 112 पर कॉल करें।",
    backButton: "सभी स्थितियों पर वापस जाएं",
    resetButton: "चेकलिस्ट रीसेट करें",
    progressLabel: "पूर्ण",
    ofLabel: "में से",
    tipLabel: "सुझाव:",
    stepsSuffix: "चरण",
    doneBadge: "पूर्ण",
    quickLinkHeading: "अगले कदमों के लिए और सहायता चाहिए?",
    openEfirLabel: "ई-एफआईआर गाइड खोलें",
    openAskVidhiLabel: "विधि से पूछें",
    helplineBadgePrefix: "हेल्पलाइन:"
  },
  mr: {
    title: "मी आत्ता काय करावे?",
    subtitle: "तातडीच्या कायदेशीर परिस्थितींसाठी सोप्या, टप्प्याटप्प्याने कृती याद्या.",
    disclaimer: "केवळ सामान्य माहितीसाठी — ही पात्र वकिलाचा पर्याय नाही. तातडीच्या धोक्यात 112 वर कॉल करा.",
    backButton: "सर्व परिस्थितींकडे परत जा",
    resetButton: "चेकलिस्ट रीसेट करा",
    progressLabel: "पूर्ण",
    ofLabel: "पैकी",
    tipLabel: "टीप:",
    stepsSuffix: "टप्पे",
    doneBadge: "पूर्ण",
    quickLinkHeading: "पुढील पावलांसाठी अधिक मदत हवी आहे का?",
    openEfirLabel: "ई-एफआयआर मार्गदर्शक उघडा",
    openAskVidhiLabel: "विधीला विचारा",
    helplineBadgePrefix: "हेल्पलाइन:"
  }
};

export const ACTION_SCENARIOS = [
  {
    id: "cyber-scam",
    iconName: "Smartphone",
    accentColor: "rose",
    helpline: "1930",
    quickLinkTarget: "efir",
    tag: {
      en: "Helpline 1930",
      hi: "हेल्पलाइन 1930",
      mr: "हेल्पलाइन 1930"
    },
    title: {
      en: "UPI / Online Cyber Scam",
      hi: "UPI / ऑनलाइन साइबर धोखाधड़ी",
      mr: "UPI / ऑनलाइन सायबर फसवणूक"
    },
    summary: {
      en: "Act within the first golden hour to freeze fraudulent transfers and preserve digital proof.",
      hi: "धोखाधड़ी वाले लेनदेन को रोकने और डिजिटल सबूत बचाने के लिए पहले घंटे में ही कार्रवाई करें।",
      mr: "फसवणुकीचे व्यवहार थांबवण्यासाठी आणि डिजिटल पुरावे जतन करण्यासाठी पहिल्या तासातच कृती करा."
    },
    steps: [
      {
        id: "cyber-1",
        text: {
          en: "Call the National Cyber Crime Helpline 1930 immediately.",
          hi: "तुरंत राष्ट्रीय साइबर अपराध हेल्पलाइन 1930 पर कॉल करें।",
          mr: "तात्काळ राष्ट्रीय सायबर गुन्हे हेल्पलाइन 1930 वर कॉल करा."
        },
        tip: {
          en: "Calling within the first 1–2 hours gives banks the best chance to put a hold on the scammer's account.",
          hi: "पहले 1–2 घंटों के भीतर कॉल करने से बैंक को ठग के खाते को फ्रीज करने का सबसे अच्छा मौका मिलता है।",
          mr: "पहिल्या 1–2 तासांत कॉल केल्यास बँकेला फसवणूक करणाऱ्याचे खाते गोठवण्याची सर्वोत्तम संधी मिळते."
        }
      },
      {
        id: "cyber-2",
        text: {
          en: "Contact your bank's fraud helpline to block your UPI ID, debit/credit card, or net banking.",
          hi: "अपनी UPI आईडी, डेबिट/क्रेडिट कार्ड या नेट बैंकिंग ब्लॉक करने के लिए बैंक की फ्रॉड हेल्पलाइन से संपर्क करें।",
          mr: "तुमचा UPI आयडी, डेबिट/क्रेडिट कार्ड किंवा नेट बँकिंग ब्लॉक करण्यासाठी बँकेच्या फ्रॉड हेल्पलाइनवर संपर्क साधा."
        },
        tip: {
          en: "Ask for a complaint/ticket number from the bank for your records.",
          hi: "अपने रिकॉर्ड के लिए बैंक से शिकायत या टिकट नंबर जरूर मांगें।",
          mr: "तुमच्या नोंदीसाठी बँकेकडून तक्रार किंवा तिकीट क्रमांक अवश्य घ्या."
        }
      },
      {
        id: "cyber-3",
        text: {
          en: "Take clear screenshots of the transaction, UTR/reference number, SMS alerts, and scammer's profile or chat.",
          hi: "लेनदेन, UTR/रेफरेंस नंबर, SMS अलर्ट और ठग की प्रोफाइल या चैट के स्पष्ट स्क्रीनशॉट लें।",
          mr: "व्यवहार, UTR/संदर्भ क्रमांक, SMS अलर्ट आणि फसवणूक करणाऱ्याच्या प्रोफाइल किंवा चॅटचे स्पष्ट स्क्रीनशॉट घ्या."
        },
        tip: {
          en: "Do not delete any WhatsApp chats, call logs, or payment app history.",
          hi: "कोई भी व्हाट्सएप चैट, कॉल लॉग या पेमेंट ऐप हिस्ट्री डिलीट न करें।",
          mr: "कोणतेही व्हॉट्सॲप चॅट, कॉल लॉग किंवा पेमेंट ॲप हिस्ट्री डिलीट करू नका."
        }
      },
      {
        id: "cyber-4",
        text: {
          en: "File a formal complaint on the official National Cyber Crime Reporting Portal or at your nearest police station.",
          hi: "आधिकारिक राष्ट्रीय साइबर अपराध रिपोर्टिंग पोर्टल या नजदीकी पुलिस स्टेशन में औपचारिक शिकायत दर्ज करें।",
          mr: "अधिकृत राष्ट्रीय सायबर गुन्हे नोंदणी पोर्टलवर किंवा जवळच्या पोलीस स्टेशनमध्ये रीतसर तक्रार नोंदवा."
        },
        tip: {
          en: "Keep the acknowledgement number safely to track your freeze request.",
          hi: "अपने फंड फ्रीज अनुरोध को ट्रैक करने के लिए पावती संख्या सुरक्षित रखें।",
          mr: "तुमची विनंती ट्रॅक करण्यासाठी पोचपावती क्रमांक जपून ठेवा."
        }
      },
      {
        id: "cyber-5",
        text: {
          en: "Change passwords and PINs for your email, banking apps, and UPI immediately.",
          hi: "अपने ईमेल, बैंकिंग ऐप और UPI के पासवर्ड और पिन तुरंत बदलें।",
          mr: "तुमच्या ईमेल, बँकिंग ॲप्स आणि UPI चे पासवर्ड आणि पिन ताबडतोब बदला."
        },
        tip: {
          en: "If you installed any unknown screen-sharing or APK app, uninstall it right away.",
          hi: "यदि आपने कोई अनजान स्क्रीन-शेयरिंग या APK ऐप इंस्टॉल किया है, तो उसे तुरंत हटा दें।",
          mr: "जर तुम्ही कोणतेही अनोळखी स्क्रीन-शेअरिंग किंवा APK ॲप इन्स्टॉल केले असेल, तर ते तात्काळ काढून टाका."
        }
      },
      {
        id: "cyber-6",
        text: {
          en: "Submit a written copy of your cyber complaint acknowledgement to your home bank branch.",
          hi: "अपनी साइबर शिकायत की पावती की एक लिखित प्रति अपनी बैंक शाखा में जमा करें।",
          mr: "तुमच्या सायबर तक्रारीच्या पोचपावतीची लेखी प्रत तुमच्या बँकेच्या शाखेत जमा करा."
        }
      }
    ]
  },
  {
    id: "police-arrest",
    iconName: "ShieldAlert",
    accentColor: "amber",
    helpline: "112",
    quickLinkTarget: "ask",
    tag: {
      en: "Know Your Rights",
      hi: "अपने अधिकार जानें",
      mr: "तुमचे हक्क जाणून घ्या"
    },
    title: {
      en: "Police Called You or Family Member Arrested",
      hi: "पुलिस ने बुलाया या परिवार के सदस्य की गिरफ्तारी",
      mr: "पोलिसांनी बोलावले किंवा कुटुंबातील सदस्याला अटक"
    },
    summary: {
      en: "Stay calm, verify official details, and protect basic constitutional and procedural rights.",
      hi: "शांत रहें, आधिकारिक जानकारी की पुष्टि करें और बुनियादी कानूनी अधिकारों की रक्षा करें।",
      mr: "शांत राहा, अधिकृत माहितीची खात्री करा आणि मूलभूत कायदेशीर हक्कांचे संरक्षण करा."
    },
    steps: [
      {
        id: "arrest-1",
        text: {
          en: "Stay calm and politely ask the officer for their name, rank, police station, and the reason for the call or arrest.",
          hi: "शांत रहें और अधिकारी से विनम्रतापूर्वक उनका नाम, पद, पुलिस स्टेशन और बुलाने या गिरफ्तारी का कारण पूछें।",
          mr: "शांत राहा आणि अधिकाऱ्यांना नम्रपणे त्यांचे नाव, पद, पोलीस स्टेशन आणि बोलावण्याचे किंवा अटकेचे कारण विचारा."
        },
        tip: {
          en: "Note down the exact time and phone number if they contacted you by phone.",
          hi: "यदि उन्होंने फोन पर संपर्क किया है, तो सही समय और फोन नंबर नोट कर लें।",
          mr: "त्यांनी फोनवरून संपर्क साधल्यास नेमकी वेळ आणि फोन नंबर नोंदवून ठेवा."
        }
      },
      {
        id: "arrest-2",
        text: {
          en: "Inform a trusted family member or friend immediately about which police station you or your relative are being taken to.",
          hi: "किसी विश्वसनीय परिजन या मित्र को तुरंत बताएं कि आपको या आपके रिश्तेदार को किस पुलिस स्टेशन ले जाया जा रहा है।",
          mr: "तुम्हाला किंवा तुमच्या नातेवाईकाला कोणत्या पोलीस स्टेशनमध्ये नेले जात आहे, याची माहिती तात्काळ विश्वासू कुटुंबीय किंवा मित्राला द्या."
        }
      },
      {
        id: "arrest-3",
        text: {
          en: "Contact a qualified criminal lawyer before giving any formal statement.",
          hi: "कोई भी औपचारिक बयान देने से पहले किसी योग्य आपराधिक वकील से संपर्क करें।",
          mr: "कोणताही अधिकृत जबाब देण्यापूर्वी पात्र फौजदारी वकिलाशी संपर्क साधा."
        },
        tip: {
          en: "You have the right to consult a lawyer of your choice; if you cannot afford one, you can request free legal aid.",
          hi: "आपको अपनी पसंद के वकील से सलाह लेने का अधिकार है; यदि आप खर्च नहीं उठा सकते, तो मुफ्त कानूनी सहायता मांग सकते हैं।",
          mr: "तुम्हाला तुमच्या पसंतीच्या वकिलाचा सल्ला घेण्याचा हक्क आहे; खर्च परवडत नसल्यास मोफत कायदेशीर मदत मागता येते."
        }
      },
      {
        id: "arrest-4",
        text: {
          en: "If someone is arrested, ask for the arrest memo (showing date, time, and place of arrest) and ensure a relative signs as witness.",
          hi: "यदि किसी को गिरफ्तार किया गया है, तो अरेस्ट मेमो (तारीख, समय और स्थान सहित) मांगें और किसी परिजन के गवाह के रूप में हस्ताक्षर कराएं।",
          mr: "अटक झाल्यास, अरेस्ट मेमो (अटकेची तारीख, वेळ आणि ठिकाण असलेला) मागा आणि त्यावर नातेवाईकाची साक्षीदार म्हणून सही असल्याची खात्री करा."
        }
      },
      {
        id: "arrest-5",
        text: {
          en: "Do not sign any blank papers or unread statements under pressure.",
          hi: "दबाव में आकर किसी भी खाली कागज या बिना पढ़े बयान पर हस्ताक्षर न करें।",
          mr: "दबावाखाली कोणत्याही कोऱ्या कागदावर किंवा न वाचलेल्या जबाबावर सही करू नका."
        },
        tip: {
          en: "Read any document carefully or ask your lawyer to review it first.",
          hi: "किसी भी दस्तावेज़ को ध्यान से पढ़ें या पहले अपने वकील को दिखाएं।",
          mr: "कोणतेही कागदपत्र काळजीपूर्वक वाचा किंवा आधी तुमच्या वकिलांना दाखवा."
        }
      },
      {
        id: "arrest-6",
        text: {
          en: "Ensure the arrested person is produced before a Magistrate within 24 hours of arrest (excluding travel time).",
          hi: "सुनिश्चित करें कि गिरफ्तार व्यक्ति को गिरफ्तारी के 24 घंटे (यात्रा समय को छोड़कर) के भीतर मजिस्ट्रेट के सामने पेश किया जाए।",
          mr: "अटक केलेल्या व्यक्तीला अटकेपासून 24 तासांच्या आत (प्रवासाचा वेळ वगळून) दंडाधिकाऱ्यांसमोर हजर केले जात असल्याची खात्री करा."
        }
      }
    ]
  },
  {
    id: "road-accident",
    iconName: "Car",
    accentColor: "emerald",
    helpline: "112 / 108",
    quickLinkTarget: "ask",
    tag: {
      en: "Call 112 / 108",
      hi: "112 / 108 पर कॉल करें",
      mr: "112 / 108 वर कॉल करा"
    },
    title: {
      en: "Road Accident (Immediate Steps)",
      hi: "सड़क दुर्घटना (तत्काल कदम)",
      mr: "रस्ता अपघात (तातडीची पावले)"
    },
    summary: {
      en: "Prioritize medical help first, stay safe from traffic, and document key details for insurance and police.",
      hi: "सबसे पहले चिकित्सा सहायता को प्राथमिकता दें, ट्रैफिक से सुरक्षित रहें और बीमा व पुलिस के लिए विवरण दर्ज करें।",
      mr: "प्रथम वैद्यकीय मदतीला प्राधान्य द्या, वाहतुकीपासून सुरक्षित राहा आणि विमा व पोलिसांसाठी महत्त्वाचा तपशील नोंदवा."
    },
    steps: [
      {
        id: "road-1",
        text: {
          en: "Check for injuries and move yourself or injured persons to a safe spot away from moving traffic if safe to do so.",
          hi: "चोटों की जांच करें और यदि सुरक्षित हो तो खुद को या घायलों को चलते ट्रैफिक से दूर सुरक्षित स्थान पर ले जाएं।",
          mr: "जखमांची तपासणी करा आणि सुरक्षित असल्यास स्वतःला किंवा जखमींना चालू वाहतुकीपासून दूर सुरक्षित ठिकाणी न्या."
        }
      },
      {
        id: "road-2",
        text: {
          en: "Call 108 for an ambulance and 112 for police assistance immediately.",
          hi: "एम्बुलेंस के लिए तुरंत 108 और पुलिस सहायता के लिए 112 पर कॉल करें।",
          mr: "रुग्णवाहिकेसाठी तात्काळ 108 वर आणि पोलिसांच्या मदतीसाठी 112 वर कॉल करा."
        },
        tip: {
          en: "Good Samaritans who help accident victims to a hospital are legally protected from unnecessary police harassment.",
          hi: "दुर्घटना पीड़ितों को अस्पताल पहुंचाने वाले मददगारों (गुड समैरिटन) को अनावश्यक पुलिस परेशानी से कानूनी सुरक्षा प्राप्त है।",
          mr: "अपघातग्रस्तांना रुग्णालयात पोहोचवणाऱ्या मदतगारांना (गुड समॅरिटन) अनावश्यक पोलीस त्रासापासून कायदेशीर संरक्षण आहे."
        }
      },
      {
        id: "road-3",
        text: {
          en: "Take photos and short videos of the vehicles, number plates, road conditions, and visible damage.",
          hi: "वाहनों, नंबर प्लेट, सड़क की स्थिति और नुकसान की तस्वीरें और छोटे वीडियो लें।",
          mr: "वाहने, नंबर प्लेट, रस्त्याची स्थिती आणि झालेल्या नुकसानीचे फोटो व छोटे व्हिडिओ घ्या."
        },
        tip: {
          en: "Turn on location/timestamp on your phone camera if possible.",
          hi: "संभव हो तो अपने फोन कैमरे में लोकेशन/समय (टाइमस्टैम्प) चालू रखें।",
          mr: "शक्य असल्यास फोन कॅमेऱ्यात लोकेशन आणि वेळ (टाइमस्टॅम्प) सुरू ठेवा."
        }
      },
      {
        id: "road-4",
        text: {
          en: "Exchange names, phone numbers, driving licence details, and insurance policy info with the other party—without arguing.",
          hi: "बिना बहस किए दूसरे पक्ष से नाम, फोन नंबर, ड्राइविंग लाइसेंस और बीमा पॉलिसी की जानकारी साझा करें।",
          mr: "वाद न घालता समोरच्या पक्षाकडून नाव, फोन नंबर, ड्रायव्हिंग लायसन्स आणि विमा पॉलिसीची माहिती घ्या."
        }
      },
      {
        id: "road-5",
        text: {
          en: "Note contact details of any independent eyewitnesses nearby.",
          hi: "आस-पास मौजूद किसी भी स्वतंत्र चश्मदीद गवाह का संपर्क विवरण नोट करें।",
          mr: "जवळपास असलेल्या कोणत्याही स्वतंत्र प्रत्यक्षदर्शी साक्षीदाराचा संपर्क क्रमांक नोंदवून ठेवा."
        }
      },
      {
        id: "road-6",
        text: {
          en: "Report the accident to your motor insurance provider and local police station (get a copy of the FIR/panchnama if needed for claims).",
          hi: "अपने मोटर बीमा प्रदाता और स्थानीय पुलिस स्टेशन को दुर्घटना की सूचना दें (क्लेम के लिए FIR/पंचनामा की प्रति लें)।",
          mr: "तुमच्या वाहन विमा कंपनीला आणि स्थानिक पोलीस स्टेशनला अपघाताची माहिती द्या (क्लेमसाठी FIR/पंचनाम्याची प्रत घ्या)."
        }
      }
    ]
  },
  {
    id: "lost-documents",
    iconName: "FileWarning",
    accentColor: "cyan",
    helpline: "1930 / 112",
    quickLinkTarget: "efir",
    tag: {
      en: "Protect Identity",
      hi: "पहचान सुरक्षित करें",
      mr: "ओळख सुरक्षित करा"
    },
    title: {
      en: "Lost Important Documents (Phone / Aadhaar / DL / Cards)",
      hi: "महत्वपूर्ण दस्तावेज़ खोना (फोन / आधार / डीएल / कार्ड)",
      mr: "महत्त्वाची कागदपत्रे हरवणे (फोन / आधार / डीएल / कार्ड)"
    },
    summary: {
      en: "Block SIMs, cards, and biometrics first, then file a Lost Report for official replacements.",
      hi: "पहले सिम, कार्ड और बायोमेट्रिक्स लॉक करें, फिर नए दस्तावेज़ों के लिए लॉस्ट रिपोर्ट दर्ज करें।",
      mr: "प्रथम सिम, कार्ड आणि बायोमेट्रिक्स लॉक करा, नंतर नवीन कागदपत्रांसाठी हरवल्याची तक्रार नोंदवा."
    },
    steps: [
      {
        id: "lost-1",
        text: {
          en: "If your phone is lost or stolen, call your telecom operator to block the SIM card immediately.",
          hi: "यदि आपका फोन खो गया है या चोरी हो गया है, तो सिम कार्ड तुरंत ब्लॉक करने के लिए अपने टेलीकॉम ऑपरेटर को कॉल करें।",
          mr: "तुमचा फोन हरवला किंवा चोरीला गेला असल्यास, सिम कार्ड तात्काळ ब्लॉक करण्यासाठी तुमच्या टेलिकॉम कंपनीला कॉल करा."
        },
        tip: {
          en: "Blocking the SIM stops scammers from receiving banking OTPs.",
          hi: "सिम ब्लॉक करने से ठगों को बैंकिंग OTP मिलने से रोका जा सकता है।",
          mr: "सिम ब्लॉक केल्यामुळे फसवणूक करणाऱ्यांना बँकिंग OTP मिळणे थांबते."
        }
      },
      {
        id: "lost-2",
        text: {
          en: "Block all lost debit/credit cards and disable UPI/mobile banking linked to that device.",
          hi: "सभी खोए हुए डेबिट/क्रेडिट कार्ड ब्लॉक करें और उस डिवाइस से जुड़े UPI/मोबाइल बैंकिंग को बंद करें।",
          mr: "हरवलेले सर्व डेबिट/क्रेडिट कार्ड ब्लॉक करा आणि त्या फोनशी जोडलेले UPI/मोबाईल बँकिंग बंद करा."
        }
      },
      {
        id: "lost-3",
        text: {
          en: "File an online Lost Article Report / E-FIR on your State Police Citizen Portal.",
          hi: "अपने राज्य के पुलिस सिटिजन पोर्टल पर ऑनलाइन लॉस्ट आर्टिकल रिपोर्ट / ई-एफआईआर दर्ज करें।",
          mr: "तुमच्या राज्याच्या पोलीस सिटिझन पोर्टलवर ऑनलाइन हरवलेल्या वस्तूची तक्रार / ई-एफआयआर नोंदवा."
        },
        tip: {
          en: "Save the PDF acknowledgement—you will need it to apply for a duplicate Driving Licence, PAN, or Passport.",
          hi: "PDF पावती सुरक्षित रखें—डुप्लिकेट डीएल, पैन या पासपोर्ट के लिए आवेदन करते समय इसकी आवश्यकता होगी।",
          mr: "PDF पोचपावती जतन करा—डुप्लिकेट ड्रायव्हिंग लायसन्स, पॅन किंवा पासपोर्टसाठी अर्ज करताना ती लागेल."
        }
      },
      {
        id: "lost-4",
        text: {
          en: "If your phone was stolen, request IMEI blocking via the government's CEIR (Sanchar Saathi) portal after filing the police report.",
          hi: "यदि आपका फोन चोरी हुआ है, तो पुलिस रिपोर्ट के बाद सरकारी CEIR (संचार साथी) पोर्टल पर IMEI ब्लॉक करने का अनुरोध करें।",
          mr: "फोन चोरीला गेला असल्यास, पोलीस तक्रारीनंतर सरकारी CEIR (संचार साथी) पोर्टलवर IMEI ब्लॉक करण्याची विनंती करा."
        }
      },
      {
        id: "lost-5",
        text: {
          en: "If Aadhaar is lost, lock your Aadhaar biometrics via the official UIDAI portal or mAadhaar app.",
          hi: "यदि आधार कार्ड खो गया है, तो आधिकारिक UIDAI पोर्टल या mAadhaar ऐप से अपना बायोमेट्रिक लॉक करें।",
          mr: "आधार कार्ड हरवले असल्यास, अधिकृत UIDAI पोर्टल किंवा mAadhaar ॲपद्वारे तुमचे बायोमेट्रिक्स लॉक करा."
        }
      },
      {
        id: "lost-6",
        text: {
          en: "Apply for duplicate documents using the Lost Report copy on official portals (Parivahan for DL, UIDAI for Aadhaar).",
          hi: "आधिकारिक पोर्टल पर लॉस्ट रिपोर्ट की कॉपी का उपयोग करके डुप्लिकेट दस्तावेज़ों के लिए आवेदन करें।",
          mr: "अधिकृत पोर्टलवर हरवलेल्या तक्रारीची प्रत वापरून डुप्लिकेट कागदपत्रांसाठी अर्ज करा."
        }
      }
    ]
  },
  {
    id: "fir-refusal",
    iconName: "Scale",
    accentColor: "purple",
    helpline: "112",
    quickLinkTarget: "efir",
    tag: {
      en: "Zero FIR / Escalation",
      hi: "जीरो एफआईआर / अपील",
      mr: "झिरो एफआयआर / दाद"
    },
    title: {
      en: "Police Refusing to File an FIR",
      hi: "पुलिस द्वारा FIR दर्ज करने से मना करना",
      mr: "पोलिसांनी FIR नोंदवण्यास नकार दिल्यास"
    },
    summary: {
      en: "Know how to request a Zero FIR and escalate lawfully if a station refuses to register a cognizable offence.",
      hi: "जानें कि यदि थाना संज्ञेय अपराध की रिपोर्ट दर्ज करने से मना करे, तो जीरो FIR और कानूनी अपील कैसे करें।",
      mr: "पोलीस स्टेशनने दखलपात्र गुन्ह्याची नोंद घेण्यास नकार दिल्यास झिरो FIR आणि कायदेशीर दाद कशी मागावी ते जाणून घ्या."
    },
    steps: [
      {
        id: "fir-1",
        text: {
          en: "Prepare a clear, factual written complaint mentioning date, time, place, what happened, and any witnesses or evidence.",
          hi: "तारीख, समय, स्थान, घटना का विवरण और गवाहों/सबूतों का उल्लेख करते हुए एक स्पष्ट लिखित शिकायत तैयार करें।",
          mr: "तारीख, वेळ, ठिकाण, घडलेली घटना आणि साक्षीदार/पुराव्यांचा उल्लेख असलेली स्पष्ट लेखी तक्रार तयार करा."
        },
        tip: {
          en: "Keep two copies—hand over one and ask for a signed/stamped receiving on the second copy.",
          hi: "दो प्रतियां रखें—एक जमा करें और दूसरी प्रति पर हस्ताक्षर या मुहर के साथ पावती मांगें।",
          mr: "दोन प्रती सोबत ठेवा—एक प्रत द्या आणि दुसऱ्या प्रतीवर सही व शिक्क्यासह पोचपावती मागा."
        }
      },
      {
        id: "fir-2",
        text: {
          en: "If told the incident happened outside their area, politely request a 'Zero FIR'—police can register it and transfer it to the right station.",
          hi: "यदि कहा जाए कि घटना उनके क्षेत्र से बाहर की है, तो 'जीरो FIR' दर्ज करने का अनुरोध करें—पुलिस इसे दर्ज कर संबंधित थाने भेज सकती है।",
          mr: "घटना त्यांच्या हद्दीबाहेर घडली असे सांगितल्यास, 'झिरो FIR' नोंदवण्याची विनंती करा—पोलीस ती नोंदवून संबंधित स्टेशनकडे वर्ग करू शकतात."
        }
      },
      {
        id: "fir-3",
        text: {
          en: "If the Station House Officer (SHO) still refuses, send your written complaint by Registered Post / Speed Post to the Superintendent of Police (SP) or DCP.",
          hi: "यदि थाना प्रभारी (SHO) फिर भी मना करे, तो अपनी लिखित शिकायत रजिस्टर्ड पोस्ट/स्पीड पोस्ट से पुलिस अधीक्षक (SP) या DCP को भेजें।",
          mr: "स्टेशन प्रमुखांनी (SHO) तरीही नकार दिल्यास, तुमची लेखी तक्रार रजिस्टर्ड पोस्ट / स्पीड पोस्टने पोलीस अधीक्षक (SP) किंवा DCP यांना पाठवा."
        },
        tip: {
          en: "Keep the postal receipt and tracking printout as proof of escalation.",
          hi: "आगे की कार्रवाई के प्रमाण के रूप में डाक रसीद और ट्रैकिंग प्रिंटआउट संभाल कर रखें।",
          mr: "पुढील पुराव्यासाठी पोस्टाची पावती आणि ट्रॅकिंगची प्रत जपून ठेवा."
        }
      },
      {
        id: "fir-4",
        text: {
          en: "Check if your state allows filing an online complaint or E-FIR on the official State Police Citizen Portal.",
          hi: "जांचें कि क्या आपका राज्य आधिकारिक स्टेट पुलिस सिटिजन पोर्टल पर ऑनलाइन शिकायत या ई-एफआईआर की सुविधा देता है।",
          mr: "तुमच्या राज्याच्या अधिकृत पोलीस सिटिझन पोर्टलवर ऑनलाइन तक्रार किंवा ई-एफआयआरची सुविधा आहे का ते तपासा."
        }
      },
      {
        id: "fir-5",
        text: {
          en: "If no action is taken even after approaching the SP/DCP, consult a lawyer to file a complaint before the Judicial Magistrate.",
          hi: "यदि SP/DCP से संपर्क करने के बाद भी कार्रवाई न हो, तो न्यायिक मजिस्ट्रेट के समक्ष शिकायत दर्ज करने के लिए वकील से सलाह लें।",
          mr: "SP/DCP यांच्याकडे दाद मागूनही कारवाई न झाल्यास, न्यायदंडाधिकाऱ्यांसमोर तक्रार दाखल करण्यासाठी वकिलाचा सल्ला घ्या."
        }
      },
      {
        id: "fir-6",
        text: {
          en: "When an FIR is registered, remember you are entitled to receive a free copy of the FIR.",
          hi: "जब FIR दर्ज हो जाए, तो याद रखें कि आपको FIR की एक निःशुल्क प्रति प्राप्त करने का अधिकार है।",
          mr: "जेव्हा FIR नोंदवला जातो, तेव्हा तुम्हाला FIR ची मोफत प्रत मिळण्याचा हक्क आहे हे लक्षात ठेवा."
        }
      }
    ]
  }
];
