# आरोग्यसाथी | AarogyaSathi – Rural Health Awareness & Healthcare Portal

A full-stack, multilingual (Marathi, Hindi, English) rural healthcare awareness and service portal built with React, Tailwind CSS, Express, Node SQLite (`node:sqlite`), and the Gemini Interactions API (`@google/genai`).

## Features
- **Trilingual Support**: Instant switching between Marathi (`मराठी`, primary), Hindi (`हिन्दी`), and English.
- **Disease Search & Care**: Searchable SQLite disease directory with symptoms, causes, prevention, first aid, doctor consultation signs, what not to do, voice search, and read-aloud support.
- **AI Health Assistant**: Powered by server-side Gemini API (`gemini-4-hydrogen`) with strict non-diagnostic safety guardrails and emergency 108 referral.
- **Government Health Schemes**: Verified schemes (PM-JAY / MJPJAY, JSSK, RBSK, PMMVY, Asmita Yojana, 108/104, NDD) with category filters and official `.gov.in` links.
- **Nearby Healthcare Facilities**: Searchable PHC, Rural Hospital, CHC, District Hospital, and Wellness Clinic directory with OpenStreetMap locations.
- **Family & Women's Health Modules**: Nutrition & Balanced Plate, Pregnancy & Safe Motherhood, Menstrual Health Corner, Period Tracker, Health Quiz with downloadable certificate, and Daily Health Routine.
- **Authentication & Admin Dashboard**: User registration/login, Mobile OTP demo mode, Forgot/Reset Password demo flow, Profile & Accessibility Support Center, and protected Admin Dashboard for managing users, diseases, articles, facilities, schemes, feedback, and site content.

## Setup & Deployment
1. Install dependencies:
   ```bash
   npm install
   ```
2. Configure environment variables (see `.env.example`):
   - `GEMINI_API_KEY`: Server-side Gemini API key for the AI Health Assistant.
   - `ADMIN_PASSCODE` (optional): Server-side admin passcode. If unset, the `/admin` portal provides a one-time first-run setup form to claim an admin password.
3. Run in development:
   ```bash
   npm run dev
   ```
4. Build and run in production:
   ```bash
   npm run build
   NODE_ENV=production npm start
   ```
