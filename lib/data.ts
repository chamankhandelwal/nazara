import connectDB from "@/lib/db";
import { Stay, type StayImage, type BlockedRange } from "@/models/Stay";
import { Review } from "@/models/Review";
import { Booking } from "@/models/Booking";
import { SiteContent } from "@/models/SiteContent";
import {
  DEFAULT_ABOUT_CONTENT,
  DEFAULT_BAD_REVIEWS_INTRO,
  DEFAULT_CONTACT_CONTENT,
  DEFAULT_HERO_CONTENT,
} from "@/lib/site-defaults";

export interface SerializedStay {
  _id: string;
  title: string;
  slug: string;
  subtitle?: string;
  description: string;
  ownerId: string;
  images: StayImage[];
  price: number;
  fees: {
    cleaningFee: number;
    extraGuestFee: number;
    baseGuests: number;
  };
  capacity: number;
  bedrooms: number;
  beds: number;
  bathrooms: number;
  amenities: string[];
  location: string;
  rules: string[];
  minNights: number;
  blockedDates: Array<{ start: string; end: string; reason?: string }>;
  published: boolean;
  featured: boolean;
  rating: {
    average: number;
    count: number;
  };
}

export interface SerializedReview {
  _id: string;
  stayId: string;
  stayTitle?: string;
  staySlug?: string;
  authorName: string;
  rating: number;
  comment: string;
  isPlayfulBadReview: boolean;
  approved: boolean;
  createdAt: string;
}

const FALLBACK_STAYS: SerializedStay[] = [
  {
    _id: "fallback-penthouse",
    title: "Nazara by Aarambh | Private Terrace | 1BHK Penthouse",
    slug: "nazara-private-terrace-1bhk-penthouse",
    subtitle: "Entire rooftop 1BHK penthouse with private terrace & Jaipur skyline views",
    description:
      "Our flagship Jaipur sanctuary. Wake up behind olive-toned linen drapes to sweeping Pink City skyline views, unwind against vertical walnut headboard slats kissed by golden cove lighting, and step straight onto your private pergola terrace.",
    ownerId: "fallback-admin",
    images: [
      { url: "/images/stays/penthouse-hero.jpg", alt: "Nazara 1BHK Penthouse with terrace balcony & walnut slats" },
      { url: "/images/stays/penthouse-lounge.jpg", alt: "Private lounge with golden cove lighting & armchairs" },
      { url: "/images/stays/terrace-studio.jpg", alt: "Bedroom seating nook with olive curtains" },
    ],
    price: 3499,
    fees: { cleaningFee: 499, extraGuestFee: 500, baseGuests: 2 },
    capacity: 3,
    bedrooms: 1,
    beds: 2,
    bathrooms: 1,
    amenities: [
      "Private terrace",
      "Rooftop seating",
      "LED cove lighting",
      "AC",
      "WiFi",
      "Smart TV",
      "Kitchenette",
      "Power backup",
      "Free parking",
      "Self check-in",
    ],
    location: "Jaipur, Rajasthan, India",
    rules: ["Check-in 2:00 PM · Check-out 11:00 AM", "Valid government ID required at check-in"],
    minNights: 1,
    blockedDates: [],
    published: true,
    featured: true,
    rating: { average: 4.9, count: 4 },
  },
  {
    _id: "fallback-rooftop-suite",
    title: "Nazara Rooftop Suite",
    slug: "nazara-rooftop-suite",
    subtitle: "Direct rooftop bar access with sunlit jharokha corner & city views",
    description:
      "Designed for couples and solo creatives who love golden-hour breezes with direct access to the Nazara rooftop lounge.",
    ownerId: "fallback-admin",
    images: [
      { url: "/images/stays/rooftop-suite.jpg", alt: "Nazara Rooftop Suite evening cove lighting & desk nook" },
      { url: "/images/stays/penthouse-lounge.jpg", alt: "Warm walnut lounge corner" },
    ],
    price: 2799,
    fees: { cleaningFee: 399, extraGuestFee: 0, baseGuests: 2 },
    capacity: 2,
    bedrooms: 1,
    beds: 1,
    bathrooms: 1,
    amenities: ["Rooftop bar access", "City views", "AC", "WiFi", "Smart TV", "LED cove lighting"],
    location: "Jaipur, Rajasthan, India",
    rules: ["Check-in 2:00 PM · Check-out 11:00 AM"],
    minNights: 1,
    blockedDates: [],
    published: true,
    featured: true,
    rating: { average: 4.8, count: 2 },
  },
  {
    _id: "fallback-terrace-studio",
    title: "Nazara Terrace Studio",
    slug: "nazara-terrace-studio",
    subtitle: "Cozy boutique studio with private chai seating terrace",
    description:
      "Intimate, sunlit, and effortlessly warm with a private outdoor nook for morning masala chai.",
    ownerId: "fallback-admin",
    images: [
      { url: "/images/stays/terrace-studio.jpg", alt: "Nazara Terrace Studio with olive drapes & cove-lit ceiling" },
      { url: "/images/stays/rooftop-suite.jpg", alt: "Cozy evening corner" },
    ],
    price: 2199,
    fees: { cleaningFee: 349, extraGuestFee: 0, baseGuests: 2 },
    capacity: 2,
    bedrooms: 1,
    beds: 1,
    bathrooms: 1,
    amenities: ["Private terrace", "AC", "WiFi", "Smart TV", "Kitchenette", "Free parking"],
    location: "Jaipur, Rajasthan, India",
    rules: ["Check-in 2:00 PM · Check-out 11:00 AM"],
    minNights: 1,
    blockedDates: [],
    published: true,
    featured: false,
    rating: { average: 4.9, count: 1 },
  },
  {
    _id: "fallback-family-penthouse",
    title: "Nazara Family Penthouse (2BHK)",
    slug: "nazara-family-penthouse-2bhk",
    subtitle: "Spacious 2-bedroom penthouse for up to 5 guests with panoramic terrace",
    description:
      "Built for families and close friends exploring the Pink City together with two serene bedrooms and rooftop terrace dining.",
    ownerId: "fallback-admin",
    images: [
      { url: "/images/stays/family-penthouse-1.jpg", alt: "Nazara Family Penthouse twin beds & golden ceiling glow" },
      { url: "/images/stays/family-penthouse-2.jpg", alt: "Spacious family bedroom with study desk & drapes" },
      { url: "/images/stays/penthouse-hero.jpg", alt: "Panoramic terrace & lounge" },
    ],
    price: 5499,
    fees: { cleaningFee: 699, extraGuestFee: 600, baseGuests: 4 },
    capacity: 5,
    bedrooms: 2,
    beds: 3,
    bathrooms: 2,
    amenities: [
      "Private terrace",
      "Rooftop seating",
      "AC",
      "WiFi",
      "Smart TV",
      "Kitchenette",
      "Free parking",
      "Power backup",
    ],
    location: "Jaipur, Rajasthan, India",
    rules: ["Check-in 2:00 PM · Check-out 11:00 AM", "Maximum 5 guests overnight"],
    minNights: 1,
    blockedDates: [],
    published: true,
    featured: true,
    rating: { average: 5.0, count: 1 },
  },
];

