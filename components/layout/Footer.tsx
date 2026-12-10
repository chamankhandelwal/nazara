import React from "react";
import Link from "next/link";
import { Camera, Mail, MapPin, Phone } from "lucide-react";
import { Container, NazaraLogo, WoodPanel } from "@/components/ui";
import { BUSINESS_INFO } from "@/lib/site-defaults";

export function Footer() {
  return (
    <WoodPanel as="footer" coveGlow={false} className="mt-auto border-t border-gold/40 py-14">
      <Container>
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <div className="inline-block rounded-2xl bg-cream/95 px-4 py-2.5 shadow-md">
              <NazaraLogo size="sm" />
            </div>
            <p className="mt-4 max-w-md font-serif text-lg text-gold-glow">
              &ldquo;{BUSINESS_INFO.taglines[0]}&rdquo;
            </p>
            <p className="mt-2 max-w-md text-sm text-sand/85">{BUSINESS_INFO.bioCopy}</p>
            <div className="mt-4 flex flex-wrap gap-4 text-xs text-sand/90">
              <span className="inline-flex items-center gap-1.5">
                <Camera className="h-3.5 w-3.5 text-gold-glow" />
                {BUSINESS_INFO.instagramHandle} ({BUSINESS_INFO.instagramProfileName})
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Camera className="h-3.5 w-3.5 text-gold-glow" />
                {BUSINESS_INFO.groupInstagramHandle}
              </span>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-glow">
              Explore
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-sand/90">
              <li>
                <Link href="/stays" className="hover:text-gold-glow transition-colors">
                  All Jaipur Stays
                </Link>
              </li>
              <li>
                <Link
                  href="/stays/nazara-private-terrace-1bhk-penthouse"
                  className="hover:text-gold-glow transition-colors"
                >
                  1BHK Terrace Penthouse
                </Link>
              </li>
              <li>
                <Link href="/gallery" className="hover:text-gold-glow transition-colors">
                  Photo Gallery
                </Link>
              </li>
              <li>
                <Link href="/reviews" className="hover:text-gold-glow transition-colors">
                  Guest &amp; &ldquo;Bad&rdquo; Reviews
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-gold-glow transition-colors">
                  About Aarambh Group
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-gold-glow transition-colors">
                  Contact &amp; Enquiries
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-glow">
              Hospitality Desk
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-sand/90">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold-glow" />
                <span>{BUSINESS_INFO.location}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-gold-glow" />
                <a href="tel:07300073679" className="hover:text-gold-glow">
                  {BUSINESS_INFO.phone}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-gold-glow" />
                <a href={`mailto:${BUSINESS_INFO.email}`} className="hover:text-gold-glow break-all">
                  {BUSINESS_INFO.email}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-gold/25 pt-6 text-xs text-sand/75 sm:flex-row sm:items-center">
          <p>{BUSINESS_INFO.footerCredit}</p>
          <p>© {new Date().getFullYear()} {BUSINESS_INFO.brandName}. Elevated living, perfected.</p>
        </div>
      </Container>
    </WoodPanel>
  );
}
