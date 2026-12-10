# SEO & Performance Guide — Nazara Stays Jaipur

## 1. Metadata & Social Sharing
- Global `metadataBase`, default title template (`%s | Nazara Stays Jaipur`), Open Graph (`en_IN`), and Twitter cards are configured in `app/layout.tsx` via `lib/seo.ts`.
- Every public route (`/`, `/stays`, `/stays/[slug]`, `/about`, `/gallery`, `/reviews`, `/contact`) defines `generateMetadata()` with unique titles, descriptions, and canonical URLs (`alternates.canonical`).
- Branded Open Graph image is dynamically generated at `app/opengraph-image.tsx` (`1200×630` PNG) in the Nazara walnut, gold, terracotta, and nazar blue palette.
- Branded favicon (`app/icon.svg`) and web manifest (`app/manifest.ts` -> `/manifest.webmanifest`) are built in.

---

## 2. Targeted Local Keywords
Woven naturally into headings, descriptions, and stay copy:
- `rooftop stay in Jaipur`
- `private terrace penthouse Jaipur`
- `luxury homestay Jaipur`
- `Airbnb Jaipur`

---

## 3. Structured Data (JSON-LD)
Rendered via `components/seo/JsonLd.tsx`:
- **Homepage (`/`)**: `Organization` (Aarambh Group) + `LodgingBusiness` (Nazara Stays Jaipur, phone `073000 73679`, email `aarambhstays032@gmail.com`, Jaipur address, Instagram `sameAs` links).
- **Stays Directory (`/stays`)**: `BreadcrumbList`.
- **Stay Detail (`/stays/[slug]`)**: `VacationRental` (with `Accommodation` capacity/bedrooms/bathrooms, `AggregateRating`, images) + `BreadcrumbList`.

---

## 4. Crawling & Indexing
- `app/sitemap.ts` dynamically generates `/sitemap.xml` covering all public routes and every published `/stays/[slug]` listing.
- `app/robots.ts` serves `/robots.txt`, allowing public discovery routes and disallowing `/dashboard`, `/api`, `/design-system`, and private `/bookings` confirmation slips.

---

## 5. Performance & Accessibility Checklist
- Fonts (`Cormorant Garamond`, `DM Sans`, `Shrikhand`) loaded via `next/font/google` with `display: "swap"`.
- Images use `next/image` with explicit `sizes` and `priority` on the hero and primary stay cover photo.
- Animations use GPU-friendly transforms/opacity and respect `@media (prefers-reduced-motion: reduce)` and Framer Motion's `useReducedMotion()`.
- Single `<h1>` per page, semantic `<header>`, `<nav>`, `<main>`, `<footer>`, accessible contrast ratios, and visible focus rings (`*:focus-visible`).
