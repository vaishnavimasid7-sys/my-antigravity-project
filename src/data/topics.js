// Structured Speaking Topics & Roleplay Scenarios

export const TOPIC_CATEGORIES = [
  { id: "all", name: "All Scenarios", icon: "Sparkles" },
  { id: "casual", name: "Everyday & Social", icon: "Coffee" },
  { id: "business", name: "Business & Career", icon: "Briefcase" },
  { id: "travel", name: "Travel & Culture", icon: "Plane" },
  { id: "exam", name: "IELTS / TOEFL Prep", icon: "GraduationCap" },
  { id: "tech", name: "Tech & Workplace", icon: "Code" },
  { id: "debates", name: "Debates & Deep Talks", icon: "Scale" }
];

export const TOPICS = [
  {
    id: "free-chat",
    title: "Free Open Conversation",
    category: "casual",
    level: "All Levels (A1 - C2)",
    difficulty: "Easy",
    timeMinutes: "Unlimited",
    description: "Talk freely about your day, hobbies, books, movies, dreams, or whatever is on your mind.",
    tutorRole: "A curious, friendly conversation partner who keeps the dialogue engaging and fun.",
    userRole: "Yourself",
    starterPrompt: "Hey! I'd love to chat about whatever is on your mind today. What has caught your attention lately?",
    suggestedVocab: ["fascinating", "spontaneous", "routine", "perspective", "unwind"],
    objectives: [
      "Speak continuously for 3+ minutes without long pauses",
      "Express opinions and give reasons using 'because' and 'for instance'",
      "Ask the tutor 2 follow-up questions"
    ]
  },
  {
    id: "coffee-shop-order",
    title: "Artisan Coffee Shop Order & Small Talk",
    category: "casual",
    level: "A2 - B1 (Elementary/Intermediate)",
    difficulty: "Beginner Friendly",
    timeMinutes: "5 - 10 min",
    description: "Order a customized beverage, ask about pastry ingredients, and chat with the friendly barista.",
    tutorRole: "A cheerful barista at an artisan Brooklyn cafe with lots of custom options.",
    userRole: "A customer looking for a caffeine boost and a light snack",
    starterPrompt: "Welcome to Blue Willow Roasters! What can I get started for you today?",
    suggestedVocab: ["oat milk", "drizzle", "decaf", "pastry", "recommendation", "dairy-free"],
    objectives: [
      "Customize an order (milk type, sweetness, temperature)",
      "Politely inquire about ingredients or allergens",
      "Engage in brief pleasant small talk while waiting"
    ]
  },
  {
    id: "job-interview-behavioral",
    title: "Senior Job Interview & STAR Method",
    category: "business",
    level: "B2 - C1 (Upper Intermediate / Advanced)",
    difficulty: "Advanced",
    timeMinutes: "15 - 20 min",
    description: "Answer tough behavioral questions, explain past conflict resolution, and showcase your leadership.",
    tutorRole: "The Vice President of Hiring conducting a structured behavioral interview.",
    userRole: "Candidate applying for a senior role at a top global firm",
    starterPrompt: "Welcome! We are thrilled to speak with you today. Could you start by giving us a high-level summary of your background and your proudest achievement?",
    suggestedVocab: ["orchestrated", "stakeholders", "bottleneck", "mitigated", "cross-functional", "deliverables"],
    objectives: [
      "Structure answers using Situation, Task, Action, Result",
      "Highlight leadership and conflict resolution with diplomacy",
      "Ask strategic questions about company culture and vision"
    ]
  },
  {
    id: "salary-negotiation",
    title: "Salary & Compensation Negotiation",
    category: "business",
    level: "B2 - C2 (Advanced / Professional)",
    difficulty: "Challenging",
    timeMinutes: "10 - 15 min",
    description: "Advocate for higher compensation, equity, flexible remote hours, and professional perks.",
    tutorRole: "A seasoned HR Director who is receptive but has budget parameters.",
    userRole: "A high-performing employee or candidate negotiating their compensation package",
    starterPrompt: "Thank you for joining this compensation review. We are eager to finalize terms. How do you view our initial compensation proposal?",
    suggestedVocab: ["benchmarking", "market rate", "value proposition", "equity grant", "performance bonus", "fringe benefits"],
    objectives: [
      "Anchor your desired salary with market data justification",
      "Negotiate non-monetary perks (equity, remote days, sign-on bonus)",
      "Maintain a collaborative, professional, win-win tone"
    ]
  },
  {
    id: "airport-customs-lost-luggage",
    title: "Airport Customs & Lost Baggage Claim",
    category: "travel",
    level: "A2 - B2 (Intermediate)",
    difficulty: "Moderate",
    timeMinutes: "10 min",
    description: "Pass border control smoothly and resolve a lost suitcase crisis with the airline desk.",
    tutorRole: "An official airport border officer followed by a baggage service agent.",
    userRole: "An international traveler arriving at Heathrow or JFK Airport",
    starterPrompt: "Good afternoon. Passports and boarding passes, please. What is the purpose of your visit to the country?",
    suggestedVocab: ["itinerary", "declare", "baggage carousel", "tracking tag", "reimbursement", "transit"],
    objectives: [
      "State travel intentions and duration clearly",
      "Describe missing baggage features, color, and brand in detail",
      "Obtain an incident reference code and delivery schedule"
    ]
  },
  {
    id: "ielts-speaking-part2",
    title: "IELTS Speaking Part 2 & 3: Future Technology",
    category: "exam",
    level: "B2 - C2 (IELTS 7.0 - 9.0)",
    difficulty: "Exam Criteria",
    timeMinutes: "12 - 15 min",
    description: "Deliver a 2-minute monologue on a cue card, followed by abstract philosophical follow-up questions.",
    tutorRole: "An official certified IELTS Speaking examiner.",
    userRole: "IELTS test taker aiming for Band 8.0+",
    starterPrompt: "Now I am going to give you a topic. You have 1 minute to think, then speak for up to 2 minutes. Topic: Describe an artificial intelligence tool that changed your life.",
    suggestedVocab: ["paradigm shift", "ubiquitous", "algorithmic", "ethical ramifications", "disruptive innovation", "invaluable"],
    objectives: [
      "Maintain fluent speech for 2 unbroken minutes",
      "Incorporate advanced idiomatic language and discourse markers",
      "Speculate on long-term societal consequences in Part 3"
    ]
  },
  {
    id: "tech-standup-code-review",
    title: "Engineering Sprint Standup & Architecture Debate",
    category: "tech",
    level: "B2 - C1 (Intermediate / Advanced)",
    difficulty: "Technical",
    timeMinutes: "10 - 15 min",
    description: "Give your daily engineering update, explain a database bottleneck, and defend your architectural choice.",
    tutorRole: "Staff Software Engineer / Tech Lead facilitating sprint sync.",
    userRole: "Full-Stack or Backend Software Engineer on the sprint team",
    starterPrompt: "Hey team! Let's kick off our sprint standup. What did you accomplish yesterday, what's on deck today, and are there any blockers?",
    suggestedVocab: ["latency", "scalability", "microservices", "refactoring", "pull request", "race condition", "idempotent"],
    objectives: [
      "Deliver a crisp, concise standup update (3 parts)",
      "Explain a complex bug or performance tradeoff without rambling",
      "Defend a technical design proposal with trade-off analysis"
    ]
  },
  {
    id: "debate-ai-future",
    title: "Live Debate: Will AI Replace Human Creativity?",
    category: "debates",
    level: "B2 - C2 (High Fluency)",
    difficulty: "Advanced",
    timeMinutes: "15 min",
    description: "Engage in a sharp, intellectual debate about human consciousness, artistic soul, and AI generative art.",
    tutorRole: "A passionate, eloquent philosopher who takes the counter-perspective to sharpen your argumentation.",
    userRole: "Debater defending your authentic viewpoint with rhetorical flair",
    starterPrompt: "Some argue that generative AI will render human painters, writers, and composers obsolete within a decade. What is your stance on this existential question?",
    suggestedVocab: ["ineffable", "nuance", "derivative", "authenticity", "catalyst", "subjugate", "profound"],
    objectives: [
      "State a clear thesis with persuasive evidence",
      "Rebut counterarguments politely using contrasting connectives ('While that holds merit, one must consider...')",
      "Conclude with a memorable summary punchline"
    ]
  }
];
