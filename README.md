# CaterPro — Catering Service Management Platform

CaterPro is a full-stack catering marketplace for discovering fixed-price catering packages, submitting event booking requests, managing catering businesses, tracking service delivery, and paying after a completed event. The application uses a Next.js App Router client and an Express/MongoDB API.

> **Configuration required before production:** Google OAuth, Better Auth secrets, MongoDB, SSLCommerz credentials, Gemini API key, deployed callback URLs, and the final live URL must be supplied by the project owner. Third-party payment and AI services cannot be exercised without valid provider credentials.

## Technology

### Client
- Next.js 14 App Router, React 18, TypeScript
- Tailwind CSS and custom responsive CSS
- Framer Motion
- Lucide React
- Better Auth client with email/password, Google social sign-in, MongoDB adapter and JWT plugin

### Server
- Node.js, Express.js
- MongoDB with Mongoose
- Better Auth JWT/JWKS verification (RS256 signing configured to match the Express verifier)
- SSLCommerz payment initiation and server-side validation
- Gemini API integration for grounded package recommendations

## Project structure

```text
CaterPro-WorldClass-fixed 2/
├── client/                 # Next.js application
│   └── src/
│       ├── app/             # Public pages, auth route, role dashboards
│       ├── components/      # Navigation, footer, assistant, dashboard
│       └── lib/             # Better Auth client/server and API helper
└── server/
    └── src/index.js         # Express API, models, authorization and workflows
```

## Local setup

Requirements: Node.js 20+, npm, and a MongoDB database (local MongoDB or Atlas).

### 1. Configure Better Auth / client

```bash
cd client
cp .env.example .env.local
npm install
```

Set these values in `client/.env.local`:

- `MONGODB_URI`: the same MongoDB database used by the API.
- `MONGODB_DATABASE`: database name (default `caterpro`).
- `BETTER_AUTH_URL`: client origin, for example `http://localhost:3000`.
- `BETTER_AUTH_SECRET`: a unique random secret of at least 32 characters.
- `BETTER_AUTH_TRUSTED_ORIGINS`: comma-separated trusted frontend origins.
- `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`: Google OAuth credentials (optional for email/password development).
- `NEXT_PUBLIC_APP_URL`: public frontend URL.
- `NEXT_PUBLIC_API_URL`: Express API URL, including `/api`.

Only public URLs use the `NEXT_PUBLIC_` prefix. Never place database credentials, Better Auth secrets, SSLCommerz credentials, or Gemini API keys in public variables.

### 2. Configure Express API

Open a second terminal:

```bash
cd server
cp .env.example .env
npm install
npm run dev
```

Set `MONGODB_URI` to the same database as the client Better Auth adapter. Set `CLIENT_ORIGIN` to the frontend origin. Set `BETTER_AUTH_URL` to the exact Better Auth frontend origin; the API uses its `/api/auth/jwks` endpoint to verify JWTs.

### 3. Start Next.js

```bash
cd client
npm run dev
```

Open http://localhost:3000. The API health check is http://localhost:5000/api/health.

## Authentication and role setup

- New registrations receive the `customer` role. The role is not accepted from registration input.
- Create an account using the email that will be the platform administrator.
- Set `ADMIN_EMAIL` in `server/.env` to that registered email and restart the API. On startup the API promotes that account to `admin`.
- Sign in as the admin and use the Admin → Customers / Managers pages to authorize users as `manager` or change their roles.
- Managers cannot change their own role, and API endpoints check both role and resource ownership.

## Payment configuration (SSLCommerz)

Set these server-only values in `server/.env`:

- `SSLCOMMERZ_STORE_ID`
- `SSLCOMMERZ_STORE_PASSWORD`
- `SSLCOMMERZ_IS_LIVE=false` for sandbox, `true` only for approved live credentials
- `PAYMENT_SUCCESS_URL`, `PAYMENT_FAIL_URL`, `PAYMENT_CANCEL_URL`

For local development, SSLCommerz requires a publicly reachable callback URL; use a secure tunnel or a deployed API. In production, callback URLs must point to the deployed Express API. The API validates `val_id` with SSLCommerz and checks transaction ID, amount and currency before marking the booking paid. Payment is only initiated for a completed booking and a booking cannot be paid twice.

## AI assistant configuration

Set `GEMINI_API_KEY` in `server/.env`. Optionally set `GEMINI_MODEL` (default `gemini-2.0-flash`). The server passes currently published package data to the model and instructs it not to invent package prices or availability. The API key is never sent to the browser.

## Implemented application areas

- Public home, about, contact, package catalogue and package detail pages
- Database-backed package discovery with backend search, category and price filters, sorting and pagination
- Customer, manager and admin dashboard route groups
- Better Auth email/password and Google sign-in configuration, session client and JWT plugin
- Express JWT/JWKS verification and role/ownership middleware
- Manager package create/update/archive APIs with embedded menu items
- Customer booking creation, server-side total calculation, cancellation and booking detail APIs
- Manager booking state transitions: Pending → Confirmed → Preparation → In Progress → Completed; rejection is supported from Pending
- SSLCommerz payment session initiation and server-side transaction validation
- Customer review API after completed and paid bookings
- Gemini-powered CaterPro Assistant based on live published packages
- MongoDB aggregation for manager and admin dashboard analytics
- Admin user/role management, package visibility, category CRUD and transaction/bookings views
- Loading, error, not-found and unauthorized UI states; responsive dashboard layouts
- Smooth route transitions, a restrained botanical mint-leaf watermark, refined Customer Favourites cards, popular event categories, platform benefits and a catering-partner CTA
- Manager/admin package editing with structured included-menu item fields
- Interactive project compliance checklist at `/project-checklist`


