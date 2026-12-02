# Maison Noir — Restaurant Reservation Platform

A premium restaurant reservation website with a real table-booking engine and a polished admin dashboard. Built with **React + TypeScript + Vite**, styled with **Tailwind CSS**, and powered by **Supabase** (database + auth).

---

## What's inside

### Public website (`/`)
- **Navbar** — sticky, animated, with elegant brand presence and reservation CTA
- **Hero** — cinematic dining imagery, layered glow, dish detail card
- **Menu Highlights** — pulls active featured items from `menu_items`, with category-aware imagery and a tasting menu spotlight
- **About / Atmosphere** — chef + interior collage, three pillars, service hours
- **Reservation flow** — four-step booking (party → date & time → details → review) with real availability, premium time-slot UI, and a beautiful success state
- **Footer** — uses `restaurant_settings` for contact info

### Admin dashboard (`/admin`)
Protected by Supabase Auth + the `admin_users` table.

- **Overview** — today's bookings, upcoming list, six metric cards
- **Reservations** — searchable, filterable by status, inline status updates
- **Restaurant Tables** — full CRUD (modal), active/inactive toggle, capacity + area
- **Menu Items** — full CRUD, featured + active toggles, category grouping
- **Business Hours** — per-weekday open/closed and time editor
- **Blocked Dates** — add and remove date closures with optional reason
- **Restaurant Settings** — brand details and the rules that drive the availability engine

---

## Setup

### 1. Install
```bash
npm install
```

### 2. Configure Supabase

Copy `.env.example` to `.env` and fill in:

```
VITE_SUPABASE_URL=...
VITE_SUPABASE_ANON_KEY=...
```

### 3. Create the schema

Run [`supabase/schema.sql`](./supabase/schema.sql) in the Supabase SQL editor. It creates:

- `restaurant_tables`, `menu_items`, `reservations`, `business_hours`, `blocked_dates`, `restaurant_settings`, `admin_users`
- Row Level Security policies (public read for public-facing tables, insert-only `reservations` for visitors, admin-only writes via `admin_users`)
- Booking rules checked by the database on every reservation, and `get_booked_slots` for busy tables
- A default seven-day `business_hours` row set and a default `restaurant_settings` row

### 4. Create an admin

1. Add a user in Supabase Auth → Users (email + password).
2. Insert a row in `admin_users` referencing that user's `id`:
   ```sql
   insert into admin_users (user_id) values ('<auth.uid here>');
   ```
3. Sign in at `/admin/login`.

### 5. Run

```bash
npm run dev
```

---

## Architecture notes

- **Supabase client**: [`src/lib/supabase.ts`](./src/lib/supabase.ts) — uses `import.meta.env.VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
- **Availability engine**: [`src/lib/availability.ts`](./src/lib/availability.ts) — generates slots from `business_hours`, `blocked_dates`, `restaurant_settings`, active `restaurant_tables`, and the busy tables returned by `get_booked_slots` (visitors cannot read `reservations`; the database rejects a double booking with `23P01`). Uses the overlap rule `new_start < existing_end AND new_end > existing_start` and assigns the smallest-capacity available table that fits the party.
- **Admin guard**: [`src/context/AuthContext.tsx`](./src/context/AuthContext.tsx) checks `admin_users.user_id === auth.uid()`. The dashboard waits for both the session and the admin check before rendering.
- **Imagery**: External Unsplash URLs are stored as constants near each component for easy replacement.

---

## Tech

- React 18, TypeScript 5, Vite 5
- Tailwind CSS 3 with a custom warm-charcoal/gold palette
- `date-fns` for date math
- `lucide-react` for icons
- `@supabase/supabase-js` v2

---

## Troubleshooting

### Database setup is out of date

The reservation section shows "Online booking needs a database update." when this Supabase project was created with an earlier version of the setup SQL, before the booking rules (busy times function, business time zone).

- The Full Setup SQL is for a new, empty project; on an existing project it stops at the first table that already exists.
- A site that isn't live yet: create a new Supabase project, run the latest Full Setup SQL from the guide, and update the two environment variables (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`).
- A live site with real bookings: don't delete anything; contact Profit Studio support at https://profitstudio.app/support for help updating the existing database.
