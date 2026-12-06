# First Clean storefront

First Clean is a static storefront with a Hindi and English catalog. Checkout opens a prefilled WhatsApp message for cash-on-delivery orders and creates a printable receipt. Customers tap **Send** in WhatsApp. The shop confirms the order in the same chat.

The public files live in `site/`. Edit `site/products.js` to update products, sizes, and prices.

## Deploy on Cloudflare Workers

In the `first-clean` Worker, open **Settings → Builds** and connect the GitHub repository `Deepshikha2620/first-clean`. Use these settings.

| Setting | Value |
| --- | --- |
| Production branch | `main` |
| Root directory | Repository root |
| Build command | Leave blank |
| Deploy command | `npx wrangler deploy` |

`wrangler.jsonc` tells Cloudflare to publish `site/` as static assets. Pushes to `main` deploy when the Git connection and production builds are enabled. [Cloudflare Workers Builds](https://developers.cloudflare.com/workers/ci-cd/builds/#connect-an-existing-worker)

## Local preview

Run `npx wrangler dev --port 8000` from the repository root. Open `http://localhost:8000/`.
