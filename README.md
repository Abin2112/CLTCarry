# C*LT Carry store

Next.js / TypeScript storefront, PostgreSQL through Neon + Drizzle, Razorpay integration and notification queue. All work lives here; the existing `public_html` waitlist has not been changed.

## Local preview

Run `npm install`, then `npm run dev`. Open http://127.0.0.1:3000. Without configuration, development runs in DEMO mode: sample catalogue, temporary in-memory orders, simulated success/failure, no external messages and no charge. Demo orders disappear when the process restarts. Do not use demo mode for customer orders.

The flow is Home → Shop → case detail → choose three distinct perfumes → bag → Indian delivery/contact details → demo payment → confirmation. Each set starts at INR 500 for the case plus INR 999 for three distinct perfumes. Selected upgrades apply per set. Shipping is INR 69 once per order. Edit saved prices in admin. Set each image field in src/lib/fragrances.ts to a Cloudinary delivery URL. Empty fields show a vial placeholder.

## Connect Neon and Razorpay Test Mode

1. Copy `.env.example` to `.env.local` and configure secrets locally. Never commit credentials.
2. Set STORE_MODE=test, DATABASE_URL to a dedicated Neon test database's pooled URL, and APP_URL to the exact preview origin.
3. Run `npm run db:push` against the new test database, then `npm run db:seed`. Seed preserves existing rows. Review migrations before production; do not run schema push blindly against existing customer data.
4. Supply RAZORPAY_KEY_ID (`rzp_test_…`), RAZORPAY_KEY_SECRET, RAZORPAY_WEBHOOK_SECRET. Enable automatic capture in the Razorpay test dashboard.
5. Deploy to an HTTPS staging Node.js app. Configure Razorpay Test Mode webhook URL `/api/webhooks/razorpay`, events `payment.captured` and `order.paid`, with the matching webhook secret.
6. Schedule `npm run jobs` every minute on the server, or POST `/api/jobs` with `Authorization: Bearer JOBS_SECRET`. Use a random JOBS_SECRET of at least 32 characters. Jobs reconcile pending payments, release expired stock holds, and send queued notifications. Do not expose scheduler secrets in URLs.
7. Test success, failure, cancellation, reload after payment, duplicate webhooks, delayed capture and concurrent stock use before launch.

Test Mode records notification jobs as `test_recorded` without sending to real recipients. Actual Razorpay, Neon and notification-provider tests remain pending until credentials and a public webhook endpoint are supplied.

## Admin

Set ADMIN_PASSWORD (at least 16 characters) and SESSION_SECRET (at least 32 random characters). Visit `/admin`. An HTTP-only signed session expires after eight hours. Use HTTPS in staging/production. Demo catalogue is read-only. Connected admin supports prices, available stock, sample flags, perfume volumes, order review and fulfilment tracking. Catalogue names, colours and imagery currently live in `src/lib/catalog.ts` and the seed data. Admin shows orders requiring manual stock/refund review.

## Notifications

Live email uses Zoho CPaaS with ZOHO_EMAIL_API_KEY, ZOHO_EMAIL_ENDPOINT (the exact regional /v1.1/email URL from the agent API sample), a verified bare EMAIL_FROM address and optional EMAIL_FROM_NAME. Get the email-channel key from Agents > agent_1 > SMTP/API > API Setup. Verify the sender domain in Configuration > Email using the DNS records supplied by Zoho. No account password is needed. WhatsApp payment receipts are opt-in and disabled by default. See the setup below.

Notifications are separate from payment. Failed jobs retry with backoff up to five attempts. “Accepted” means accepted by the provider, not delivered; delivery-receipt integration remains a launch follow-up. Zoho email includes client_reference for tracing, not guaranteed deduplication. Zoho delivery cannot promise exactly-once behaviour after an ambiguous network timeout. Review failed jobs before manual resend.

## Design and assets

