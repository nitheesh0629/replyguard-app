# ReplyGuard AI – Production Deployment Guide

This guide covers the deployment process for ReplyGuard AI to production environments. We'll deploy the Next.js app to Vercel/Azure and the background Python/Node workers to Railway.app.

## Prerequisites

1.  **Vercel Account** or **Azure Static Web Apps** for the Next.js Frontend/API.
2.  **Railway.app Account** for Database and Background Jobs.
3.  **Supabase Account** (optional alternative for PostgreSQL).
4.  **External Services API Keys:**
    *   OpenAI (GPT-4o)
    *   Google Places API
    *   Yelp Fusion API
    *   Twilio (SMS)
    *   Razorpay (Payments)
    *   SMTP Server (e.g., SendGrid, Resend, or AWS SES)

## 1. Database & Worker Deployment (Railway.app)

1.  **Create a New Project** in Railway and add a **PostgreSQL Database**.
2.  Retrieve the `DATABASE_URL` (Connection String).
3.  **Deploy the Worker Service:**
    *   Link your GitHub repo to Railway.
    *   Create a new service from the repo.
    *   Set the **Start Command** to `npm run start:worker` (you will need to add this script to `package.json`: `"start:worker": "tsx src/jobs/scheduler.ts"`).
    *   Add all necessary environment variables (see Step 3).

## 2. Frontend & API Deployment (Vercel)

1.  **Import Project:** Log into Vercel and import your GitHub repository.
2.  **Framework Preset:** Vercel will automatically detect **Next.js**.
3.  **Root Directory:** Leave as default (`/`).
4.  **Build Command:** `npm run build`
5.  **Environment Variables:** Add all the `.env` variables from your local setup to Vercel's Environment Variables section.

## 3. Required Environment Variables

Ensure both your Vercel (Next.js) and Railway (Worker) deployments have these exact environment variables:

```env
# Authentication
AUTH_SECRET="generate-a-random-32-char-string"
NEXTAUTH_URL="https://your-production-domain.com"
NEXT_PUBLIC_APP_URL="https://your-production-domain.com"

# Database Connection
DATABASE_URL="postgresql://user:pass@host:port/dbname?schema=public"

# Third-Party APIs
OPENAI_API_KEY="sk-..."
GOOGLE_PLACES_API_KEY="AIza..."
YELP_API_KEY="..."
TWILIO_ACCOUNT_SID="AC..."
TWILIO_AUTH_TOKEN="..."
TWILIO_PHONE_NUMBER="+1..."

# Payments (Razorpay)
RAZORPAY_KEY_ID="rzp_live_..."
RAZORPAY_KEY_SECRET="..."
RAZORPAY_WEBHOOK_SECRET="whsec_..."
RAZORPAY_PRO_PLAN_ID="plan_..."
RAZORPAY_AGENCY_PLAN_ID="plan_..."

# Email Notifications (SMTP)
SMTP_HOST="smtp.sendgrid.net"
SMTP_PORT="587"
SMTP_USER="apikey"
SMTP_PASS="SG...."
EMAIL_FROM="ReplyGuard AI <noreply@your-domain.com>"
```

## 4. Initialization & Migrations

Before launching, you must run the Prisma migrations against your production database to create the schema.

1.  In your local terminal, change your `.env` `DATABASE_URL` to point to your **Production Database**.
2.  Run the migration command:
    ```bash
    npx prisma migrate deploy
    ```
3.  *(Optional)* Seed initial data if necessary.

## 5. Webhook Configuration

### Razorpay Webhooks
1.  Go to the Razorpay Dashboard -> Settings -> Webhooks.
2.  Add a new Webhook URL: `https://your-production-domain.com/api/billing/webhook`.
3.  Select the following events:
    *   `subscription.charged`
    *   `subscription.cancelled`
    *   `subscription.halted`
4.  Set the exact same secret you used for `RAZORPAY_WEBHOOK_SECRET`.

## 6. Verification

1.  **Register a User** via your production URL to ensure database inserts and authentication work.
2.  **Subscribe to a Plan** in test mode utilizing Razorpay test cards. Ensure the plan reflects back to the app via webhook.
3.  **Add a Test Location** with a valid Google Place ID and Yelp Business ID.
4.  **Check Background Jobs** on Railway logs to assure the `ReviewFetcherJob` begins processing the test location automatically every 10 minutes.
