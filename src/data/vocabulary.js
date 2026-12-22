// CEFR Level vocabulary upgrades, grammar corrections, and pronunciation tips

export const VOCABULARY_ENHANCEMENTS = [
  { basic: "very good", upgraded: "exceptional", cefr: "C1", context: "Instead of saying 'very good', use 'exceptional' or 'stellar'." },
  { basic: "very bad", upgraded: "detrimental / appalling", cefr: "C1", context: "Use 'detrimental' when discussing impacts, or 'appalling' for quality." },
  { basic: "very big", upgraded: "monumental / immense", cefr: "B2/C1", context: "Use 'monumental' for achievements and 'immense' for size or scale." },
  { basic: "very small", upgraded: "negligible / minuscule", cefr: "C1", context: "Use 'negligible' when an amount doesn't matter, and 'minuscule' for physical size." },
  { basic: "i think", upgraded: "from my perspective / i maintain that", cefr: "B2/C1", context: "Gives your argument an authoritative, polished cadence." },
  { basic: "important", upgraded: "pivotal / paramount", cefr: "C1", context: "'Paramount' denotes supreme importance, while 'pivotal' means crucial for change." },
  { basic: "help", upgraded: "facilitate / bolster", cefr: "B2/C1", context: "'Facilitate' means to make a process easier; 'bolster' means to strengthen." },
  { basic: "change", upgraded: "transform / overhaul", cefr: "B2/C1", context: "Use 'overhaul' for systems and 'transform' for radical improvements." },
  { basic: "solve", upgraded: "rectify / resolve", cefr: "B2/C1", context: "'Rectify' is best for fixing errors or misunderstandings." },
  { basic: "a lot of", upgraded: "an abundance of / a myriad of", cefr: "C1", context: "Elevates essays, presentations, and formal conversations." },
  { basic: "because", upgraded: "given that / in light of the fact that", cefr: "C1", context: "Sophisticated connective for business and academic speech." },
  { basic: "show", upgraded: "exemplify / elucidate", cefr: "C2", context: "'Elucidate' means to make clear; 'exemplify' means to serve as an example." }
];

export const COMMON_GRAMMAR_PATTERNS = [
  {
    regex: /\bi\s+(go|see|buy|make|take)\s+(yesterday|last\s+(week|month|year|night))/i,
    feedback: "Past Tense Adjustment: Use past tense verbs (e.g., 'went', 'saw', 'bought', 'made', 'took') when referring to finished past time markers like 'yesterday' or 'last week'."
  },
  {
    regex: /\bhe\s+(don't|do)\b|\bshe\s+(don't|do)\b|\bit\s+(don't|do)\b/i,
    feedback: "Subject-Verb Agreement: Third-person singular subjects (He/She/It) require 'doesn't' or 'does' instead of 'don't'."
  },
  {
    regex: /\bi\s+have\s+been\s+to\s+.*\s+(yesterday|last\s+year)/i,
    feedback: "Present Perfect vs Past Simple: When stating an exact past time ('yesterday', 'in 2021'), use Past Simple ('I went') rather than Present Perfect ('I have been')."
  },
  {
    regex: /\bmore\s+(better|faster|cheaper|easier)\b/i,
    feedback: "Double Comparative: Comparative adjectives like 'better', 'faster', and 'cheaper' already express 'more'. Say 'much better' or 'significantly faster'."
  },
  {
    regex: /\bi\s+am\s+agree\b/i,
    feedback: "Verb Usage: 'Agree' is an active verb in English. Say 'I agree' rather than 'I am agree'."
  },
  {
    regex: /\bexplain\s+me\b/i,
    feedback: "Preposition with 'Explain': In English we 'explain something TO someone'. Say 'Could you explain this to me?'"
  }
];

export const PRONUNCIATION_TIPS = [
  { word: "comfortable", ipa: "/ˈkʌmftəbl/", tip: "Native speakers contract this to 3 syllables: 'KUMF-ter-bull', not 'com-for-ta-ble'." },
  { word: "vegetable", ipa: "/ˈvedʒtəbl/", tip: "Pronounced as 3 syllables: 'VEJ-tuh-bull'. The second 'e' is silent." },
  { word: "schedule", ipa: "/ˈskedʒuːl/ (US) or /ˈʃedjuːl/ (UK)", tip: "US English uses 'SKED-jool', while UK English traditionally uses 'SHED-yool'." },
  { word: "entrepreneur", ipa: "/ˌɒntrəprəˈnɜːr/", tip: "Starts with 'on-truh-pruh-NUR' with stress on the final syllable." },
  { word: "pronunciation", ipa: "/prəˌnʌnsiˈeɪʃn/", tip: "Notice it is 'pro-NUN-ciation', not 'pro-NOUN-ciation'." },
  { word: "colleague", ipa: "/ˈkɒliːɡ/", tip: "Pronounced 'KOL-eeg'. Do not pronounce the final '-gue' as a separate syllable." }
];
