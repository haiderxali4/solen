# SOLĒN — Quick Start Guide

## 🚀 Get Running Locally in 5 Minutes

### Step 1: Create Supabase Project (Free)

1. Go to [https://supabase.com/dashboard](https://supabase.com/dashboard)
2. Click "New Project"
3. Fill in:
   - **Name:** solen-dev
   - **Database Password:** (save this somewhere safe)
   - **Region:** Choose closest to you
4. Click "Create new project" (takes ~2 minutes)

### Step 2: Get Your API Keys

Once your project is ready:

1. Go to **Settings** → **API** in the sidebar
2. Copy these three values:
   - **Project URL** (looks like `https://xxxxx.supabase.co`)
   - **anon public** key (long string starting with `eyJ...`)
   - **service_role** key (long string starting with `eyJ...`)

### Step 3: Create .env.local File

Create a file named `.env.local` in the project root:

```bash
# Copy .env.local.example to .env.local
cp .env.local.example .env.local
```

Then edit `.env.local` and paste your Supabase values:

```env
# Supabase (REQUIRED)
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGc...your_anon_key_here
SUPABASE_SERVICE_ROLE_KEY=eyJhbGc...your_service_role_key_here

# App (REQUIRED)
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_APP_NAME=SOLĒN

# Email (OPTIONAL for now - app works without it)
# RESEND_API_KEY=
# RESEND_FROM_EMAIL=
# ADMIN_EMAIL=

# Payments (OPTIONAL for now - COD works without it)
# SAFEPAY_SECRET_KEY=
# SAFEPAY_PUBLIC_KEY=
# SAFEPAY_WEBHOOK_SECRET=
SAFEPAY_ENVIRONMENT=sandbox
```

**⚠️ IMPORTANT:** Never commit `.env.local` to git! It's already in `.gitignore`.

### Step 4: Set Up Database

Go to your Supabase project → **SQL Editor** and run these migrations in order:

#### Migration 1: Create Tables
```sql
-- Copy from supabase/migrations/001_initial_schema.sql
-- (Run in Supabase SQL Editor)
```

📁 **Location:** `supabase/migrations/001_initial_schema.sql`

#### Migration 2: RLS Policies
```sql
-- Copy from supabase/migrations/002_rls_policies.sql
```

📁 **Location:** `supabase/migrations/002_rls_policies.sql`

#### Migration 3: Indexes
```sql
-- Copy from supabase/migrations/003_indexes.sql
```

📁 **Location:** `supabase/migrations/003_indexes.sql`

#### Migration 4: Functions
```sql
-- Copy from supabase/migrations/004_functions.sql
```

📁 **Location:** `supabase/migrations/004_functions.sql`

#### Migration 5: Settings Table
```sql
-- Copy from supabase/migrations/005_settings.sql
```

📁 **Location:** `supabase/migrations/005_settings.sql`

#### (Optional) Seed Data
```sql
-- Copy from supabase/seed.sql
-- This adds 7 demo products so you can test immediately
```

📁 **Location:** `supabase/seed.sql`

### Step 5: Enable Google OAuth (Optional)

1. In Supabase: **Authentication** → **Providers** → **Google**
2. Turn it ON
3. Create OAuth credentials:
   - Go to [Google Cloud Console](https://console.cloud.google.com/)
   - Create new project
   - Enable Google+ API
   - Create OAuth 2.0 credentials
   - Add redirect URI: `https://[your-project-ref].supabase.co/auth/v1/callback`
4. Paste Client ID and Client Secret into Supabase

### Step 6: Run the App

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser. You should see the SOLĒN homepage!

---

## ✅ What You Can Do Now

### Browse Products
- Go to `/shop` to see products
- Click on any product to see details
- Add items to cart
- Cart works immediately (guest cart)

### Create an Account
- Click **Account** in navbar
- Register with email/password
- Or sign in with Google (if configured)

### Place an Order
- Add products to cart
- Go to checkout
- Fill in shipping details
- Select **Cash on Delivery**
- Place order
- Order confirmation page appears ✅

### Create Your First Admin

1. Register a normal account first
2. Go to Supabase: **Table Editor** → **profiles**
3. Find your user row
4. Change `role` from `customer` to `admin`
5. Click Save
6. Now go to `/admin/login` and sign in
7. You now have full admin access! 🎉

---

## 🔧 Troubleshooting

### "Invalid API key" or "Project not found"
- Double-check your `.env.local` file
- Make sure you copied the full keys (they're long!)
- Restart the dev server: `npm run dev`

### "relation does not exist" errors
- You haven't run the migrations yet
- Go to Supabase SQL Editor and run all 5 migration files

### No products showing
- Run the seed data: `supabase/seed.sql`
- Or add products manually via `/admin` once you create an admin user

### Cart not working
- Check browser console for errors
- Make sure migrations created the `carts` and `cart_items` tables

### Google OAuth not working
- Did you add the redirect URI in Google Cloud Console?
- Did you enable the Google provider in Supabase?
- Redirect URI format: `https://[project-ref].supabase.co/auth/v1/callback`

---

## 📧 Enable Email Notifications (Optional)

1. Go to [resend.com](https://resend.com) and create a free account
2. Add and verify your domain (or use their sandbox)
3. Create an API key
4. Add to `.env.local`:
   ```env
   RESEND_API_KEY=re_xxxxx
   RESEND_FROM_EMAIL=SOLĒN <orders@yourdomain.com>
   ```
5. Restart dev server

Now order confirmation emails will send automatically!

---

## 💳 Enable Safepay (Optional)

1. Go to [getsafepay.com](https://getsafepay.com) and create merchant account
2. Get your API keys from dashboard
3. Add to `.env.local`:
   ```env
   SAFEPAY_SECRET_KEY=sk_xxxxx
   SAFEPAY_PUBLIC_KEY=pk_xxxxx
   SAFEPAY_WEBHOOK_SECRET=whsec_xxxxx
   SAFEPAY_ENVIRONMENT=sandbox
   ```
4. Configure webhook URL in Safepay dashboard:
   - URL: `http://localhost:3000/api/webhooks/safepay`
   - Events: `payment.success`, `payment.failed`

**Note:** For local testing, you'll need to use a tool like [ngrok](https://ngrok.com) to expose your localhost to the internet so Safepay can send webhooks.

---

## 🎯 Next Steps

1. ✅ App running locally
2. ✅ Database set up
3. ✅ First admin created
4. Add real products via admin panel
5. Upload product images
6. Test the full checkout flow
7. Deploy to production (see DEPLOYMENT.md)

---

## 📚 Additional Resources

- **Full Status Report:** `SOLĒN_STATUS_REPORT.md`
- **Database Migrations:** `supabase/migrations/`
- **Seed Data:** `supabase/seed.sql`
- **Environment Variables:** `.env.local.example`

---

## 🆘 Need Help?

Common commands:
```bash
# Start dev server
npm run dev

# Build for production
npm run build

# Run tests
npm run test

# Check for errors
npm run lint
```

The app is production-ready and all core features work. Have fun building your footwear empire! 👟✨
