# HandiGo! — Client

**HandiGo!** is a home and device repair marketplace where customers find
admin-approved repair services, book visits from verified technicians, track
every job, and pay securely with Stripe **only after the repair is marked
complete**. Technicians manage their services and incoming requests, while
admins review listings, users, bookings and payment records from a dedicated
dashboard.

The app is built with **Next.js 16 (App Router)**, **React 19**, **Tailwind CSS
v4**, **Better Auth** (email/password, Google OAuth and JWT/JWKS) and
**MongoDB**.

## Live links

| Service | URL |
| --- | --- |
| **Live client (frontend)** | https://handigo-client-by-nadim.vercel.app |
| **Live API (backend)** | https://handigo-server-by-nadim.vercel.app |
| **API health check** | https://handigo-server-by-nadim.vercel.app/health |
| **Client repository** | https://github.com/Code-Instyle-with-Nadim/Handigo-by-Nadim-Client |
| **Server repository** | https://github.com/Code-Instyle-with-Nadim/Handigo-Server-by-Nadim |

## Admin credentials (demo account)

The live database and the server seed script include these ready-to-use demo
accounts. All seeded accounts share the password `SeedUser123`.

| Role | Email | Password |
| --- | --- | --- |
| **Admin** | `seed.admin@handigo.test` | `SeedUser123` |
| Customer | `seed.customer@handigo.test` | `SeedUser123` |
| Customer | `seed.customer2@handigo.test` | `SeedUser123` |
| Customer | `seed.customer3@handigo.test` | `SeedUser123` |
| Technician | `seed.tech1@handigo.test` | `SeedUser123` |
| Technician | `seed.tech2@handigo.test` | `SeedUser123` |
| Technician | `seed.tech3@handigo.test` | `SeedUser123` |

> Public sign-up only allows the `customer` and `technician` roles. Admin
> accounts are promoted directly in MongoDB (or created by the server seed
> script) and are never selectable from the sign-up form.

## Key features

- **Role-based dashboards** — separate, purpose-built workspaces for customers,
  technicians and admins, with a collapsible sidebar, responsive layouts and
  protected routes.
- **Authentication & authorization** — Better Auth email/password and optional
  Google sign-in, seven-day session cookie cache, short-lived JWT minted for
  backend calls, and server-side JWT verification against the client JWKS.
- **Service catalogue** — public browsing of approved & available services with
  keyword search, category filter, service-mode filter, sorting, pagination and
  detailed service pages.
- **Service management for technicians** — create listings with image uploads
  (ImgBB), edit or delete own services, and track approval status. New listings
  start as **Pending** and only appear publicly after admin approval.
- **Admin approval workflow** — approve, reject, search and filter technician
  listings before they go live.
- **Booking lifecycle** — customers send a booking request for a service;
  technicians move jobs through `requested → accepted → in-progress →
  completed` (or reject); customers can cancel requested bookings. Ownership is
  always derived from the verified JWT, never from request body fields.
- **Pay-after-service payments** — checkout is enabled only for the customer's
  completed, unpaid booking. The client starts a Stripe Checkout Session through
  the Express API, and the payment status page polls the backend until the
  Stripe webhook has confirmed the receipt.
- **Admin oversight** — manage users and roles, view every booking, and monitor
  confirmed payment transactions.
- **Analytics dashboards** — custom SVG/CSS bar charts and donut charts for
  revenue, booking volume, request activity, booking status mix and service
  approval status.
- **Profile & settings** — update name, phone, area, bio and profile photo, with
  role and email intentionally locked after sign-up.
- **Polished, recruiter-friendly design** — a cohesive HandiGo! brand system
  (deep navy, royal blue gradients, warm gold accents), high-contrast light and
  dark themes, consistent spacing and alignment, responsive mobile cards, and
  clear visual hierarchy.
- **Working light / dark mode** — `next-themes` with system preference detection
  and localStorage persistence (`handigo-theme`), an accessible toggle in the
  public header, mobile navigation and dashboard top bar, and theme-aware toasts
  and native controls.
- **Built-in states & resilience** — route-level loading skeletons across ~24
  routes, error boundaries, custom 404, toast notifications, accessible focus
  states and reduced-motion-friendly interactions.
- **Company & legal pages** — About, Privacy Policy and Terms of Service.
- **Auth-aware navigation** — signed-in users are redirected away from
  sign-in/sign-up pages based on their role; protected dashboard routes redirect
  guests to sign-in with a safe `redirect` parameter.

## Tech stack & npm packages

### Runtime dependencies (`package.json`)

