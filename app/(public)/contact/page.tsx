import React from "react";
import { Phone, Mail, MapPin, Camera, Clock } from "lucide-react";
import { Badge, Container, GlassCard, SectionHeading } from "@/components/ui";
import { ContactForm } from "@/components/contact/ContactForm";
import { getSiteContentMap } from "@/lib/data";
import { BUSINESS_INFO } from "@/lib/site-defaults";
import { buildPageMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export function generateMetadata() {
  return buildPageMetadata({
    title: "Contact Nazara Stays Jaipur | Book Direct with Aarambh Group",
    description:
      "Call 073000 73679 or email aarambhstays032@gmail.com to enquire about dates, rooftop bookings, or long stays at Nazara Stays Jaipur.",
    path: "/contact",
  });
}

export default async function ContactPage() {
  const siteContent = await getSiteContentMap();
  const contact = siteContent.contact as {
    phone: string;
    email: string;
    address: string;
    hours: string;
    note: string;
  };

  return (
    <div className="py-12 sm:py-16">
      <Container>
        <SectionHeading
          eyebrow="Hospitality Desk"
          title="Get in touch with Nazara Stays"
          retroNote="Chai on the terrace? Let's plan your dates."
          subtitle={contact.note}
        />

        <div className="mt-10 grid gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-5">
            <GlassCard coveGlow>
              <Badge variant="keyTag">Direct Contact</Badge>
              <h2 className="mt-3 font-serif text-2xl font-semibold text-walnut">
                {BUSINESS_INFO.brandName} · {BUSINESS_INFO.parentGroup}
              </h2>
              <div className="mt-5 space-y-4 text-sm text-walnut">
                <a href={`tel:${contact.phone.replace(/\s+/g, "")}`} className="flex items-center gap-3 hover:text-terracotta">
                  <Phone className="h-4 w-4 text-terracotta" />
                  <span>{contact.phone}</span>
                </a>
                <a href={`mailto:${contact.email}`} className="flex items-center gap-3 hover:text-terracotta break-all">
                  <Mail className="h-4 w-4 text-terracotta" />
                  <span>{contact.email}</span>
                </a>
                <div className="flex items-center gap-3">
                  <MapPin className="h-4 w-4 text-terracotta" />
                  <span>{contact.address}</span>
                </div>
                <div className="flex items-center gap-3">
                  <Clock className="h-4 w-4 text-terracotta" />
                  <span>{contact.hours}</span>
                </div>
                <div className="flex items-center gap-3 border-t border-sand pt-3 text-xs text-ink-muted">
                  <Camera className="h-4 w-4 text-terracotta" />
                  <span>
                    {BUSINESS_INFO.instagramHandle} · {BUSINESS_INFO.groupInstagramHandle}
                  </span>
                </div>
              </div>
            </GlassCard>
          </div>

          <div className="lg:col-span-7">
            <ContactForm />
          </div>
        </div>
      </Container>
    </div>
  );
}
