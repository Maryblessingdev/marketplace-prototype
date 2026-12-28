# Marketplace

A React, TypeScript, and Vite portfolio prototype for discovering and booking
services across seven marketplace categories.

## Demo scope

The current Now-phase prototype includes category navigation, category-specific
search forms, sample search results, listing details, booking contact details,
and a simulated payment/confirmation flow. Demo inventory and transaction
records are stored in the browser. No real payment, escrow, supplier,
notification, or inventory service is connected; do not enter sensitive data.

Personalised discovery, Happening This Weekend, booking history/dashboard, and
wishlist functionality are not implemented in this phase.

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
