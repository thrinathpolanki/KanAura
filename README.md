# 🌿 KanAura — Peaceful Emotional Energy

> A premium AI-powered emotional wellness web application

---

## 📁 Project Structure

```
KanAura/
├── index.html           # Landing page
├── login.html           # Firebase login (email + Google)
├── signup.html          # Firebase registration
├── dashboard.html       # Main wellness dashboard
├── aibot.html           # AI Emotional Companion (Gemini)
├── moodtracker.html     # Mood logging & calendar
├── meditation.html      # Breathing exercises & timer
├── analytics.html       # Charts & emotional analytics
├── profile.html         # User profile & settings
├── firebase-config.js   # Firebase credentials (configure this)
├── config.js            # App config & utilities
├── README.md            # This file
└── apps-script/
    └── Code.gs          # Google Apps Script backend
```

---

## 🚀 Quick Setup Guide

### Step 1 — Firebase Setup

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click **"Add project"** → name it `KanAura`
3. Enable **Google Analytics** (optional)
4. Click **"Add web app"** (</> icon)
5. Copy the `firebaseConfig` object
6. Open `firebase-config.js` and replace the placeholder values

```js
const firebaseConfig = {
  apiKey: "YOUR_ACTUAL_API_KEY",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123:web:abc123"
};
```

### Step 2 — Firebase Authentication

In Firebase Console:
- **Authentication** → **Sign-in method**
- Enable: **Email/Password** ✅
- Enable: **Google** ✅

### Step 3 — Firestore Database

- **Firestore Database** → **Create database**
- Start in **test mode** (update rules before production)
- Region: your nearest location

#### Security Rules (paste in Firestore Rules tab):

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    match /moods/{docId} {
      allow read, write: if request.auth != null && request.auth.uid == resource.data.uid;
      allow create: if request.auth != null && request.auth.uid == request.resource.data.uid;
    }
    match /conversations/{docId} {
      allow read, write: if request.auth != null && request.auth.uid == resource.data.uid;
      allow create: if request.auth != null && request.auth.uid == request.resource.data.uid;
    }
    match /meditation_sessions/{docId} {
      allow read, write: if request.auth != null && request.auth.uid == resource.data.uid;
      allow create: if request.auth != null && request.auth.uid == request.resource.data.uid;
    }
  }
}
```

### Step 4 — Google Apps Script (Gemini Backend)

1. Go to [script.google.com](https://script.google.com)
2. Click **"New project"**
3. Delete default code and paste contents of `apps-script/Code.gs`
4. **Project Settings** (gear icon) → **Script Properties**
5. Add property: `GEMINI_API_KEY` = `your_gemini_api_key`
   - Get API key from [Google AI Studio](https://aistudio.google.com/)
6. Click **Deploy** → **New Deployment**
   - Type: **Web App**
   - Execute as: **Me**
   - Who has access: **Anyone**
7. Click **Deploy** → Copy the **Web App URL**
8. Open `config.js`, paste URL into `APPS_SCRIPT_URL`:

```js
const APPS_SCRIPT_URL = "https://script.google.com/macros/s/YOUR_ID/exec";
```

### Step 5 — Run Locally

Simply open `index.html` in a browser, or use a local server:

```bash
# Python
python -m http.server 8080

# Node.js
npx serve .

# VS Code: Use "Live Server" extension
```

### Step 6 — Deploy to Production

#### Option A — Firebase Hosting (Recommended)
```bash
npm install -g firebase-tools
firebase login
firebase init hosting
firebase deploy
```

#### Option B — Netlify
- Drag the KanAura folder to [app.netlify.com](https://app.netlify.com)

#### Option C — Vercel
```bash
npx vercel
```

---

## 🗄️ Firestore Database Structure

```
users/
  {userId}/
    uid: string
    displayName: string
    email: string
    photoURL: string | null
    createdAt: timestamp
    wellnessGoal: string
    emotionalScore: number (0-100)
    totalSessions: number
    currentStreak: number
    lastActive: timestamp

