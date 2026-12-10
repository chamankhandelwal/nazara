# Nazara Stays Jaipur — Design System

## 1. Visual Philosophy: "Wooden Glassy Jaipur"
Nazara Stays blends Airbnb-level structural clarity (generous whitespace, clear photo grids, scannable cards, sticky booking widgets) with warm boutique Jaipur hospitality:

- **Wood (`WoodPanel`, `.wood-slats`)**: Vertical walnut slats echoing the signature headboard walls. Used for atmospheric dividers, hero curtains, and the footer.
- **Glass (`GlassCard`, `.glass-surface`)**: Translucent warm ivory (`rgba(251, 246, 238, 0.78)`) with `backdrop-filter: blur(14px)`, thin gold borders, soft inner highlight, and optional golden cove-light glow (`.cove-light-edge`).
- **Jaipur Motifs**:
  - `ArchFrame`: Jharokha arch frames around key photography.
  - `BlockPrintDivider`: Sanganeri/Bagru repeating geometric SVG dividers in terracotta, gold, and nazar indigo at low opacity.
  - `Badge variant="keyTag"`: Vintage hotel room-key fob tags with a brass eyelet.
  - `Marquee`: Retro hotel signage strip ("NOW BOOKING · ROOFTOP BAR · CITY VIEWS").
  - `SwingingNazar`: Gently swaying hanging blue evil-eye charm.

---

## 2. Theme & Color Tokens (Light-Only in V1)

This release ships **only the light theme** (no theme toggle in the UI). All colors are defined as CSS variables in `app/globals.css` inside `:root`, with a commented `[data-theme="dark"]` stub prepared for a future dark mode.

| Token | Hex | Usage |
|---|---|---|
| `--bg-cream` | `#F7EFE3` | Page background |
| `--surface-ivory` | `#FBF6EE` | Cards, inputs, modals |
| `--surface-sand` | `#E6D5BE` | Subtle dividers, key tags, skeletons |
| `--surface-taupe` | `#B9A58E` | Neutral borders |
| `--wood-chocolate` | `#4A2C25` | Bedding brown, deep warm surfaces |
| `--wood-walnut` | `#3A231C` | Wood slat walls, primary headings |
| `--accent-gold` | `#D9A441` | Cove-light border, primary buttons, stars |
| `--accent-gold-glow` | `#F2D58A` | Soft LED cove glow & hover aura |
| `--accent-terracotta` | `#B85C3A` | Logo jharokha arch, Pink City CTAs |
| `--accent-nazar` | `#1E4E9C` | Evil-eye charm (sole cool accent) |
| `--accent-nazar-sky` | `#5FA8E0` | Evil-eye iris highlight |
| `--accent-olive` | `#7A6A4A` | Heavy curtains, muted labels |

**Rule:** Strictly no purple, violet, or neon "AI gradients". Only warm cream-to-sand, walnut-to-chocolate, and gold cove-light gradients.

---

## 3. Typography

Loaded via `next/font/google` in `app/layout.tsx`:

1. **Headings & Wordmark (`--font-serif`)**: `Cormorant Garamond` (weights 400–700). Used with wide tracking (`tracking-[0.28em]`) for `NAZARA`.
2. **Body & UI (`--font-sans`)**: `DM Sans` (weights 400–700). Clean, legible copy, forms, and dashboard tables.
3. **Retro Signage (`--font-retro`)**: `Shrikhand` (weight 400). Used sparingly for Jaipur microcopy and the "Bad Reviews We Got This Week" section.

---

## 4. Component Inventory (`components/ui`)

Preview all components live at `/design-system`:

- `NazaraLogo` (`variant="full" | "icon"`, `size="sm" | "md" | "lg"`) — Replaceable via `/public/brand/logo.png`
- `Container`
- `Button` (`gold`, `terracotta`, `walnut`, `ghost`, `danger`)
- `GlassCard` (`coveGlow`, `interactive`, `padding`)
- `WoodPanel`
- `SectionHeading`
- `Badge` (`keyTag`, `gold`, `terracotta`, `olive`, `nazar`, `success`, `warning`, `danger`)
- `Input`, `Textarea`, `Select`, `DatePicker`
- `Modal`
- `ToastProvider` & `useToast`
- `Skeleton` & `StayCardSkeleton`
- `Rating` (standard stars & playful `⭐` mode)
- `Marquee`
- `ArchFrame`
- `BlockPrintDivider`
- `SwingingNazar`

---

## 5. Motion Guidelines

- Built with Framer Motion (`framer-motion`), targeting 60fps transform/opacity animations.
- Every animated component checks `useReducedMotion()` and CSS `@media (prefers-reduced-motion: reduce)` disables marquee and smooth-scroll motion.
