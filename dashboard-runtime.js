(function () {
  "use strict";

  if (!firebase.apps.length) {
    firebase.initializeApp(firebaseConfig);
  }

  const db = firebase.firestore();
  const auth = firebase.auth();

  try {
    db.enablePersistence({ synchronizeTabs: true }).catch(function () {});
  } catch (e) {}

  const state = {
    user: null,
    moods: [],
    meditations: [],
    chats: [],
    progress: StreakManager.emptyProgress(),
    streak: StreakManager.normalizeStreak(),
    unsubs: [],
    renderTimer: null,
    syncTimer: null,
    sourceReady: { moods: false, meditations: false, chats: false },
    lastSyncSignature: "",
    authUid: null,
    toastKeys: new Set()
  };

  const MOOD_META = {
    amazing: { emoji: ":-D", score: 10 },
    excited: { emoji: ":D", score: 9 },
    happy: { emoji: ":)", score: 8 },
    motivated: { emoji: "^", score: 8 },
    calm: { emoji: ":|", score: 7 },
    okay: { emoji: ":)", score: 6 },
    neutral: { emoji: ":|", score: 5 },
    anxious: { emoji: "!", score: 3 },
    lonely: { emoji: ".", score: 3 },
    sad: { emoji: ":(", score: 3 },
    "very sad": { emoji: ":'(", score: 2 },
    angry: { emoji: "!!", score: 2 },
    stressed: { emoji: "!!", score: 3 }
  };

  ThemeManager.init();
  showAffirmation();
  restoreGoal();
  initParticles();
  wireStaticEvents();
  wireNetworkEvents();

  auth.onAuthStateChanged(function (user) {
    if (!user) {
      cleanupRealtimeListeners();
      window.location.href = "login.html";
      return;
    }

    if (state.authUid === user.uid) return;
    state.authUid = user.uid;
    state.user = user;
    setupUserChrome(user);
    loadLocalMoodFallback();
    renderAll();
    setupRealtimeListeners(user);
  });

  function byId(id) {
    return document.getElementById(id);
  }

  function setText(id, value) {
    const el = byId(id);
    if (el) el.textContent = value == null ? "" : String(value);
  }

  function escapeHtml(value) {
    return Utils.sanitize(value == null ? "" : String(value));
  }

  function dateOf(value) {
    return Utils.toDate(value);
  }

  function entryDate(entry) {
    return dateOf(entry && (entry.timestamp || entry.startedAt || entry.updatedAt || entry.localTime || entry.createdAt));
  }

  function scoreOf(entry, fallback) {
    return Utils.clampNumber(entry && (entry.value ?? entry.score ?? entry.moodScore ?? entry.moodValue), 1, 10, fallback == null ? 5 : fallback);
  }

  function moodName(entry) {
    return String((entry && (entry.mood || entry.emotion || entry.primary)) || "neutral").trim() || "neutral";
  }

  function normalizedMood(entry) {
    const raw = moodName(entry).toLowerCase();
    if (raw === "very sad") return raw;
    return raw.replace(/[^a-z]/g, "") || "neutral";
  }

  function moodEmoji(entry) {
    if (entry && entry.emoji) return entry.emoji;
    const meta = MOOD_META[normalizedMood(entry)] || MOOD_META.neutral;
    return meta.emoji;
  }

  function sortByLatest(items) {
    return items.slice().sort(function (a, b) {
      return (entryDate(b)?.getTime() || 0) - (entryDate(a)?.getTime() || 0);
    });
  }

  function isToday(item) {
    const date = entryDate(item);
    return !!date && Utils.getDateKey(date) === Utils.getTodayKey();
  }

  function setupUserChrome(user) {
    const name = user.displayName || (user.email ? user.email.split("@")[0] : "Friend");
    const initial = (name || "U").charAt(0).toUpperCase();
    setText("user-avatar", initial);
    setText("sidebar-avatar", initial);
    setText("sidebar-user-name", name);
    setText("sidebar-user-email", user.email || "");
    updateGreetingName(name);
  }

  function setupRealtimeListeners(user) {
    cleanupRealtimeListeners();
    state.sourceReady = { moods: false, meditations: false, chats: false };

    state.unsubs.push(
      db.collection(APP_CONFIG.collections.moods)
        .where("uid", "==", user.uid)
        .limit(150)
        .onSnapshot({ includeMetadataChanges: true }, function (snapshot) {
          state.sourceReady.moods = true;
          state.moods = sortByLatest(snapshot.docs.map(function (doc) {
            return { id: doc.id, ...doc.data() };
          }));
          cacheMoods();
          scheduleSourceSync();
          scheduleRender();
        }, function () {
          state.sourceReady.moods = true;
          loadLocalMoodFallback();
          showOnce("moods-error", "Mood data is temporarily offline. Showing saved data.");
          scheduleRender();
        })
    );

    state.unsubs.push(
      db.collection(APP_CONFIG.collections.meditationSessions || "meditation_sessions")
        .where("uid", "==", user.uid)
        .limit(150)
        .onSnapshot({ includeMetadataChanges: true }, function (snapshot) {
          state.sourceReady.meditations = true;
          state.meditations = sortByLatest(snapshot.docs.map(function (doc) {
            return { id: doc.id, ...doc.data() };
          }));
          scheduleSourceSync();
          scheduleRender();
        }, function () {
          state.sourceReady.meditations = true;
          showOnce("meditations-error", "Meditation data is temporarily offline.");
          scheduleRender();
        })
    );

    state.unsubs.push(
      db.collection(APP_CONFIG.collections.conversations)
        .where("userId", "==", user.uid)
        .limit(150)
        .onSnapshot({ includeMetadataChanges: true }, function (snapshot) {
          state.sourceReady.chats = true;
          state.chats = sortByLatest(snapshot.docs.map(function (doc) {
            return { id: doc.id, ...doc.data() };
          })).filter(function (chat) {
            return Number(chat.msgCount || 0) > 0 || (Array.isArray(chat.messages) && chat.messages.length > 0);
          });
          scheduleSourceSync();
          scheduleRender();
        }, function () {
          state.sourceReady.chats = true;
          showOnce("chats-error", "AI chat data is temporarily offline.");
          scheduleRender();
        })
    );

    state.unsubs.push(
      db.collection(APP_CONFIG.collections.streaks).doc(user.uid)
        .onSnapshot(function (doc) {
          state.streak = doc.exists ? StreakManager.normalizeStreak(doc.data()) : StreakManager.normalizeStreak();
          updateStreakDisplay();
        }, function () {
          showOnce("streak-error", "Streak data is temporarily offline.");
        })
    );

    state.unsubs.push(
      db.collection(APP_CONFIG.collections.dailyActivities).doc(`${user.uid}_${Utils.getTodayKey()}`)
        .onSnapshot(function (doc) {
          state.progress = doc.exists ? StreakManager.normalizeProgress(doc.data()) : StreakManager.emptyProgress();
          updateDailyProgressDisplay();
        }, function () {
          showOnce("progress-error", "Daily progress is temporarily offline.");
        })
    );
  }

  function cleanupRealtimeListeners() {
    state.unsubs.forEach(function (unsub) {
      try { unsub(); } catch (e) {}
    });
    state.unsubs = [];
    if (state.renderTimer) clearTimeout(state.renderTimer);
    if (state.syncTimer) clearTimeout(state.syncTimer);
  }

  function scheduleRender() {
    if (state.renderTimer) clearTimeout(state.renderTimer);
    state.renderTimer = setTimeout(renderAll, 80);
  }

  function scheduleSourceSync() {
    if (!state.user) return;
    if (!state.sourceReady.moods || !state.sourceReady.meditations || !state.sourceReady.chats) return;

    if (state.syncTimer) clearTimeout(state.syncTimer);
    state.syncTimer = setTimeout(async function () {
      const sourceProgress = {
        moodLogged: state.moods.some(isToday),
        meditationCompleted: state.meditations.some(isToday),
        aiChatUsed: state.chats.some(isToday)
      };
      const signature = JSON.stringify(sourceProgress);
      if (signature === state.lastSyncSignature) return;
      state.lastSyncSignature = signature;
      state.progress = StreakManager.normalizeProgress(sourceProgress);
      updateDailyProgressDisplay();
      const nextProgress = await StreakManager.syncTodayFromSources(state.user.uid, db, sourceProgress);
      state.progress = nextProgress;
      updateDailyProgressDisplay();
    }, 250);
  }

  function cacheMoods() {
    try {
      localStorage.setItem("kanaura_moods", JSON.stringify(state.moods.slice(0, 100)));
    } catch (e) {}
  }

  function loadLocalMoodFallback() {
    if (state.moods.length) return;
    try {
      const stored = JSON.parse(localStorage.getItem("kanaura_moods") || "[]");
      state.moods = sortByLatest(Array.isArray(stored) ? stored : []);
    } catch (e) {
      state.moods = [];
    }
  }

  function renderAll() {
    updateStatsAndEnergy();
    updateTodayMood();
    renderRecentEmotions();
    renderLast7DaysMood();
    renderStressIndicator();
    renderSmartSuggestions();
    updateDailyProgressDisplay();
    updateStreakDisplay();
  }

  function updateStatsAndEnergy() {
    const recent = state.moods.slice(0, 10);
    const scores = recent.map(function (mood) { return scoreOf(mood, null); }).filter(Number.isFinite);
    const average = scores.length ? scores.reduce(function (sum, value) { return sum + value; }, 0) / scores.length : 5;
    const energy = Math.round((average / 10) * 100);
    const ring = byId("energy-ring");
    if (ring) ring.style.strokeDashoffset = String(175.93 - (energy / 100) * 175.93);
    setText("energy-score", energy);
  }

  function updateStreakDisplay() {
    const streak = state.streak || StreakManager.normalizeStreak();
    setText("streak-value", streak.currentStreak);
    setText("longest-streak-value", streak.longestStreak);
    const activeToday = streak.lastStreakDateKey === Utils.getTodayKey();
    setText("streak-sub", activeToday ? `${streak.currentStreak} days, active today` : "days in a row");
    setText("longest-streak-sub", "record");
  }

  function updateTodayMood() {
    const entry = state.moods.find(isToday);
    if (!entry) {
      setText("mood-emoji", "-");
      setText("mood-label", "No mood yet");
      setText("mood-time", "Log your first mood");
      return;
    }
    setText("mood-emoji", moodEmoji(entry));
    setText("mood-label", moodName(entry));
    setText("mood-time", timeAgo(entryDate(entry)));
  }

  function renderRecentEmotions() {
    const container = byId("emotion-list");
    if (!container) return;
    const entries = state.moods.slice(0, 5);
    if (!entries.length) {
      container.innerHTML = '<div style="text-align:center;padding:24px;color:var(--text-secondary)">No moods logged yet</div>';
      return;
    }

    container.innerHTML = entries.map(function (entry) {
      const date = entryDate(entry);
      const score = scoreOf(entry, 5);
      return `
        <div class="emotion-entry">
          <div class="emotion-emoji">${escapeHtml(moodEmoji(entry))}</div>
          <div class="emotion-info">
            <div class="emotion-label">${escapeHtml(moodName(entry))}</div>
            <div class="emotion-time">${escapeHtml(date ? timeAgo(date) : "Recently")}</div>
          </div>
          <div class="emotion-score">${score}/10</div>
        </div>`;
    }).join("");
  }

  function getDayBuckets(daysBack) {
    const today = new Date();
    const buckets = [];
    for (let i = daysBack - 1; i >= 0; i--) {
      const date = Utils.addDays(today, -i);
      const key = Utils.getDateKey(date);
      const entries = state.moods.filter(function (entry) {
        const d = entryDate(entry);
        return d && Utils.getDateKey(d) === key;
      });
      buckets.push({ date, key, entry: sortByLatest(entries)[0] || null });
    }
    return buckets;
  }

  function renderLast7DaysMood() {
    const container = byId("week-grid");
    const trend = byId("week-trend");
    if (!container || !trend) return;

    const buckets = getDayBuckets(7);
    const values = buckets.map(function (bucket) {
      return bucket.entry ? scoreOf(bucket.entry, null) : null;
    });
    const valid = values.filter(Number.isFinite);
    const avg = valid.length ? (valid.reduce(function (sum, value) { return sum + value; }, 0) / valid.length).toFixed(1) : "-";
    const trendName = calculateScoreTrend(valid);
    const trendClass = trendName === "up" ? "trend-up" : trendName === "down" ? "trend-down" : "trend-neutral";
    const trendText = trendName === "up" ? "Improving" : trendName === "down" ? "Needs care" : "Stable";

    container.innerHTML = buckets.map(function (bucket) {
      const score = bucket.entry ? scoreOf(bucket.entry, 5) : null;
      return `
        <div class="week-day-card" title="${escapeHtml(bucket.entry ? moodName(bucket.entry) : "No entry")}">
          <div class="week-day-name">${bucket.date.toLocaleDateString("en-US", { weekday: "short" })}</div>
          <div class="week-day-emoji">${escapeHtml(bucket.entry ? moodEmoji(bucket.entry) : "-")}</div>
          <div class="week-day-score">${score == null ? "-" : `${score}/10`}</div>
          <div class="week-day-date">${bucket.date.getDate()}</div>
        </div>`;
    }).join("");

    trend.innerHTML = `<span>7-day avg: <strong>${avg}${avg === "-" ? "" : "/10"}</strong></span><span class="${trendClass}">${trendText}</span>`;
  }

  function renderStressIndicator() {
    const card = byId("stress-card");
    if (!card) return;

    const buckets = getDayBuckets(7);
    const values = buckets.map(function (bucket) {
      return bucket.entry ? scoreOf(bucket.entry, null) : null;
    }).filter(Number.isFinite);

    if (!values.length) {
      updateStressUI(0, "No data", "low", "Log moods to see your stress level.");
      renderStressDayDots(buckets);
      return;
    }

    const avgMood = values.reduce(function (sum, value) { return sum + value; }, 0) / values.length;
    const variance = values.reduce(function (sum, value) { return sum + Math.pow(value - avgMood, 2); }, 0) / values.length;
    const volatilityPenalty = Math.min(18, Math.sqrt(variance) * 7);
    let stress = Math.round(((10 - avgMood) / 9) * 82 + volatilityPenalty);
    stress = Utils.clampNumber(stress, 0, 100, 0);

    const scoreTrend = calculateScoreTrend(values);
    if (scoreTrend === "down") stress = Math.min(100, stress + 8);
    if (scoreTrend === "up") stress = Math.max(0, stress - 6);

    let level = "low";
    let label = "Low Stress";
    let explanation = "Your recent mood pattern looks balanced.";
    if (stress >= 75) {
      level = "critical";
      label = "Critical Stress";
      explanation = "Recent mood scores are very low or volatile. Prioritize support and rest.";
    } else if (stress >= 55) {
      level = "high";
      label = "High Stress";
      explanation = "Your recent entries suggest elevated stress. A short pause may help.";
    } else if (stress >= 30) {
      level = "moderate";
      label = "Moderate Stress";
      explanation = "Some strain is showing in the last week. Keep tracking and add recovery time.";
    }

    if (scoreTrend === "down") explanation += " Mood is trending downward.";
    if (scoreTrend === "up") explanation += " Mood is trending upward.";

    updateStressUI(stress, label, level, explanation);
    renderStressDayDots(buckets);
  }

  function updateStressUI(percentage, label, level, explanation) {
    const card = byId("stress-card");
    const badge = byId("stress-level-badge");
    const gauge = byId("stress-gauge");
    if (card) card.className = `stress-card ${level}`;
    if (badge) {
      badge.textContent = label;
      badge.className = `stress-level-badge ${level}`;
    }
    setText("stress-percentage", `${percentage}%`);
    if (gauge) {
      gauge.style.width = `${percentage}%`;
      gauge.className = `gauge-fill ${level}`;
    }
    setText("stress-explanation", explanation);
    const tips = {
      low: "Keep your routine gentle and consistent.",
      moderate: "Try 4-7-8 breathing or a short walk today.",
      high: "Take a 5-minute break and reduce one non-essential task.",
      critical: "Reach out to someone you trust or a professional support resource."
    };
    setText("stress-tip", tips[level] || tips.moderate);
  }

  function renderStressDayDots(buckets) {
    const container = byId("stress-day-dots");
    if (!container) return;
    container.innerHTML = buckets.map(function (bucket) {
      const score = bucket.entry ? scoreOf(bucket.entry, 5) : null;
      let color = "#374151";
      if (score >= 8) color = "#34D399";
      else if (score >= 6) color = "#8B5CF6";
      else if (score >= 4) color = "#FBBF24";
      else if (score >= 2) color = "#FB923C";
      else if (score != null) color = "#EF4444";
      const day = bucket.date.toLocaleDateString("en-US", { weekday: "short" }).charAt(0);
      return `<div class="stress-day-dot" style="background:${color}" title="${bucket.key}: ${score == null ? "No entry" : `${score}/10`}">${day}</div>`;
    }).join("");
  }

  function renderSmartSuggestions() {
    const container = byId("suggestions-list");
    const badge = byId("suggestion-mood-badge");
    if (!container) return;

    const latest = state.moods[0] || null;
    const mood = latest ? normalizedMood(latest) : "neutral";
    const stressLevel = getCurrentStressLevel();
    const suggestions = buildSuggestions(mood, stressLevel).slice(0, 4);

    if (badge) {
      badge.textContent = latest ? `Based on ${moodName(latest)}` : "Based on your mood";
    }

    container.innerHTML = suggestions.map(function (text) {
      return `<div class="suggestion-pill"><span>*</span><span>${escapeHtml(text)}</span></div>`;
    }).join("");
  }

  function buildSuggestions(mood, stressLevel) {
    const stressSuggestions = {
      critical: [
        "Pause and take ten slow breaths before the next task.",
        "Message someone you trust and let them know you need support.",
        "Use the 5-4-3-2-1 grounding exercise right now."
      ],
      high: [
        "Take a 10-minute meditation break.",
        "Write down the one thing that needs attention first.",
        "Step away from screens for a few minutes."
      ],
      moderate: [
        "Add a five-minute breathing break to your day.",
        "Journal one thing that went well today.",
        "Pick one small task and finish only that."
      ],
      low: [
        "Keep the momentum with a short gratitude note.",
        "Share your calm energy with someone.",
        "Protect one quiet moment for yourself today."
      ]
    };
    const moodSuggestions = {
      sad: ["Let the feeling be present without judging it.", "Reach out to a trusted person."],
      anxious: ["Name five things you can see around you.", "Write the worry down and set a time to revisit it."],
      angry: ["Give yourself space before replying.", "Move your body for two minutes."],
      stressed: ["Break the task into the next tiny step.", "Lower one expectation for today."],
      lonely: ["Send one low-pressure check-in message.", "Do one caring thing for yourself."],
      motivated: ["Turn the energy into one clear priority.", "Celebrate a small win before moving on."],
      happy: ["Capture what helped this good mood.", "Share a kind note with someone."],
      calm: ["Deepen the calm with a longer meditation.", "Set a simple intention for tomorrow."]
    };
    return [...(stressSuggestions[stressLevel] || stressSuggestions.low), ...(moodSuggestions[mood] || moodSuggestions.calm)];
  }

  function getCurrentStressLevel() {
    const card = byId("stress-card");
    if (!card) return "low";
    if (card.classList.contains("critical")) return "critical";
    if (card.classList.contains("high")) return "high";
    if (card.classList.contains("moderate")) return "moderate";
    return "low";
  }

  function updateDailyProgressDisplay() {
    const progress = state.progress || StreakManager.emptyProgress();
    toggleDone("check-mood", progress.moodLogged);
    toggleDone("check-meditation", progress.meditationCompleted);
    toggleDone("check-chat", progress.aiChatUsed);

    const ring = byId("progress-ring");
    if (ring) ring.style.strokeDashoffset = String(201.06 - (progress.percentComplete / 100) * 201.06);
    setText("progress-pct", `${Math.round(progress.percentComplete || 0)}%`);
    setText("progress-sub", progress.percentComplete === 100 ? "All goals complete. Amazing." : `${progress.completedCount || 0}/3 tasks completed`);
  }

  function toggleDone(id, done) {
    const el = byId(id);
    if (el) el.classList.toggle("done", !!done);
  }

  function calculateScoreTrend(scores) {
    if (!scores || scores.length < 3) return "neutral";
    const first = scores.slice(0, Math.ceil(scores.length / 2));
    const second = scores.slice(Math.floor(scores.length / 2));
    const avg = function (arr) { return arr.reduce(function (sum, value) { return sum + value; }, 0) / arr.length; };
    const delta = avg(second) - avg(first);
    if (delta > 0.4) return "up";
    if (delta < -0.4) return "down";
    return "neutral";
  }

  async function attemptTaskComplete(taskType) {
    if (!state.user) {
      showToast("Please log in to track progress.", "error");
      return;
    }

    const sourceCompleted = {
      mood: state.moods.some(isToday),
      meditation: state.meditations.some(isToday),
      ai: state.chats.some(isToday)
    };

    if (!sourceCompleted[taskType]) {
      const destinations = { mood: "Mood Tracker", meditation: "Meditation", ai: "AI Companion" };
      showToast(`Complete this in ${destinations[taskType] || "KanAura"} first.`, "error");
      return;
    }

    const next = await StreakManager.updateTaskCompletion(state.user.uid, db, taskType, true);
    if (next) {
      state.progress = StreakManager.normalizeProgress(next);
      state.streak = StreakManager.normalizeStreak(next);
      updateDailyProgressDisplay();
      updateStreakDisplay();
      showToast("Daily progress updated.", "success");
    } else {
      showToast("Progress could not be saved. Please try again.", "error");
    }
  }

  function timeAgo(date) {
    if (!date) return "Recently";
    const seconds = Math.max(0, Math.floor((Date.now() - date.getTime()) / 1000));
    if (seconds < 60) return "just now";
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
    return `${Math.floor(seconds / 86400)}d ago`;
  }

  function updateGreetingName(name) {
    const now = new Date();
    const hour = now.getHours();
    const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
    const first = name ? String(name).split(" ")[0] : "Friend";
    setText("greeting-text", `${greeting}, ${first}!`);
    setText("date-text", Utils.formatDate(now));
  }

  let affirmationIndex = Math.floor(Math.random() * APP_CONFIG.affirmations.length);

  function showAffirmation() {
    const el = byId("affirmation-text");
    if (!el) return;
    el.style.opacity = "0";
    setTimeout(function () {
      el.textContent = APP_CONFIG.affirmations[affirmationIndex] || "Your feelings are valid.";
      el.style.opacity = "1";
    }, 120);
  }

  function newAffirmation() {
    affirmationIndex = (affirmationIndex + 1) % APP_CONFIG.affirmations.length;
    showAffirmation();
    showToast("New affirmation loaded.");
  }

  function saveGoal() {
    const input = byId("goal-input");
    const value = input ? input.value.trim() : "";
    if (!value) return;
    localStorage.setItem("kanaura_goal", value);
    showToast("Goal saved.", "success");
  }

  function restoreGoal() {
    const input = byId("goal-input");
    const saved = localStorage.getItem("kanaura_goal") || "";
    if (input && saved) input.value = saved;
  }

  function refreshAllData() {
    renderAll();
    scheduleSourceSync();
  }

  async function handleLogout() {
    cleanupRealtimeListeners();
    await auth.signOut();
    window.location.href = "login.html";
  }

  function showToast(message, type, key) {
    if (key && state.toastKeys.has(key)) return;
    if (key) state.toastKeys.add(key);
    const container = byId("toast-container");
    if (!container) return;
    const toast = document.createElement("div");
    toast.className = `toast ${type === "success" ? "success" : type === "error" ? "error" : "info"}`;
    toast.innerHTML = `<span>${type === "error" ? "!" : type === "success" ? "+" : "i"}</span><span>${escapeHtml(message)}</span>`;
    container.appendChild(toast);
    setTimeout(function () {
      toast.classList.add("out");
      setTimeout(function () { toast.remove(); }, 400);
    }, 3500);
  }

  function showOnce(key, message) {
    showToast(message, "info", key);
  }

  function toggleSidebar() {
    const sidebar = byId("sidebar");
    const overlay = byId("sidebar-overlay");
    if (sidebar) sidebar.classList.toggle("open");
    if (overlay) overlay.classList.toggle("active");
  }

  function closeSidebar() {
    const sidebar = byId("sidebar");
    const overlay = byId("sidebar-overlay");
    if (sidebar) sidebar.classList.remove("open");
    if (overlay) overlay.classList.remove("active");
  }

  function wireStaticEvents() {
    const goal = byId("goal-input");
    if (goal) {
      goal.addEventListener("keydown", function (event) {
        if (event.key === "Enter") saveGoal();
      });
    }
  }

  function wireNetworkEvents() {
    window.addEventListener("offline", function () {
      showToast("You are offline. KanAura will use cached data where available.", "info", "offline");
    });
    window.addEventListener("online", function () {
      showToast("Back online. Live updates will resume.", "success");
      state.toastKeys.delete("offline");
      refreshAllData();
    });
  }

  function initParticles() {
    const canvas = byId("particles-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let width = 0;
    let height = 0;
    const particles = [];
    const colors = ["#8B5CF6", "#38BDF8", "#F472B6", "#34D399"];

    function resize() {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    }

    resize();
    window.addEventListener("resize", resize);

    for (let i = 0; i < 45; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 2.2 + 0.5,
        vx: (Math.random() - 0.5) * 0.25,
        vy: (Math.random() - 0.5) * 0.25,
        color: colors[i % colors.length],
        alpha: Math.random() * 0.35 + 0.12
      });
    }

    function animate() {
      ctx.clearRect(0, 0, width, height);
      particles.forEach(function (p) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.alpha;
        ctx.fill();
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0) p.x = width;
        if (p.x > width) p.x = 0;
        if (p.y < 0) p.y = height;
        if (p.y > height) p.y = 0;
      });
      ctx.globalAlpha = 1;
      requestAnimationFrame(animate);
    }

    animate();
  }

  window.attemptTaskComplete = attemptTaskComplete;
  window.newAffirmation = newAffirmation;
  window.saveGoal = saveGoal;
  window.refreshAllData = refreshAllData;
  window.handleLogout = handleLogout;
  window.toggleSidebar = toggleSidebar;
  window.closeSidebar = closeSidebar;
})();
