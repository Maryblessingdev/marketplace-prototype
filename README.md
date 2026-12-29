# Marketplace

A React, TypeScript, and Vite portfolio prototype for discovering and booking
services across seven marketplace categories.

## Demo scope

The prototype includes category navigation, category-specific and all-category
search, sample search results, listing details, booking contact details, and a
simulated payment/confirmation flow. The landing page also includes local
personalized discovery, weekend discovery, saved listings, a customer booking
history, and browser-local activity tracking.

Nightlife listings are bars and clubs with reservation-style search, separate
from ticketed event listings.

## Demo boundaries

Inventory, preferences, saved listings, transaction records, cancellations,
refund status, and analytics are stored in this browser. Personalization uses a
transparent local ranking demo based on selected interests, search activity,
saved listings, and location text; it is not a connected AI model.

No real authentication, AI/recommendation service, geolocation, supplier
inventory, live payment gateway, escrow engine, supplier system, email/push
notification, or refund processing service is connected. Checkout opens a local
hosted-gateway simulation with card, bank transfer, mobile money, and USSD
methods; it does not open Flutterwave or collect payment credentials.
Cancelling a demo booking moves it to Cancelled immediately and sets its refund
status to pending; a refund is only marked complete when a completion update is
recorded. No funds move. Do not enter sensitive information.

Loyalty and rewards are not implemented: the PRD lists them as out of scope,
and no approved earning or redemption rules are defined.

The Weekend section uses the browser's local timezone and platform-wide demo
inventory unless a location is selected. Demo event dates are generated for the
applicable upcoming weekend.

## Project structure

- `src/app` contains app composition and hash-based navigation.
- `src/features` contains discovery, the seven category search definitions,
  booking dashboards, and checkout.
- `src/services` contains demo inventory, discovery ranking, demo transactions,
  and event tracking.
- `src/types` contains shared marketplace types.
- `src/styles` contains the responsive global styles.

## Scripts

- `npm run dev` starts the Vite development server.
- `npm run build` runs the TypeScript build and creates a production bundle.
- `npm run lint` runs ESLint.
- `npm run preview` serves the production bundle locally.
# marketplace-prototype
A functional, responsive multi-category marketplace prototype featuring personalised discovery, search, booking and simulated payments.
