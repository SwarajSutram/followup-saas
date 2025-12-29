# Email Reminders Setup Guide

## Overview
The API route `/api/send-reminders` runs daily to check for clients that need follow-up reminders and sends emails via Resend.

## Prerequisites

1. **Install Resend package:**
   ```bash
   npm install resend
   ```

2. **Update Supabase migration:**
   Run the updated `supabase-migration.sql` in your Supabase SQL Editor to add the `reminder_sent_date` column.

## Environment Variables

Add these to your `.env.local` file:

```env
# Resend API Key (get from https://resend.com/api-keys)
RESEND_API_KEY=re_xxxxxxxxxxxxx

# Resend From Email (must be verified in Resend)
RESEND_FROM_EMAIL=noreply@yourdomain.com

# Supabase Service Role Key (get from Supabase Dashboard > Settings > API)
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here

# Cron Secret (generate a random string for security)
CRON_SECRET=your_random_secret_string_here
```

## How It Works

1. **Daily Execution:** The route runs daily at 9 AM UTC (configurable in `vercel.json`)
2. **Date Calculation:** For each client, calculates `last_contacted_date + follow_up_days`
3. **Reminder Check:** If the calculated date matches today, sends an email reminder
4. **Duplicate Prevention:** Uses `reminder_sent_date` field to track sent reminders and prevent duplicates

## Setting Up Cron Job

### Option 1: Vercel Cron (Recommended)
If deploying to Vercel, the `vercel.json` file is already configured. Vercel will automatically run the cron job.

### Option 2: External Cron Service
Use a service like:
- **cron-job.org**
- **EasyCron**
- **GitHub Actions** (with scheduled workflows)

Configure it to call:
```
GET https://yourdomain.com/api/send-reminders
Authorization: Bearer YOUR_CRON_SECRET
```

### Option 3: Manual Testing
You can test the endpoint manually:
```bash
curl -X GET https://yourdomain.com/api/send-reminders \
  -H "Authorization: Bearer YOUR_CRON_SECRET"
```

## Database Schema

The `clients` table includes:
- `reminder_sent_date` (DATE, nullable) - Tracks when the last reminder was sent for this client

The system automatically resets `reminder_sent_date` daily for clients that don't match today's follow-up date, allowing reminders to be sent again if needed.

## Security

- The route requires a `CRON_SECRET` in the Authorization header
- Uses Supabase Service Role Key to bypass RLS and fetch all clients
- Only sends reminders to authenticated users

