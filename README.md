# Mint Dental

Fictional portfolio demo. Use synthetic data only. The dashboard is open by design. Each browser has a random workspace ID stored in localStorage. This is not patient authentication. Demo workspaces expire after 90 days without writes.

## Run locally

Use Node 24 and npm. Run npm ci on a new checkout, then npm run dev. Open http://127.0.0.1:8787. Restart after frontend edits. Run node test.mjs in a second terminal for the API smoke test.

## Deploy to Cloudflare

Push to `main` to update the [live demo](https://mint-dental-demo.karthiknani347.workers.dev/). Cloudflare Workers Builds runs `npm run build:cloudflare` and then `npx wrangler deploy`. Check the Builds tab of the mint-dental-demo Worker for progress and logs.

For a manual deployment from the same account, run `npx wrangler login` and then `npm run deploy`. Forks should replace the D1 database ID in wrangler.jsonc with their own. The Worker creates its table on first use.

## Demo walkthrough

Open Mint AI and choose Opening hours, submit a contact enquiry, book tomorrow and open Dashboard. Calendar defaults to tomorrow. Notifications shows previews. Mark a visit complete to add its listed fee to revenue. Use My visits to reschedule or cancel a personal booking. All times use UTC. Staff can block entire days. Hourly checks queue one reminder within 24 hours before each non-sample visit.

## Optional provider testing

No secrets required for the FAQ fallback or previews. For local provider testing create .dev.vars with one NAME=value per line. For a private deployment use npx wrangler secret put NAME for each setting. Keep paid integrations disabled on public demos until you add abuse protection, authentication and rate limits.

- Mint AI uses five local menu options and does not submit chat messages. For direct chat API requests, OPENAI_API_KEY enables gpt-4o-mini for service questions. Only the current question is sent.
- RESEND_API_KEY, FROM_EMAIL (verified sender), TEST_EMAIL enable email to a fixed test inbox.
- WA_TOKEN, WA_ID (phone number ID), WA_VERSION (Graph version including v), TEST_PHONE (international digits) enable opted-in WhatsApp text notifications to a fixed test phone. Use an active customer service window. Outside that window Meta requires approved templates, which this demo does not implement.

Accepted means the provider accepted the API request. Delivery and retries are not tracked. No incoming WhatsApp webhook. Customer UI supports English and Spanish. Dashboard and notification previews use English.

Portrait from [Pexels](https://www.pexels.com/photo/774909/).
