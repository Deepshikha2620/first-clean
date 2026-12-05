# First Clean storefront

First Clean supports Cash on Delivery from any product card or from the cart. Checkout opens a prefilled message to First Clean in WhatsApp and generates a printable receipt. The customer presses **Send** in WhatsApp.

Guest checkout creates a WhatsApp request with a reference number. First Clean confirms availability and delivery in the chat. Once Google sign-in through Supabase is configured, signed-in checkout also saves orders in **My Orders**. The administrator's approved Google account can manage products, stock and the status of saved orders.

## Connect Supabase and Google

1. Create a Supabase project and run [`supabase/migrations/20261205000100_first_clean_store.sql`](supabase/migrations/20261205000100_first_clean_store.sql) in its SQL Editor. The first catalog request copies in the products from `products.js`. Use Admin for later edits.
2. In Google Cloud, create a web OAuth client. Add `https://YOUR-PROJECT.supabase.co/auth/v1/callback` as an authorized redirect URI. Enter that client's ID and secret in the Google sign-in provider settings in Supabase. For public access, configure the Google app audience for your customers. [Supabase Google sign-in setup](https://supabase.com/docs/guides/auth/social-sign-in/auth-google)
3. In Supabase Auth URL Configuration, set Site URL to `https://first-clean.netlify.app`. Add `https://first-clean.netlify.app/api/auth/google/callback/*` to Redirect URLs. The wildcard covers the random identifier for each sign-in attempt. [Supabase redirect URL setup](https://supabase.com/docs/guides/auth/redirect-urls)

## Deploy on Netlify

Connect this repository's `main` branch. Netlify publishes `public/`, routes `/signin` and `/admin` to the sign-in page, and runs the store API as a function. Set these environment variables for the **Functions** scope and redeploy.

| Variable | Value |
| --- | --- |
| `SUPABASE_URL` | Supabase project HTTPS URL |
| `SUPABASE_PUBLISHABLE_KEY` | Project publishable key beginning `sb_publishable_` |
| `SUPABASE_SECRET_KEY` | Project backend key beginning `sb_secret_` |
| `FIRST_CLEAN_ADMIN_EMAIL` | The Google account approved to use Admin |
| `FIRST_CLEAN_ORIGIN` | Optional. Defaults to `https://first-clean.netlify.app` |

Keep the Supabase secret key in Netlify's environment settings. Keep the Google OAuth client secret in Supabase. To verify setup, open `/api/auth/google`, then test a customer order and confirm that it appears in both My Orders and the admin dashboard.

## Local preview

Run `node server.js` with Node.js 24 to preview the storefront at `http://127.0.0.1:8000/`. For local Google sign-in, set the same variables in the ignored `.env` file, set `FIRST_CLEAN_ORIGIN=http://127.0.0.1:8000`, and add `http://127.0.0.1:8000/api/auth/google/callback/*` to the Supabase redirect allowlist. Use a development Supabase project for test orders.

Existing local SQLite records and images stay in `data/`. A new Supabase project starts with the catalog seed. Local orders need a separate import that maps each order to its verified Google account.
