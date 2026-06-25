const APPS_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbxEctRtJ0laBKxq6yo5UcmKKTiGZ9sf715I8ad2L2jXT1aM5sldJC6N-A1W4l7Xldxh4g/exec";

const APP_CONFIG = {
  name: "KanAura",
  tagline: "Peaceful Emotional Energy",
  version: "1.0.0",

  pages: {
    home: "index.html",
    login: "login.html",
    signup: "signup.html",
    dashboard: "dashboard.html",
    aibot: "aibot.html",
    moodtracker: "moodtracker.html",
    meditation: "meditation.html",
    analytics: "analytics.html",
    profile: "profile.html"
  },

  collections: {
    users: "users",
    moods: "moods",
    journals: "journals",
    conversations: "conversations",
    analytics: "analytics",
    streaks: "streaks",
    dailyActivities: "daily_activities"
  },

  streak: {
    requiredTasks: ["moodLogged", "aiChatUsed", "meditationCompleted"],
    taskNames: {
      moodLogged: "Mood Log",
      aiChatUsed: "AI Companion Chat",
      meditationCompleted: "Meditation Session"
    },
    taskIcons: {
      moodLogged: "😊",
      aiChatUsed: "🤖",
      meditationCompleted: "🧘"
    },
    taskPercentages: {
      moodLogged: 33.33,
      aiChatUsed: 33.33,
      meditationCompleted: 33.34
    }
  },

  emotions: {
    anxious: [
      "anxious", "worried", "nervous", "panic", "panicked", "fear", "fearful", "scared",
      "afraid", "terrified", "uneasy", "restless", "tense", "stressed", "dread",
      "paranoid", "concerned", "apprehensive", "overthinking", "overthink",
      "uncertain", "insecure", "shaky", "frightened", "alarmed", "troubled",
      "disturbed", "pressured", "on edge", "can't relax", "can't sleep"
    ],
    sad: [
      "sad", "depressed", "down", "cry", "crying", "hopeless", "empty", "heartbroken",
      "hurt", "pain", "sorrow", "grief", "miserable", "unhappy", "gloomy", "upset",
      "broken", "devastated", "disappointed", "rejected", "worthless", "lost",
      "lonely", "abandoned", "despair", "helpless", "regret", "mourning",
      "feeling low", "emotionally drained", "numb"
    ],
    angry: [
      "angry", "mad", "frustrated", "furious", "rage", "annoyed", "irritated",
      "resentful", "outraged", "offended", "aggressive", "hostile", "bitter",
      "hate", "hateful", "jealous", "envious", "upset", "pissed", "fed up",
      "disrespected", "betrayed", "triggered", "unfair", "unfairness"
    ],
    stressed: [
      "stressed", "overwhelmed", "exhausted", "burnout", "burned out", "tired",
      "drained", "fatigued", "pressure", "busy", "overloaded", "swamped",
      "struggling", "chaotic", "difficult", "hard", "workload", "deadline",
      "responsibility", "burden", "can't cope", "too much", "mental load"
    ],
    happy: [
      "happy", "joy", "joyful", "great", "wonderful", "amazing", "love", "excited",
      "cheerful", "grateful", "thankful", "blessed", "content", "satisfied",
      "delighted", "pleased", "optimistic", "hopeful", "proud", "successful",
      "fantastic", "excellent", "good mood", "smile", "laugh", "celebrate"
    ],
    calm: [
      "calm", "peaceful", "relaxed", "serene", "tranquil", "comfortable",
      "balanced", "stable", "safe", "secure", "centered", "mindful", "present",
      "content", "rested", "at ease", "quiet", "still", "gentle", "healed",
      "recovered", "recovery", "zen"
    ],
    lonely: [
      "lonely", "alone", "isolated", "disconnected", "ignored", "abandoned",
      "left out", "unwanted", "unloved", "friendless", "neglected",
      "misunderstood", "invisible", "rejected", "withdrawn", "detached",
      "socially isolated", "nobody cares"
    ],
    motivated: [
      "motivated", "inspired", "determined", "focused", "productive",
      "disciplined", "ambitious", "driven", "energized", "confident",
      "goal", "progress", "growth", "improving", "learning", "achieve",
      "achievement", "success", "persistent", "committed", "dedicated",
      "hopeful", "ready", "strong"
    ],
    relationship_love: [
      "love", "romance", "relationship", "partner", "boyfriend", "girlfriend",
      "husband", "wife", "crush", "dating", "affection", "care", "caring",
      "adore", "cherish", "supportive", "intimacy", "connection", "soulmate",
      "trust", "loyal", "commitment", "marriage", "engaged", "together"
    ],
    relationship_breakup: [
      "breakup", "break up", "heartbreak", "heartbroken", "separation",
      "divorce", "split", "ended", "left me", "dumped", "rejected",
      "betrayed", "cheated", "cheating", "ex", "ex-boyfriend", "ex-girlfriend",
      "lost relationship", "abandoned", "moved on", "unfaithful"
    ],
    relationship_conflict: [
      "fight", "argument", "argue", "conflict", "disagreement", "misunderstanding",
      "toxic", "toxic relationship", "jealous", "possessive", "controlling",
      "trust issues", "ignored", "silent treatment", "blame", "criticized",
      "resentment", "tension", "drama", "betrayal", "hurt feelings"
    ],
    self_esteem: [
      "worthless", "useless", "failure", "insecure", "ugly", "stupid",
      "not enough", "self doubt", "doubt myself", "low confidence",
      "low self esteem", "embarrassed", "ashamed", "guilty", "inferior",
      "comparison", "comparing myself", "imposter", "imposter syndrome"
    ],
    grief: [
      "loss", "lost someone", "death", "died", "funeral", "mourning",
      "grieving", "grief", "miss them", "missing someone", "bereavement",
      "gone forever", "passed away", "goodbye", "memory"
    ],
    social_anxiety: [
      "awkward", "embarrassed", "judged", "social anxiety", "public speaking",
      "shy", "introvert", "nervous around people", "fear of rejection",
      "people think", "what others think", "spotlight", "self conscious"
    ]
  },

  affirmations: [
    "You are worthy of love and belonging. 💜",
    "Every breath is a fresh start. 🌸",
    "Your feelings are valid and understood. 🌿",
    "You have the strength to overcome this. ✨",
    "Peace begins with a single breath. 🕊️",
    "You are doing better than you think. 🌟",
    "Today is full of new possibilities. 🌈",
    "Your journey is uniquely beautiful. 🦋",
    "Healing happens one moment at a time. 🌱",
    "You matter more than you know. 💫"
  ]
};

