# Technical guide

The app uses Next.js App Router, TypeScript, Auth.js, Prisma and PostgreSQL. `compose.yaml` runs a local PostgreSQL container. The database schema and migrations are in `prisma/`; the seed creates clothing and tools categories. Local listing photos and evidence are stored in PostgreSQL, not Cloudinary.

## Booking and pricing

Daily rental is 10% of verified item value; platform commission is 5% of rental revenue. Logistics is R5 per kilometre actually travelled across all four staff transfers. Route estimation, actual-distance capture, final adjustments and deposit payment integrations are not implemented. The database stores a deposit record and enforces one active booking per renter; no endpoint marks a deposit verified. `lib/booking/eligibility.ts` contains calculation helpers; these do not represent verified money or routing data.

Booking and quote endpoints are deliberately closed in all environments. Earlier development booking records and historical snapshots remain in the database. The PostgreSQL `btree_gist` exclusion constraint blocks overlapping active bookings, and a trigger rejects updates to existing snapshots. These are foundations, not a complete payment or deposit workflow. Migration requires permission to install the `btree_gist` extension.

Before reopening bookings, implement provider-verified deposit balances, atomic allocation and release, server-calculated route distances, quote snapshots, payment reconciliation, and the remaining safety controls. Firebase Authentication is integrated through Auth.js using server-verified Firebase ID tokens. Images remain in PostgreSQL for development. A separate Paystack test checkout is available to administrators in development; it does not process real deposits or bookings.

## Testing

`npm test` covers pricing, deposit comparison, distance calculation, role checks and listing validation. Marketplace integration tests require the local development application and PostgreSQL. The old booking integration test must be revised for the new deposit and routing workflow.