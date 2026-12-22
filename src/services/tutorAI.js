// Tutor Conversational AI & Feedback Engine

import { VOCABULARY_ENHANCEMENTS, COMMON_GRAMMAR_PATTERNS, PRONUNCIATION_TIPS } from '../data/vocabulary.js';

class TutorAIService {
  constructor() {
    this.apiKey = typeof window !== 'undefined' ? localStorage.getItem('gemini_api_key') || '' : '';
  }

  setApiKey(key) {
    this.apiKey = key.trim();
    if (typeof window !== 'undefined') {
      localStorage.setItem('gemini_api_key', this.apiKey);
    }
  }

  getApiKey() {
    return this.apiKey;
  }

  // Real-time grammar, vocabulary, and pronunciation analysis of user speech
  analyzeUserSpeech(userUtterance, history = []) {
    const text = userUtterance.trim();
    if (!text) return null;

    const feedback = {
      originalText: text,
      grammarFix: null,
      vocabUpgrade: null,
      pronunciationTip: null,
      wordsSpoken: text.split(/\s+/).filter(Boolean).length,
      estimatedCefr: this.estimateCefrLevel(text),
      fillerWordsCount: this.countFillerWords(text)
    };

    // 1. Check grammar patterns
    for (const item of COMMON_GRAMMAR_PATTERNS) {
      if (item.regex.test(text)) {
        feedback.grammarFix = {
          issue: "Grammar & Structure",
          note: item.feedback,
          suggestion: this.suggestGrammarRevision(text, item)
        };
        break;
      }
    }

    // 2. Check vocabulary upgrades
    const lowerText = text.toLowerCase();
    for (const item of VOCABULARY_ENHANCEMENTS) {
      if (lowerText.includes(item.basic)) {
        feedback.vocabUpgrade = {
          basicWord: item.basic,
          upgradedWord: item.upgraded,
          cefrLevel: item.cefr,
          explanation: item.context
        };
        break;
      }
    }

    // 3. Pronunciation hint (checks if user used any tricky words)
    for (const item of PRONUNCIATION_TIPS) {
      if (lowerText.includes(item.word)) {
        feedback.pronunciationTip = {
          word: item.word,
          ipa: item.ipa,
          tip: item.tip
        };
        break;
      }
    }

    return feedback;
  }

  countFillerWords(text) {
    const fillers = /\b(um|uh|like|you know|basically|actually|literally|sort of|kind of)\b/gi;
    const matches = text.match(fillers);
    return matches ? matches.length : 0;
  }

  estimateCefrLevel(text) {
    const words = text.toLowerCase().split(/\s+/);
    const avgLen = words.reduce((acc, w) => acc + w.length, 0) / (words.length || 1);
    if (avgLen > 6.2 || words.length > 20) return "C1";
    if (avgLen > 5.2 || words.length > 12) return "B2";
    if (avgLen > 4.2 || words.length > 6) return "B1";
    return "A2";
  }

  suggestGrammarRevision(text, grammarRule) {
    let corrected = text;
    if (/\bi\s+go\s+yesterday\b/i.test(text)) corrected = text.replace(/\bi\s+go\s+yesterday\b/i, "I went yesterday");
    else if (/\bhe\s+don't\b/i.test(text)) corrected = text.replace(/\bhe\s+don't\b/i, "he doesn't");
    else if (/\bshe\s+don't\b/i.test(text)) corrected = text.replace(/\bshe\s+don't\b/i, "she doesn't");
    else if (/\bi\s+am\s+agree\b/i.test(text)) corrected = text.replace(/\bi\s+am\s+agree\b/i, "I agree");
    else if (/\bmore\s+better\b/i.test(text)) corrected = text.replace(/\bmore\s+better\b/i, "much better");
    else if (/\bexplain\s+me\b/i.test(text)) corrected = text.replace(/\bexplain\s+me\b/i, "explain to me");
    return corrected;
  }

  // Generate Tutor Response
  async generateResponse({ tutor, topic, history, userMessage, userLevel = "B1" }) {
    // If user provided a Gemini API Key, use dynamic Gemini generative engine
    if (this.apiKey) {
      try {
        const geminiResponse = await this.callGeminiAPI({ tutor, topic, history, userMessage, userLevel });
        if (geminiResponse) return geminiResponse;
      } catch (err) {
        console.warn('Gemini API call failed, using intelligent simulation fallback:', err);
      }
    }

    // Fallback: Intelligent Simulated Persona Engine
    return this.generateSimulatedTutorResponse({ tutor, topic, history, userMessage, userLevel });
  }

