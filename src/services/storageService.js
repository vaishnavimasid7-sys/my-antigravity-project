// Storage service for stats, streak, custom tutors, and saved vocab

const STORAGE_KEYS = {
  USER_STATS: 'ai_tutor_user_stats',
  CUSTOM_TUTORS: 'ai_tutor_custom_tutors',
  SAVED_VOCAB: 'ai_tutor_saved_vocab',
  CALL_HISTORY: 'ai_tutor_call_history'
};

export const storageService = {
  getUserStats() {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.USER_STATS);
      if (data) return JSON.parse(data);
    } catch (e) {
      console.warn('Error reading stats:', e);
    }
    return {
      streakDays: 5,
      totalMinutesSpoken: 48,
      totalWordsSpoken: 3420,
      sessionsCompleted: 14,
      fluencyLevel: "B2 Intermediate",
      lastActiveDate: new Date().toISOString()
    };
  },

  updateStatsOnSessionComplete(minutes, words) {
    const stats = this.getUserStats();
    stats.totalMinutesSpoken += Math.max(1, Math.round(minutes));
    stats.totalWordsSpoken += words;
    stats.sessionsCompleted += 1;
    stats.lastActiveDate = new Date().toISOString();
    try {
      localStorage.setItem(STORAGE_KEYS.USER_STATS, JSON.stringify(stats));
    } catch (e) {
      console.warn('Error saving stats:', e);
    }
    return stats;
  },

  getCustomTutors() {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.CUSTOM_TUTORS);
      if (data) return JSON.parse(data);
    } catch (e) {
      console.warn('Error reading custom tutors:', e);
    }
    return [];
  },

  saveCustomTutor(tutor) {
    const tutors = this.getCustomTutors();
    tutors.unshift(tutor);
    try {
      localStorage.setItem(STORAGE_KEYS.CUSTOM_TUTORS, JSON.stringify(tutors));
    } catch (e) {
      console.warn('Error saving custom tutor:', e);
    }
    return tutors;
  },

  getSavedVocab() {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.SAVED_VOCAB);
      if (data) return JSON.parse(data);
    } catch (e) {
      console.warn('Error reading saved vocab:', e);
    }
    return [
      { id: "1", word: "exceptional", basic: "very good", cefr: "C1", definition: "Unusually good; outstanding.", date: "Today" },
      { id: "2", word: "orchestrated", basic: "organized", cefr: "C1", definition: "Arranged or directed elements of a situation to produce a desired effect.", date: "Yesterday" },
      { id: "3", word: "paramount", basic: "important", cefr: "C1", definition: "More important than anything else; supreme.", date: "2 days ago" },
      { id: "4", word: "mitigate", basic: "reduce", cefr: "B2", definition: "Make something bad less severe, serious, or painful.", date: "3 days ago" }
    ];
  },

  saveVocabWord(item) {
    const list = this.getSavedVocab();
    if (!list.some(v => v.word.toLowerCase() === item.word.toLowerCase())) {
      list.unshift({ ...item, id: Date.now().toString(), date: "Just now" });
      try {
        localStorage.setItem(STORAGE_KEYS.SAVED_VOCAB, JSON.stringify(list));
      } catch (e) {
        console.warn('Error saving vocab word:', e);
      }
    }
    return list;
  }
};
