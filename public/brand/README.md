# Brand Assets

The site currently renders `<NazaraLogo />` as a crisp inline SVG (`components/ui/NazaraLogo.tsx`).
To swap in the raster brand logo later, drop your transparent PNG at:

- `public/brand/logo.png`

And update `NazaraLogo` if you prefer an `<img>` / `next/image` asset over the inline SVG mark.
