# 🛡️ MediVault AI

[![Next.js](https://img.shields.io/badge/Next.js-16.2.11-black?style=flat&logo=next.js)](https://nextjs.org/)
[![Prisma](https://img.shields.io/badge/Prisma-7.9.0-2D3748?style=flat&logo=prisma)](https://www.prisma.io/)
[![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-3ECF8E?style=flat&logo=supabase)](https://supabase.com/)
[![Gemini](https://img.shields.io/badge/Gemini-1.5_Flash-4285F4?style=flat&logo=google)](https://ai.google.dev/)
[![TailwindCSS](https://img.shields.io/badge/TailwindCSS-v4-06B6D4?style=flat&logo=tailwindcss)](https://tailwindcss.com/)

**MediVault AI** is a secure, HIPAA-compliant digital health vault and AI clinical analysis system. It enables patients to upload medical lab reports (PDF/images), instantly extracts key biological biomarkers via Gemini Vision, aggregates chronological vitals trends, and hosts a context-aware chatbot for medical inquiries.

---

## ✨ Features

* **📄 Gemini-Powered Vision OCR**: Automatically parses uploaded medical PDFs and images. Validates document type and alerts users if the document is not a medical report or is too blurry.
* **📈 Chronological Vitals Tracker**: Generates historical trend curves for critical health indicators (Blood Pressure, Glucose, Hemoglobin) dynamically from database records.
* **🆘 Emergency Medical Pass**: Accessible via the Navbar or Floating Dock. Renders a print-ready emergency health card containing vitals, allergies, conditions, and a custom QR code linking to the Doctor Portal search timeline.
* **⚙️ Profile Syncing**: Real-time database synchronization of baseline targets, emergency contacts, conditions, and allergies entered during onboarding.
* **🤖 Context-Aware AI Chatbot**: Empathetic conversational assistant that references your exact parsed lab numbers, ranges, and flagged alerts to answer patient questions.
* **❌ Vault Report Eraser**: Clean cascading deletion endpoint that removes a report and purges its corresponding health metrics and recommendations.
* **🔒 Server-Secured Environment**: Fully protected backend routes (`app/api/*`) ensure that database connections and model credentials are never exposed to the client side.

---

## 🛠️ Technology Stack

* **Frontend**: Next.js 16 (App Router), React 19, TailwindCSS v4, Framer Motion, Lucide Icons.
* **Database & ORM**: Supabase PostgreSQL + Prisma ORM v7.
* **AI Engine**: Google Gen AI SDK (`@google/genai`) using `gemini-1.5-flash`.
* **Validation**: Zod (Runtime payload validation schemas).
* **Authentication**: Firebase Authentication v12.16.0 (Client SDK) with localStorage fallback.

---

## 📂 Folder Structure

```
d:\medivault-ai
├── prisma/                     # Database schemas and configurations
│   └── schema.prisma           # Prisma PostgreSQL Database Schema
├── public/                     # Static client-side public assets (images, mock reports)
└── src/                        # Primary Application Source Root
    ├── app/                    # Next.js App Router Pages, Routes, & Layouts
    │   ├── api/                # Backend API Endpoints (Route Handlers)
    │   │   ├── analyze/        # POST: Processes PDF/images via Gemini Vision
    │   │   ├── chat/           # POST: Context-aware Gemini AI chatbot handler
    │   │   ├── doctor/search/  # GET: Searches database for patient IDs/emails
    │   │   └── patient/        
    │   │       ├── metrics/    # GET: Fetches patient-specific biomarker timeline
    │   │       ├── profile/    # GET/POST: Handles patient profile upserting
    │   │       └── reports/    # DELETE: Removes report and cascades deletion
    │   ├── doctor/search/      # Page: Rendered view for the Doctor Portal lookup
    │   ├── login/              # Page: Portal sign-in interface
    │   ├── patient/dashboard/  # Page: Core Patient Hub (vitals trends, uploads, insights)
    │   ├── signup/             # Page: User registration screen (Patient/Doctor)
    │   └── globals.css         # Styling: Core CSS containing Tailwind CSS v4 directives
    ├── components/             # Reusable UI React Components
    │   ├── AiChatbot.tsx       # Floating health assistant panel
    │   ├── AiInsightsGrid.tsx  # Tabs and grids for raw-to-simple biomarker explanation
    │   ├── EmergencyQrModal.tsx# Print-ready medical pass with QR code
    │   ├── FloatingDock.tsx    # Bottom navigation menu featuring profile and QR shortcuts
    │   ├── InteractiveDemo.tsx # Split-screen parser demonstration on landing page
    │   ├── Navbar.tsx          # Global header with login indicators and responsive mobile drawer
    │   ├── OnboardingModal.tsx # Profile wizard for capturing patient medical baselines
    │   └── ReportUploadZone.tsx# Drag-and-drop file ingestion zone with progress bar
    └── lib/                    # Shared configurations, helpers, and utilities
        ├── db.ts               # Prisma Client singleton instantiation
        ├── firebase.ts         # Client-side Firebase configuration and mock auth
        ├── gemini.ts           # Server-side Google Gen AI wrapper for image/PDF extraction
        ├── types.ts            # TypeScript definitions
        └── validations.ts      # Zod schema declarations
```

---

## 🗄️ Database Schema (Prisma)

The database schema utilizes four main entities:
* `User`: Stores credentials, roles (`PATIENT` or `DOCTOR`), baseline metrics, allergies, and contact details.
* `Report`: Archives uploaded diagnostic documents with summaries, lab names, and categorizations.
* `HealthMetric`: Tracks specific biomarker parameters (Glucose, Hemoglobin, Blood Pressure) parsed by Gemini.
* `Recommendation`: Documents AI clinical suggestions for lifestyle and dietary improvements.

Relationships are configured with `onDelete: Cascade` rules. Deleting an uploaded report automatically cleanses the database of all associated health metrics and recommendations.

---

## ⚙️ Local Development Setup

### Prerequisites
* Node.js v20.9+
* npm or yarn
* PostgreSQL Instance (Supabase / Neon / Local)

### 1. Git Clone
```bash
git clone https://github.com/your-username/medivault-ai.git
cd medivault-ai
```

### 2. Environment Configuration
Create a `.env.local` file in the project root (and a `.env` file for Prisma CLI operations if required). Refer to `.env.example` for details:

```env
# Server-only keys (Never exposed to browser)
GEMINI_API_KEY="AIzaSy..."
DATABASE_URL="postgresql://postgres:password@db.example.supabase.co:6543/postgres?pgbouncer=true"

# Public Client Keys (Safe for frontend)
NEXT_PUBLIC_FIREBASE_API_KEY="AIzaSy..."
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN="medivault-ai.firebaseapp.com"
NEXT_PUBLIC_FIREBASE_PROJECT_ID="medivault-ai"
```

### 3. Install Dependencies & Generate Prisma Client
```bash
npm install
npx prisma generate
```

### 4. Sync Database Schema
Run the following command to push tables directly into your PostgreSQL database:
```bash
npx prisma db push
```

### 5. Running the Application
To launch the Next.js development server locally:
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) to view the application.

---

## 🌐 API Overview

| Endpoint | Method | Description |
| :--- | :--- | :--- |
| `/api/analyze` | POST | Extracts text metrics from lab documents (PDF/Image) using Gemini Vision OCR and writes to Database. |
| `/api/chat` | POST | Interacts with context-aware Gemini AI chatbot using current patient biomarkers. |
| `/api/doctor/search` | GET | Searches patient reports timeline using ID, UUID, or Email. |
| `/api/patient/metrics` | GET | Pulls chronological health metrics for vital trends plotting. |
| `/api/patient/profile` | GET / POST | Retrieves or saves personal details, target baselines, and allergies. |
| `/api/patient/reports` | DELETE | Purges report record and cascades removal of health metrics. |

---

## 🚀 Deployment Guide

### A. Vercel (Recommended Frontend / Fullstack)
1. Commit and push your codebase to **GitHub**.
2. Connect your GitHub account to **Vercel**.
3. Create a **New Project** and select your `medivault-ai` repository.
4. Set **Framework Preset** to `Next.js`.
5. Enter the environment variables in Vercel settings (e.g. `GEMINI_API_KEY`, `DATABASE_URL`).
6. Click **Deploy**. Vercel will automatically build and publish.

### B. Render (Backend / Database)
If hosting API endpoints separately on Render:
1. Create a **Web Service** on Render connected to your repository.
2. Select runtime as `Node`.
3. Set Build Command: `npm install && npx prisma generate && npm run build`.
4. Set Start Command: `npm run start`.
5. Add required environment variables.

---

## 🔧 Troubleshooting

### 6-Second Timeout (Fixed)
The original abort timeout in the scanner dropzone was 6s. This has been increased to 30s to allow Gemini OCR calls on large reports to complete successfully.

### Database Connection Failures
Ensure `?pgbouncer=true` is appended to the connection string if using a transaction pooler. For direct migration operations, use port `5432` without pooler arguments.

---

## 📄 License
This project is licensed under the MIT License - see the LICENSE file for details.