// Theme Manager
const ThemeManager = {
  init() {
    const saved = localStorage.getItem("kanaura_theme") || "dark";
    this.apply(saved);
  },
  toggle() {
    const current = document.documentElement.getAttribute("data-theme") || "dark";
    const next = current === "dark" ? "light" : "dark";
    this.apply(next);
    return next;
  },
  apply(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("kanaura_theme", theme);
    const btn = document.getElementById("theme-toggle");
    if (btn) btn.innerHTML = theme === "dark" ? "☀️" : "🌙";
  }
};

// Auth guard
function requireAuth(callback) {
  if (typeof firebase === "undefined") {
    return;
  }
  firebase.auth().onAuthStateChanged(user => {
    if (!user) {
      window.location.href = "login.html";
    } else if (callback) {
      callback(user);
    }
  });
}

// Context mapping
const CONTEXT_TO_CORE = {
  relationship_love: "happy",
  relationship_breakup: "sad",
  relationship_conflict: "angry",
  self_esteem: "sad",
  grief: "sad",
  social_anxiety: "anxious"
};

const CORE_EMOTIONS = ["happy", "sad", "anxious", "angry", "stressed", "calm", "motivated", "lonely"];

// Emotion Engine
const EmotionEngine = {
  hasWord(text, kw) {
    const escaped = kw.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
    let pattern = "";
    if (/^[a-zA-Z0-9]/.test(kw)) pattern += "\\b";
    pattern += escaped;
    if (/[a-zA-Z0-9]$/.test(kw)) pattern += "\\b";
    const rx = new RegExp(pattern, "i");
    return rx.test(text);
  },

  detect(text) {
    const lower = text.toLowerCase();
    const rawScores = {};
    let totalMatches = 0;

    for (const [category, keywords] of Object.entries(APP_CONFIG.emotions)) {
      const matches = keywords.filter(kw => this.hasWord(lower, kw)).length;
      rawScores[category] = matches;
      totalMatches += matches;
    }

    if (totalMatches === 0) {
      return { primary: "calm", scores: { calm: 100 }, contextTags: [], intensity: 30 };
    }

    const coreScores = {};
    CORE_EMOTIONS.forEach(e => { coreScores[e] = 0; });
    const contextTags = [];

    for (const [category, count] of Object.entries(rawScores)) {
      if (count === 0) continue;
      if (CORE_EMOTIONS.includes(category)) {
        coreScores[category] += count;
      } else {
        const coreTarget = CONTEXT_TO_CORE[category] || "sad";
        coreScores[coreTarget] += count;
        contextTags.push(category);
      }
    }

    const totalCore = Object.values(coreScores).reduce((a, b) => a + b, 0);
    const normalized = {};
    for (const [e, s] of Object.entries(coreScores)) {
      normalized[e] = totalCore > 0 ? Math.round((s / totalCore) * 100) : 0;
    }

    const primary = Object.entries(coreScores).sort((a, b) => b[1] - a[1])[0][0];
    const intensity = Math.min(100, Math.round((totalMatches / Math.max(text.split(" ").length, 1)) * 250));

    return { primary, scores: normalized, contextTags, intensity };
  },

  getSuggestions(emotion, contextTags) {
    const suggestions = {
      happy: ["Share your joy with someone you love 💜", "Journal your positive moments 📖", "Practice gratitude meditation 🙏"],
      sad: ["Allow yourself to feel — it's okay 💙", "Try a 5-minute breathing exercise 🌬️", "Reach out to a trusted friend 🤝"],
      anxious: ["Try the 4-7-8 breathing technique 🌬️", "Ground yourself with the 5-4-3-2-1 method 🌿", "Write down your worries to release them ✍️"],
      angry: ["Take 10 slow deep breaths 🌬️", "Step outside for fresh air 🌳", "Journal your feelings without judgment ✍️"],
      stressed: ["Break tasks into tiny steps 📋", "Take a mindful 5-minute break ⏸️", "Practice progressive muscle relaxation 💆"],
      calm: ["Deepen your practice with a longer meditation 🧘", "Set positive intentions for today 🌟", "Share your calm energy with others 💜"],
      motivated: ["Channel this energy into your top priority 🚀", "Set a SMART goal for today 🎯", "Celebrate small wins along the way 🏆"],
      lonely: ["Reach out to one person today 📱", "Join an online community of like minds 🌐", "Practice self-compassion meditation 💜"]
    };

    const contextSuggestions = {
      relationship_breakup: ["Give yourself time to heal — there's no rush 💜", "Write a letter to your future self 📝", "Try the self-compassion meditation 🧘"],
      relationship_conflict: ["Take space before reacting 🌿", "Write down your feelings first ✍️", "Practice empathetic listening next time 🤝"],
      relationship_love: ["Express your feelings openly 💌", "Plan something meaningful together ✨", "Practice gratitude for your connection 🙏"],
      self_esteem: ["Write 3 things you're proud of today ✨", "You are more than enough 💜", "Try positive affirmations meditation 🧘"],
      grief: ["Honor your feelings — grief is love with nowhere to go 🕊️", "Light a candle for their memory 🕯️", "Talk to someone you trust about your loss 🤝"],
      social_anxiety: ["Remember: most people are focused on themselves 🌸", "Practice the 5-4-3-2-1 grounding technique 🌿", "Start with small social interactions 🤝"]
    };

    if (contextTags && contextTags.length > 0) {
      const firstContext = contextTags[0];
      if (contextSuggestions[firstContext]) {
        return contextSuggestions[firstContext];
      }
    }

    return suggestions[emotion] || suggestions.calm;
  }
};

