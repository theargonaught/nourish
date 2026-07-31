# Nutrient — Getting Started

## Overview

Nutrient is a personal nutrition tracking PWA built with React, Vite, Firebase, and Anthropic Claude API for AI-powered nutrition label scanning.

**⚠️ Important:** This app stores all your personal health data. It's designed for a single user only.

---

## Prerequisites

- Node.js 16+ (check with `node --version`)
- npm 8+ (check with `npm --version`)
- A Firebase project set up (see `/FIREBASE_SETUP.md`)
- Anthropic API key (from https://console.anthropic.com)

---

## Installation & Setup

### 1. Clone/Extract the Project

```bash
cd nutrient
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Set Up Environment Variables

Copy the example file and add your credentials:

```bash
cp .env.example .env
```

Edit `.env` and fill in:

```
VITE_ANTHROPIC_API_KEY=sk-ant-...
VITE_FIREBASE_API_KEY=AIzaSy...
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project
VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123456789:web:abc123def456
```

**⚠️ IMPORTANT:** Never commit `.env` to git. It's already in `.gitignore`.

### 4. Run Development Server

```bash
npm run dev
```

The app will open at `http://localhost:5173`

---

## First Time Setup

### 1. Create Your Account

- Sign up with email and password (or use test account: test@example.com / test123456)
- This creates your Firebase user

### 2. API Cost Warning

The first time you use the **Label Scanner** feature, you'll see a warning modal explaining:
- Each label scan costs $0.01–$0.05
- You receive initial free credits
- You can set spending limits in your Anthropic console

### 3. Start Adding Ingredients

- Go to **Library** → **Add Ingredient**
- You can manually enter nutrition info OR use the AI label scanner
- The scanner will read a nutrition label photo and pre-fill the form

---

## Project Structure

```
nutrient/
├── src/
│   ├── components/
│   │   ├── ApiWarningModal.tsx      ← API cost warning (shown once)
│   │   ├── AuthScreen.tsx           ← Login/signup
│   │   ├── NavBar.tsx               ← Navigation
│   │   └── Screens.tsx              ← Placeholder screens
│   ├── config/
│   │   └── firebase.ts              ← Firebase initialization
│   ├── stores/
│   │   └── appStore.ts              ← Zustand state management
│   ├── types/
│   │   └── index.ts                 ← TypeScript interfaces
│   ├── utils/
│   ├── App.tsx                      ← Main component
│   ├── main.tsx                     ← Entry point
│   └── index.css                    ← Tailwind styles
├── .env                             ← Your secrets (NOT in git)
├── .env.example                     ← Template
├── package.json
├── vite.config.ts
├── tailwind.config.js
├── tsconfig.json
└── README.md
```

---

## Building for Deployment

### Build to Production

```bash
npm run build
```

This creates a `dist/` folder ready for deployment.

### Deploy to Firebase Hosting

```bash
npm install -g firebase-tools
firebase login
firebase deploy
```

---

## Features (Current)

✅ **Authentication** — Email/password login with Firebase Auth  
✅ **API Cost Warning** — One-time modal before first label scan  
✅ **Navigation** — 7 main screens (placeholders ready for build-out)  
✅ **State Management** — Zustand store with persistent preferences  

🚧 **Coming Next** — Core features like ingredient library, meal templates, logging, dashboard, etc.

---

## Data Flow

All data lives **exclusively** in your Firebase project:

- **Firestore** → Ingredients, meals, logs, trackers
- **Firebase Storage** → Nutrition label photos
- **Firebase Auth** → User login
- **Anthropic API** → Label scanning (no data stored there)

---

## Troubleshooting

### "Firebase configuration missing"

Make sure `.env` file exists and has all Firebase variables from `.env.example`.

### "API key not found"

Check that `VITE_ANTHROPIC_API_KEY` is in your `.env` file.

### "Can't sign in"

Verify you've enabled **Email/Password** authentication in Firebase Console → Authentication.

### "Port 5173 already in use"

Vite will try the next available port. Or kill the process: `lsof -ti:5173 | xargs kill -9`

---

## FAQ

**Q: Is my data safe?**  
A: Yes. Your data only leaves your browser to go to your Firebase project and Anthropic (for label scanning only). No third-party nutrition databases are used.

**Q: What if I don't have an Anthropic API key?**  
A: The app works fine without it — just use manual ingredient entry. The label scanner is optional.

**Q: Can I use this app on my phone?**  
A: Yes! It's a PWA (Progressive Web App). Open it in mobile Chrome, tap the menu, and select "Install app".

**Q: How do I export my data?**  
A: The **Data** screen has CSV/TSV export options. Coming soon!

**Q: Can I share this with family/friends?**  
A: Not yet — it's designed for single-user health tracking. For multi-user, we'd need a different auth approach.

---

## Next Steps

Once the scaffold is running:

1. **Test authentication** — Sign up, sign in, sign out
2. **Check the API warning modal** — It should appear on first load
3. **Review the code structure** — Each placeholder screen is ready for implementation
4. **Start building features** — Follow the spec in `../NUTRIENT_SPEC.md`

---

## Support

For issues or questions, refer to:

- **Spec**: `../NUTRIENT_SPEC.md`
- **Firebase Setup**: `../FIREBASE_SETUP.md`
- **Vite Docs**: https://vitejs.dev
- **Firebase Docs**: https://firebase.google.com/docs
- **React Docs**: https://react.dev

---

**Happy building! 🥗**
