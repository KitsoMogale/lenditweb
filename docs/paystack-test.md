# Paystack test checkout

This integration is a development-only connection test. It uses a fixed simulated R10 checkout and cannot create or verify a security deposit, enable bookings, pay an owner, issue refunds or process live payments. Requests require an administrator account, a local `AUTH_URL` and a Paystack secret key beginning `sk_test_`. Production mode and live keys are rejected.

## Set up

1. Add `PAYSTACK_SECRET_KEY=sk_test_...` to the ignored `.env.local` file. Do not share or commit the secret. The hosted checkout is initialized on the server and does not currently use the public key.
2. Start PostgreSQL, run `npm run db:migrate`, and start `npm run dev`. Sign in with an existing administrator account. See `getting-started.md` if you need to create an administrator.
3. Open `/admin/payments` and select **Start R10 test checkout**. Use Paystack's South Africa test card details from https://paystack.com/docs/v2/za/developer-tools/integration/test-payments . Never enter a real card number in the test checkout.
4. Return to the admin page. Click **Verify with Paystack** beside the test payment. The page shows success only after the server checks the reference, amount, currency, test mode and success status directly with Paystack. A return to the page alone does not confirm a payment. Test payments are recorded separately from actual financial and deposit records.

## Webhook testing

`/api/paystack/webhook` accepts signed test-mode notifications. It verifies the current Paystack signature using `PAYSTACK_WEBHOOK_SIGNING_SECRET` when configured, or the legacy signature using the test secret key when the modern header is absent. A valid event is checked against Paystack's verification API before updating a test payment. Repeated events do not duplicate the audit record. The handler returns an error on verification failure so Paystack can retry.

A localhost address is not reachable by Paystack. For a webhook test, a secure public HTTPS tunnel to your local server must be set up separately and its URL configured in Paystack's test-mode dashboard. Generate a separate test webhook signing secret there and add it as `PAYSTACK_WEBHOOK_SIGNING_SECRET` in `.env.local`. Never put the secret in the repository. Do not use the public pre-launch site as a webhook endpoint; it is a separate static page.

Production payment collection still requires provider confirmation, a real payment and deposit ledger, refund and dispute handling, provider-specific preauthorization rules, reconciliation, idempotency throughout, security review and an operational pilot. See https://paystack.com/docs/payments/webhooks/ and https://paystack.com/docs/payments/verify-payments/ .
