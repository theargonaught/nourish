# 🥗 Nutrient

**Personal Nutrition & Weight Tracking PWA**

Nutrient is a private health data tool designed to generate timestamped logs for sharing with a physician. It's built for a single user with a history of chronic malnutrition and irregular eating patterns—frictionless to use daily.

- **No ads, no tracking, no third-party integrations**
- **All data lives in your own Firebase project**
- **AI-powered nutrition label scanning** (optional, with upfront cost warning)
- **Works offline** (read-only access to cached meals)
- **PWA** — install as an app on your phone

---

## 📋 Quick Links

- **[Getting Started](./GETTING_STARTED.md)** — Setup, installation, first run
- **[App Specification](../NUTRIENT_SPEC.md)** — Full feature spec and data model
- **[Firebase Setup](../FIREBASE_SETUP.md)** — How to create a Firebase project

---

## 🎯 What Nutrient Does

### Core Features (V1)

1. **Meal Cards** — Quick-log your usual meals
   - Pre-built meal templates
   - Adjust quantities on the fly
   - Timestamp each entry

2. **Ingredient Library** — Manage your food database
   - Add ingredients manually or by scanning labels
   - AI label scanner reads nutrition info from photos
   - Edit and delete anytime

3. **AI Label Scanner** (Optional, costs money)
   - Photograph a nutrition label
   - Claude AI reads the label
   - ⚠️ Each scan costs ~$0.01–$0.05

4. **Dashboard** — Track your progress
   - Configurable metric cards
   - Today's log timeline
   - Goal tracking

5. **Weight Logging** — Record weight in lbs or kg

6. **Data Export/Import** — CSV/TSV export and import

7. **Offline Support** — Works without internet

---

## 🛠️ Tech Stack

- **React 18** + **Vite** (frontend)
- **Tailwind CSS** (styling)
- **Zustand** (state management)
- **Firebase** (Firestore, Auth, Storage, Hosting)
- **Anthropic Claude API** (label scanning)

---

## 🚀 Getting Started

```bash
# 1. Install dependencies
npm install

# 2. Copy environment template
cp .env.example .env

# 3. Add your Firebase config and Anthropic API key to .env
# See FIREBASE_SETUP.md

# 4. Run dev server
npm run dev

# 5. Open http://localhost:5173
```

**Full setup guide:** [GETTING_STARTED.md](./GETTING_STARTED.md)

---

## 🔐 Privacy & Security

- Single-user only — No multi-user accounts
- All data in your Firebase project — Not ours
- No third-party nutrition databases
- Works offline — Cached data when no internet
- No telemetry or ads

---

## ⚠️ API Costs

The **optional** label scanner uses Claude API:

- **First scans:** Free ($10 starter credits)
- **After credits:** ~$0.01–$0.05 per label scan
- **Control:** Set spending limits in Anthropic console
- **Alternative:** Use manual ingredient entry (100% free)

**Cost warning modal:** Appears once before first scan

---

## 📚 Documentation

- [Getting Started](./GETTING_STARTED.md) — Setup & first run
- [../NUTRIENT_SPEC.md](../NUTRIENT_SPEC.md) — Full specification
- [../FIREBASE_SETUP.md](../FIREBASE_SETUP.md) — Firebase setup

---

**Built with ❤️ for your health. 🥗**
