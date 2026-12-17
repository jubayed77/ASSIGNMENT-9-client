# MentorLagbe

**MentorLagbe** is a tuition marketplace web app where students can discover tutors/mentors, and mentors can post and manage tuition opportunities — all in one place.

Built with **Next.js 16 (App Router)**, **TypeScript**, **Tailwind CSS v4**, and **better-auth**.

## Overview

MentorLagbe connects learners and mentors through a role-based platform:

- **Students** can browse tuitions, view details, apply to posts, save/bookmark tuitions, and manage their applications.
- **Mentors/Tutors** can create and manage tuition posts, review applicants, and track their own listings.
- **Admins** can manage users and tuition listings from the dashboard.

The app uses a separate backend API for core domain data, while this repository handles the frontend experience and a small set of Next.js API routes (auth, Stripe checkout, and image upload).

## Features

- **Authentication & roles**
  - Email/password sign up & sign in
  - Optional Google social login (when configured)
  - Role-based accounts: `student`, `tutor`, `mentor` (plus admin flows in the app)
  - Session handling with better-auth (MongoDB adapter + JWT plugin)

- **Tuition marketplace**
  - Browse tuition posts with search & filters (subject, class level, mode)
  - Tuition details page
  - New arrival / popular tuition sections on the home page
  - Bookmark/save tuitions

- **Mentor tools**
  - Post new tuition listings
  - Manage own tuition posts (My Tuitions)
  - View and manage applicants

- **Student tools**
  - Apply to tuition posts
  - Track applications
  - Saved/bookmarked tuitions

- **Dashboard**
  - Overview, profile, and role-aware dashboard pages
  - Applications / applicants views
  - Transactions view
  - Admin management pages (users, tuitions)

- **Payments (Stripe)**
  - Stripe Checkout for **Pro Mentor** and **Pro Student** plans
  - Dedicated payment success/cancel pages

- **Media & UX**
  - Image upload via ImgBB (`/api/upload`)
  - Light/dark theme support
  - Responsive UI with shadcn/ui + Radix/Base UI components

## Tech Stack

- **Framework:** [Next.js 16](https://nextjs.org/) (App Router, Turbopack)
- **Language:** TypeScript
- **UI:** React 19, Tailwind CSS v4, shadcn/ui, Lucide icons
- **Auth:** [better-auth](https://www.better-auth.com/) (MongoDB adapter, JWT, Google provider)
- **Database (auth):** MongoDB
- **Payments:** Stripe
- **Image hosting:** ImgBB
- **HTTP client:** Axios / Fetch
- **Forms & validation:** React Hook Form, Zod resolvers
- **Other:** next-themes, sonner/react-hot-toast, Embla Carousel

## Project Structure

```text
src/
├── app/
│   ├── (marketing)/          # Public pages (home, browse, tuitions, pricing, auth, etc.)
│   ├── (dashboard)/          # Dashboard pages (overview, profile, my-tuitions, etc.)
│   ├── admin/                # Admin-related pages
│   ├── api/
│   │   ├── auth/[...all]/    # better-auth route handler
│   │   ├── checkout_sessions/# Stripe checkout session endpoint
│   │   └── upload/           # ImgBB image upload endpoint
│   ├── bookmarks/
│   ├── mentor-tuition-post/
│   ├── payment/              # Payment success/cancel pages
│   ├── profile/
│   ├── layout.tsx
│   └── globals.css
├── components/               # Reusable UI and feature components
│   ├── ui/                   # shadcn/ui primitives
│   └── home/                 # Home page sections
├── lib/                      # Auth, DB, API helpers, server utilities
└── types/                    # Shared TypeScript types
```

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (LTS recommended)
- npm (or yarn/pnpm/bun)
- A MongoDB database (for better-auth)
- The MentorLagbe backend API running locally or deployed (for domain data)

### 1. Clone the repository

```bash
git clone <your-repo-url>
cd mentor_lagbe_client
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env.local` file in the project root and add the required variables (see [Environment Variables](#environment-variables)).

### 4. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Environment Variables

Create a `.env.local` file with the following values as needed:

```env
# App / API
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_API_URL=http://localhost:8000

# better-auth
BETTER_AUTH_URL=http://localhost:3000
BETTER_AUTH_SECRET=your_better_auth_secret

# MongoDB (used by better-auth)
MONGODB_URI=your_mongodb_connection_string

# Google OAuth (optional)
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret

# Stripe
STRIPE_SECRET_KEY=your_stripe_secret_key
STRIPE_PRICE_PRO_MENTOR=price_xxx
STRIPE_PRICE_PRO_STUDENT=price_xxx

# ImgBB
IMGBB_API_KEY=your_imgbb_api_key
```

> **Notes**
> - `NEXT_PUBLIC_API_URL` points to the separate backend API (defaults to `http://localhost:8000`).
> - Google sign-in is enabled only when both `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` are set.
> - Stripe checkout requires the Stripe secret key and the corresponding Pro plan price IDs.
> - Never commit `.env*` files to version control.

## Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the Next.js development server (Turbopack) |
| `npm run build` | Create a production build |
| `npm run start` | Start the production server |
| `npm run lint` | Run ESLint |

## Backend API Note

This repository is primarily the **frontend client**. Most domain data (users, mentor tuition posts, applications, bookmarks, payments, ratings, stats) is served by a separate backend API configured via `NEXT_PUBLIC_API_URL`.

The Next.js API routes in this repo are intentionally narrow:

- `POST/GET /api/auth/[...all]` — better-auth handler
- `POST /api/checkout_sessions` — creates a Stripe Checkout session
- `POST /api/upload` — uploads images to ImgBB

## Image Uploads (ImgBB)

`POST /api/upload` (Node.js runtime) forwards images to ImgBB.

- Set `IMGBB_API_KEY` in your environment (and in Vercel Project Settings for Production/Preview/Development if deployed).
- After changing environment variables on Vercel, **redeploy** for the changes to take effect.
- Without the key, the route returns: `500 { "success": false, "error": "IMGBB_API_KEY is not set..." }`.
- Accepted input:
  - `multipart/form-data` with field `file` or `image` (JPG/PNG/WEBP/GIF, up to 32 MB)
  - JSON body: `{ "base64": "data:image/...;base64,..." }`
- Debug logs: server `[upload] ...`, client `[upload-client] ...`

## Deployment

The easiest way to deploy the frontend is on [Vercel](https://vercel.com/).

1. Push the repository to GitHub.
2. Import the project in Vercel.
3. Add the required environment variables.
4. Deploy.

Make sure your deployed `NEXT_PUBLIC_APP_URL` / `BETTER_AUTH_URL` values match your production domain, and that the backend API (`NEXT_PUBLIC_API_URL`) is accessible from the deployed frontend.

For more details, see the [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying).

## License

This project is for educational/portfolio purposes. Add a license if you plan to distribute it.