moods/
  {docId}/
    uid: string
    emoji: string
    mood: string
    value: number (1-10)
    intensity: number (1-10)
    emotions: string[]
    journal: string
    triggers: string[]
    timestamp: timestamp

conversations/
  {docId}/
    uid: string
    messages: [
      { role: "user"|"assistant", content: string, timestamp: timestamp }
    ]
    session: string
    timestamp: timestamp

meditation_sessions/
  {docId}/
    uid: string
    duration: number (seconds)
    technique: string
    moodBefore: number
    moodAfter: number
    timestamp: timestamp
```

---

## 🔐 Authentication Flow

```
User visits protected page
        ↓
firebase.auth().onAuthStateChanged()
        ↓
   No user? ──────→ Redirect to login.html
        ↓
   User exists
        ↓
Load user data from Firestore
        ↓
Render page with user data
```

---

## 🤖 AI Architecture

```
Frontend (aibot.html)
        ↓  POST { message, emotion, history }
Google Apps Script (Code.gs)
        ↓  Gemini API call with emotional context
Gemini 1.5 Flash
        ↓  AI response
Apps Script processes & enriches response
        ↓  { reply, emotion, suggestions }
Frontend displays response + updates emotion panel
```

---

## 🎨 Design System

| Variable | Value | Purpose |
|----------|-------|---------|
| `--primary` | `#8B5CF6` | Lavender — brand color |
| `--secondary` | `#38BDF8` | Sky blue — accents |
| `--accent` | `#F472B6` | Soft pink — highlights |
| `--mint` | `#34D399` | Mint green — success |
| `--navy` | `#0F172A` | Deep navy — dark bg |
| `--bg-dark` | `#060B1A` | Page background |
| Glass | `rgba(255,255,255,0.06)` | Card backgrounds |

---

## 🔒 Security Best Practices

1. **Gemini API Key**: Stored ONLY in Google Apps Script Properties Service — never in frontend code
2. **Firebase Rules**: Firestore rules enforce user-level data isolation
3. **Input Sanitization**: All user input sanitized before DOM insertion via `Utils.sanitize()`
4. **Auth Guards**: All protected pages check auth state before rendering
5. **HTTPS**: Always deploy to HTTPS-enabled hosting
6. **Content Security Policy**: Add CSP headers in production hosting config

---

## 📱 Pages Overview

| Page | Description | Auth Required |
|------|-------------|---------------|
| `index.html` | Landing page with hero, features, testimonials | No |
| `login.html` | Email + Google signin | No |
| `signup.html` | Registration with wellness goal | No |
| `dashboard.html` | Main wellness hub | Yes |
| `aibot.html` | AI chat with Aura | Yes |
| `moodtracker.html` | Log and track emotions | Yes |
| `meditation.html` | Breathing exercises + timer | Yes |
| `analytics.html` | Charts and emotional insights | Yes |
| `profile.html` | Settings and account management | Yes |

---

## 🚀 Future Improvements

- [ ] Push notifications for daily mood reminders
- [ ] Offline support with Service Workers
- [ ] Native mobile app (React Native or Capacitor)
- [ ] Community features and peer support
- [ ] Therapist connect integration
- [ ] Wearable device data integration (heart rate, sleep)
- [ ] Journaling prompts powered by AI
- [ ] Group meditation sessions
- [ ] Gamification and achievement system expansion
- [ ] Multi-language support

---

## 🆘 Troubleshooting

**Firebase auth not working?**
- Check your `firebaseConfig` values in `firebase-config.js`
- Ensure your domain is in Firebase Auth authorized domains

**AI not responding?**
- Verify `APPS_SCRIPT_URL` in `config.js`
- Check Apps Script deployment is set to "Anyone"
- Verify `GEMINI_API_KEY` in Script Properties
- Open browser console for error details

**Charts not showing?**
- Ensure Chart.js CDN is loading (check internet connection)
- Check browser console for JS errors

---

*Built with ❤️ for emotional wellness and mental health awareness*
