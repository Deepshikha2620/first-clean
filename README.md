# First Clean storefront

Run `node server.js` with Node.js 24 from this project folder. Open `http://127.0.0.1:8000/` for the storefront or `http://127.0.0.1:8000/signin` for customer and admin sign-in. Customers and admins use their mobile number and a one-time code. An account is created on a customer’s first successful sign-in.

Set `FIRST_CLEAN_ADMIN_MOBILE` to the administrator's 10-digit mobile number. For real SMS delivery, create a [Twilio Verify service](https://www.twilio.com/docs/verify/api) and set `TWILIO_VERIFY_SERVICE_SID`, `TWILIO_API_KEY_SID`, and `TWILIO_API_KEY_SECRET`. Define these values in the server environment or in the ignored local `.env` file. For local development without SMS, set `FIRST_CLEAN_LOCAL_OTP=1` before starting the server. The test code is written to the server console, and this mode only works on a loopback listener without a public origin.

The dashboard supports product photos, sizes, prices and stock quantities. Leaving a stock field blank keeps that size available without counting inventory. Checkout records Cash on Delivery orders in the customer's account and opens an order draft in WhatsApp. The customer presses **Send** in WhatsApp. Use **Accept order** and **Mark delivered** to update what customers see in **My Orders**.

The database and uploaded photos are stored in `data/`. Stop the server before copying this directory for backup. Earlier website orders can appear in the customer account after opening My Orders in the original browser, using the mobile number on the delivery details.

## Deploy the storefront on Netlify

Connect the GitHub repository and select `main`. `netlify.toml` builds the public files into `public/` and maps `/signin` and `/admin` to the sign-in page. If the site was uploaded manually, build with `node build-netlify.js` and deploy through the Netlify CLI or link the repository so the API function deploys with the pages.

The Netlify function forwards `/api/` and uploaded product photos to the Node backend. To enable accounts, orders, and admin tools:

For the existing First Clean site, [review the Render deployment](https://render.com/deploy?repo=https://github.com/Deepshikha2620/first-clean). The blueprint prepares the settings below for one paid Node service with a 1 GB persistent disk. Enter the admin mobile and Twilio values in Render's private fields.

1. Run `node server.js` on a Node.js 24 host with HTTPS and a persistent volume. Set `FIRST_CLEAN_HOST=0.0.0.0`, `PORT` to the host's service port, and `FIRST_CLEAN_DATA_DIR` to the mounted volume. Keep the database and the uploaded photos together. Set `FIRST_CLEAN_ORIGIN` to the exact storefront origin, currently `https://first-clean.netlify.app`.
2. Set `FIRST_CLEAN_ADMIN_MOBILE` and the three Twilio Verify variables in the backend host's environment. The backend sends real codes by SMS. The local test-code mode is only for local development.
3. Add `FIRST_CLEAN_BACKEND_URL` in Netlify's environment variables with Functions scope. Use the backend's HTTPS origin, without a path. Redeploy `main` after saving it.

Open `/signin` on the deployed site to check the page. `GET /api/auth/otp` should return `{"available":true,"local":false}` when SMS is configured on the connected backend. The existing local `data/` directory stays private and is not deployed by Netlify.
