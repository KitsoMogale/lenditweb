# Managed Peer-to-Peer Rental Marketplace

## Product overview

Build a mobile-first South African website where people list clothing and tools they own and other people rent them. The company owns no listed inventory. Instead, it exclusively manages item collection, delivery, condition inspections and returns. Owners and renters do not directly exchange items.

The first launch covers one configurable service area, with expansion to other cities and a mobile app later.

## Business rules

| Rule | Initial configuration |
|---|---|
| Categories | Clothing and tools |
| Item ownership | Third-party owners |
| Daily rental fee | 10% of verified replacement value |
| Security deposit | None |
| Platform commission | 20% of rental fee, configurable |
| Logistics charge | Separate configurable fee covering all transfers |
| Currency | ZAR |
| Payout | After successful return, inspection and dispute clearance |
| Handover | Company staff at every transfer |

The platform must distinguish rental revenue, owner earnings, platform commissions, logistics fees, payment processing costs, refunds and liabilities. Price calculations and historical booking snapshots must be server-side.

**Important:** Deposit-free does not mean risk-free. The launch must have a defined loss allocation policy, verified users, value limits, contractual terms, claims processes and suitable insurance or funded protection where applicable. Never promise guaranteed protection without a legally and financially supported arrangement.

## User roles

- **Renter:** browse, filter, book, pay, track deliveries and returns, request extensions, report problems and review rentals.
- **Owner:** list items, manage availability, see rental status, earnings and payouts, and acknowledge return.
- **Operations staff:** view assigned jobs, navigate, inspect items, capture photos, verify recipient and handover codes, record custody transitions.
- **Administrator:** approve users and listings, configure pricing and service areas, assign jobs, manage payments, disputes, claims and reports.

One account may be both renter and owner. Staff/admin permissions must be granted privately by an administrator.

## Technology stack

| Layer | Technology | Purpose |
|---|---|---|
| Web + API | Next.js App Router, TypeScript | Mobile-first website, server routes and APIs |
| UI | Tailwind CSS, shadcn/ui | Accessible responsive components |
| Database | PostgreSQL, Prisma | Relational records and transactions |
| Authentication | Auth.js | Sessions and login; server-side role enforcement |
| Validation | Zod | Validate all server input |
| Image storage | Cloudinary | Listings; private, access-controlled inspection evidence |
| Payments | Paystack adapter initially; Peach Payments possible | ZAR checkout, verification, refunds and eligible payouts |
| Maps | Google Maps Platform | Service areas, addresses and routing |
| Jobs | Durable background-job mechanism | Notifications, retries, payment reconciliation, overdue checks |
| Tests | Vitest and Playwright | Domain and end-to-end tests |
| Hosting | Vercel and managed PostgreSQL | Initial deployment |

Use a **modular monolith**, not microservices. Expose well-defined APIs that a future React Native app can reuse. Do not assume a payment provider offers escrow or third-party payouts without verifying its actual terms and supported features.

## Site structure

```text
/
├── explore
│   ├── clothing
│   ├── tools
│   └── [itemId]
├── how-it-works
├── list-your-item
├── service-areas
├── safety
├── login
└── register

/dashboard
├── rentals
├── listings
├── earnings
├── notifications
├── verification
├── addresses
└── settings

/operations
├── jobs
├── collection
├── inspections
├── delivery
└── returns

/admin
├── overview
├── users
├── listings
├── bookings
├── logistics
├── payments
├── claims
└── settings
```

## Marketplace and item listing

- Homepage with clothing/tools categories, search, location, featured listings and how-it-works.
- Item cards show actual item photo, title, daily price, general area and availability.
- Detail page shows photo gallery, specifications (size for clothing; model/technical details for tools), condition, verified replacement value, daily price, calendar, service area, delivery fee, cancellation policy and total price.
- Owners submit items with images, description, condition, replacement-value evidence, collection location and availability.
- Admin verifies ownership, value, condition and eligibility before publishing.
- Keep owner addresses private from renters.

## Booking lifecycle

```text
REQUESTED
  -> AWAITING_PAYMENT
  -> PAID_CONFIRMED
  -> OWNER_COLLECTION
  -> RENTER_DELIVERY
  -> ACTIVE_RENTAL
  -> RENTER_COLLECTION
  -> RETURN_INSPECTION
  -> OWNER_RETURN
  -> COMPLETED
```

Model logistics jobs separately from booking states. Support cancellation, payment failure, overdue, damage claims, disputes and authorised exceptions. Prevent overlapping confirmed bookings using transactional database checks and concurrency protection. No booking is completed before owner return is confirmed or an authorised exception is documented.

## Company-managed logistics

Every rental has four physical transfer jobs:

