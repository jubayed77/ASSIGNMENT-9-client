# MentorLagbe (Client)

MentorLagbe is a tuition/mentor marketplace web app where students can browse tuition posts, save/apply to tuitions, and mentors can publish tuition offers. This repository contains the **Next.js frontend** (App Router).

> The main backend/API is a separate service (Express/MongoDB). This client talks to that backend via `NEXT_PUBLIC_API_URL`.

## Live

- Frontend: https://mentorlagbe-ten.vercel.app
- Backend API: configured with `NEXT_PUBLIC_API_URL` (default: `http://localhost:8000`)

## Features

- **Authentication** with Better Auth (email/password + optional Google login)
- **Role-based dashboard** (`student`, `mentor`, `admin`)
- **Browse tuitions** and view tuition details
- **Student actions**: save/bookmark tuitions, apply to tuitions, view saved/applied items
- **Mentor actions**: post tuition, manage own tuitions, view applicants
- **Admin actions**: manage users/tuitions/transactions (based on backend permissions)
- **Image upload** for signup/profile and tuition banner
  - Upload API: `POST /api/upload`
  - Tries Cloudinary first (`CLOUDINARY_URL`)
  - Falls back to MongoDB-stored image with a short internal URL (`/api/image/:id`) if Cloudinary upload is unavailable
- **Stripe checkout/payment flow** (client API route + backend payment verification)
- **Responsive UI** for mobile, tablet, laptop, and desktop

## Tech Stack

- **Next.js 16** (App Router, Turbopack)
- **React 19 + TypeScript**
- **Tailwind CSS v4**
- **shadcn/ui + Base UI/Radix primitives**
- **Better Auth** (MongoDB adapter + JWT plugin)
- **MongoDB** (`mongodb` driver)
- **Stripe**
- **Cloudinary** (signed image upload via server route)

## Project Structure

```text
src/
  app/
    (marketing)/        # Public pages (home, browse, tuition details, pricing, auth pages)
    (dashboard)/        # Role-based dashboard pages
    api/                # Next.js API routes (auth, upload, image serving, stripe checkout)
    payment/            # Payment success/cancel pages
  components/           # UI and feature components
  lib/                  # Auth, DB, API helpers, utilities
  hooks/                # Reusable hooks
  types/                # Shared TypeScript types
```

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Create `.env`

Create a `.env` file in the project root. Example:

```env
# App / API
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_API_URL=http://localhost:8000

# Better Auth
BETTER_AUTH_URL=http://localhost:3000
BETTER_AUTH_SECRET=your_better_auth_secret

# MongoDB (used by Better Auth and local image fallback storage)
MONGODB_URI=your_mongodb_connection_string

# Google OAuth (optional)
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=

# Stripe
STRIPE_SECRET_KEY=
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=
STRIPE_PRICE_PRO_MENTOR=
STRIPE_PRICE_PRO_STUDENT=

# Cloudinary (server-side upload)
# Format: cloudinary://<api_key>:<api_secret>@<cloud_name>
CLOUDINARY_URL=
```

### 3. Run development server

```bash
npm run dev
```

Open http://localhost:3000

## Scripts

```bash
npm run dev     # Start development server
npm run build   # Build for production
npm run start   # Start production server
npm run lint    # Run ESLint
```

## API / Integration Notes

- Client data requests are handled through helpers in `src/lib/action.ts` and `src/lib/api.ts`.
- Auth-protected backend requests send `Authorization: Bearer <JWT>` (Better Auth JWT).
- Better Auth route: `src/app/api/auth/[...all]/route.ts`
- Image upload route: `src/app/api/upload/route.ts`
- Uploaded image serving route (fallback): `src/app/api/image/[id]/route.ts`
- Stripe checkout route: `src/app/api/checkout_sessions/route.ts`

## Image Upload Behavior

- The client uploads images through `/api/upload`.
- Server tries Cloudinary upload first (signed upload using `CLOUDINARY_URL`).
- If Cloudinary upload fails or is not configured, the server stores the image in MongoDB and returns a short URL like `/api/image/<id>`.
- The tuition/profile record stores the **image URL string** (not base64 in the tuition payload).

## Deployment (Vercel)

1. Import the repository into Vercel.
2. Add the required environment variables in Vercel Project Settings.
3. Deploy.

If you change environment variables on Vercel, redeploy for the changes to take effect.

## Notes

- `.env*` files are ignored by git.
- This frontend expects the backend API to be running and reachable at `NEXT_PUBLIC_API_URL`.
- Some dashboard actions depend on backend role/permission rules.
