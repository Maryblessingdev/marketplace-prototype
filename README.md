# Marketplace

A React, TypeScript, and Vite portfolio prototype for discovering and booking
services across seven marketplace categories.

## Demo scope

The prototype includes category navigation, category-specific and all-category
search, sample search results, listing details, booking contact details, and a
simulated payment/confirmation flow. The landing page also includes local
personalized discovery, weekend discovery, saved listings, a booking dashboard,
and browser-local product insights.

## Demo boundaries

Inventory, preferences, saved listings, transaction records, refund requests,
and analytics are stored in this browser. Personalization uses a transparent
local ranking demo based on selected interests, search activity, saved listings,
and location text; it is not a connected AI model.

No real authentication, AI/recommendation service, geolocation, supplier
inventory, payment gateway, escrow, supplier dashboard, email/push notification,
or refund processing service is connected. A cancellation/refund action records
a request only; it does not cancel a reservation or move funds. Do not enter
sensitive information.

The Weekend section uses the browser's local timezone and platform-wide demo
inventory unless a location is selected. Demo event dates are generated for the
applicable upcoming weekend.

## Project structure

- `src/app` contains app composition and hash-based navigation.
- `src/components/ui` is for reusable interface primitives.
- `src/features` contains discovery, the seven category search definitions,
  booking, and checkout.
- `src/services` contains demo inventory, demo transactions, and event tracking.
- `src/types` contains shared marketplace types.
- `src/assets` and `src/styles` hold static assets and global styles.

## Scripts

- `npm run dev` starts the Vite development server.
- `npm run build` runs the TypeScript build and creates a production bundle.
- `npm run lint` runs ESLint.
- `npm run preview` serves the production bundle locally.
# marketplace-prototype
A functional, responsive multi-category marketplace prototype featuring personalised discovery, search, booking and simulated payments.