1. **Owner collection:** verify owner, inspect item, take photos, record accessories and condition, capture handover code.
2. **Renter delivery:** verify renter, inspect and confirm condition, capture handover code and custody transfer.
3. **Renter collection:** check for damage, missing components and lateness, photograph and capture return code.
4. **Owner return:** final inspection, return item, obtain owner confirmation and close custody record.

Each job includes booking/item IDs, assigned staff, addresses (restricted to authorised staff), scheduled window, status, timestamps, notes and evidence. Staff should be able to complete tasks using a phone browser and camera. Optimise routes later; initially allow manual assignment and scheduling.

### Inspection fields

- Item and booking identifiers
- Inspection stage and staff member
- Date/time and location (only where necessary and consented)
- Condition checklist, original photos and notes
- Clothing: stains, tears, labels and cleaning condition
- Tools: serial number, functional check and included accessories
- Recipient verification and one-time handover PIN
- Damage/dispute flag and immutable audit trail

Inspection evidence must have private storage, authorised access, retention limits and tamper-evident records.

## Pricing and payment

For item value `V`, number of days `D`, commission fraction `C` and logistics fee `L`:

```text
rental_fee = V * 0.10 * D
platform_commission = rental_fee * C
owner_earnings = rental_fee - platform_commission
renter_total = rental_fee + L + disclosed_applicable_fees
```

Use configurable pricing rules and immutable snapshots. For example, an item valued at R2,000 rented for two days produces a R400 rental fee. With 20% commission, owner earnings are R320 and platform commission is R80, before costs. Logistics is additional.

- Calculate and validate amounts server-side.
- Initiate payment through a provider adapter.
- Confirm payments only from verified server-side payment status/webhooks, never redirect alone.
- Implement webhook signature validation and idempotency.
- Track refunds, disputes, chargebacks, settlement, owner balances and payout state.
- Release eligible owner payouts only after return inspection and claims resolution, in line with provider arrangements.
- Do not store raw payment-card information.

## Safety and risk controls

- Identity verification appropriate to risk, using a compliant provider where feasible.
- Verified owner identity and proof of ownership.
- Item-value limits for new renters; one active rental for new users.
- Digital rental agreement, cancellation and late-return policies.
- Recipient identity checks and single-use handover PINs.
- Condition photos at every transfer and documented custody chain.
- Claims workflow with evidence, review, appeal and deadlines.
- Clear policy for loss while in company custody versus while held by renter.
- Insurance or protection programme only after appropriate legal, regulatory and commercial review.
- POPIA-conscious personal-data handling, access controls and deletion/retention policy.

## Core data model

```text
User
UserRole
VerificationRecord
Address
PaymentMethodReference
PayoutAccount
Category
Item
ItemImage
ItemAttribute
AvailabilityBlock
ListingVerification
Booking
BookingPriceSnapshot
Payment
Refund
Payout
LogisticsJob
Inspection
InspectionImage
HandoverProof
RentalExtension
Dispute
ServiceArea
PricingRule
Notification
AuditLog
```

Use UUIDs, explicit foreign keys, appropriate unique constraints and indexes, timestamps, auditable state transitions and transactions for critical financial/booking operations.

## Admin and operations dashboards

Admin needs overview KPIs (bookings, active rentals, overdue returns, revenue, pending payouts, disputes), approval queues, staff assignment, service areas, fee settings and detailed audit history. Staff needs a mobile-first list of assigned jobs, item details, navigation links, inspection forms, camera upload and handover confirmation.

## Implementation milestones

1. **Foundation:** Next.js, TypeScript, UI system, Prisma/PostgreSQL, Auth.js, roles, seed data, environment configuration.
2. **Marketplace:** owner listings, approval, category browsing, search, item details and availability.
3. **Booking:** server-side pricing, conflict-safe reservation, payment adapter and checkout.
4. **Logistics:** four-job workflow, staff assignments, inspections, evidence and handover PINs.
5. **Finance and safety:** payment reconciliation, refunds, payout ledger, verification, disputes, admin tools and audit logs.
6. **Growth:** notifications, reviews, referrals, analytics and multi-area support.

Complete milestones 1–5 and conduct an operational pilot before live public bookings. Do not substitute mock payment or identity verification for live production controls.

## Codex execution instructions

Build the product incrementally as a responsive website, with a modular architecture reusable by a future mobile app. Create real database migrations, seed data, reusable components, API endpoints and business logic. Use development mock adapters for external providers until configured. Include `.env.example`, README, setup/deployment instructions and automated tests. Test pricing, access control, booking concurrency, payment idempotency, custody transitions and inspection evidence. Run tests and fix errors after each milestone. Begin with project architecture and milestone 1.
