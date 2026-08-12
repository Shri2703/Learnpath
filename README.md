# LearnPath — Online Course Platform (MERN + Razorpay)

A full-stack, production-style online learning platform (Udemy-style) built with MongoDB, Express,
React, and Node.js. Admins create courses with modules and lessons; students browse, purchase courses
through Razorpay, and get access to protected course content after a **server-verified** payment.

This is a real end-to-end system — courses, students, enrollments, and payments all live in MongoDB,
and course access is enforced by the backend, not the frontend.

## Table of Contents

- [Project Overview](#project-overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
- [Database Schema](#database-schema)
- [Installation](#installation)
- [Environment Variables](#environment-variables)
- [Running the Backend](#running-the-backend)
- [Running the Frontend](#running-the-frontend)
- [MongoDB Setup](#mongodb-setup)
- [Razorpay Setup](#razorpay-setup)
- [Seed Database](#seed-database)
- [Admin & Demo Credentials](#admin--demo-credentials)
- [API Documentation](#api-documentation)
- [Payment Flow](#payment-flow)
- [Security Considerations](#security-considerations)
- [Production Deployment](#production-deployment)
- [Known Limitations](#known-limitations)
- [Recommended Production Improvements](#recommended-production-improvements)

## Project Overview

- **Students** register, browse the course catalog, preview free lessons, purchase courses via
  Razorpay, and track their learning progress lesson by lesson.
- **Admins** log in through a separate portal, create/edit/publish courses, build curriculum
  (modules → lessons), and monitor students, enrollments, and payments from a dashboard.
- **Payments** are processed via Razorpay Checkout. The backend creates the order, the client opens
  Razorpay's checkout UI, and the backend independently verifies the payment signature (HMAC SHA256)
  before creating an enrollment. The frontend never dictates price or enrollment status.

## Features

- JWT authentication via secure HTTP-only cookies, with role-based authorization (`ADMIN` / `STUDENT`)
- Course catalog with search, category/level/price/rating filters, sorting, and pagination
- Course details page with curriculum preview, free preview lessons, and locked paid content
- Razorpay order creation + server-side signature verification + idempotent enrollment creation
- Student dashboard with enrolled courses, completion stats, and progress bars
- Lesson player with sidebar curriculum, next/previous navigation, and completion tracking
- Admin dashboard with revenue, enrollment, and student stats
- Admin course + curriculum (modules/lessons) management with reordering, publish/unpublish
- Admin student management (activate/deactivate) and payment history
- Centralized error handling, Zod request validation, rate limiting, Helmet, Mongo sanitization

## Tech Stack

**Frontend:** React 18, Vite, Tailwind CSS, React Router, Axios, React Hook Form + Zod, Framer Motion,
Lucide React, Context API, react-hot-toast

**Backend:** Node.js, Express, MongoDB, Mongoose, JWT, bcryptjs, cookie-parser, CORS, Helmet,
express-rate-limit, express-mongo-sanitize, Zod, Razorpay Node SDK, Morgan

## Architecture

```
course-platform/
├── client/                 React (Vite) frontend
│   └── src/
│       ├── components/     Reusable UI (common, course, layout)
│       ├── layouts/        PublicLayout, AdminLayout
│       ├── pages/          Route-level pages (public, student, admin)
│       ├── features/       Feature-specific UI (payment flow, admin curriculum editor)
│       ├── context/        AuthContext (global auth state)
│       ├── hooks/          useAuth, useDebounce
│       ├── services/       Axios-based API clients
│       ├── routes/         ProtectedRoute / StudentRoute / AdminRoute guards
│       └── utils/          Formatters, validation schemas
│
├── server/                 Express REST API
│   └── src/
│       ├── config/         env, db, razorpay
│       ├── models/         Mongoose schemas
│       ├── middleware/     auth, validation, rate limiting, error handling
│       ├── validators/     Zod schemas per resource
│       ├── services/       Business logic (DB access lives here, not in routes)
│       ├── controllers/    Thin HTTP layer calling services
│       ├── routes/         Express routers
│       └── seed/           Database seed script
│
└── README.md
```

Request flow: **Route → Controller → Service → Model** — no database logic in routes or controllers.

## Database Schema

| Model | Key fields | Notes |
|---|---|---|
| **User** | name, email (unique), password (hashed, bcrypt), role (`ADMIN`\|`STUDENT`), isActive | Password hashed via `pre('save')` hook |
| **Course** | title, slug (unique), price, originalPrice, category, level, language, instructor, isPublished | Text index on title/description; compound index on category+level+isPublished |
| **Module** | course (ref), title, order | Indexed on `course + order` |
| **Lesson** | module (ref), course (ref), title, videoUrl, content, duration, resources[], isPreview, order | Indexed on `module + order` |
| **Enrollment** | student (ref), course (ref), payment (ref), progress, completedLessons[], completed | **Unique compound index on `student + course`** prevents duplicate enrollment |
| **Payment** | student (ref), course (ref), razorpayOrderId (unique), razorpayPaymentId (unique, sparse), razorpaySignature, amount (paise), status | Status: `CREATED`\|`PENDING`\|`SUCCESS`\|`FAILED`\|`REFUNDED` |

## Installation

Requires Node.js 18+ and a MongoDB connection (local or Atlas).

```bash
git clone <this-repo>
cd course-platform
npm run install:all      # installs server + client dependencies
```

Or individually:

```bash
cd server && npm install
cd ../client && npm install
```

## Environment Variables

**`server/.env`** (copy from `server/.env.example`):

```env
PORT=5000
NODE_ENV=development

MONGODB_URI=mongodb://127.0.0.1:27017/course-platform
# or an Atlas URI: mongodb+srv://<user>:<password>@<cluster>.mongodb.net/course-platform

JWT_SECRET=replace_with_a_long_random_secret_string
JWT_EXPIRES_IN=7d
JWT_COOKIE_EXPIRES_DAYS=7

RAZORPAY_KEY_ID=rzp_test_xxxxxxxxxxxx
RAZORPAY_KEY_SECRET=your_razorpay_key_secret

CLIENT_URL=http://localhost:5190
```

**`client/.env`** (copy from `client/.env.example`):

```env
VITE_API_URL=http://localhost:5000/api
VITE_RAZORPAY_KEY_ID=rzp_test_xxxxxxxxxxxx
```

`VITE_RAZORPAY_KEY_ID` is the **public** key ID only — safe to expose in the frontend. The secret key
(`RAZORPAY_KEY_SECRET`) must only ever live in `server/.env` and is never sent to the client.

## Running the Backend

```bash
cd server
npm run dev      # nodemon, auto-restarts on change — http://localhost:5000
# or
npm start        # production mode
```

## Running the Frontend

```bash
cd client
npm run dev       # http://localhost:5190 (see client/vite.config.js)
```

Or from the repo root, run both together:

```bash
npm run install:all
npm run dev        # concurrently runs server + client
```

> Note: the Vite dev server is pinned to port **5190** (`strictPort: true` in `client/vite.config.js`)
> so it matches the CORS origin configured on the backend (`CLIENT_URL`). If you change one, update
> the other.

## MongoDB Setup

**Option A — MongoDB Atlas (recommended for quick start):**
1. Create a free cluster at [mongodb.com/atlas](https://www.mongodb.com/atlas).
2. Create a database user and allow your IP (or `0.0.0.0/0` for local dev).
3. Copy the connection string and set it as `MONGODB_URI` in `server/.env`, adding `/course-platform`
   as the database name before the `?` query params.

**Option B — Local MongoDB:**
1. Install [MongoDB Community Server](https://www.mongodb.com/try/download/community).
2. Run it as a service (default port `27017`).
3. Use `MONGODB_URI=mongodb://127.0.0.1:27017/course-platform`.

## Razorpay Setup

1. Create a free account at [razorpay.com](https://razorpay.com) and switch to **Test Mode**.
2. Go to **Settings → API Keys** and generate a test key pair.
3. Put `RAZORPAY_KEY_ID` + `RAZORPAY_KEY_SECRET` in `server/.env`.
4. Put the same `RAZORPAY_KEY_ID` (public only) in `client/.env` as `VITE_RAZORPAY_KEY_ID`.
5. Use [Razorpay's test cards](https://razorpay.com/docs/payments/payments/test-mode/) to complete a
   checkout, e.g. card `4111 1111 1111 1111`, any future expiry, any CVV, and any OTP.

Until real test keys are configured, the app runs fully except course checkout (order creation will
fail with a Razorpay auth error, since the SDK has no valid credentials).

## Seed Database

Populates an admin user, a demo student, and 3 full courses (with modules, lessons, and preview
content):

```bash
cd server
npm run seed
```

This **clears existing data** in the connected database before seeding — don't run it against a
database you care about.

## Admin & Demo Credentials

| Role | Email | Password |
|---|---|---|
| Admin | `admin@example.com` | `Admin@123` |
| Demo Student | `student@example.com` | `Student@123` |

> These are development/demo credentials created by the seed script. **Change or remove them before
> any production deployment.**

## API Documentation

Base URL: `http://localhost:5000/api`. All responses follow:

```json
{ "success": true, "message": "...", "data": { } }
{ "success": false, "message": "...", "error": null }
```

### Auth
| Method | Path | Access | Description |
|---|---|---|---|
| POST | `/auth/register` | Public | Register a student |
| POST | `/auth/login` | Public | Student login |
| POST | `/auth/admin/login` | Public | Admin login |
| POST | `/auth/logout` | Public | Clears auth cookie |
| GET | `/auth/me` | Authenticated | Current user |

### Courses
| Method | Path | Access | Description |
|---|---|---|---|
| GET | `/courses` | Public | List/search/filter/sort published courses |
| GET | `/courses/:id` | Public | Course details by id or slug (locks non-preview lessons if not enrolled) |
| POST | `/courses` | Admin | Create course |
| PUT | `/courses/:id` | Admin | Update course |
| DELETE | `/courses/:id` | Admin | Delete course (blocked if it has enrollments) |
| PATCH | `/courses/:id/publish` | Admin | Publish/unpublish |

### Modules & Lessons
| Method | Path | Access |
|---|---|---|
| POST `/courses/:courseId/modules` | Admin | Create module |
| PATCH `/courses/:courseId/modules/reorder` | Admin | Reorder modules |
| PUT `/modules/:id` | Admin | Update module |
| DELETE `/modules/:id` | Admin | Delete module (cascades lessons) |
| POST `/modules/:moduleId/lessons` | Admin | Create lesson |
| PATCH `/modules/:moduleId/lessons/reorder` | Admin | Reorder lessons |
| PUT `/lessons/:id` | Admin | Update lesson |
| DELETE `/lessons/:id` | Admin | Delete lesson |

### Enrollment (student)
| Method | Path | Description |
|---|---|---|
| GET | `/enrollments` | List my enrollments |
| GET | `/enrollments/:courseId` | Curriculum + progress for the learning page |
| POST | `/enrollments/:courseId/progress` | Mark a lesson complete/incomplete |

### Payments (student)
| Method | Path | Description |
|---|---|---|
| POST | `/payments/create-order` | Create a Razorpay order (price read from DB, never from the client) |
| POST | `/payments/verify` | Verify Razorpay signature; creates enrollment on success |
| GET | `/payments/history` | My payment history |

### Admin
| Method | Path | Description |
|---|---|---|
| GET | `/admin/dashboard` | Stats: students, courses, enrollments, revenue, recent activity |
| GET | `/admin/students` | List students (search + pagination) |
| PATCH | `/admin/students/:id/status` | Activate/deactivate a student |
| GET | `/admin/payments` | List all payments |
| GET | `/admin/courses` | List all courses (including drafts) |

A Postman-importable list of these requests mirrors this table — import by creating a collection with
the base URL above and one request per row.

## Payment Flow

```
Student clicks Buy Now
  → Frontend shows Order Summary (price from GET /courses/:id, i.e. from the DB)
  → POST /payments/create-order { courseId }
      → Backend re-reads the course price from MongoDB (never trusts the client)
      → Backend creates a Razorpay order and a Payment record (status: CREATED)
  → Frontend opens Razorpay Checkout with the returned order id
  → Student completes payment in the Razorpay UI
  → Razorpay's handler callback returns { razorpay_order_id, razorpay_payment_id, razorpay_signature }
  → POST /payments/verify with those three values
      → Backend recomputes the HMAC SHA256 signature using RAZORPAY_KEY_SECRET
      → Only if it matches: Payment.status = SUCCESS, Enrollment is created
      → Duplicate/replayed verify calls are handled idempotently (existing enrollment is returned)
  → Frontend shows a success screen and links to the learning page
```

If the modal is dismissed or `payment.failed` fires, the frontend shows a **Payment Failed** screen
with a retry option; no enrollment is ever created without a verified signature.

## Security Considerations

- Passwords hashed with bcrypt (12 rounds); never returned in API responses (`select: false`)
- JWT stored in an **HTTP-only, SameSite cookie** — not accessible to frontend JavaScript, mitigating
  XSS-based token theft. `secure: true` is enabled automatically in production.
- Role-based authorization middleware guards every admin/student-only route
- Razorpay payment amount is always derived from the course price in MongoDB — the client cannot
  influence what gets charged
- Payment signatures are verified server-side using `crypto.timingSafeEqual` (no timing side-channel)
- Helmet sets standard security headers (CSP, HSTS, X-Frame-Options, etc.)
- `express-rate-limit` throttles auth and payment endpoints against brute-force/abuse
- `express-mongo-sanitize` strips Mongo operator injection (`$gt`, `$where`, etc.) from input
- All request bodies/params validated with Zod before reaching business logic
- Secrets (`JWT_SECRET`, `RAZORPAY_KEY_SECRET`, `MONGODB_URI`) live only in `server/.env`, which is
  git-ignored — never in frontend code or bundled client assets

## Production Deployment

1. **Backend**: deploy `server/` to any Node host (Render, Railway, Fly.io, EC2, etc.). Set all
   `server/.env` variables in the platform's environment config — never commit real secrets.
2. **Frontend**: run `npm run build` in `client/` and deploy the `client/dist` static output to a
   static host (Vercel, Netlify, Cloudflare Pages, S3+CloudFront). Set `VITE_API_URL` to your deployed
   API's URL at build time.
3. Set `NODE_ENV=production` on the backend so cookies are marked `secure` and `sameSite: 'none'` for
   cross-origin cookie delivery over HTTPS (required if frontend and backend are on different domains).
4. Set `CLIENT_URL` on the backend to your deployed frontend origin (CORS).
5. Switch Razorpay to **live mode** keys and re-verify the full purchase flow before going live.
6. Rotate the seed admin/demo credentials immediately — do not leave `Admin@123` in place.

## Known Limitations

- No file/video upload — lessons store `videoUrl` (external links) only, no storage backend
- No refund workflow beyond the `REFUNDED` payment status field (no automated Razorpay refund API call)
- No email notifications (welcome emails, payment receipts, etc.)
- No course reviews/ratings submission UI — `rating`/`ratingCount` exist on the model but are only
  set by the seed script; there's no student-facing review flow yet
- Admin "Settings" page is read-only (no profile/password editing UI)
- Drag-and-drop curriculum reordering uses simple up/down buttons rather than true drag-and-drop
- No automated test suite (unit/integration/e2e) included

## Recommended Production Improvements

- Add refresh tokens / shorter-lived access tokens with rotation
- Add server-side pagination cursors for very large course catalogs
- Integrate a media pipeline (e.g. Mux, Cloudflare Stream, S3 + CloudFront) for real video hosting
- Add automated tests (Jest/Vitest + Supertest for API, Playwright/Cypress for E2E)
- Add structured logging (pino/winston) and error monitoring (Sentry)
- Add Razorpay webhooks as a secondary source of truth for payment status (in addition to the
  client-driven verify call), to handle cases where the browser closes before verification completes
- Add CI (lint + test + build) before deployment
