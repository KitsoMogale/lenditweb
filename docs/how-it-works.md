# How the app works

## Accounts

New accounts use Firebase email/password or Google sign-in, with verified email required. Existing local accounts can still use their old sign-in. Everyone who registers receives a customer role; the same account can submit items and eventually request rentals. Administrators are granted separately by a trusted operator. Protected pages check current roles in the database. Firebase Storage is not connected; images remain in the development database.

## Listings

An owner submits the item description, condition, size or technical details, photos, a proposed replacement value, evidence, an availability range and a collection address. The address and evidence are private to the owner and administrators. An administrator reviews the submission and records a verified value and review notes. Only approved listings in an active service area appear publicly. Owners can update the date range but cannot exclude dates held by existing requests.

## Pricing and security deposit

The daily fee is 10% of the verified replacement value. The renter chooses the number of days; the platform commission is 5% of the rental fee, and the owner earnings are the remaining 95% before any applicable costs. For example, an item verified at R2,000 costs R200 per day. A two-day rental costs R400, with R20 commission and R380 owner earnings.

Logistics is R5 per kilometre. It covers kilometres actually travelled across all four staff transfers. An upfront route estimate and the final actual distance still need to be implemented and disclosed. The deposit must cover the item's verified replacement value: for an item valued at R2,000, the renter needs at least R2,000 in eligible deposit. A deposit is a separate liability, not rental revenue. A renter can have only one active rental.

At localhost:3000/deposits signed-in users can test a Paystack deposit and request a full refund with test keys. Verify the payment after checkout, then request a refund and refresh its status. Test deposits never qualify for bookings. Withdrawals are blocked for active bookings and completed bookings awaiting a future inspection and claims clearance process. If a refund remains pending, failed, or needs attention, contact the operator; don't initiate another refund outside the app without reconciling it. No real money moves. Live deposit collection, partial deductions, clearance and production refund handling remain to be built.

## Booking requests

Booking requests are currently closed, including in development, until verified deposits and server-calculated route distances are in place. Earlier test requests and their historical price snapshots remain visible. A request is not a confirmed rental, and there is no checkout, payment or automatic expiry. The database prevents overlapping active requests for an item. The owner cannot request their own item.
