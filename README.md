# Daily Drop Nutrition — Customer Mobile Application

[![Daily Drop Ecosystem](https://img.shields.io/badge/Daily%20Drop-Nutrition%20Care-264329.svg)](https://dailydrop.in)
[![Framework](https://img.shields.io/badge/Framework-React%20Native%20%7C%20Expo%2058-ED8533.svg)](https://expo.dev)
[![TypeScript](https://img.shields.io/badge/Language-TypeScript%20Strict-3178C6.svg)](https://www.typescriptlang.org)
[![Security Standard](https://img.shields.io/badge/Security-Clinical%20Data%20%26%20Zero--Leak-16A34A.svg)](#security-architecture)

> **Official Customer Mobile Application for the Daily Drop Food & Health Ecosystem.**
> Empowering patients to follow clinical diet prescriptions, track meal plates with photo diary verification, interactively tune macros and protein targets, and receive continuous clinical guidance from Daily Drop dietitians.

---

## 📱 Brand Identity & UI Theme

Engineered to match the design language of Daily Drop mobile apps (`DD Resto Partner` & `DD Bot AI`):

| Color Name | Hex Code | Purpose |
| :--- | :--- | :--- |
| **Forest Green (Primary)** | `#264329` | Core brand identity, headers, primary buttons, active tabs |
| **Forest Dark** | `#182E1B` | High-contrast typography and patient badges |
| **Forest Light** | `#365D3B` | Accents and clinical status tags |
| **Vibrant Orange** | `#ED8533` | Macro callouts, notifications, swap buttons, protein tags |
| **Fresh Mint** | `#EBF5EE` | Clinical summary containers, wellness cards, tags |
| **Mint Border** | `#D8E5DC` | Subtle separators and card borders |
| **Cream** | `#FAFCF9` | Clean, medical-grade screen background |
| **Pure White** | `#FFFFFF` | Elevated cards, modals, and input fields |

---

## 🔒 Production Security Architecture

Built specifically to protect patient health data, prevent data leaks, and avoid "vibe-coded" vulnerabilities:

1. **Zero Hardcoded Secrets or API Keys**:
   - Environment variables loaded securely (`.env.example` template provided).
   - Base URL configuration with safe fallback detection.
   - `.gitignore` strictly protects `.env`, private keys, keystores, and credentials.
2. **Secure Token & Storage Isolation (`src/services/storage.ts`)**:
   - Auth JWT tokens and patient medical profiles are partitioned and protected.
   - Atomic multi-key cleanup on logout to prevent lingering session tokens on shared devices.
3. **Defensive API Client (`src/services/api.ts`)**:
   - Automated 30-second `AbortController` timeout prevents hanging requests.
   - Safe response parsing: Internal server stack traces, database schemas, and exceptions are never displayed to the patient UI.
   - Exponential backoff retry mechanism for seamless handling of sleeping cloud containers without hammering servers.
4. **Patient Privacy & Biometric Lock Controls (`src/screens/ProfileScreen.tsx`)**:
   - Biometric (FaceID / Fingerprint) screen lock toggle.
   - One-tap "Clear Offline Plate Cache" allows patients to purge local photos anytime.
   - Zero telemetry tracking or unauthorized third-party SDKs.

---

## 🥗 Core Mobile App Features

### 1. Today's Clinical Diet Timeline (`TodayDietScreen.tsx`)
- **5-Slot Daily Clinical Schedule**:
  1. *Morning Elixir* (e.g., Warm Methi Dana water + soaked almonds)
  2. *Nourishing Breakfast* (e.g., Moong Dal & Palak Cheela with fresh mint chutney)
  3. *Balanced Clinical Lunch* (e.g., Jowar Roti + Low-fat Paneer Bhurji + Sprouts Salad)
  4. *Afternoon Rejuvenation* (e.g., Roasted Makhana + Green Tea)
  5. *Light Digestive Dinner* (e.g., Vegetable Dalia Khichdi + Curd)
- **Clinical Portions**: Exact gram weights (g) and katori/cup equivalents.
- **Dietitian-Approved Swaps**: Tap "Swap" on any meal slot to view clinical alternatives that preserve glycemic index and macro balance.
- **One-Tap Checkoff**: Mark meals as consumed with real-time daily compliance tracking.

### 2. Plate Photo Diary & Verification (`MealUploadScreen.tsx`)
- **Camera & Gallery Plate Capture**: Take photos of meal plates before eating.
- **Portion Eaten Tracker**: Log whether 100% (Clean Plate), 75%, 50%, or 25% was consumed.
- **Cooking Details**: Select salt level (Low / Medium / Standard) and oil details.
- **Direct Note to Dietitian**: Send cooking notes or meal feedback directly to the dietitian.
- **Review History**: Real-time queue status ("Queued for Clinical RD Review").

### 3. Dynamic Macro & Protein Engine (`MacroTrackerScreen.tsx`)
- **Target Protein Tuner**: Instant toggle between:
  - **20g Standard**: Clinical baseline for glucose control and moderate activity.
  - **25g Athletic**: Elevated leucine threshold for resistance training days.
- **Portion Scale Multiplier**: Preview calorie and macro impacts from 0.8x to 1.2x.
- **Real-Time Macro Gauges**: Calories, Protein, Carbohydrates, Healthy Fats, and Prebiotic Dietary Fiber.
- **Hydration Tracker**: 8-glass (2,000ml) water intake logger with increment/decrement buttons.

### 4. Dietitian Care Feed & Chat (`FeedbackScreen.tsx`)
- **Next Meal Clinical Prescription**: Pinned banner highlighting what to eat next.
- **Meal Remarks Timeline**: Transparent feedback on logged meal plates from the assigned clinical nutritionist.
- **Ask Clinical Question**: Direct question submission to the nutritionist with SLA assurance.

### 5. Patient Profile & Vitals (`ProfileScreen.tsx`)
- **Active Protocol**: Diabetic Friendly, Cardio-Protective, Weight Loss & High Protein, PCOD/PCOS.
- **Vitals Tracking**: Fasting Blood Sugar (mg/dL), Blood Pressure (mmHg), and Body Weight (kg).
- **Security Vault**: Biometric screen lock toggle, clear offline cache, and secure sign-out.

---

## 🛠️ Tech Stack & Directory Structure

```text
DD Nutri/
├── assets/                           # Authentic Daily Drop brand assets
│   ├── daily_drop_logo.png           # High-resolution brand logo
│   ├── daily_drop_logo_white.png     # White brand logo for dark contexts
│   ├── adaptive-icon.png             # Android adaptive icon
│   ├── icon.png                      # App icon
│   ├── splash.png                    # Splash screen image
│   └── favicon.png                   # Web favicon
├── src/
│   ├── components/                   # Reusable UI components
│   │   ├── Header.tsx                # Brand header with notifications badge
│   │   └── SecurityBadge.tsx         # HIPAA & clinical encryption badge
│   ├── navigation/
│   │   └── RootNavigator.tsx         # Modern Bottom Tab Navigator
│   ├── screens/
│   │   ├── SplashScreen.tsx          # Animated brand splash reveal
│   │   ├── LoginScreen.tsx           # Secure patient login with demo bypass
│   │   ├── TodayDietScreen.tsx       # 5-Slot clinical schedule & swap modal
│   │   ├── MealUploadScreen.tsx      # Plate camera capture & diary
│   │   ├── MacroTrackerScreen.tsx    # 20g/25g protein tuner & water tracker
│   │   ├── FeedbackScreen.tsx        # Dietitian remarks & next meal guidance
│   │   └── ProfileScreen.tsx         # Clinical vitals & security settings
│   ├── services/
│   │   ├── api.ts                    # Production API client with safe fallbacks
│   │   └── storage.ts                # Encrypted key-value persistence service
│   ├── theme/
│   │   └── colors.ts                 # Official Daily Drop color tokens
│   └── types/
│       └── index.ts                  # Strict TypeScript interfaces
├── .env.example                      # Environment variables template
├── .gitignore                        # Git ignore preventing credential leaks
├── app.json                          # Expo configuration (bundle ID, permissions)
├── index.js                          # Expo entry point
├── metro.config.js                   # Metro bundler config
├── package.json                      # Dependencies & build scripts
├── tsconfig.json                     # TypeScript strict mode configuration
└── README.md                         # Documentation
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js (v18+)
- npm or yarn
- Expo Go app on iOS/Android (for device testing)

### Installation
```bash
# Clone the repository
git clone https://github.com/Rohit22o9/DD-Nutri.git
cd DD-Nutri

# Install dependencies
npm install

# Copy environment configuration
copy .env.example .env
```

### Running the App
```bash
# Start Expo interactive CLI
npm start

# Run on Android device / emulator
npm run android

# Run on iOS Simulator
npm run ios

# Run in Web Browser
npm run web
```

### Building for Production
```bash
# Export static web build (used for GitHub Pages and web testing)
npm run build

# Build Android APK via EAS (when configured)
npx eas-cli build -p android --profile preview
```

---

## 🏥 Daily Drop Ecosystem Integration

This customer mobile application links directly with:
- **Daily Drop Kitchen**: Meal preparation standards ensuring pre-portioned calorie and protein compliance.
- **Daily Drop Nutritionist Portal**: The clinical dashboard where dietitians review plate photos, prescribe personalized swaps, and monitor fasting vitals.
- **Daily Drop Restaurant Partner App**: Synchronizing fresh meal deliveries to patients across partner kitchens.

---
*Developed with ❤️ for the Daily Drop Care Network.*
