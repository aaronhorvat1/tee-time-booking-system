# Tee Time Booking System

A production-ready MVP tee-time booking system built with Next.js 14, TypeScript, Prisma, and PostgreSQL.

## Tech Stack

- **Next.js 14** (App Router) with TypeScript
- **TailwindCSS** + **shadcn/ui** for UI components
- **Prisma** + **PostgreSQL** (Supabase compatible)
- **NextAuth** with Google provider for admin SSO
- **Stripe** PaymentIntents (placeholder keys, webhook route)
- **Resend** for email (stub)
- **Vercel Cron**-ready routes

## Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Set up environment variables:**
   ```bash
   cp .env.example .env
   ```
   Then fill in your environment variables in `.env`:
   - `DATABASE_URL`: Your PostgreSQL connection string
   - `NEXTAUTH_URL`: Your app URL (e.g., `http://localhost:3000`)
   - `NEXTAUTH_SECRET`: A random secret (generate with `openssl rand -base64 32`)
   - `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`: From Google OAuth
   - `STRIPE_SECRET_KEY` and `STRIPE_WEBHOOK_SECRET`: From Stripe (optional for MVP)
   - `RESEND_API_KEY`: From Resend (optional for MVP)
   - `APP_BASE_URL`: Your app base URL

3. **Set up the database:**
   ```bash
   npm run db:push
   npm run db:seed
   ```

4. **Run the development server:**
   ```bash
   npm run dev
   ```

5. **Open your browser:**
   - Public booking widget: `http://localhost:3000/widget`
   - Admin panel: `http://localhost:3000/admin`
   - Home page: `http://localhost:3000`

## Features

### Public Booking Widget (`/widget`)
- Date picker for selecting tee times
- Party size selection (1-4 players)
- Real-time slot availability
- Hold creation with 15-minute expiration
- Wix iframe-friendly with `postMessage` integration
- Success notifications

### Admin Panel (`/admin`)
- Google SSO authentication
- Tee sheet management
- Slot blocking functionality
- Date navigation
- Real-time status updates

### API Routes

- `GET /api/availability` - Get available slots for a date
- `POST /api/holds` - Create a hold on a time slot
- `POST /api/cancel` - Cancel a reservation by code
- `POST /api/stripe/webhook` - Stripe webhook handler (stub)
- `GET /api/cron/release-holds` - Release expired holds (cron-ready)
- `POST /api/admin/block` - Block a time slot (admin)

## Database Schema

The system uses Prisma with the following main models:
- **User**: User accounts with roles (USER, ADMIN)
- **Course**: Golf courses
- **TeeSheet**: Daily tee sheets
- **TimeSlot**: Individual time slots with pricing
- **Reservation**: Bookings with hold/booking status
- **PriceRule**: Dynamic pricing rules
- **Block**: Maintenance/league blocks

## Development

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run db:push` - Push Prisma schema to database
- `npm run db:seed` - Seed database with demo data

## Notes

- Admin endpoints currently don't have role checks (add later)
- Stripe webhook is stubbed (implement verification)
- Email sending is stubbed (implement with Resend)
- Prices are precomputed and stored on TimeSlot for MVP
- Widget emits `postMessage` on booking success for Wix integration