Dark oxblood, forest green and near-black surfaces with ivory typography. Locally served open-source Bodoni Moda, Pinyon Script and Instrument Serif. The existing bilingual logo and C*LT videos are reused. Case/vial artwork is original SVG illustration, clearly marked as sample. Replace with actual catalogue photos before launch. Current videos appear in the editorial film section; client hero videos can be wired into the hero after delivery.

## Launch requirements

Confirm case pricing, perfume prices/volumes, duplicate-fragrance policy, shipping/tax treatment, stock, dispatch estimates, final media, seller/support identity and approved policies. Replace all sample catalogue rows and draft policy copy. Set LIVE_LAUNCH_APPROVED=true only after review. Use separate live database/keys/webhook secret, verify live webhook and scheduler, establish backups and monitoring. Never enable live mode solely to bypass preview restrictions.

Existing waitlist/referral CSV data remains in the PHP site. Domain cutover and referral migration are not implemented. Refunds are currently handled by the merchant in Razorpay; automated refund reconciliation is not implemented. Late paid orders with unavailable stock are flagged `paid_review`. Payment-provider timeouts can require manual reconciliation. The project is not yet approved for production payments.

Host on a supported Hostinger Node.js plan or another Next.js server runtime; copying this folder into the PHP public_html directory will not run the application. Use Git and a private remote for deployment; no remote repository or public deployment was created.

## Validation

`npm test` exercises pricing, invalid selections, inventory aggregation, signatures, origin checks, demo idempotency and private order access. `npm run build` runs production compilation and TypeScript checking. Browser and connected-provider acceptance tests should be completed before launch.

## Connected payment test setup
Local `.env.local` holds the test configuration (ignored by Git). Email and WhatsApp must stay disabled with NOTIFICATIONS_ENABLED=false and WHATSAPP_ENABLED=false. Payment completion does not enqueue notifications while disabled.
Visit /admin using ADMIN_PASSWORD from the local environment file to see saved orders and last failed payment references. A failed attempt does not make an order terminal: Razorpay permits retries, and only captured payment verified server-side marks it paid. Pending orders expire after their hold window when reconciliation runs.
Configure the test webhook /api/webhooks/razorpay with the local RAZORPAY_WEBHOOK_SECRET and events payment.captured, order.paid, payment.failed. Configure the scheduler or use the admin reconciliation button to refresh pending payments and release expired stock. Neither scheduler nor hosted environment has been provisioned by local setup.
For Netlify copy the server environment values privately, set APP_URL to the exact deployed HTTPS origin, and redeploy. Never commit .env.local. Test cards and an actual successful/failed browser checkout must be verified before live launch.
Optional `npx tsx scripts/payment-smoke.ts` creates a labelled unpaid test order (and a temporary stock reservation); only run against the dedicated test database. It does not charge money or send messages.

## WhatsApp payment receipts

- Request an approved utility template with named variables customer_name, order_id, amount (formatted INR including ₹), order_status (Confirmed or Payment received, stock review pending). Keep the wording valid for both statuses. Check names against the approved Zoho API sample before enabling.
- In server environment settings set ZOHO_WHATSAPP_ENDPOINT from the WhatsApp agent sample (/v1.1/whatsapp), ZOHO_API_KEY (WhatsApp channel only), ZOHO_FROM (+country code and number) and ZOHO_ORDER_TEMPLATE_KEY. Never put these credentials in client code.
- After approval enable WHATSAPP_ENABLED and NOTIFICATIONS_ENABLED together. The master switch also enables order emails, so check email settings. Only live orders send. Connected test mode records jobs without external delivery. Demo mode does not offer opt-in.
- Register the signed Razorpay webhook at /api/webhooks/razorpay. After capture, the webhook or verified checkout schedules delivery for that payment. Schedule authenticated POST /api/jobs every few minutes with Authorization Bearer JOBS_SECRET for reconciliation and retries. Check Admin and Zoho logs. Accepted means queued by Zoho, not delivered. Use the order ID plus :whatsapp as the client reference to investigate ambiguous timeouts before manually retrying.
- Verify with a controlled order and consenting test number before public rollout. Checkout consent covers this receipt only. Keep launch campaigns separate.