// Utilities
const Utils = {
  formatDate(date = new Date()) {
    return date.toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" });
  },
  formatTime(date = new Date()) {
    return date.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
  },
  randomFrom(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  },
  sanitize(str) {
    const div = document.createElement("div");
    div.textContent = str == null ? "" : String(str);
    return div.innerHTML;
  },
  debounce(fn, delay) {
    let t;
    return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), delay); };
  },
  getTodayKey() {
    return this.getDateKey(new Date());
  },
  toDate(value) {
    if (!value) return null;
    if (value instanceof Date) return Number.isNaN(value.getTime()) ? null : value;
    if (typeof value.toDate === "function") return value.toDate();
    if (typeof value.toMillis === "function") return new Date(value.toMillis());
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? null : date;
  },
  getDateKey(dateLike) {
    const date = this.toDate(dateLike) || new Date();
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  },
  addDays(dateLike, days) {
    const date = this.toDate(dateLike) || new Date();
    const next = new Date(date);
    next.setDate(next.getDate() + days);
    return next;
  },
  isSameDay(date1, date2) {
    return this.getDateKey(date1) === this.getDateKey(date2);
  },
  clampNumber(value, min, max, fallback = min) {
    const n = Number(value);
    if (!Number.isFinite(n)) return fallback;
    return Math.min(max, Math.max(min, n));
  }
};

