# 🚀 MediVault AI - Setup & API Key Instructions

Welcome to **MediVault AI**! Follow this step-by-step guide to configure your environment variables and API keys for full production AI document parsing and Firebase authentication.

---

## 📋 Required Credentials Checklist

To unlock full live AI parsing and Firebase OAuth, you will need:

| Variable Name | Purpose | Where to Get It |
| :--- | :--- | :--- |
| `GEMINI_API_KEY` | Server-side Gemini 2.5 Flash AI model parsing | [Google AI Studio](https://aistudio.google.com/app/apikey) |
| `DATABASE_URL` | PostgreSQL Connection string for Prisma | Supabase / Neon / Local PostgreSQL |
| `NEXT_PUBLIC_FIREBASE_API_KEY` | Client-side Firebase Authentication | [Firebase Console](https://console.firebase.google.com/) |
| `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` | Firebase Auth Domain | Firebase Console |
| `NEXT_PUBLIC_FIREBASE_PROJECT_ID` | Firebase Project ID | Firebase Console |

> 💡 **Note**: The application is built with a resilient fallback mechanism. If these keys are not set, the app will automatically run in **interactive demo mode** with realistic AI responses and mock authentication so you can test all UI flows instantly!

---

## 🔑 Step 1: How to Get Your Free Gemini API Key

1. Go to [Google AI Studio](https://aistudio.google.com/app/apikey).
2. Sign in with your Google account.
3. Click **"Create API Key"** or **"Get API key"**.
4. Copy your key string (starts with `AIzaSy...`).
5. Open `.env.local` in your project root:
   ```env
   GEMINI_API_KEY="AIzaSyYourActualKeyHere"
   ```

---

## 🔥 Step 2: How to Get Firebase Credentials (Optional for Auth)

1. Go to [Firebase Console](https://console.firebase.google.com/).
2. Click **"Add project"** and name it `medivault-ai`.
3. Under **Project Settings** > **General**, scroll to *Your apps* and click the **Web icon (`</>`)**.
4. Register the app and copy your `firebaseConfig` keys.
5. In Firebase Console, go to **Build** > **Authentication** > **Get Started**, then enable **Email/Password** and **Google**.
6. Paste the credentials into `.env.local`:
   ```env
   NEXT_PUBLIC_FIREBASE_API_KEY="AIzaSyYourFirebaseKey"
   NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN="medivault-ai.firebaseapp.com"
   NEXT_PUBLIC_FIREBASE_PROJECT_ID="medivault-ai"
   ```

---

## 🗄️ Step 3: Database Setup (PostgreSQL & Prisma)

1. Get a free PostgreSQL connection URL from [Supabase](https://supabase.com) or [Neon.tech](https://neon.tech).
2. Set your `DATABASE_URL` in `.env.local`:
   ```env
   DATABASE_URL="postgresql://postgres:password@db.example.supabase.co:5432/postgres"
   ```
3. Run Prisma migration:
   ```bash
   npx prisma db push
   ```

---

## 💻 How to Run the Development Server

1. Open your terminal in `d:\hackventure1\medivault-ai`:
   ```bash
   npm run dev
   ```
2. Open your browser to [http://localhost:3000](http://localhost:3000).

---

## 🧪 Testing Features Overview

- **Public Landing Page**: Visit `/` to test the hero section and interactive raw vs. AI split-screen preview.
- **Patient Dashboard**: Visit `/patient/dashboard` to test vital overview cards, health trend graphs, PDF/image upload dropzone, and Gemini AI insights.
- **Emergency QR Modal**: Click **"Emergency QR"** in the top navbar to launch the dynamic medical pass modal with print capability.
- **Doctor Access Portal**: Visit `/doctor/search` to test Patient ID lookup (`MV-8942-X7`) or QR scanner simulator.
