import fs from "node:fs";
import path from "node:path";
import bcrypt from "bcryptjs";

// Load .env.local / .env when running via `npm run seed`
for (const envFile of [".env.local", ".env"]) {
  const fullPath = path.resolve(process.cwd(), envFile);
  if (fs.existsSync(fullPath)) {
    const content = fs.readFileSync(fullPath, "utf8");
    for (const line of content.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const eqIdx = trimmed.indexOf("=");
      if (eqIdx === -1) continue;
      const key = trimmed.slice(0, eqIdx).trim();
      const val = trimmed.slice(eqIdx + 1).trim().replace(/^["']|["']$/g, "");
      if (!process.env[key]) {
        process.env[key] = val;
      }
    }
  }
}
import mongoose from "mongoose";
import connectDB from "../lib/db";
import { User } from "../models/User";
import { Stay } from "../models/Stay";
import { Booking } from "../models/Booking";
import { Review } from "../models/Review";
import { SiteContent } from "../models/SiteContent";
import {
  DEFAULT_ABOUT_CONTENT,
  DEFAULT_BAD_REVIEWS_INTRO,
  DEFAULT_CONTACT_CONTENT,
  DEFAULT_HERO_CONTENT,
} from "../lib/site-defaults";

/**
 * Seeds demo accounts, 4 Jaipur stays, sample bookings, playful & 5-star reviews,
 * and editable SiteContent entries. Safe to re-run (clears and re-seeds demo records).
 *
 * Run with: npm run seed
 */
async function seed() {
  if (!process.env.MONGODB_URI) {
    console.error("ERROR: MONGODB_URI is not set. Add it to .env.local before running seed.");
    process.exit(1);
  }

  await connectDB();
  console.log("Connected to MongoDB. Seeding Nazara Stays Jaipur...");

  // Clear collections for deterministic demo state
  await Promise.all([
    Booking.deleteMany({}),
    Review.deleteMany({}),
    Stay.deleteMany({}),
    User.deleteMany({}),
    SiteContent.deleteMany({}),
  ]);

  const demoPasswordHash = await bcrypt.hash("Nazara@123", 12);

  const [demoUser, demoAdmin, demoSuperadmin] = await User.create([
    {
      name: "Aarav Mehta",
      email: "user@nazara.test",
      passwordHash: demoPasswordHash,
      role: "user",
      status: "active",
      phone: "098290 11223",
    },
    {
      name: "Udit (Aarambh Group)",
      email: "admin@nazara.test",
      passwordHash: demoPasswordHash,
      role: "admin",
      status: "active",
      phone: "073000 73679",
    },
    {
      name: "Nazara Superadmin",
      email: "superadmin@nazara.test",
      passwordHash: demoPasswordHash,
      role: "superadmin",
      status: "active",
      phone: "073000 73679",
    },
  ]);

  const stays = await Stay.create([
    {
      title: "Nazara by Aarambh | Private Terrace | 1BHK Penthouse",
      slug: "nazara-private-terrace-1bhk-penthouse",
      subtitle: "Entire rooftop 1BHK penthouse with private terrace & Jaipur skyline views",
      description:
        "Our flagship Jaipur sanctuary. Wake up behind olive-toned linen drapes to sweeping Pink City skyline views, unwind against vertical walnut headboard slats kissed by golden cove lighting, and step straight onto your private pergola terrace for sunset chai or rooftop bar evenings.",
      ownerId: demoAdmin._id,
      images: [
        {
          url: "/images/stays/penthouse-hero.jpg",
          alt: "Nazara 1BHK Penthouse with floor-to-ceiling terrace glass & walnut slats",
        },
        {
          url: "/images/stays/penthouse-lounge.jpg",
          alt: "Warm cove-lit lounge with armchairs and olive tree",
        },
        {
          url: "/images/stays/terrace-studio.jpg",
          alt: "Bedroom seating nook with olive curtains and golden cove ceiling",
        },
      ],
      price: 3499,
      fees: {
        cleaningFee: 499,
        extraGuestFee: 500,
        baseGuests: 2,
      },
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
      rules: [
        "Check-in 2:00 PM · Check-out 11:00 AM",
        "Respect quiet terrace hours after 11:00 PM",
        "Valid government ID required at check-in",
        "No smoking indoors (allowed on private terrace)",
      ],
      minNights: 1,
      blockedDates: [],
      published: true,
      featured: true,
      rating: { average: 4.9, count: 4 },
    },
    {
      title: "Nazara Rooftop Suite",
      slug: "nazara-rooftop-suite",
      subtitle: "Direct rooftop bar access with sunlit jharokha corner & city views",
      description:
        "Designed for couples and solo creatives who love golden-hour breezes. Features direct access to the Nazara rooftop lounge, warm brass lighting, plush chocolate bedding, and uninterrupted views across Jaipur.",
      ownerId: demoAdmin._id,
      images: [
        {
          url: "/images/stays/rooftop-suite.jpg",
          alt: "Nazara Rooftop Suite with evening cove lighting and desk nook",
        },
        {
          url: "/images/stays/penthouse-lounge.jpg",
          alt: "Warm walnut lounge seating",
        },
      ],
      price: 2799,
      fees: {
        cleaningFee: 399,
        extraGuestFee: 0,
        baseGuests: 2,
      },
      capacity: 2,
      bedrooms: 1,
      beds: 1,
      bathrooms: 1,
      amenities: [
        "Rooftop bar access",
        "City views",
        "AC",
        "WiFi",
        "Smart TV",
        "LED cove lighting",
        "Power backup",
        "Self check-in",
      ],
      location: "Jaipur, Rajasthan, India",
      rules: [
        "Check-in 2:00 PM · Check-out 11:00 AM",
        "Valid government ID required at check-in",
      ],
      minNights: 1,
      blockedDates: [],
      published: true,
      featured: true,
      rating: { average: 4.8, count: 2 },
    },
    {
      title: "Nazara Terrace Studio",
      slug: "nazara-terrace-studio",
      subtitle: "Cozy boutique studio with private chai seating terrace",
      description:
        "Intimate, sunlit, and effortlessly warm. Our Terrace Studio pairs handcrafted Jaipur textiles with a private outdoor nook perfect for morning masala chai and late-night conversations.",
      ownerId: demoAdmin._id,
      images: [
        {
          url: "/images/stays/terrace-studio.jpg",
          alt: "Nazara Terrace Studio with olive drapes and warm ceiling cove light",
        },
        {
          url: "/images/stays/rooftop-suite.jpg",
          alt: "Warm cove-lit bedroom view",
        },
      ],
      price: 2199,
      fees: {
        cleaningFee: 349,
        extraGuestFee: 0,
        baseGuests: 2,
      },
      capacity: 2,
      bedrooms: 1,
      beds: 1,
      bathrooms: 1,
      amenities: [
        "Private terrace",
        "AC",
        "WiFi",
        "Smart TV",
        "Kitchenette",
        "Power backup",
        "Free parking",
        "Self check-in",
      ],
      location: "Jaipur, Rajasthan, India",
      rules: [
        "Check-in 2:00 PM · Check-out 11:00 AM",
        "No loud parties; serene boutique ambiance",
      ],
      minNights: 1,
      blockedDates: [],
      published: true,
      featured: false,
      rating: { average: 4.9, count: 1 },
    },
    {
      title: "Nazara Family Penthouse (2BHK)",
      slug: "nazara-family-penthouse-2bhk",
      subtitle: "Spacious 2-bedroom penthouse for up to 5 guests with panoramic terrace",
      description:
        "Some places you visit. Some places you feel at home in. Built for families and close friends exploring the Pink City together, featuring two serene bedrooms, three beds, two baths, a generous taupe lounge, and rooftop terrace dining.",
      ownerId: demoAdmin._id,
      images: [
        {
          url: "/images/stays/family-penthouse-1.jpg",
          alt: "Nazara Family Penthouse 2BHK twin beds with pendant lamp and city view",
        },
        {
          url: "/images/stays/family-penthouse-2.jpg",
          alt: "Spacious family suite with olive curtains and desk",
        },
        {
          url: "/images/stays/penthouse-hero.jpg",
          alt: "Panoramic private terrace at dusk",
        },
      ],
      price: 5499,
      fees: {
        cleaningFee: 699,
        extraGuestFee: 600,
        baseGuests: 4,
      },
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
        "LED cove lighting",
        "Kitchenette",
        "Power backup",
        "Free parking",
        "Self check-in",
      ],
      location: "Jaipur, Rajasthan, India",
      rules: [
        "Check-in 2:00 PM · Check-out 11:00 AM",
        "Maximum 5 guests overnight",
        "Valid government ID required for all adult guests",
      ],
      minNights: 1,
      blockedDates: [],
      published: true,
      featured: true,
      rating: { average: 5.0, count: 1 },
    },
  ]);

  const flagship = stays[0];
  const rooftopSuite = stays[1];
  const studio = stays[2];
  const familyPenthouse = stays[3];

  const now = new Date();
  const addDays = (d: number) => {
    const dt = new Date(now);
    dt.setDate(dt.getDate() + d);
    dt.setHours(0, 0, 0, 0);
    return dt;
  };

  await Booking.create([
    {
      reference: "NZR-2026-0001",
      stayId: flagship._id,
      userId: demoUser._id,
      guestName: demoUser.name,
      guestEmail: demoUser.email,
      guestPhone: demoUser.phone ?? "098290 11223",
      checkIn: addDays(-12),
      checkOut: addDays(-10),
      guests: 2,
      priceBreakdown: {
        nights: 2,
        nightlyRate: 3499,
        subtotal: 6998,
        cleaningFee: 499,
        extraGuests: 0,
        extraGuestFee: 0,
        total: 7497,
      },
      status: "completed",
      notes: "Requested evening chai setup on the terrace.",
    },
    {
      reference: "NZR-2026-0002",
      stayId: flagship._id,
      userId: demoUser._id,
      guestName: demoUser.name,
      guestEmail: demoUser.email,
      guestPhone: demoUser.phone ?? "098290 11223",
      checkIn: addDays(14),
      checkOut: addDays(16),
      guests: 3,
      priceBreakdown: {
        nights: 2,
        nightlyRate: 3499,
        subtotal: 6998,
        cleaningFee: 499,
        extraGuests: 1,
        extraGuestFee: 1000,
        total: 8497,
      },
      status: "confirmed",
      notes: "Anniversary trip to Jaipur.",
    },
    {
      reference: "NZR-2026-0003",
      stayId: rooftopSuite._id,
      userId: demoUser._id,
      guestName: demoUser.name,
      guestEmail: demoUser.email,
      guestPhone: demoUser.phone ?? "098290 11223",
      checkIn: addDays(22),
      checkOut: addDays(24),
      guests: 2,
      priceBreakdown: {
        nights: 2,
        nightlyRate: 2799,
        subtotal: 5598,
        cleaningFee: 399,
        extraGuests: 0,
        extraGuestFee: 0,
        total: 5997,
      },
      status: "pending",
      notes: "Arriving around 3 PM.",
    },
    {
      reference: "NZR-2026-0004",
      stayId: studio._id,
      userId: demoUser._id,
      guestName: demoUser.name,
      guestEmail: demoUser.email,
      guestPhone: demoUser.phone ?? "098290 11223",
      checkIn: addDays(30),
      checkOut: addDays(31),
      guests: 2,
      priceBreakdown: {
        nights: 1,
        nightlyRate: 2199,
        subtotal: 2199,
        cleaningFee: 349,
        extraGuests: 0,
        extraGuestFee: 0,
        total: 2548,
      },
      status: "cancelled",
      notes: "Plan changed.",
    },
  ]);

  await Review.create([
    // Playful "Bad Reviews We Got This Week" series (6 reviews + 2 standard 5-star)
    {
      stayId: flagship._id,
      authorName: "Rhea Kapoor",
      rating: 1,
      comment: "I'll give you 1 star because this room was comfortable and now I miss the property.",
      isPlayfulBadReview: true,
      approved: true,
    },
    {
      stayId: rooftopSuite._id,
      authorName: "Kabir Malhotra",
      rating: 0,
      comment: "Actually no star because you made my heart crave, and I stayed for another day!",
      isPlayfulBadReview: true,
      approved: true,
    },
    {
      stayId: familyPenthouse._id,
      authorName: "Ananya Verma",
      rating: 1,
      comment: "So spacious and homely that I miss your property more than my home.",
      isPlayfulBadReview: true,
      approved: true,
    },
    {
      stayId: flagship._id,
      authorName: "Devansh Joshi",
      rating: 1,
      comment:
        "1 star only because the rooftop terrace sunset ruined every other hotel balcony for me.",
      isPlayfulBadReview: true,
      approved: true,
    },
    {
      stayId: studio._id,
      authorName: "Meera Nair",
      rating: 1,
      comment:
        "Zero productivity achieved. Blaming the golden cove lights and masala chai on the terrace.",
      isPlayfulBadReview: true,
      approved: true,
    },
    {
      stayId: rooftopSuite._id,
      authorName: "Siddharth Rao",
      rating: 1,
      comment:
        "1 star — checked in for two nights in Jaipur, mentally still living on that rooftop sofa.",
      isPlayfulBadReview: true,
      approved: true,
    },
    // Standard 5-star verified guest reviews
    {
      stayId: flagship._id,
      userId: demoUser._id,
      authorName: demoUser.name,
      rating: 5,
      comment:
        "Spotless 1BHK penthouse with a genuinely private terrace. Udit and the Aarambh Group team made self check-in effortless and the evening city views are unreal.",
      isPlayfulBadReview: false,
      approved: true,
    },
    {
      stayId: familyPenthouse._id,
      authorName: "Priya & Family",
      rating: 5,
      comment:
        "Warm walnut woodwork, super comfortable beds, fast WiFi, and plenty of room for five of us. Felt right at home in Jaipur.",
      isPlayfulBadReview: false,
      approved: true,
    },
  ]);

  await SiteContent.create([
    { key: "hero", value: DEFAULT_HERO_CONTENT, updatedBy: demoSuperadmin._id },
    { key: "contact", value: DEFAULT_CONTACT_CONTENT, updatedBy: demoSuperadmin._id },
    { key: "about", value: DEFAULT_ABOUT_CONTENT, updatedBy: demoSuperadmin._id },
    { key: "bad_reviews_intro", value: DEFAULT_BAD_REVIEWS_INTRO, updatedBy: demoSuperadmin._id },
  ]);

  console.log("Seed complete:");
  console.log("- Users: user@nazara.test, admin@nazara.test, superadmin@nazara.test (Nazara@123)");
  console.log(`- Stays: ${stays.length} Jaipur properties`);
  console.log("- Bookings: 4 (completed, confirmed, pending, cancelled)");
  console.log("- Reviews: 8 (6 playful 'Bad Reviews' + 2 standard 5-star)");
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
