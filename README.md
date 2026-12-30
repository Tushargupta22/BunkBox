# BUNKBOX — Your Campus. Your Essentials. One Box.

BUNKBOX is a full-stack campus quick-commerce and dining platform built with **React + Vite + TypeScript + Tailwind CSS** on the frontend and **Node.js + Express + MongoDB (Mongoose)** on the backend.

## Features

- **Student Storefront (`/`)** — Unified promotional hero carousel (Owner CMS-driven), conditional active Meal Pass banner, 9 quick categories, Today's Hot Deals with live IST countdown, Special Pick thali, and Trending items from live MongoDB catalog.
- **Categories & Menu (`/menu`, `/categories`)** — Aisle tabs (`All Aisles`, `Food & Brews`, `Campus Essentials`, `Late Night`), Veg Only filter, search, and live cart controls.
- **Meal Pass & Rewards (`/rewards-plus`, `/meal-pass`)** — Backend-powered Meal Pass plans, active pass progress bar, auto-applied checkout savings, and BunkPoints rewards.
- **Orders & Tracking (`/track-order`, `/orders`)** — Real-time order polling, stage-based campus progress view, receipt modal, and quick reorder.
- **Student Profile (`/profile`)** — Profile management, avatar upload, BunkPoints & savings stats, and quick links.
- **Auth & Splash (`/splash`, `/login`, `/signup`)** — Dedicated BunkBox onboarding screens with Light & Dark mode support.
- **Live Leaderboard (`/live-leaderboard`) & Campus TV Display (`/cafeteria-display`)** — Real-time daily leaderboard and live kitchen pickup token display.
- **Admin Operations Portal (`/admin`)** — Live kitchen ticket queue, inventory management, and kiosk controls (requires authenticated admin account).
- **Owner Management Portal (`/owner`, `/owner/login`)** — Deals, coupons, rewards, and Hero Highlight CMS (requires owner authentication).

## Project Structure

```text
├── api/
│   └── index.js                 # Vercel serverless entry wrapping Express app
├── backend/
│   ├── src/
│   │   ├── app.js               # Express app, CORS, routes, health check
│   │   ├── server.js            # Local development server entry
│   │   ├── config/              # MongoDB connection & subscription plans
│   │   ├── controllers/         # Auth, food, order, offer, deal, owner, leaderboard
│   │   ├── middleware/          # JWT auth & centralized error handlers
│   │   ├── models/              # Mongoose schemas
│   │   ├── routes/              # REST API routes
│   │   ├── scripts/             # Database seeding & verification scripts
│   │   ├── services/            # Cloudinary, coupons, loyalty, orders
│   │   └── utils/               # Owner bootstrap & JWT helpers
│   ├── .env.example
│   └── package.json
├── public/
│   ├── assets/stitch/           # BUNKBOX brand logo & Stitch media assets
│   └── logo.svg
├── src/
│   ├── components/bunkbox/      # Design-system UI components
│   ├── components/common/       # Modals, search, shared controls
│   ├── components/menu/         # Cart tray & food cards
│   ├── components/orders/       # Receipt modal
│   ├── context/                 # Auth, cart, order, kitchen, owner, theme, toast
│   ├── layouts/                 # Student & Admin layouts
│   ├── pages/                   # All student, admin, owner, TV & auth pages
│   ├── routes/AppRoutes.tsx
│   └── services/api.ts          # Typed REST API client
├── .env.example
├── index.html
├── tailwind.config.js
├── vercel.json                  # Serverless API + SPA rewrites
└── package.json
```

## Local Setup

### Prerequisites
- Node.js v18+
- npm

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env` (frontend) and `backend/.env.example` to `backend/.env`:

- **Frontend (`.env`)**
  - `VITE_API_URL` — Backend API base URL (default: `http://localhost:5000/api`; automatically uses `/api` in production on Vercel).
- **Backend (`backend/.env`)**
  - `PORT` — API port (default: `5000`).
  - `NODE_ENV` — `development` or `production`.
  - `MONGODB_URI` — MongoDB Atlas URI for production, or `memory` for auto-provisioned local persistent MongoDB in dev.
  - `JWT_SECRET` — Strong secret for signing JWT tokens.
  - `JWT_EXPIRES_IN` — Token lifetime (e.g., `7d`).
  - `CLIENT_URL` — Allowed frontend origin for CORS.
  - `ADMIN_ACCESS_KEY` — Secret key required for registering admin accounts.
  - `OWNER_USERNAME` / `OWNER_DEFAULT_PASSWORD` / `OWNER_EMAIL` — Initial owner portal bootstrap credentials.
  - `CLOUDINARY_CLOUD_NAME` / `CLOUDINARY_API_KEY` / `CLOUDINARY_API_SECRET` — Required for persistent image uploads on Vercel.

### 3. Run Locally

Open two terminals:

```bash
# Terminal 1: Backend API (http://localhost:5000/api)
cd backend
npm run dev

# Terminal 2: Frontend App (http://localhost:5173)
npm run dev
```

Health check: `http://localhost:5000/api/health`

## Build & Lint

```bash
npm run build
npm run lint
```

## Vercel Deployment

1. Import the `BunkBox` GitHub repository in Vercel.
2. Keep the project root directory at `.` (repository root).
3. Framework preset: **Vite**, Build Command: `npm run build`, Output Directory: `dist`.
4. Add all required backend environment variables (`MONGODB_URI` pointing to MongoDB Atlas, `JWT_SECRET`, `ADMIN_ACCESS_KEY`, `OWNER_USERNAME`, `OWNER_DEFAULT_PASSWORD`, `OWNER_EMAIL`, `CLIENT_URL`, and Cloudinary credentials) in **Project Settings → Environment Variables**.
5. `vercel.json` routes `/api/*` requests to the serverless Express handler in `api/index.js` and rewrites all other paths to `/index.html` for SPA routing.
6. Every push to the `main` branch triggers an automatic Vercel production deployment.

## Security Notes

- Never commit `.env`, `backend/.env`, database files (`.data/`), or credentials.
- Change default `JWT_SECRET`, `ADMIN_ACCESS_KEY`, and `OWNER_DEFAULT_PASSWORD` values in production.
