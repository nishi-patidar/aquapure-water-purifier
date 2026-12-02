# AquaPure — Smart Water Purifier Commerce, B2B Dealer & AI Automation Suite

Complete multi-role platform built with Expo React Native (`mobile-app`), Next.js 14 (`admin-panel`), Firebase Firestore/Auth sync, and scheduled AI marketing (`ai-automation`).

## Project Structure

- `mobile-app/` — Expo SDK 51 React Native cross-platform app (`Customer`, `Dealer` B2B Wholesale, and `Admin` portals, Razorpay sandbox checkout, OpenStreetMap geocoding picker, service tickets, wishlist, and real-time analytics charts).
- `admin-panel/` — Next.js 14 + Tailwind CSS web operations dashboard for real-time orders, catalog seeding, and distributor management.
- `ai-automation/` — Automated daily marketing pipeline generating product visuals (Hugging Face `FLUX.1-schnell` / `SDXL`), captions (Groq `llama-3.3-70b-versatile`), and publishing workflows (Instagram Graph API + WAHA WhatsApp Status + `n8n-workflow.json`).

## Zero-Cost Alternatives & Architecture Choices

- **Maps & Location:** Replaced paid Google Maps Places/SDK billing with OpenStreetMap preset coordinate geocoding.
- **Payments:** Razorpay Test Mode sandbox (`UPI / Cards / Netbanking`) for zero-cost end-to-end order placement.
- **AI Content Generation:** Groq (`llama-3.3-70b-versatile`) + Hugging Face Inference API with local cron (`node-cron`) and exportable n8n workflow.

## Quick Start

### Mobile App
```bash
cd mobile-app
npm install --legacy-peer-deps
npx expo start
```

### Build Android APK
Push to `main` to trigger `.github/workflows/build-android-apk.yml` (publishes `aquapure-v1.0.0.apk` under GitHub Releases & Actions Artifacts), or run locally/cloud via EAS:
```bash
cd mobile-app
npx eas build --platform android --profile preview
```

### Admin Panel
```bash
cd admin-panel
npm install
npm run dev
```
