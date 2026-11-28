# Daily Drop Nutrition — Customer Mobile App Feature Scope

## Overview
This document specifies the exact feature list and architecture for the **Daily Drop Nutrition Customer Mobile Application**, developed in **React Native (Expo)** to match the Daily Drop product ecosystem (`DD Resto Partner` & `DD Bot AI`).

---

## 1. Authentication & Security
- **Secure Sign-In**: Login via registered email or mobile number with password masking.
- **Quick Demo Bypass**: Preloaded patient profile ("Priya Sharma") for immediate demonstration and testing.
- **Biometric / PIN Screen Lock**: Patient-controlled FaceID / Fingerprint lock upon app reopening.
- **Zero Credential Leaking**: JWT session tokens stored securely via an isolated storage layer (`storage.ts`).
- **HIPAA & Clinical Data Protection**: Explicit compliance badge and strict privacy handling of health vitals and plate photos.

---

## 2. Today's Diet Timeline (`TodayDietScreen`)
- **5-Slot Daily Clinical Schedule**:
  1. Morning Elixir (06:30 AM - 07:00 AM)
  2. Nourishing Breakfast (08:30 AM - 09:30 AM)
  3. Balanced Clinical Lunch (01:00 PM - 02:00 PM)
  4. Afternoon Rejuvenation (04:30 PM - 05:30 PM)
  5. Light Digestive Dinner (07:30 PM - 08:30 PM)
- **Clinical Portions**: Exact gram weights (g) and household measures (e.g. "180g (2 cheelas)", "1 generous bowl (250g)").
- **Dietitian-Approved Swaps**: Modal popup on any meal slot showing pre-approved clinical alternatives that preserve caloric and macro balance.
- **One-Tap Consumed Checkoff**: Instant visual feedback when a meal has been eaten.

---

## 3. Plate Diary & Camera Verification (`MealUploadScreen`)
- **Camera & Photo Library Capture**: Snap plate photo before eating.
- **Meal Slot Auto-Detection**: Preselects current slot (Breakfast, Lunch, Evening Snack, Dinner).
- **Portion Consumed Selector**: 100% (Clean Plate), 75%, 50%, or 25%.
- **Cooking Details**: Salt level (Low, Medium, Standard) and cooking oil details (e.g., Cold-pressed Mustard Oil).
- **Patient Note**: Field for notes to the dietitian regarding satiety, taste, or mild symptoms.
- **Queue Status**: Live indicator showing plate is queued for clinical review.

---

## 4. Interactive Macro & Protein Engine (`MacroTrackerScreen`)
- **Target Protein Tuner**:
  - **20g Standard**: Optimal baseline for glycemic control and moderate daily activity.
  - **25g Athletic**: Higher leucine threshold for workout and resistance training days.
- **Portion Scale Multiplier**: Live multiplier (0.8x, 1.0x, 1.2x) to recalculate calories and macros in real-time.
- **Daily Macro Progress**:
  - Daily Calorie Target (e.g., 1,450 kcal)
  - Daily Protein Target (e.g., 75g - 95g)
  - Carbohydrates (Complex / Low GI)
  - Healthy Fats (MUFA & Seeds)
  - Dietary Fiber (Soluble Prebiotic Fiber)
- **Hydration Tracker**: 8-glass (2,000ml) water intake logger with increment/decrement buttons.

---

## 5. Dietitian Care Feed & Next Meal Guidance (`FeedbackScreen`)
- **Next Meal Clinical Prescription**: Prominently pinned prescription telling the patient exactly what to prepare for their next meal.
- **Dietitian Remarks Feed**: Detailed review comments from the assigned clinical nutritionist on previous meal photos.
- **Ask Clinical Question**: In-app form for patients to ask their dietitian questions about meal substitutions, dining out, or symptoms.

---

## 6. Clinical Profile & Health Vitals (`ProfileScreen`)
- **Patient Profile**: Demographics, registered medical condition (Diabetic Friendly, Cardio-Protective, PCOD/PCOS, Weight Loss).
- **Vitals Log**: Fasting blood glucose (mg/dL), blood pressure (mmHg), body weight (kg).
- **Security Vault**: Biometric screen lock toggle, clear offline cache button, and secure sign-out.
