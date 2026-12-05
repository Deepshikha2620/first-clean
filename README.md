# First Clean storefront

Run `node server.js` with Node.js 24 from this project folder. Open `http://127.0.0.1:8000/` for the storefront or `http://127.0.0.1:8000/signin` for customer and admin sign-in. Customers and admins use their mobile number and a one-time code. An account is created on a customer’s first successful sign-in.

Set `FIRST_CLEAN_ADMIN_MOBILE` to the administrator's 10-digit mobile number. For real SMS delivery, create a [Twilio Verify service](https://www.twilio.com/docs/verify/api) and set `TWILIO_VERIFY_SERVICE_SID`, `TWILIO_API_KEY_SID`, and `TWILIO_API_KEY_SECRET`. Define these values in the server environment or in the ignored local `.env` file. For local development without SMS, set `FIRST_CLEAN_LOCAL_OTP=1` before starting the server. The test code is written to the server console, and this mode only works on a loopback listener without a public origin.

The dashboard supports product photos, sizes, prices and stock quantities. Leaving a stock field blank keeps that size available without counting inventory. Checkout records Cash on Delivery orders in the customer's account and opens an order draft in WhatsApp. The customer presses **Send** in WhatsApp. Use **Accept order** and **Mark delivered** to update what customers see in **My Orders**.

The database and uploaded photos are stored in `data/`. Stop the server before copying this directory for backup. Earlier website orders can appear in the customer account after opening My Orders in the original browser, using the mobile number on the delivery details.

For hosted access, run the backend behind HTTPS with persistent storage and set `FIRST_CLEAN_ORIGIN` to the public origin, for example `https://shop.example.com`. Use `PORT`, `FIRST_CLEAN_HOST` and `FIRST_CLEAN_DATA_DIR` to match the host configuration.