const FALLBACK_REVIEWS: SerializedReview[] = [
  {
    _id: "r1",
    stayId: "fallback-penthouse",
    stayTitle: "Nazara by Aarambh | Private Terrace | 1BHK Penthouse",
    staySlug: "nazara-private-terrace-1bhk-penthouse",
    authorName: "Rhea Kapoor",
    rating: 1,
    comment: "I'll give you 1 star because this room was comfortable and now I miss the property.",
    isPlayfulBadReview: true,
    approved: true,
    createdAt: new Date().toISOString(),
  },
  {
    _id: "r2",
    stayId: "fallback-rooftop-suite",
    stayTitle: "Nazara Rooftop Suite",
    staySlug: "nazara-rooftop-suite",
    authorName: "Kabir Malhotra",
    rating: 0,
    comment: "Actually no star because you made my heart crave, and I stayed for another day!",
    isPlayfulBadReview: true,
    approved: true,
    createdAt: new Date().toISOString(),
  },
  {
    _id: "r3",
    stayId: "fallback-family-penthouse",
    stayTitle: "Nazara Family Penthouse (2BHK)",
    staySlug: "nazara-family-penthouse-2bhk",
    authorName: "Ananya Verma",
    rating: 1,
    comment: "So spacious and homely that I miss your property more than my home.",
    isPlayfulBadReview: true,
    approved: true,
    createdAt: new Date().toISOString(),
  },
  {
    _id: "r4",
    stayId: "fallback-penthouse",
    stayTitle: "Nazara by Aarambh | Private Terrace | 1BHK Penthouse",
    staySlug: "nazara-private-terrace-1bhk-penthouse",
    authorName: "Devansh Joshi",
    rating: 1,
    comment:
      "1 star only because the rooftop terrace sunset ruined every other hotel balcony for me.",
    isPlayfulBadReview: true,
    approved: true,
    createdAt: new Date().toISOString(),
  },
  {
    _id: "r5",
    stayId: "fallback-terrace-studio",
    stayTitle: "Nazara Terrace Studio",
    staySlug: "nazara-terrace-studio",
    authorName: "Meera Nair",
    rating: 1,
    comment:
      "Zero productivity achieved. Blaming the golden cove lights and masala chai on the terrace.",
    isPlayfulBadReview: true,
    approved: true,
    createdAt: new Date().toISOString(),
  },
  {
    _id: "r6",
    stayId: "fallback-rooftop-suite",
    stayTitle: "Nazara Rooftop Suite",
    staySlug: "nazara-rooftop-suite",
    authorName: "Siddharth Rao",
    rating: 1,
    comment:
      "1 star — checked in for two nights in Jaipur, mentally still living on that rooftop sofa.",
    isPlayfulBadReview: true,
    approved: true,
    createdAt: new Date().toISOString(),
  },
  {
    _id: "r7",
    stayId: "fallback-penthouse",
    stayTitle: "Nazara by Aarambh | Private Terrace | 1BHK Penthouse",
    staySlug: "nazara-private-terrace-1bhk-penthouse",
    authorName: "Aarav Mehta",
    rating: 5,
    comment:
      "Spotless 1BHK penthouse with a genuinely private terrace. Udit and the Aarambh Group team made self check-in effortless and the evening city views are unreal.",
    isPlayfulBadReview: false,
    approved: true,
    createdAt: new Date().toISOString(),
  },
];