| Package | Why it is used |
| --- | --- |
| `next` | Next.js App Router framework — server components, server actions, route handlers and image optimization. |
| `react`, `react-dom` | React 19 UI runtime. |
| `better-auth` | Authentication (email/password, Google OAuth, sessions, JWT plugin). |
| `@better-auth/mongo-adapter` | Stores Better Auth users, sessions, accounts and verification records in MongoDB. |
| `mongodb` | Official MongoDB driver used by the Better Auth adapter. |
| `tailwindcss` + `@tailwindcss/postcss` | Utility-first styling and PostCSS pipeline (Tailwind v4). |
| `shadcn` + `@base-ui/react` | Accessible headless UI primitives and shadcn component foundations. |
| `class-variance-authority`, `cn` | Variant-driven component classes and conditional class merging. |
| `tw-animate-css` | Utility animation classes for Tailwind v4. |
| `lucide-react` | Consistent icon set across the UI. |
| `sonner` | Toast notifications for auth, booking and payment feedback. |
| `next-themes` | Light / dark / system theme switching. |
| `date-fns` | Date formatting and relative date helpers. |

### Development dependencies

| Package | Why it is used |
| --- | --- |
| `typescript`, `@types/node`, `@types/react`, `@types/react-dom` | Type safety and editor tooling. |
| `eslint`, `eslint-config-next` | Next.js lint rules and code quality checks. |
| `prettier`, `prettier-plugin-tailwindcss` | Consistent formatting and Tailwind class sorting. |

## Getting started

### Prerequisites

