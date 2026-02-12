# Health Insights — Blood Test Analysis

A modern health-tech web application that lets users upload blood test reports, analyze them with AI, and view personalized health insights and diet/lifestyle recommendations.

**Design:** Clean, medical-grade UI inspired by CircleDNA (white background, soft accents, card-based layout).

## Tech Stack

- **Frontend:** React, TypeScript, Tailwind CSS, React Router
- **Backend:** Firebase (Auth, Firestore, Storage)

## Setup

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure Firebase**
   - Create a project in [Firebase Console](https://console.firebase.google.com)
   - Enable Authentication (Email/Password)
   - Create Firestore and Storage buckets
   - Copy `.env.example` to `.env` and add your Firebase config values

3. **Run the app**
   ```bash
   npm run dev
   ```

## Project Structure

```
src/
├── components/     # Reusable UI (Card, RiskBadge, Layout, Sidebar)
├── contexts/      # AuthContext for Firebase Auth
├── lib/           # firebase config, encryption utilities
├── pages/         # Home, Upload, Insights, Diet, Vault, Settings
├── types/         # Shared TypeScript types
├── App.tsx        # Routing and auth protection
└── index.css      # Tailwind + design tokens
```

## Pages

| Route       | Description                                      |
|------------|---------------------------------------------------|
| `/`        | Home — Health overview, summary cards, overall score |
| `/upload`  | Upload Report — PDF/image or manual blood values  |
| `/insights`| Health Insights — CircleDNA-style insight cards   |
| `/diet`    | Diet & Lifestyle — Tab-based recommendations      |
| `/vault`   | Reports Vault — Previous reports, ownership-based |
| `/settings`| Settings — Account, data sharing, privacy         |

## Security

- All pages require authentication (no URL bypass)
- Firestore and Storage rules enforce per-user data access
- Sensitive health data can be encrypted before storage (`src/lib/encryption.ts`)

## Deploy Firestore & Storage Rules

```bash
firebase deploy --only firestore:rules
firebase deploy --only storage
```