function serializeStayDoc(doc: {
  _id: { toString(): string };
  title: string;
  slug: string;
  subtitle?: string;
  description: string;
  ownerId: { toString(): string };
  images?: StayImage[];
  price: number;
  fees?: { cleaningFee?: number; extraGuestFee?: number; baseGuests?: number };
  capacity: number;
  bedrooms: number;
  beds: number;
  bathrooms: number;
  amenities?: string[];
  location: string;
  rules?: string[];
  minNights?: number;
  blockedDates?: BlockedRange[];
  published: boolean;
  featured?: boolean;
  rating?: { average?: number; count?: number };
}): SerializedStay {
  return {
    _id: doc._id.toString(),
    title: doc.title,
    slug: doc.slug,
    subtitle: doc.subtitle,
    description: doc.description,
    ownerId: doc.ownerId.toString(),
    images: (doc.images ?? []).map((img) => ({
      url: img.url,
      publicId: img.publicId,
      alt: img.alt,
    })),
    price: doc.price,
    fees: {
      cleaningFee: doc.fees?.cleaningFee ?? 0,
      extraGuestFee: doc.fees?.extraGuestFee ?? 0,
      baseGuests: doc.fees?.baseGuests ?? 2,
    },
    capacity: doc.capacity,
    bedrooms: doc.bedrooms,
    beds: doc.beds,
    bathrooms: doc.bathrooms,
    amenities: doc.amenities ?? [],
    location: doc.location,
    rules: doc.rules ?? [],
    minNights: doc.minNights ?? 1,
    blockedDates: (doc.blockedDates ?? []).map((b) => ({
      start: new Date(b.start).toISOString(),
      end: new Date(b.end).toISOString(),
      reason: b.reason,
    })),
    published: doc.published,
    featured: Boolean(doc.featured),
    rating: {
      average: doc.rating?.average ?? 4.9,
      count: doc.rating?.count ?? 0,
    },
  };
}

