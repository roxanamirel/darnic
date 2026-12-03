# Darnic

NGOs publish concrete needs; donors take one without an account, ship it, and the NGO gets an email.

Next.js 16 (JavaScript) · Supabase (Postgres, Google login) · Vercel · Gmail SMTP.

## 1. Supabase (free)

1. Create a project at supabase.com, region **Central EU (Frankfurt)**.
2. Apply the schema:

```bash
npx supabase link --project-ref <project-ref>
```

```bash
npx supabase db push
```

3. Project Settings → API Keys: copy the publishable key and the secret key.

> Free projects pause after 7 days without traffic.

## 2. Google login

1. console.cloud.google.com → APIs & Services → OAuth consent screen: External, app name `Darnic`.
2. Credentials → Create credentials → OAuth client ID → Web application.
   Authorized redirect URI: `https://<project-ref>.supabase.co/auth/v1/callback`
3. Supabase → Authentication → Sign In / Providers → Google: paste client ID and secret, enable.
4. Supabase → Authentication → URL Configuration:
   - Site URL: `https://<your-domain>`
   - Redirect URLs: `https://<your-domain>/auth/callback`, `http://localhost:3000/auth/callback`

Google gives the account email; it prefills the NGO's notification email.

## 3. Email

1. Create a Gmail account for Darnic, turn on 2-Step Verification.
2. myaccount.google.com/apppasswords → create an app password.
3. Set `SMTP_USER` (the Gmail address), `SMTP_PASSWORD` (the app password), `ADMIN_EMAIL` (gets "new NGO to verify" emails).

> Without `SMTP_PASSWORD`, emails are only logged. With a domain later: `SMTP_HOST=smtp.resend.com`, `SMTP_USER=resend`, `SMTP_PASSWORD=<Resend API key>`, `EMAIL_FROM=<address on the domain>`.

## 4. Verifying NGOs

Campaigns stay hidden until the NGO is verified. Supabase → Table Editor → `organizations` → set `verified` to `true`.

> Changing the CIF or name sets `verified` back to `false`. Taken needs not shipped within 7 days reopen (pg_cron, hourly).

## 5. Deploy (Vercel, free)

1. Import the repo at vercel.com.
2. Add the variables from `.env.example`; `NEXT_PUBLIC_SITE_URL` = the Vercel URL.

> Vercel Hobby is for non-commercial use.

## Local development

```bash
npm install
```

```bash
SUPABASE_AUTH_EXTERNAL_GOOGLE_CLIENT_ID=<id> SUPABASE_AUTH_EXTERNAL_GOOGLE_SECRET=<secret> npx supabase start
```

Add `http://127.0.0.1:54321/auth/v1/callback` to the Google client's redirect URIs. Copy `.env.example` to `.env.local` with the URL and keys printed by `supabase start`, then:

```bash
npm run dev
```

## Structure

| Path | What |
|---|---|
| `supabase/migrations/` | Schema + RLS |
| `app/page.js` | Home, published campaigns |
| `app/c/[slug]` | Public campaign page |
| `app/preluare/[token]` | Donor's private page (shipped / give up) |
| `app/ong/` | NGO area: profile, campaigns, beneficiaries, needs |
| `app/actions.js` | Donor actions (secret key, no login) |
| `app/ong/actions.js` | NGO actions (user session, RLS) |
| `messages/` | RO / EN texts |