// Streak Manager - shared daily activity and streak source of truth.
const StreakManager = {
  emptyProgress() {
    return {
      moodLogged: false,
      aiChatUsed: false,
      meditationCompleted: false,
      allCompleted: false,
      percentComplete: 0,
      completedCount: 0,
      totalTasks: 3
    };
  },

  normalizeProgress(data = {}) {
    const mood = !!data.moodLogged;
    const ai = !!data.aiChatUsed;
    const meditation = !!data.meditationCompleted;
    const completedCount = [mood, ai, meditation].filter(Boolean).length;
    return {
      moodLogged: mood,
      aiChatUsed: ai,
      meditationCompleted: meditation,
      allCompleted: mood && ai && meditation,
      percentComplete: Math.round((completedCount / 3) * 100),
      completedCount,
      totalTasks: 3
    };
  },

  normalizeStreak(data = {}) {
    const lastDate = Utils.toDate(data.lastStreakDate);
    return {
      currentStreak: Math.max(0, Number(data.currentStreak || 0)),
      longestStreak: Math.max(0, Number(data.longestStreak || 0)),
      lastStreakDate: lastDate,
      lastStreakDateKey: data.lastStreakDateKey || (lastDate ? Utils.getDateKey(lastDate) : null)
    };
  },

  async checkAndUpdateStreak(userId, db) {
    if (!userId || !db) return { ...this.emptyProgress(), ...this.normalizeStreak() };

    const todayKey = Utils.getTodayKey();
    const yesterdayKey = Utils.getDateKey(Utils.addDays(new Date(), -1));
    const activityRef = db.collection(APP_CONFIG.collections.dailyActivities).doc(`${userId}_${todayKey}`);
    const streakRef = db.collection(APP_CONFIG.collections.streaks).doc(userId);

    try {
      return await db.runTransaction(async transaction => {
        const [activityDoc, streakDoc] = await Promise.all([
          transaction.get(activityRef),
          transaction.get(streakRef)
        ]);

        const progress = this.normalizeProgress(activityDoc.exists ? activityDoc.data() : {});
        const streak = this.normalizeStreak(streakDoc.exists ? streakDoc.data() : {});
        let { currentStreak, longestStreak, lastStreakDateKey } = streak;

        transaction.set(activityRef, {
          userId,
          uid: userId,
          date: todayKey,
          ...progress,
          updatedAt: firebase.firestore.FieldValue.serverTimestamp()
        }, { merge: true });

        if (progress.allCompleted && lastStreakDateKey !== todayKey) {
          currentStreak = lastStreakDateKey === yesterdayKey ? currentStreak + 1 : 1;
          longestStreak = Math.max(longestStreak, currentStreak);
          lastStreakDateKey = todayKey;

          transaction.set(streakRef, {
            userId,
            uid: userId,
            currentStreak,
            longestStreak,
            lastStreakDateKey,
            lastStreakDate: firebase.firestore.FieldValue.serverTimestamp(),
            updatedAt: firebase.firestore.FieldValue.serverTimestamp()
          }, { merge: true });
        } else if (!streakDoc.exists) {
          transaction.set(streakRef, {
            userId,
            uid: userId,
            currentStreak,
            longestStreak,
            lastStreakDateKey: lastStreakDateKey || null,
            createdAt: firebase.firestore.FieldValue.serverTimestamp(),
            updatedAt: firebase.firestore.FieldValue.serverTimestamp()
          }, { merge: true });
        }

        return {
          ...progress,
          currentStreak,
          longestStreak,
          lastStreakDate: lastStreakDateKey ? (streak.lastStreakDate || new Date(`${lastStreakDateKey}T12:00:00`)) : null,
          lastStreakDateKey
        };
      });
    } catch (error) {
      return { ...this.emptyProgress(), ...this.normalizeStreak() };
    }
  },

  async updateTaskCompletion(userId, db, taskType, completed = true) {
    if (!userId || !db || !taskType) return null;

    const todayKey = Utils.getTodayKey();
    const activityRef = db.collection(APP_CONFIG.collections.dailyActivities).doc(`${userId}_${todayKey}`);
    const fieldByTask = {
      mood: 'moodLogged',
      ai: 'aiChatUsed',
      meditation: 'meditationCompleted'
    };
    const field = fieldByTask[taskType];
    if (!field) return null;

    try {
      await db.runTransaction(async transaction => {
        const activityDoc = await transaction.get(activityRef);
        const next = activityDoc.exists ? activityDoc.data() : {};
        next[field] = !!completed;
        const progress = this.normalizeProgress(next);

        transaction.set(activityRef, {
          userId,
          uid: userId,
          date: todayKey,
          ...progress,
          createdAt: activityDoc.exists ? (next.createdAt || firebase.firestore.FieldValue.serverTimestamp()) : firebase.firestore.FieldValue.serverTimestamp(),
          updatedAt: firebase.firestore.FieldValue.serverTimestamp()
        }, { merge: true });
      });

      return await this.checkAndUpdateStreak(userId, db);
    } catch (error) {
      return null;
    }
  },

  async syncTodayFromSources(userId, db, sources = {}) {
    if (!userId || !db) return this.emptyProgress();

    const todayKey = Utils.getTodayKey();
    const progress = this.normalizeProgress({
      moodLogged: !!sources.moodLogged,
      aiChatUsed: !!sources.aiChatUsed,
      meditationCompleted: !!sources.meditationCompleted
    });

    try {
      await db.collection(APP_CONFIG.collections.dailyActivities).doc(`${userId}_${todayKey}`).set({
        userId,
        uid: userId,
        date: todayKey,
        ...progress,
        updatedAt: firebase.firestore.FieldValue.serverTimestamp()
      }, { merge: true });

      await this.checkAndUpdateStreak(userId, db);
    } catch (error) {
      return progress;
    }

    return progress;
  },

  async getTodayProgress(userId, db) {
    if (!userId || !db) return this.emptyProgress();

    try {
      const doc = await db.collection(APP_CONFIG.collections.dailyActivities).doc(`${userId}_${Utils.getTodayKey()}`).get();
      return doc.exists ? this.normalizeProgress(doc.data()) : this.emptyProgress();
    } catch (error) {
      return this.emptyProgress();
    }
  },

  async getUserStreak(userId, db) {
    if (!userId || !db) return this.normalizeStreak();
    try {
      const doc = await db.collection(APP_CONFIG.collections.streaks).doc(userId).get();
      return doc.exists ? this.normalizeStreak(doc.data()) : this.normalizeStreak();
    } catch (e) {
      return this.normalizeStreak();
    }
  },

  async isTaskCompletedToday(userId, db, taskType) {
    const p = await this.getTodayProgress(userId, db);
    if (taskType === 'mood') return p.moodLogged;
    if (taskType === 'ai') return p.aiChatUsed;
    if (taskType === 'meditation') return p.meditationCompleted;
    return false;
  }
};