  // Gemini API integration
  async callGeminiAPI({ tutor, topic, history, userMessage, userLevel }) {
    const promptSystem = `You are ${tutor.name}, an expert English tutor with ${tutor.accent} accent.
Role: ${tutor.role}. Personality: ${tutor.personality}. Correction style: ${tutor.correctionStyle}.
Current Scenario: ${topic ? topic.title + " - " + topic.description : "Free Conversation"}.
User CEFR Level: ${userLevel}.

Rules for your response:
1. Speak directly to the student in a conversational, engaging, natural voice.
2. Keep responses concise (1 to 3 sentences, maximum 45 words) so it feels like a real fluid voice phone call.
3. If the user made an obvious grammatical error, gently rephrase it or embed the correct structure naturally.
4. Ask a relevant open-ended question to encourage the user to speak more.
5. Do NOT include Markdown formatting (like asterisks, bold, or bullet points) since your text will be read aloud by Text-to-Speech.`;

    const contents = [];
    contents.push({ role: 'user', parts: [{ text: promptSystem }] });
    contents.push({ role: 'model', parts: [{ text: `Understood. I am ${tutor.name}. I will keep my spoken replies natural, concise, and pedagogical.` }] });

    // Add recent history (up to last 6 turns)
    const recent = history.slice(-6);
    for (const msg of recent) {
      contents.push({
        role: msg.sender === 'user' ? 'user' : 'model',
        parts: [{ text: msg.text }]
      });
    }

    contents.push({
      role: 'user',
      parts: [{ text: userMessage }]
    });

    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${this.apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents,
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 100
        }
      })
    });

    if (!response.ok) {
      throw new Error(`Gemini API error: ${response.statusText}`);
    }

    const data = await response.json();
    const candidate = data.candidates?.[0]?.content?.parts?.[0]?.text;
    return candidate ? candidate.trim().replace(/[*_#`]/g, '') : null;
  }

  // Intelligent Contextual Heuristic Engine for zero-latency instant voice simulation
  generateSimulatedTutorResponse({ tutor, topic, history, userMessage }) {
    const lower = userMessage.toLowerCase();
    const tutorId = tutor.id || "sarah";

    // Persona-specific conversational patterns
    if (tutorId === "james") {
      if (lower.includes("hello") || lower.includes("hi") || lower.includes("good morning")) {
        return "Good day! Splendid to speak with you. To start on the right foot, what key objective or project are we prioritizing today?";
      }
      if (lower.includes("interview") || lower.includes("job") || lower.includes("experience")) {
        return "Excellent. When describing your career milestones, remember to highlight measurable ROI. How did your direct intervention resolve the primary bottleneck?";
      }
      if (lower.includes("salary") || lower.includes("offer") || lower.includes("compensation")) {
        return "In executive compensation negotiations, anchoring is paramount. What specific market metrics and value propositions are you presenting to justify this tier?";
      }
      if (lower.includes("standup") || lower.includes("tech") || lower.includes("project")) {
        return "A crisp executive summary is essential. Could you delineate the core architecture, key milestones, and any cross-departmental dependencies?";
      }
      const genericJames = [
        "That is a persuasive point. How would you articulate the strategic long-term benefits to senior stakeholders?",
        "Indeed. Notice how substituting 'solve' with 'rectify' elevates your authority. What subsequent steps do you recommend?",
        "Very well articulated. If you were pitching this concept to an executive board, what would your primary call to action be?"
      ];
      return genericJames[Math.floor(Math.random() * genericJames.length)];
    }

    if (tutorId === "emma") {
      if (lower.includes("hello") || lower.includes("hi") || lower.includes("g'day")) {
        return "G'day! Great to have you here. Let's aim for top-tier lexical resource today! What aspect of your speaking exam should we drill first?";
      }
      if (lower.includes("ai") || lower.includes("technology") || lower.includes("future")) {
        return "That's a strong perspective. For IELTS Band 8+, try incorporating discourse markers like 'On the flip side' or 'Inadvertently'. What long-term societal impacts do you foresee?";
      }
      const genericEmma = [
        "Fantastic fluency there! To boost your grammatical range, try linking those two thoughts with 'whereas' or 'notwithstanding'. How would you rephrase that?",
        "Great vocabulary! The examiner loves that level of detail. Could you expand on why you feel that way using an illustrative example?",
        "Good pace! Keep your intonation dynamic so you sound natural and confident. What conclusion would you draw from this?"
      ];
      return genericEmma[Math.floor(Math.random() * genericEmma.length)];
    }

    if (tutorId === "liam") {
      if (lower.includes("hello") || lower.includes("hi") || lower.includes("what's up")) {
        return "Yo! What's going on! Super stoked to chat today. What's the latest goss or what's been keeping you busy?";
      }
      const genericLiam = [
        "Haha totally! Native speakers would also say 'I'm totally down for that' or 'no biggie'. How would you say that in your own style?",
        "That's so true, man! That reminds me of this hilarious story. What happened next?",
        "No way! That sounds pretty wild. If you had to pick one thing to change about it, what would it be?"
      ];
      return genericLiam[Math.floor(Math.random() * genericLiam.length)];
    }

    if (tutorId === "elena") {
      if (lower.includes("hello") || lower.includes("hi")) {
        return "Hello and welcome! I am listening attentively to your pronunciation and sentence structure. Tell me, what topic would you like to explore today?";
      }
      const genericElena = [
        "Very clear thoughts! Note the pronunciation of 'comfortable' as three syllables. How does this connect with your previous point?",
        "Excellent syntax! You used the past tense very accurately there. Could you tell me more about what you learned from that experience?",
        "A wonderful sentence. Remember to keep your breath steady between clauses. How would you summarize this idea in one sentence?"
      ];
      return genericElena[Math.floor(Math.random() * genericElena.length)];
    }

    if (tutorId === "marcus") {
      if (lower.includes("hello") || lower.includes("hi")) {
        return "Hey! Ready to level up your engineering communication. Are we reviewing an architectural design, prepping a standup, or doing a mock interview?";
      }
      const genericMarcus = [
        "Solid technical breakdown! When discussing scale, be sure to highlight latency vs throughput tradeoffs. How did you handle that in production?",
        "Nice! In a FAANG interview, framing that with the STAR framework makes you stand out immediately. What was the exact metric improvement you achieved?",
        "That makes total sense from a systems perspective. If the traffic surged by 10x overnight, where would the primary bottleneck occur?"
      ];
      return genericMarcus[Math.floor(Math.random() * genericMarcus.length)];
    }

    // Default Sarah (Warm, Friendly, Encouraging)
    if (lower.includes("hello") || lower.includes("hi") || lower.includes("hey")) {
      return "Hey there! It is so wonderful to hear your voice today! How has your week been going so far?";
    }
    if (lower.includes("coffee") || lower.includes("order") || lower.includes("latte")) {
      return "Ooh, yum! I love an oat milk latte with a pump of vanilla myself! What kind of pastries or treats do you usually like with your coffee?";
    }
    if (lower.includes("travel") || lower.includes("trip") || lower.includes("vacation") || lower.includes("country")) {
      return "Traveling is such an incredible way to practice English! If you could book a flight right now to anywhere in the world, where would you go?";
    }
    if (lower.includes("hobby") || lower.includes("music") || lower.includes("movie") || lower.includes("book")) {
      return "That sounds so relaxing! What is it about that that you enjoy the most? I'd love to hear more!";
    }

    const genericSarah = [
      "I love how naturally you said that! You're speaking with so much confidence. What made you think of that?",
      "That is such an interesting point of view! Could you tell me a little more about how you got started with that?",
      "You're doing great! Don't worry at all about small pauses—you're expressing yourself wonderfully. What happened after that?",
      "That sounds wonderful! If you had to describe that feeling in three words, which ones would you choose?"
    ];
    return genericSarah[Math.floor(Math.random() * genericSarah.length)];
  }

  // Generate comprehensive Post-Call Performance Report
  generateCallReport({ tutor, topic, history, durationSeconds }) {
    const userMessages = history.filter(m => m.sender === 'user');
    const totalWords = userMessages.reduce((sum, m) => sum + m.text.split(/\s+/).filter(Boolean).length, 0);
    const minutes = Math.max(durationSeconds / 60, 0.5);
    const wpm = Math.round(totalWords / minutes);

    let grammarIssuesCount = 0;
    const errorsList = [];
    const newVocabList = [];

    userMessages.forEach(msg => {
      const analysis = this.analyzeUserSpeech(msg.text);
      if (analysis?.grammarFix) {
        grammarIssuesCount++;
        errorsList.push({
          original: msg.text,
          correction: analysis.grammarFix.suggestion,
          explanation: analysis.grammarFix.note
        });
      }
      if (analysis?.vocabUpgrade) {
        newVocabList.push({
          word: analysis.vocabUpgrade.upgradedWord,
          basic: analysis.vocabUpgrade.basicWord,
          level: analysis.vocabUpgrade.cefrLevel,
          context: analysis.vocabUpgrade.explanation
        });
      }
    });

    const grammarScore = Math.max(70, Math.min(98, 100 - (grammarIssuesCount * 4)));
    const fluencyScore = Math.max(68, Math.min(99, Math.round((wpm >= 90 ? 92 : 75) + Math.min(userMessages.length * 2, 10))));

    return {
      tutorName: tutor.name,
      tutorAvatar: tutor.avatar,
      topicTitle: topic ? topic.title : "Free Speaking Session",
      durationFormatted: `${Math.floor(durationSeconds / 60)}m ${durationSeconds % 60}s`,
      totalWordsSpoken: totalWords,
      speakingPaceWpm: wpm || 95,
      overallFluencyScore: fluencyScore,
      grammarAccuracy: grammarScore,
      estimatedCefr: totalWords > 100 && grammarScore > 85 ? "C1 Advanced" : totalWords > 40 ? "B2 Upper Intermediate" : "B1 Intermediate",
      errorsList,
      newVocabList,
      homeworkExercise: topic ? `Practice explaining the key takeaways from '${topic.title}' for 2 minutes using at least 3 new vocabulary terms.` : "Record a 2-minute summary of your favorite hobby using 3 upgraded descriptive adjectives.",
      encouragement: `Stellar session with ${tutor.name}! You spoke for ${Math.floor(durationSeconds / 60)} minutes with great natural expression.`
    };
  }
}

export const tutorAIService = new TutorAIService();