- Node.js **20+** and npm
- A MongoDB database (the live project uses MongoDB Atlas)
- Optional: the HandiGo! Express API running locally on
  `http://localhost:5000` (see the
  [server repository](https://github.com/Code-Instyle-with-Nadim/Handigo-Server-by-Nadim))

### Local setup

```bash
npm install
cp .env.example .env.local
# Fill in the values in .env.local (never commit this file)
npm run dev
```

Open `http://localhost:3000`.

Next.js loads `.env.local` automatically. It is already listed in `.gitignore`
(along with every other `.env*` file except `.env.example`), so local secrets
are never tracked by git. Production values are configured in the Vercel
project's Environment Variables dashboard — not in source control.

## Environment variables

Copy `.env.example` to `.env.local` and configure:

| Variable | Required | Description |
| --- | --- | --- |
| `BETTER_AUTH_SECRET` | Yes | Long random secret used by Better Auth to sign sessions/encrypted cookies. Generate with `openssl rand -base64 32`. |
| `BETTER_AUTH_URL` | Yes | Public base URL of this Next.js app, e.g. `http://localhost:3000` or the live Vercel URL. Must match the backend's `BETTER_AUTH_URL` so JWT issuer/audience and JWKS URL line up. |
| `NEXT_PUBLIC_BETTER_AUTH_URL` | Recommended | Browser-visible base URL used by the Better Auth client; normally the same value as `BETTER_AUTH_URL`. |
| `MONGODB_CONNECT_URI` | Yes | MongoDB connection string used by the Better Auth adapter (`MONGODB_URI` is also accepted as a fallback). |
| `MONGODB_DB` | No | Database name. Defaults to `Handigo`. |
| `MONGODB_TRANSACTIONS` | No | `true` only on a replica set (MongoDB Atlas); keep `false` for a standalone local mongod. |
| `MONGODB_BACKEND_URI` | Yes | Base URL of the Express API, e.g. `http://localhost:5000` locally or `https://handigo-server-by-nadim.vercel.app` in production. |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Optional | Enables Google social sign-in. Authorized redirect URI: `{BETTER_AUTH_URL}/api/auth/callback/google`. |
| `IMAGE_BB_API_KEY`, `IMAGE_BB_API_URL` | Yes for uploads | ImgBB API key and upload endpoint (`https://api.imgbb.com/1/upload`). Used only by the server-side `/api/upload-image` route; never exposed to the browser. |

> **Stripe keys are not stored in the client.** `STRIPE_SECRET_KEY` and
> `STRIPE_WEBHOOK_SECRET` live only in the server repository's `.env` /
> server-side environment variables. The client only talks to the Express API,
> which creates Checkout Sessions and verifies webhook receipts.

### Local development with the live/local API

- Use `MONGODB_BACKEND_URI=http://localhost:5000` while developing against the
  local Express server.
- Use `MONGODB_BACKEND_URI=https://handigo-server-by-nadim.vercel.app` to talk
  to the deployed API.
- The client's Better Auth URL must match the backend's `BETTER_AUTH_URL`
  (e.g. both `http://localhost:3000` locally).

## Auth & security notes

- **Session & JWT flow** — Better Auth issues the session cookie; server
  components/actions call `auth.api.getToken()` to mint a JWT and send it as
  `Authorization: Bearer <token>` to the Express API. The API verifies the JWT
  signature using the JWKS at `{BETTER_AUTH_URL}/api/auth/jwks` and validates
  issuer/audience.
- **Role rules** — email/password sign-up accepts only `customer` or
  `technician`; the server normalizes any other value to `customer`. New Google
  accounts default to `customer`. Roles and emails cannot be changed through
  profile updates.
- **Image uploads** — `/api/upload-image` requires an authenticated Better Auth
  session before forwarding an image to ImgBB, so the server-side ImgBB key
  cannot be abused by anonymous visitors. Files are validated for image MIME
  type and a 5 MB size limit.
- **Safe redirects** — `lib/redirects.ts` only allows same-origin relative
  redirect paths after sign-in.
- **Route protection with Next.js 16 Proxy** — `proxy.ts` runs optimistic
  cookie-presence checks before rendering: guests requesting `/dashboard` or any
  nested route are redirected to `/sign-in?redirect=<path>`; signed-in visitors
  hitting `/sign-in` or `/sign-up` (without a `redirect` parameter) are sent to
  `/dashboard`. Real session and role authorization remains server-side in every
  dashboard page via `getServerSession()`.
- **Payment origin** — `lib/request-origin.ts` derives the public origin from
  forwarded host headers (correct behind Vercel/proxies) when building Stripe
  success/cancel URLs.
- **Secrets hygiene** — no credentials are committed; `.env.local` is ignored
  and `.env.example` contains placeholders only.

## Available scripts

| Script | Description |
| --- | --- |
| `npm run dev` | Start the Next.js development server. |
| `npm run build` | Create a production build. |
| `npm run start` | Serve the production build. |
| `npm run lint` | Run ESLint. |
| `npm run typecheck` | Run TypeScript checks with `tsc --noEmit`. |
| `npm run format` | Format TypeScript/TSX files with Prettier. |

## Project structure

```text
app/
  (auth)/                  # Sign in, sign up and terms pages
  about/, privacy/         # Public company & legal pages
  services/                # Catalogue and service detail pages
  payment/[status]/        # Webhook-verified payment result pages
  dashboard/
    admin/                 # Overview, users, approval queue, bookings, transactions
    customer/              # Overview, bookings, payments
    technician/            # Overview, requests, my services, add service
    profile/               # Shared profile & settings
  api/
    auth/[...all]/         # Better Auth route handler
    upload-image/          # Session-protected ImgBB upload proxy
  layout.tsx, page.tsx     # Root layout and marketing home page
components/
  auth/, site/, dashboard/, shared/, ui/
proxy.ts                   # Next.js 16 Proxy: optimistic dashboard/auth route guard
lib/
  auth.ts                  # Better Auth server config + JWT plugin
  auth-client.ts           # Better Auth React client
  auth-token.ts            # Mint JWT for backend calls
  backend.ts               # Server-side Express API client
  mongodb.ts               # MongoDB client/database singleton
  public-services.ts       # Public catalogue queries
  request-origin.ts        # Stripe redirect origin helper
  roles.ts, redirects.ts, format.ts, site-data.ts, ...
public/                    # Static assets
```

## Demo data & seeding

Demo users, services, bookings and payment history are created by the server's
idempotent seed script:

```bash
# from the handigo-server-by-nadim repository
npm run seed
```

The script refreshes only records tagged with `seedSource: "handigo-seed"` and
never deletes real data.

## Deployment

The client is deployed on **Vercel** at
**https://handigo-client-by-nadim.vercel.app**.

- Add the environment variables listed above to the Vercel project for the
  Production environment (values differ from local development).
- Set `BETTER_AUTH_URL` and `NEXT_PUBLIC_BETTER_AUTH_URL` to the deployed
  client URL, and `MONGODB_BACKEND_URI` to the deployed API URL.
- Add `https://handigo-client-by-nadim.vercel.app/api/auth/callback/google` to
  the Google Cloud OAuth client if Google sign-in is enabled.
- Ensure the Stripe webhook in the Stripe Dashboard points to the server's
  `https://handigo-server-by-nadim.vercel.app/api/webhooks/stripe` and that
  `STRIPE_WEBHOOK_SECRET` matches the endpoint's signing secret.

## Author

Built by **Code Instyle with Nadim**.
