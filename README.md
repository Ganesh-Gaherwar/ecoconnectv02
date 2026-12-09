# EcoConnect Pune

A directory of clean-up, tree-plantation and beach-cleanup drives run by **verified NGOs in Pune**. Volunteers find an event and join it in one tap; NGOs register, get verified by an admin, publish events, track attendance and report their impact.

Built with Next.js 16 (App Router), React 19, TypeScript and Supabase (Postgres, Auth, Storage).

---

## Contents

- [Quick start](#quick-start)
- [Environment variables](#environment-variables)
- [Scripts](#scripts)
- [How the app is organised](#how-the-app-is-organised)
- [Routes](#routes)
- [Data model](#data-model)
- [Auth and roles](#auth-and-roles)
- [Conventions to follow](#conventions-to-follow)
- [Deploying](#deploying)
- [Known gaps](#known-gaps)

---

## Quick start

**Prerequisites:** Node.js 20.9+ and a Supabase project.

```bash
npm install
```

Create `.env.local` in the project root with the two variables below, then:

```bash
npm run dev
```

Open <http://localhost:3000>.

> `.env.local` is git-ignored. If you are joining an existing deployment, ask a maintainer for the Supabase project URL and anon key.

## Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | yes | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | yes | Supabase anon (public) key |

Both are read in [lib/supabase/server.ts](lib/supabase/server.ts) and [lib/supabase/client.ts](lib/supabase/client.ts). Only the anon key belongs in the browser — never put the service-role key in a `NEXT_PUBLIC_*` variable.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server with Turbopack |
| `npm run build` | Production build |
| `npm start` | Serve the production build |
| `npm run lint` | Run ESLint (`eslint-config-next`, core-web-vitals + TypeScript) |

There is no test suite yet.

## How the app is organised

```
app/                     App Router routes, layouts and server actions
  layout.tsx             Root layout: fonts, Navbar, Footer
  page.tsx               Home: hero, live stats, filterable event feed
  globals.css            Design tokens (CSS variables) + all component styles
  auth-actions.ts        signOut server action
  <route>/page.tsx       One folder per route (see table below)
  <route>/actions.ts     Server actions for that route
components/              Shared UI (server and client components)
lib/
  supabase/server.ts     Cookie-based Supabase client for server components/actions
  supabase/client.ts     Browser Supabase client for client components
  events.ts              Date helpers, all pinned to Asia/Kolkata
  site.ts                Site name, contact email, operator (placeholders)
```

Two Supabase clients exist on purpose:

- **Server** — `await createClient()` from `lib/supabase/server.ts`. Wrapped in `connection()` so it works with `cacheComponents`. Use it in server components, layouts and server actions.
- **Client** — `createClient()` from `lib/supabase/client.ts`. Use it in `"use client"` components for auth, storage uploads and direct table writes.

## Routes

| Route | Access | Purpose |
| --- | --- | --- |
| `/` | public | Hero, aggregate stats, event feed with search + type/weekend filters, "how it works", NGO strip |
| `/events/[id]` | public | Event detail: spots bar, join/share, Google Calendar + Maps links, post-event impact report |
| `/ngos` | public | Directory of approved NGOs |
| `/ngos/[id]` | public | NGO profile: about, contact, impact totals, upcoming/past events, follow button |
| `/login` | public | Email/password log in and sign up (`?mode=signup`, `?next=/path`) |
| `/register-ngo` | logged in | NGO application: details + registration certificate upload |
| `/dashboard` | NGO owner | Edit profile, upload logo, add/cancel/delete events, gallery, attendance, event reports |
| `/my-events` | logged in | Events you joined, plus new events from NGOs you follow |
| `/profile` | logged in | Name and 10-digit mobile number (shared with NGOs when you join) |
| `/admin` | admin | Approve/reject pending NGOs, view signed certificate URLs |
| `/about`, `/faq`, `/contact`, `/privacy`, `/terms` | public | Static content pages |
| `/test` | public | Debug page: checks Supabase connectivity and current session |

Notifications are not a page — they render in the navbar bell ([components/Bell.tsx](components/Bell.tsx)), which merges unread `notifications` rows with "today/tomorrow" reminders for events you registered for.

## Data model

There are **no migrations in this repo** — the schema lives in the Supabase project. This is the shape the code expects.

**Tables**

| Table | Key columns |
| --- | --- |
| `ngos` | `id`, `owner_id`, `name`, `about`, `office`, `phone`, `email`, `social`, `reg_number`, `reg_doc_url`, `logo_url`, `status` (`pending`/`approved`/`rejected`), `reject_reason`, `created_at` |
| `events` | `id`, `ngo_id`, `title`, `type`, `starts_at`, `ends_at`, `place`, `capacity`, `bring`, `description`, `meeting_point`, `cancelled`, `cover_url`, `kg_waste`, `trees_planted`, `report_text`, `reported_at` |
| `registrations` | `id`, `event_id`, `user_id`, `name`, `phone`, `attended` (`true`/`false`/`null`) |
| `follows` | `user_id`, `ngo_id` |
| `notifications` | `id`, `kind`, `event_id`, `title`, `body`, `created_at`, `read_at` |
| `ngo_photos` | `id`, `ngo_id`, `path`, `url`, `created_at` |

**Views / RPCs**

| Name | Used for |
| --- | --- |
| `event_counts` | `joined` count per event (spots filled) |
| `event_attended` | `attended` count per event (impact reports) |
| `ngo_followers` | `followers` count per NGO |
| `is_admin()` | RPC returning whether the current user is an admin |

**Storage buckets**

| Bucket | Visibility | Contents |
| --- | --- | --- |
| `ngo-docs` | private | Registration certificates; admins get 10-minute signed URLs |
| `logos` | public | NGO logos (max 2 MB) |
| `ngo-gallery` | public | NGO photo gallery, max 12 photos, 3 MB each |
| `event-photos` | public | Event cover images (max 3 MB) |

**Database-enforced rules the UI relies on**

- `registrations` inserts omit `user_id` — the column defaults to `auth.uid()`.
- Duplicate registrations/follows raise Postgres `23505`; the UI turns that into a friendly message.
- Capacity is enforced in the database and surfaces as an `EVENT_FULL` error.
- The 12-photo gallery limit surfaces as a `PHOTO_LIMIT` error.

If you change any of these, update the matching error handling in [components/EventActions.tsx](components/EventActions.tsx) and [components/GalleryManager.tsx](components/GalleryManager.tsx).

## Auth and roles

- **Volunteer** — any signed-up user. Name and phone live in `user_metadata`; they are copied into `registrations` when joining so the NGO can contact them.
- **NGO owner** — a user with a row in `ngos` where `owner_id = auth.uid()`. Only `approved` NGOs can publish events.
- **Admin** — determined by the `is_admin()` RPC. Admins see `/admin` in the navbar and can approve or reject applications.

Access control is enforced by Supabase RLS policies, not by the pages. Pages only hide UI; every write goes through the anon-key client and is authorised by RLS. When adding a feature, add the policy too.

## Conventions to follow

- **Dates are always Asia/Kolkata.** Use the helpers in [lib/events.ts](lib/events.ts) (`isLive`, `isToday`, `isWeekend`, `fmt`, `dateParts`) instead of raw `toLocaleString`. `datetime-local` form values are converted to IST ISO strings in [app/dashboard/actions.ts](app/dashboard/actions.ts).
- **Mutations are server actions** in `app/<route>/actions.ts`, ending with `revalidatePath(...)` for every page whose data changed.
- **Reads happen in server components.** Wrap them in `<Suspense>` — the project enables `cacheComponents` and `partialPrefetching` in [next.config.ts](next.config.ts), so uncached data access must be inside a Suspense boundary.
- **Styling** is plain CSS in [app/globals.css](app/globals.css) using the `--ink`, `--leaf`, `--sun`, `--mint` tokens, plus Tailwind utilities in a few admin/dashboard screens. Prefer existing classes (`.btn`, `.chip`, `.ecard`, `.field`, `.container`, `.wrap`) over new ones.
- **Images** use plain `<img>` with `eslint-disable @next/next/no-img-element` because Supabase public URLs are not configured in `next/image`. Keep that pattern or configure `images.remotePatterns` first.
- **Next.js 16 differs from older versions.** [AGENTS.md](AGENTS.md) asks you to read the bundled docs in `node_modules/next/dist/docs/` before writing code — `params` and `searchParams` are Promises here, and `cookies()` is async.

## Deploying

The app is a standard Next.js deployment and needs only the two environment variables above.

1. Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in your host (e.g. Vercel project settings).
2. Add the deployed domain to Supabase → Authentication → URL configuration so email confirmation and redirects work.
3. Run `npm run build` locally before pushing to catch type and lint errors.

## Known gaps

- [lib/site.ts](lib/site.ts) still has placeholder `contactEmail` and `operator` values — fill these in before launch.
- No SQL migrations or seed data are committed; schema changes are made directly in Supabase.
- No automated tests.
- `/test` is a debug page and should be removed or protected before going public.

