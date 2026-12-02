# AquaPure AI Automation — Setup Guide

Complete step-by-step guide to get the daily Instagram automation running for the AquaPure water purifier platform.

---

## Architecture Overview

```
[node-cron / n8n Scheduler]
        │
        ▼
[getProduct.js]  ──→  Picks today's product from products.json (day-of-year rotation)
        │
        ▼
[generateImage.js]  ──→  HuggingFace FLUX.1-schnell API  →  PNG file in ./tmp/
        │
        ▼
[uploadMedia.js]  ──→  Cloudinary upload  →  public HTTPS image URL
        │
        ▼
[generateCaption.js]  ──→  Groq llama-3.3-70b  →  caption + 20 hashtags
        │
        ▼
[postToInstagram.js]  ──→  Meta Graph API v19.0  →  Instagram post
        │
        ▼
[postToWhatsApp.js]  ──→  WAHA (optional)  →  WhatsApp Status
```

---

## 1. Prerequisites

| Requirement | Version |
|---|---|
| Node.js | 18+ |
| npm | 9+ (or pnpm) |
| Docker | Optional (for WAHA / n8n) |
| Instagram Professional Account | Business or Creator |

---

## 2. Getting API Keys

### 2a. Hugging Face (Free — AI Image Generation)

1. Go to **[huggingface.co](https://huggingface.co)** → Sign up for a free account
2. Click your avatar → **Settings** → **Access Tokens**
3. Click **New token** → Type: `Read` → Name it `aquapure-automation`
4. Copy the token (starts with `hf_`)

```env
HUGGINGFACE_API_TOKEN=hf_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

> **Model used:** `black-forest-labs/FLUX.1-schnell`  
> **Fallback:** `stabilityai/stable-diffusion-xl-base-1.0`  
> Free tier allows ~5000 inference API requests/month.

---

### 2b. Groq (Free — AI Caption Generation)

Groq is the fastest free LLM API — 14,400 requests/day, 30 req/min on the free tier.

1. Go to **[console.groq.com](https://console.groq.com)** → Sign up free
2. Left sidebar → **API Keys** → **Create API Key**
3. Copy the key (starts with `gsk_`)

```env
GROQ_API_KEY=gsk_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

> **Model used:** `llama-3.3-70b-versatile` (latest Llama 3.3, 70B parameters)

---

### 2c. Cloudinary (Free — Image Hosting for Instagram)

Instagram's Graph API requires a **publicly accessible HTTPS URL** for images. Cloudinary provides this.

1. Go to **[cloudinary.com](https://cloudinary.com)** → Sign up free
2. Dashboard shows your **Cloud Name**, **API Key**, and **API Secret**
3. Free tier: 25 GB storage + 25 GB bandwidth/month

```env
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=123456789012345
CLOUDINARY_API_SECRET=xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

---

### 2d. Meta / Instagram Graph API

> ⚠️ This is the most complex step. Follow carefully.

#### Step 1 — Create a Meta Developer App
1. Go to **[developers.facebook.com](https://developers.facebook.com)** → Log in with Facebook
2. **My Apps** → **Create App**
3. App type: **Business** → Next
4. App name: `AquaPure Automation` → Create App

#### Step 2 — Add Instagram Graph API
1. In your app dashboard → **Add Products** → Find **Instagram Graph API** → **Set Up**
2. Under **Instagram Graph API** → **API Setup with Instagram Business Login**

#### Step 3 — Connect Your Instagram Account
1. Your Instagram account must be a **Professional account** (Business or Creator)
   - Instagram app → Profile → Settings → Account → Switch to Professional Account
2. In Meta App → **Tester** → Add your Instagram account

#### Step 4 — Generate a Long-Lived Access Token
1. Go to **[developers.facebook.com/tools/explorer](https://developers.facebook.com/tools/explorer)**
2. Select your app → Click **Generate Access Token**
3. Grant permissions: `instagram_basic`, `instagram_content_publish`, `pages_read_engagement`
4. Exchange for a long-lived token (valid 60 days):

```bash
curl "https://graph.facebook.com/v19.0/oauth/access_token?grant_type=fb_exchange_token&client_id=YOUR_APP_ID&client_secret=YOUR_APP_SECRET&fb_exchange_token=YOUR_SHORT_TOKEN"
```

#### Step 5 — Get Your Instagram User ID
```bash
curl "https://graph.facebook.com/v19.0/me/accounts?access_token=YOUR_LONG_LIVED_TOKEN"
# Then use the page ID to get IG user ID:
curl "https://graph.facebook.com/v19.0/PAGE_ID?fields=instagram_business_account&access_token=YOUR_TOKEN"
```

```env
META_ACCESS_TOKEN=EAAxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
INSTAGRAM_USER_ID=17841400000000000
```

> **Token renewal:** Long-lived tokens expire after 60 days. Set a reminder to refresh, or implement token refresh automation.

---

### 2e. WAHA — WhatsApp Status (Bonus, Optional)

WAHA is a free, open-source, self-hosted WhatsApp HTTP API.

#### Start WAHA with Docker:
```bash
docker run -d \
  -p 3000:3000 \
  --name waha \
  --restart unless-stopped \
  devlikeapro/whatsapp-http-api
```

#### Connect WhatsApp:
1. Open **[http://localhost:3000](http://localhost:3000)** (Swagger UI)
2. Call `POST /api/default/auth/qr` to get a QR code
3. Scan QR with **a secondary phone** (not your main number)
4. Status should change to `WORKING`

```env
WAHA_URL=http://localhost:3000
WAHA_SESSION=default
```

> **Note:** WAHA only works with a secondary phone number to avoid your main WhatsApp getting banned.

---

## 3. Project Installation

```bash
# Clone or navigate to the project directory
cd aquapure-automation

# Install dependencies
npm install

# Copy the example env file
cp .env.example .env

# Fill in your API keys
nano .env   # or use any text editor
```

---

## 4. Test the Pipeline

### Dry Run (No actual posting)
```bash
node index.js --dry-run
```
This runs all steps except the final Instagram/WhatsApp posting. Verifies:
- ✅ Product selection
- ✅ HuggingFace image generation
- ✅ Cloudinary upload
- ✅ Groq caption generation
- Outputs the full caption + image URL for review

### Single Real Run
```bash
node index.js
```

---

## 5. Run on a Daily Schedule

### Option A — node-cron (Lightweight)
```bash
node src/scheduler.js
```
Default: **9:00 AM IST every day**. Keep this process alive.

### Option B — PM2 (Production-Grade)
```bash
# Install PM2
npm install -g pm2

# Start the scheduler
pm2 start src/scheduler.js --name aquapure-scheduler

# Save so it restarts after reboot
pm2 save
pm2 startup  # Follow the printed command

# Monitor
pm2 logs aquapure-scheduler
pm2 status
```

### Option C — Crontab (Linux/Mac)
```bash
crontab -e
# Add this line (runs at 9 AM IST = 3:30 AM UTC):
30 3 * * * cd /path/to/aquapure-automation && node index.js >> logs/cron.log 2>&1
```

---

## 6. n8n Visual Workflow (Alternative)

n8n provides a no-code visual interface for the same automation.

### Start n8n
```bash
docker run -d \
  -p 5678:5678 \
  --name n8n \
  --restart unless-stopped \
  -e N8N_BASIC_AUTH_ACTIVE=true \
  -e N8N_BASIC_AUTH_USER=admin \
  -e N8N_BASIC_AUTH_PASSWORD=yourpassword \
  -v n8n_data:/home/node/.n8n \
  n8nio/n8n
```

### Import the Workflow
1. Open **[http://localhost:5678](http://localhost:5678)**
2. Left sidebar → **Workflows** → **Import from File**
3. Select `n8n-workflow.json` from this project
4. Set up credentials in n8n:
   - **HuggingFace**: HTTP Header Auth → `Authorization: Bearer hf_xxx`
   - **Groq**: HTTP Header Auth → `Authorization: Bearer gsk_xxx`
   - **Cloudinary**: use the Upload API (unsigned upload preset)
   - **Meta/Instagram**: use query params with your token
5. Set environment variables in n8n Settings → Environment Variables
6. Activate the workflow toggle

---

## 7. Environment Variables Reference

| Variable | Required | Description |
|---|---|---|
| `HUGGINGFACE_API_TOKEN` | ✅ Yes | HuggingFace API token starting with `hf_` |
| `GROQ_API_KEY` | ✅ Yes | Groq API key starting with `gsk_` |
| `CLOUDINARY_CLOUD_NAME` | ✅ Yes | Your Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | ✅ Yes | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | ✅ Yes | Cloudinary API secret |
| `META_ACCESS_TOKEN` | ✅ Yes | 60-day Meta long-lived access token |
| `INSTAGRAM_USER_ID` | ✅ Yes | Numeric Instagram user ID |
| `WAHA_URL` | ⬜ Optional | WAHA server URL (omit to skip WhatsApp) |
| `WAHA_SESSION` | ⬜ Optional | WAHA session name (default: `default`) |
| `DRY_RUN` | ⬜ Optional | Set `true` to skip actual posting |
| `POST_HOUR_IST` | ⬜ Optional | Posting hour in IST (default: `9`) |
| `POST_MINUTE_IST` | ⬜ Optional | Posting minute in IST (default: `0`) |

---

## 8. Product Rotation Logic

The system uses a **day-of-year seed** to pick one product per day:

```
Product Index = (Day of Year) % 55
```

- Day 1 → Product #1 (Kent Grand Star)
- Day 2 → Product #2 (Aquaguard Enhance)
- ...
- Day 55 → Product #55 (Kent GOLD+)
- Day 56 → Product #1 again (full 55-day cycle)

This ensures the same script can run multiple times in a day without changing the product, and every product is featured exactly once per cycle.

---

## 9. Troubleshooting

| Issue | Cause | Fix |
|---|---|---|
| `503 Service Unavailable` from HuggingFace | Model cold start | Wait 30-60s; the script retries automatically (5 attempts) |
| `Invalid OAuth access token` from Instagram | Token expired | Refresh your 60-day token |
| `Media type not supported` from Instagram | Image URL not publicly accessible | Ensure Cloudinary upload is `access_mode: public` |
| `Error parsing JSON` from Groq | LLM returned markdown instead of JSON | The script uses regex to extract JSON; check Groq API status |
| `WAHA session not connected` | QR not scanned | Re-scan QR at http://localhost:3000 |
| `Cannot find module 'chalk'` | npm install not run | Run `npm install` |

---

## 10. File Structure

```
aquapure-automation/
├── index.js              ← Main orchestrator
├── package.json          ← Dependencies
├── .env.example          ← Environment template
├── .env                  ← Your secrets (git-ignored)
├── products.json         ← 55 water purifier products
├── n8n-workflow.json     ← Importable n8n workflow
├── SETUP.md              ← This file
├── README.md             ← Project overview
├── src/
│   ├── getProduct.js     ← Day-based product rotation
│   ├── generateImage.js  ← HuggingFace FLUX image gen
│   ├── generateCaption.js← Groq LLM caption + hashtags
│   ├── uploadMedia.js    ← Cloudinary upload
│   ├── postToInstagram.js← Meta Graph API posting
│   ├── postToWhatsApp.js ← WAHA WhatsApp Status
│   ├── scheduler.js      ← node-cron daily scheduler
│   └── logger.js         ← Timestamped IST logger
└── tmp/                  ← Temp images (auto-cleaned)
```
