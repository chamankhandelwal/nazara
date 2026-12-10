# Architecture — Nazara Stays Jaipur

## Tech Stack
- **Framework**: Next.js 16 (App Router, React 19, TypeScript)
- **Styling & Motion**: Tailwind CSS v4 + CSS custom properties + Framer Motion
- **Database**: MongoDB + Mongoose (`lib/db.ts` global serverless connection cache)
- **Authentication**: Auth.js (`next-auth@beta`) with Credentials (`bcryptjs`) and JWT sessions carrying `id`, `role`, and `status`
- **Media Storage**: Cloudinary (`app/api/upload/route.ts` + `lib/cloudinary.ts`)
- **Validation**: Zod (API routes & React Hook Form resolvers)

---

## Directory Structure

```text
├── app/
│   ├── (public)/              # Public routes sharing Navbar + Footer + CurtainTransition
│   │   ├── page.tsx           # Homepage (hero, featured stays, Bad Reviews)
│   │   ├── stays/             # Filterable catalog & /stays/[slug] detail page
│   │   ├── bookings/[reference]/confirmation/
│   │   ├── about/
│   │   ├── gallery/
│   │   ├── reviews/
│   │   └── contact/
│   ├── (auth)/                # /login & /register
│   ├── dashboard/             # Role-gated panels (/user, /admin, /superadmin)
│   ├── design-system/         # Internal component showcase
│   ├── api/                   # RESTful Route Handlers (auth, bookings, admin, superadmin, upload)
│   ├── opengraph-image.tsx    # Dynamic 1200x630 OG PNG
│   ├── sitemap.ts             # Dynamic XML sitemap
│   ├── robots.ts              # Robots rules
│   └── manifest.ts            # Web app manifest
├── components/
│   ├── ui/                    # Design system primitives
│   ├── layout/                # Navbar, Footer, Providers, CurtainTransition
│   ├── home/                  # HeroCurtains, ScrollReveal
│   ├── stays/                 # StayCard, StaysFilterBar, GalleryLightbox, BookingWidget
│   ├── dashboard/             # DashboardShell, DataTable, StayFormModal, role clients
│   └── seo/                   # JsonLd helper
├── lib/
│   ├── db.ts                  # Serverless-safe Mongoose singleton
│   ├── auth-guards.ts         # requireRole() & requireStayAccess() server guards
│   ├── cloudinary.ts          # Cloudinary SDK setup
│   ├── data.ts                # Server queries + graceful fallback defaults
│   ├── pricing.ts             # Pure price breakdown & date overlap math
│   ├── seo.ts                 # Canonical + OG/Twitter metadata builder
│   ├── site-defaults.ts       # Business info & default SiteContent
│   └── utils.ts               # INR currency, dates, classNames
├── models/                    # User, Stay, Booking, Review, SiteContent, Enquiry
├── scripts/seed.ts            # Idempotent MongoDB seed script
├── auth.config.ts             # Edge-safe Auth.js config (used by middleware.ts)
├── auth.ts                    # Node Auth.js config (Credentials + MongoDB)
└── middleware.ts              # Edge route & API role protection
```

---

## Key Architectural Decisions

1. **Edge-Safe Auth Split**: `auth.config.ts` holds zero Node-only imports (`mongoose`, `bcryptjs`), allowing `middleware.ts` to verify JWT role claims cleanly at the Edge while `auth.ts` handles credential verification in Node.
2. **Defense-in-Depth RBAC**: `middleware.ts` guards routes at the perimeter, and every API handler calls `requireRole()` (which re-checks the user's live `role` and `status` in MongoDB) plus `requireStayAccess()` for ownership scoping.
3. **No Double-Booking**: Availability is checked on `/api/stays/[slug]/availability`, re-verified during `POST /api/bookings`, and re-verified again inside `PATCH /api/bookings/[id]` before transitioning a booking to `confirmed`.
4. **Serverless Connection Caching**: `lib/db.ts` caches the Mongoose promise on `globalThis.mongooseCache` to prevent connection exhaustion on Vercel.
