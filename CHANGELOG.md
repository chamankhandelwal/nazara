# Changelog

All notable changes to **Nazara Stays Jaipur** are documented in this file.

## [1.0.0] — Initial Release
- **Project Setup**: Next.js 16 App Router, TypeScript, Tailwind CSS v4, Mongoose, Auth.js v5, Zod, Framer Motion, Cloudinary.
- **Design System**: Light-only Jaipur "wooden glassy" theme, inline SVG `<NazaraLogo />`, jharokha `ArchFrame`, Sanganeri `BlockPrintDivider`, room-key-tag `Badge`, `GlassCard`, `WoodPanel`, `Marquee`, and `/design-system` showcase.
- **Database & Auth**: `User`, `Stay`, `Booking`, `Review`, `SiteContent`, and `Enquiry` Mongoose models; 3-role RBAC (`user`, `admin`, `superadmin`) enforced in middleware and server guards; `npm run seed` script.
- **Public Pages & Booking**: Parting-curtain hero Home, filterable Stays catalog, Stay detail with lightbox & sticky booking widget, double-booking overlap checks, confirmation slip (`NZR-2026-XXXX`), About, Gallery, Reviews ("Bad Reviews We Got This Week"), Contact enquiry form, Login (with demo quick-fill), Register, 404, and Error pages.
- **Dashboards**: User bookings & reviews; Admin stay CRUD with Cloudinary multi-image drag-to-reorder & blocked-dates calendar; Superadmin command center with user/admin management, review moderation, site content editor, contact enquiries, and revenue analytics.
- **SEO & Docs**: Dynamic OG image, `sitemap.xml`, `robots.txt`, `manifest.webmanifest`, JSON-LD (`Organization`, `LodgingBusiness`, `VacationRental`, `AggregateRating`, `BreadcrumbList`), and full documentation suite.