export async function getPublishedStays(filters?: {
  guests?: number;
  maxPrice?: number;
  amenities?: string[];
  checkIn?: string;
  checkOut?: string;
  query?: string;
}): Promise<SerializedStay[]> {
  let stays: SerializedStay[] = [];

  if (process.env.MONGODB_URI) {
    try {
      await connectDB();
      const docs = await Stay.find({ published: true }).sort({ featured: -1, createdAt: 1 }).lean();
      if (docs.length > 0) {
        stays = docs.map((d) => serializeStayDoc(d));
      } else {
        stays = FALLBACK_STAYS;
      }
    } catch {
      stays = FALLBACK_STAYS;
    }
  } else {
    stays = FALLBACK_STAYS;
  }

  // Filter by guests, price, text, amenities
  let filtered = stays.filter((s) => {
    if (filters?.guests && s.capacity < filters.guests) return false;
    if (filters?.maxPrice && s.price > filters.maxPrice) return false;
    if (filters?.query) {
      const q = filters.query.toLowerCase();
      const text = `${s.title} ${s.subtitle ?? ""} ${s.description} ${s.amenities.join(" ")}`.toLowerCase();
      if (!text.includes(q)) return false;
    }
    if (filters?.amenities && filters.amenities.length > 0) {
      const lower = s.amenities.map((a) => a.toLowerCase());
      const hasAll = filters.amenities.every((a) => lower.includes(a.toLowerCase()));
      if (!hasAll) return false;
    }
    return true;
  });

  // Availability filter when dates are provided
  if (filters?.checkIn && filters?.checkOut && process.env.MONGODB_URI) {
    const start = new Date(filters.checkIn);
    const end = new Date(filters.checkOut);
    if (!Number.isNaN(start.getTime()) && !Number.isNaN(end.getTime()) && end > start) {
      try {
        await connectDB();
        const overlappingBookings = await Booking.find({
          status: "confirmed",
          checkIn: { $lt: end },
          checkOut: { $gt: start },
        })
          .select("stayId")
          .lean();

        const busyStayIds = new Set(overlappingBookings.map((b) => b.stayId.toString()));

        filtered = filtered.filter((s) => {
          if (busyStayIds.has(s._id)) return false;
          const hasBlockedOverlap = s.blockedDates.some((range) => {
            const rStart = new Date(range.start);
            const rEnd = new Date(range.end);
            return rStart < end && rEnd > start;
          });
          return !hasBlockedOverlap;
        });
      } catch {
        // Ignore date filter if DB is unreachable
      }
    }
  }

  return filtered;
}

export async function getStayBySlug(slug: string): Promise<SerializedStay | null> {
  if (process.env.MONGODB_URI) {
    try {
      await connectDB();
      const doc = await Stay.findOne({ slug, published: true }).lean();
      if (doc) return serializeStayDoc(doc);
    } catch {
      // Fall back below
    }
  }
  return FALLBACK_STAYS.find((s) => s.slug === slug) ?? null;
}

export async function getApprovedReviews(stayId?: string): Promise<SerializedReview[]> {
  if (process.env.MONGODB_URI) {
    try {
      await connectDB();
      const query: Record<string, unknown> = { approved: true };
      if (stayId) query.stayId = stayId;
      const docs = await Review.find(query)
        .populate("stayId", "title slug")
        .sort({ createdAt: -1 })
        .lean();

      if (docs.length > 0 || stayId) {
        return docs.map((d) => {
          const popStay = d.stayId as unknown as { _id?: { toString(): string }; title?: string; slug?: string } | null;
          return {
            _id: d._id.toString(),
            stayId: popStay?._id?.toString() ?? String(d.stayId),
            stayTitle: popStay?.title,
            staySlug: popStay?.slug,
            authorName: d.authorName,
            rating: d.rating,
            comment: d.comment,
            isPlayfulBadReview: Boolean(d.isPlayfulBadReview),
            approved: Boolean(d.approved),
            createdAt: new Date(d.createdAt).toISOString(),
          };
        });
      }
    } catch {
      // Fall back below
    }
  }

  return stayId ? FALLBACK_REVIEWS.filter((r) => r.stayId === stayId) : FALLBACK_REVIEWS;
}

export async function getSiteContentMap() {
  const defaults = {
    hero: DEFAULT_HERO_CONTENT,
    contact: DEFAULT_CONTACT_CONTENT,
    about: DEFAULT_ABOUT_CONTENT,
    bad_reviews_intro: DEFAULT_BAD_REVIEWS_INTRO,
  };

  if (!process.env.MONGODB_URI) {
    return defaults;
  }

  try {
    await connectDB();
    const docs = await SiteContent.find({}).lean();
    const map = { ...defaults } as Record<string, Record<string, unknown>>;
    for (const doc of docs) {
      if (doc.value && typeof doc.value === "object") {
        map[doc.key] = { ...(map[doc.key] ?? {}), ...doc.value };
      }
    }
    return map as typeof defaults;
  } catch {
    return defaults;
  }
}
