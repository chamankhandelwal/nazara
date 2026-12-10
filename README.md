# Nazara Stays Jaipur

> *"Where every stay begins with a beautiful feeling."*  
> **Nazara Stays · An Aarambh Group property** — Jaipur, Rajasthan, India.

A production-ready stay-booking website and role-based hospitality management platform built for **Nazara Stays** (`@nazara_stays`), featuring the flagship **Nazara by Aarambh | Private Terrace | 1BHK Penthouse**, rooftop suites, direct booking requests (zero online payments), Cloudinary image management, and full user/admin/superadmin dashboards.

---

## Features

- **Jaipur Boutique Design System (`/design-system`)**: Warm cream, walnut slats, golden LED cove-light glow, frosted glass cards, jharokha arches, Sanganeri/Bagru block-print dividers, room-key-tag badges, and parting olive-curtain hero animations.
- **Public Experience**:
  - `/` Home with parting curtain hero, quick search bar, featured stays, Aarambh ethos, and **"Bad Reviews We Got This Week"** postcard showcase.
  - `/stays` Filterable stay catalog (dates availability check, guests, max price, amenity chips).
  - `/stays/[slug]` Airbnb-style photo grid + keyboard-accessible lightbox, amenities, house rules, verified reviews, and sticky booking widget with real-time overlap validation and price breakdown.
  - `/about`, `/gallery`, `/reviews`, `/contact` (enquiry form saved to MongoDB).
- **Direct Booking Flow (No Payments)**:
  - Availability check against `confirmed` bookings and host `blockedDates`.
  - Itemized breakdown (nights × rate, cleaning fee, extra guest fee).
  - Reference slip (`/bookings/[reference]/confirmation`, e.g. `NZR-2026-0001`).
- **Role-Based Dashboards (Enforced in Middleware + API Guards)**:
  - **User (`/dashboard/user`)**: View bookings, cancel `pending` requests, leave reviews after `completed` stays, edit profile.
  - **Admin (`/dashboard/admin`)**: Manage **only own stays** (CRUD, Cloudinary multi-image upload with drag-to-reorder & delete, blocked-dates calendar, publish toggle) and update bookings for own stays.
  - **Superadmin (`/dashboard/superadmin`)**: Full platform control—manage all stays & bookings, **create/edit/suspend/delete admins**, change any user's role, moderate reviews, edit homepage/contact copy (`SiteContent`), view contact enquiries, and revenue analytics.

---

## Screenshots

- `[Screenshot placeholder: Home Hero with Parting Olive Curtains]`
- `[Screenshot placeholder: Flagship 1BHK Private Terrace Penthouse Detail & Booking Widget]`
- `[Screenshot placeholder: "Bad Reviews We Got This Week" Showcase]`
- `[Screenshot placeholder: Superadmin Command Center]`

---

## Local Setup

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment variables**
   Copy `.env.example` to `.env.local` and fill in your MongoDB, Auth.js, and Cloudinary keys:
   ```bash
   cp .env.example .env.local
   ```

3. **Seed demo data**
   Seeds 3 role accounts, 4 Jaipur stays, 4 bookings across statuses, 8 reviews (including the 6 playful "Bad Reviews"), and editable site content:
   ```bash
   npm run seed
   ```

4. **Run the development server**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

---

## Available Scripts

| Script | Description |
|---|---|
| `npm run dev` | Start Next.js development server |
| `npm run build` | Build production bundle |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |
| `npm run format` | Format codebase with Prettier |
| `npm run typecheck` | Generate Next route types & run `tsc --noEmit` |
| `npm run seed` | Seed MongoDB with demo users, stays, bookings, and reviews |

---

## Demo Logins

| Role | Email | Password |
|---|---|---|
| `user` | `user@nazara.test` | `Nazara@123` |
| `admin` | `admin@nazara.test` | `Nazara@123` |
| `superadmin` | `superadmin@nazara.test` | `Nazara@123` |

> **Important Pre-Launch Note:** The `/login` page includes a "Demo credentials" quick-fill box (`components/auth/LoginForm.tsx`) for testing. **Remove this box before launching to real guests.**

---

## Replacing Placeholder Images & Brand Logo

- **Brand Logo**: Currently rendered as `<NazaraLogo />` inline SVG (`components/ui/NazaraLogo.tsx`). Place your raster logo at `/public/brand/logo.png` when ready to swap.
- **27 Property Photos**: Seeded stays use placeholder SVGs in `/public/images/stays/`. Upload your real photos directly in `/dashboard/admin` (saved to Cloudinary) or drop files in `/public/images/stays/`.

---

## Documentation Index

- [ARCHITECTURE.md](./ARCHITECTURE.md)
- [DEPLOYMENT.md](./DEPLOYMENT.md)
- [DESIGN_SYSTEM.md](./DESIGN_SYSTEM.md)
- [ROLES_AND_PERMISSIONS.md](./ROLES_AND_PERMISSIONS.md)
- [SEO.md](./SEO.md)
- [CONTRIBUTING.md](./CONTRIBUTING.md)
- [CHANGELOG.md](./CHANGELOG.md)
- [LICENSE](./LICENSE)
