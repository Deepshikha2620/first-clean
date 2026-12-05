# First Clean storefront

Customers add products to their cart for Cash on Delivery. Checkout opens a prefilled message to First Clean in WhatsApp and generates a printable receipt. The customer presses **Send** in WhatsApp.

Checkout creates a WhatsApp request with a reference number. First Clean confirms availability and delivery in the chat. Account access and website order history are paused.

## Deploy on Netlify

Connect this repository's `main` branch. Netlify publishes `public/` and uses the store function for catalog data and product images. The bundled catalog works without Supabase. Previous sign-in pages redirect to the storefront.

## Local preview

Run `node server.js` with Node.js 24, then open `http://127.0.0.1:8000/`. Existing local SQLite records and images stay in `data/`.

## Account setup reference

The setup steps below are for future use when account features are restored.

### Connect Supabase

Create a Supabase project and run [`supabase/migrations/20261205000100_first_clean_store.sql`](supabase/migrations/20261205000100_first_clean_store.sql) in its SQL Editor. The first catalog request copies in the products from `products.js`. Use Admin for later edits. In Supabase Auth URL Configuration, set Site URL to `https://first-clean.netlify.app`.

### Enable customer mobile registration and SMS sign-in

1. Apply [`supabase/migrations/20261205000200_first_clean_mobile_sign_in.sql`](supabase/migrations/20261205000200_first_clean_mobile_sign_in.sql) after the base store migration.
2. In a dedicated Firebase project for First Clean, enable **Authentication → Phone**, authorize `first-clean.netlify.app`, and allow India under **Authentication → Settings → SMS region policy**. Production SMS requires a linked Blaze billing account. Google lists the first 10 SMS per day at no charge. Additional SMS to India cost US$0.07 each. Use a fictional number in a separate development project to test without sending SMS. [Firebase phone setup](https://firebase.google.com/docs/auth/web/phone-auth) · [Google SMS pricing](https://cloud.google.com/identity-platform/pricing)
3. Set `FIREBASE_SMS_PROJECT_ID` and `FIREBASE_SMS_API_KEY` in Netlify for Functions. Use a key restricted to the Identity Toolkit API and used only by the store server. Keep Firebase Auth keys out of the browser and use the project exclusively for the store's SMS flow. The browser uses Firebase's public reCAPTCHA site key.
4. Set `FIRST_CLEAN_FIREBASE_SMS=1` in Netlify and redeploy. Verify **Sign in or register with mobile** on `/signin`. The first completed SMS verification creates a customer account. Later sign-ins with the same mobile account open its saved orders.

Netlify reserves each send in Supabase before calling Firebase. The store allows 10 requests in a rolling 24-hour window, with a one-minute buffer, including retries. This cap covers sends through First Clean. Any other client using the same Firebase project can affect Google’s SMS usage separately.

### Enable customer email codes

1. Add a sender in an email service such as Brevo and create an SMTP key. The Brevo Free plan includes up to 300 emails per day. [Brevo Free plan](https://help.brevo.com/hc/en-us/articles/208589409-About-Brevo-s-pricing-plans) · [Brevo SMTP setup](https://help.brevo.com/hc/en-us/articles/7924908994450-Send-transactional-emails-using-Brevo-SMTP)
2. In Supabase Auth, enable **Email**, **Confirm email** and new user signups. Enable custom SMTP with the verified sender and email service credentials. For Brevo use host `smtp-relay.brevo.com`, port `587`, your Brevo SMTP login and your SMTP key. The built-in Supabase email service only delivers to project team members. [Supabase custom SMTP setup](https://supabase.com/docs/guides/auth/auth-smtp)
3. Edit both **Confirm sign up** and **Magic link or OTP** email templates. Use a subject like `Your First Clean sign-in code` and a body such as `<p>Your First Clean sign-in code is <strong>{{ .Token }}</strong>.</p>`. Set the email OTP length to **6**. Enable IP forwarding in Auth Rate Limits so Supabase can apply per-client Auth limits. [Supabase email OTP setup](https://supabase.com/docs/guides/auth/auth-email-passwordless#with-otp) · [Auth rate limits](https://supabase.com/docs/guides/auth/rate-limits)
4. Add `FIRST_CLEAN_EMAIL_OTP=1` in Netlify for Functions and redeploy. Verify first-time and returning customer sign-in with an inbox outside the Supabase team.

### Enable Google sign-in for customers and admins

1. In Google Cloud, create a web OAuth client. Add `https://YOUR-PROJECT.supabase.co/auth/v1/callback` as an authorized redirect URI. Enter the client's ID and secret in the Google provider settings in Supabase. For public access, configure the Google app audience for your customers. [Supabase Google sign-in setup](https://supabase.com/docs/guides/auth/social-sign-in/auth-google)
2. In Supabase Auth URL Configuration, add `https://first-clean.netlify.app/api/auth/google/callback/*` to Redirect URLs. The wildcard covers the random identifier for each sign-in attempt. [Supabase redirect URL setup](https://supabase.com/docs/guides/auth/redirect-urls)

### Account environment variables

These variables apply to the account features. Store deployment secrets in Netlify for the **Functions** scope.

| Variable | Value |
| --- | --- |
| `SUPABASE_URL` | Supabase project HTTPS URL |
| `SUPABASE_PUBLISHABLE_KEY` | Project publishable key beginning `sb_publishable_` |
| `SUPABASE_SECRET_KEY` | Project backend key beginning `sb_secret_` |
| `FIRST_CLEAN_ADMIN_EMAIL` | The Google account approved to use Admin |
| `FIRST_CLEAN_EMAIL_OTP` | Set to `1` after setting up email delivery and code templates |
| `FIRST_CLEAN_GOOGLE_SIGN_IN` | Set to `0` if deploying email sign-in before Google setup |
| `FIREBASE_SMS_PROJECT_ID` | Dedicated Firebase project ID for mobile sign-in |
| `FIREBASE_SMS_API_KEY` | Identity Toolkit key stored in Netlify for Functions |
| `FIRST_CLEAN_FIREBASE_SMS` | Set to `1` after applying the mobile migration and configuring Firebase |
| `FIRST_CLEAN_ORIGIN` | Optional. Defaults to `https://first-clean.netlify.app` |

Keep the Supabase secret key in Netlify's environment settings. Keep the SMTP credentials and Google OAuth client secret in Supabase. The `/api/auth/google` endpoint reports which methods the deployment is configured to offer. Once both customer and admin sign-in are set up, test an order and confirm that it appears in **My Orders** and the admin dashboard.

### Local account testing

Run `node server.js` with Node.js 24 to preview the storefront at `http://127.0.0.1:8000/`. For local Google sign-in, set the same variables in the ignored `.env` file, set `FIRST_CLEAN_ORIGIN=http://127.0.0.1:8000`, and add `http://127.0.0.1:8000/api/auth/google/callback/*` to the Supabase redirect allowlist. Use a development Supabase project for test orders.

A new Supabase project starts with the catalog seed. Local orders need a separate import that maps each order to its verified Google account.
