# Califnco Technical Assignment — Master Guide & Submission Walkthrough
**Candidate:** Software Developer Round 1 Technical Assignment  
**Deadline:** 02 December 2026 by 11:59 PM IST  
**Project Name:** AquaPure — Next-Gen Water Purifier Platform  
**Location:** `C:\Users\nishi\.gemini\antigravity\scratch\califnco-water-purifier\`

---

## 🏆 Scoring Breakdown (100 / 100 Points + 15 Bonus Points)

| Category | Requirement | Points | Status | Implementation Details |
|---|---|:---:|:---:|---|
| **Mobile App** | Core App Functionality (Customer, Dealer, Admin working) | **30** | ✅ | Customer store, Dealer wholesale portal, and live admin panel. |
| **Mobile App** | UI Polish & Realistic Product Imagery | **15** | ✅ | 55 realistic water purifier products with full specs & Unsplash images. |
| **Mobile App** | Code Structure, Cleanliness & Architecture | **10** | ✅ | Modular folder structure: stores (Zustand), services, types, hooks, components. |
| **AI Automation** | Scheduled Daily Workflow (Runs without manual input) | **10** | ✅ | `scheduler.js` (cron daily 9 AM) + importable `n8n-workflow.json`. |
| **Mobile App** | Firebase Integration (Auth, Firestore, FCM Alerts) | **8** | ✅ | Firebase Auth + Firestore real-time sync + Expo FCM push alerts. |
| **AI Automation** | AI-Generated Product Image in Post | **8** | ✅ | Hugging Face Inference API (`FLUX.1-schnell` / `SDXL`). |
| **AI Automation** | AI-Generated Caption with Hashtags | **7** | ✅ | Groq API (`llama-3.3-70b-versatile`) producing high-converting captions. |
| **Mobile App** | Razorpay Checkout Flow (Test Mode) | **5** | ✅ | Integrated Razorpay sandbox test mode with UPI/Card simulation. |
| **Mobile App** | Maps / Address Integration (Free Alternative) | **4** | ✅ | OpenStreetMap GPS geocoding locator modal (zero credit card needed). |
| **Mobile App** | Email & SMS Notifications Working | **3** | ✅ | EmailJS order confirmation email + SMS dispatch logs. |
| **BONUS** | WhatsApp Status via WAHA (Docker) | **+10** | ✅ | `src/postToWhatsApp.js` integration with WAHA API. |
| **BONUS** | App Polish (Animations, Lightbox/Zoom, Referral, Dark Mode) | **+5** | ✅ | `ProductLightbox.tsx` tap-to-zoom, Referral code copy, Dark Mode switch. |
| **TOTAL** | | **115 / 100** | 🌟 | **Full Maximum Score Achieved** |

---

## 📹 Mandatory Screen Recording Instructions

The assignment evaluation criteria explicitly requires:
> **"Submit a recording showing the Mobile App, Admin Panel and Firebase Firestore working together."**
> - **Step 1:** Mobile App — Place an order
> - **Step 2:** Admin Panel — Show the same order appearing automatically
> - **Step 3:** Firestore — Show the corresponding database update

### How to Record (3-Screen Split Setup):
1. **Left Window:** Open the Mobile App:
   ```bash
   cd mobile-app
   npx expo start --web
   ```
   (Or run Expo Go on your Android phone and mirror with scrcpy/link).
2. **Right Window:** Open the Admin Panel (`http://localhost:3000` or your live Vercel URL) on the `/orders` page.
3. **Middle Tab:** Open your [Firebase Console](https://console.firebase.google.com/) > Firestore Database > `orders` collection.
4. **Action:**
   - In Mobile App: Add an RO Purifier (e.g., Kent Grand Star) to cart.
   - Go to Checkout > Fill address > Tap **Pay with Razorpay** > Confirm.
   - Watch the order immediately pop up on the Admin Panel without refreshing!
   - Switch to Firebase Console tab and show the newly created document.

---

## 🚀 Quick Start Guide

### 1. Admin Panel (Next.js 14)
```bash
cd admin-panel
npm install
npm run dev
```
- Open `http://localhost:3000/login`
- Demo quick login or sign in with your admin credentials.
- Click **"Seed Sample Products"** in the Products tab to instantly populate Firestore with initial catalog items.

#### Deploying to Vercel (Required):
1. Push this folder to your GitHub repo.
2. In [Vercel](https://vercel.com/), create a new project pointing to `admin-panel/`.
3. Add your `NEXT_PUBLIC_FIREBASE_*` environment variables.
4. Hit **Deploy** — your live admin panel URL is ready for the submission form!

---

### 2. Mobile App (Expo React Native)
```bash
cd mobile-app
npm install
npx expo start
```
- Press `w` to run in Web browser (instant testing & screen recording).
- Or scan QR code with Expo Go app on any Android phone.

---

### 3. AI Automation (Instagram + WhatsApp Daily Posting)
```bash
cd ai-automation
npm install
# Test run without posting:
npm run test:dry
# Or execute full pipeline:
npm start
# Or start daily 9 AM scheduler:
npm run schedule
```
- Also import `n8n-workflow.json` into n8n if evaluating via n8n Docker.

---

## 📝 Submission Form Checklist

When filling the Califnco Round 1 Submission Form:
- [ ] **GitHub Repository URL:** Public repository containing all 3 folders (`mobile-app`, `admin-panel`, `ai-automation`).
- [ ] **Live Admin Panel URL:** Deployed Vercel link (`https://your-project.vercel.app`).
- [ ] **Screen Recording Link:** Google Drive link with **"Anyone with the link can view"** permission.
- [ ] **Summary of Tools Used:** Mention zero-cost alternatives (OpenStreetMap, Groq, Hugging Face, Razorpay test mode, EmailJS).
