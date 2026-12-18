# Vercel deployment — SOLĒN

## Project settings

This is a Next.js App Router project. Import the repository containing this folder into Vercel and use:

- Framework Preset: **Next.js**
- Root Directory: the folder containing `package.json` (the `Boot` project root)
- Build Command: `npm run build` (or leave the Next.js default)
- Install Command: `npm install` (or leave the Vercel default)
- Output Directory: leave **Override** disabled / use the Next.js default
- Node.js: use the version supported by the selected Next.js 16 release (Node.js 20.9+; Node.js 22 LTS is recommended)

Do not deploy the parent folder if `package.json` is inside a nested `Boot` directory. If you upload this cleaned project as the repository root, select `./`.

## Required Vercel environment variables

Add these under **Project → Settings → Environment Variables**. Add them to Production, Preview, and Development as appropriate.

| Variable | Value |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase publishable/anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service-role key (server only; never prefix with `NEXT_PUBLIC_`) |
| `NEXT_PUBLIC_APP_URL` | Your deployed canonical URL, e.g. `https://your-domain.vercel.app` |
| `NEXT_PUBLIC_APP_NAME` | `SOLĒN` |

## Optional integrations

Configure these if the corresponding feature is enabled:

| Variable | Purpose |
|---|---|
| `RESEND_API_KEY` | Transactional email |
| `RESEND_FROM_EMAIL` | Verified sender address in Resend |
| `ADMIN_EMAIL` | Admin notification recipient |
| `SAFEPAY_SECRET_KEY` | Safepay server secret |
| `SAFEPAY_PUBLIC_KEY` | Safepay merchant/public key |
| `SAFEPAY_WEBHOOK_SECRET` | Safepay webhook signature verification |
| `SAFEPAY_ENVIRONMENT` | `sandbox` for testing or `live` for production |

Do not use placeholder values. Never add secret keys as `NEXT_PUBLIC_*` variables.

## Supabase dashboard settings

After deployment, in Supabase Authentication → URL Configuration:

- Set **Site URL** to your deployed production domain.
- Add the production domain and any required preview URLs to **Redirect URLs**.
- Ensure the auth redirect URLs used by this application are allowed.

## Deploy steps

1. Push this project folder to a GitHub repository. Do not commit `.env.local`, `.env`, `.git`, or `node_modules`.
2. In Vercel, choose **Add New → Project**, import that repository.
3. Confirm the Root Directory points to the folder containing `package.json`.
4. Add the environment variables above.
5. Deploy.
6. After changing environment variables, trigger a **new deployment**; existing deployments do not receive changed values.
7. Test the homepage, sign-in, sign-out, customer account, admin login, product pages, checkout (in Safepay sandbox first), and webhooks.

## Important security note

The original uploaded archive contained a populated `.env.local`. This deployment copy deliberately excludes it. If the original archive or its contents were committed to a repository or shared with anyone, rotate the Supabase service-role key and any payment/email credentials that were present. Keep secrets only in Vercel Environment Variables and a local, untracked `.env.local`.

## Middleware / Proxy migration

This project uses Next.js 16. The old `middleware.ts` convention is deprecated in Next.js 16 and has been migrated here to `proxy.ts`, with the exported function renamed to `proxy`. Authentication logic and route matching are preserved. See the official [Next.js Proxy documentation](https://nextjs.org/docs/app/api-reference/file-conventions/proxy).
