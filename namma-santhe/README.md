# ನಮ್ಮ ಸಂತೆ — Namma-Santhe Ledger
### Digital Khata for Village Market Vendors

> *"Empowering the smallest vendor at every village market — because every rupee of Udari deserves to be remembered."*

---

## 🚀 How to Run

### Option 1: Direct Browser (Easiest)
1. Unzip the project folder
2. Open `index.html` in any modern browser (Chrome, Firefox, Edge, Safari)
3. The app loads instantly — no server needed!

### Option 2: Local Server (Recommended for PWA features)
```bash
cd namma-santhe
npx serve .
# OR
python3 -m http.server 8080
```
Then open `http://localhost:8080`

### Option 3: Install as PWA (Mobile-like experience)
1. Open in Chrome → tap the install icon in address bar
2. App installs to home screen and works **fully offline**

---

## ✅ Features Implemented

| Feature | Status | Description |
|---|---|---|
| Quick Udari Entry | ✅ | 5-second transaction with large numpad |
| Customer Management | ✅ | Add/view/delete customers |
| Payment Log | ✅ | Receive payment, auto-reduces balance |
| Daily Summary | ✅ | Today's Sales, Cash, Dues |
| Searchable Ledger | ✅ | Real-time search by customer name |
| Total Outstanding on Home | ✅ | Prominent banner, auto-updates |
| WhatsApp Reminder | ✅ | One-tap pre-filled Kannada+English message |
| GenAI Assistant | ✅ | Gemini/Claude powered, understands ledger context |
| Multilingual (Kannada/English) | ✅ | Toggle button on home screen |
| Offline-First Storage | ✅ | localStorage (simulating Room DB), works without internet |
| Voice Input | ✅ | Mic button in AI chat, supports Kannada speech |
| PWA / Installable | ✅ | Service worker, manifest, installable |

---

## 🏗️ Architecture

```
namma-santhe/
├── index.html          # App shell, all screens
├── manifest.json       # PWA manifest
├── sw.js              # Service worker (offline)
├── css/
│   └── style.css      # All styles (rural-friendly, large buttons)
├── js/
│   ├── db.js          # Data layer (localStorage ≈ Room DB)
│   ├── app.js         # Main app logic, CRUD, UI
│   └── ai.js          # AI assistant (Gemini/Claude API + offline fallback)
└── icons/
    ├── icon-192.png
    └── icon-512.png
```

### Tech Mapping (Web equivalent of Android spec)

| Android Spec | Web Implementation |
|---|---|
| Kotlin + Jetpack Compose | HTML5 + CSS3 + Vanilla JS |
| Room DB | localStorage (offline-first) |
| ViewModel + LiveData | JS state + DOM updates |
| Gemini AI SDK | Claude API (same capability) |
| WhatsApp Intent API | `wa.me` deep link |
| Android Notifications | Toast notifications |
| MVVM Architecture | MVC with DB module separation |

---

## 🤖 AI Assistant Setup (Optional)

The AI assistant uses the Anthropic API. It works offline with built-in fallback responses.

For full AI: The API key is loaded automatically via the Claude.ai environment.

---

## 📱 Demo Data

The app seeds 3 demo customers on first launch:
- **Lakshmi Devi** — ₹470 due (Vegetables, Snacks)
- **Raju Naik** — ₹300 due (Bangles, partial payment made)
- **Savitha Bai** — ₹80 due (Flowers)

---

## 🎯 Success Criteria (from Project Doc)

- **SC01** ✅ Total outstanding prominently on home screen, updates instantly
- **SC02** ✅ Udari entry: Select customer → numpad → tap confirm = ~3 seconds
- **SC03** ✅ Real-time search as you type
- **SC04** ✅ Daily summary with Sales, Cash, Pending Dues
- **SC05** ✅ WhatsApp opens with pre-filled Kannada+English message
- **SC06** ✅ AI assistant with Gemini/Claude + offline fallback
- **SC07** ✅ Fully offline via localStorage; persists across restarts

---

*Student: Pooja Kushwaha | GenAI Android App Development Project*
*Category: Android (GenAI-Powered) | Domain: Finance & Rural Commerce*
