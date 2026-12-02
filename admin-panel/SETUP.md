# AquaPure Admin Panel — Setup & Deployment Guide

This Admin Panel is built with **Next.js 14**, **Firebase Firestore (real-time)**, and **Tailwind CSS**. It is ready for one-click deployment to **Vercel**.

---

## 1. Firebase Configuration

1. Go to [Firebase Console](https://console.firebase.google.com/) and create or open your project.
2. In **Project Settings** > **General**, scroll down to "Your apps" and add a Web app.
3. Copy the Firebase configuration keys and create `.env.local` inside `admin-panel/`:
   ```env
   NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key
   NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
   NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
   NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
   NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
   NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
   ```

4. **Firestore Rules**: Set Firestore rules to allow read/write:
   ```javascript
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       match /{document=**} {
         allow read, write: if true; // Or restrict to authenticated users
       }
     }
   }
   ```

---

## 2. Creating an Admin Account

1. In Firebase Console > **Authentication** > **Users**, create a new user with email & password (e.g., `admin@aquapure.com` / `admin123`).
2. Go to **Firestore Database** > `users` collection.
3. Create a document with the Document ID set to the user's `UID`:
   ```json
   {
     "email": "admin@aquapure.com",
     "name": "Super Admin",
     "role": "admin"
   }
   ```
4. Now log in at `http://localhost:3000/login` with those credentials.

---

## 3. Running Locally

```bash
cd admin-panel
npm install
npm run dev
```
Open `http://localhost:3000`.

---

## 4. Deploying to Vercel (Required for Assignment)

1. Push your repository to GitHub.
2. Go to [Vercel](https://vercel.com/) and click **"Add New Project"**.
3. Select your repository, and set the **Root Directory** to `admin-panel`.
4. Under **Environment Variables**, add the 6 `NEXT_PUBLIC_FIREBASE_*` variables from step 1.
5. Click **Deploy**. Vercel will build and provide a live URL (e.g. `https://aquapure-admin.vercel.app`).

---

## 5. Live Demonstration Sync

When recording your submission video:
1. Open the **Mobile App** on one half of your screen.
2. Open the **Vercel Admin Panel** (`/orders`) on the other half.
3. Open **Firebase Console** (Firestore `orders` collection) in a third window or tab.
4. Place an order on the mobile app.
5. Watch the order pop up immediately on the Admin Panel via Firebase `onSnapshot` without refreshing!
6. Show the new document added in Firestore.
