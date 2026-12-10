"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Search, SlidersHorizontal, RotateCcw } from "lucide-react";
import { Button, DatePicker, GlassCard, Input, Select } from "@/components/ui";
import { cn } from "@/lib/utils";

const AMENITY_CHIPS = [
  "Private terrace",
  "Rooftop seating",
  "AC",
  "WiFi",
  "Smart TV",
  "LED cove lighting",
  "Kitchenette",
  "Free parking",
  "Self check-in",
];

interface StaysFilterBarProps {
  initialQuery?: string;
  initialCheckIn?: string;
  initialCheckOut?: string;
  initialGuests?: string;
  initialMaxPrice?: string;
  initialAmenities?: string[];
}

export function StaysFilterBar({
  initialQuery = "",
  initialCheckIn = "",
  initialCheckOut = "",
  initialGuests = "",
  initialMaxPrice = "",
  initialAmenities = [],
}: StaysFilterBarProps) {
  const router = useRouter();
  const [query, setQuery] = useState(initialQuery);
  const [checkIn, setCheckIn] = useState(initialCheckIn);
  const [checkOut, setCheckOut] = useState(initialCheckOut);
  const [guests, setGuests] = useState(initialGuests);
  const [maxPrice, setMaxPrice] = useState(initialMaxPrice);
  const [amenities, setAmenities] = useState<string[]>(initialAmenities);

  const toggleAmenity = (item: string) => {
    setAmenities((prev) =>
      prev.includes(item) ? prev.filter((a) => a !== item) : [...prev, item]
    );
  };

  const applyFilters = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (query.trim()) params.set("q", query.trim());
    if (checkIn) params.set("checkIn", checkIn);
    if (checkOut) params.set("checkOut", checkOut);
    if (guests) params.set("guests", guests);
    if (maxPrice) params.set("maxPrice", maxPrice);
    if (amenities.length > 0) params.set("amenities", amenities.join(","));
    router.push(`/stays?${params.toString()}`);
  };

  const resetFilters = () => {
    setQuery("");
    setCheckIn("");
    setCheckOut("");
    setGuests("");
    setMaxPrice("");
    setAmenities([]);
    router.push("/stays");
  };

  return (
    <GlassCard coveGlow className="mb-8">
      <form onSubmit={applyFilters} className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
          <Input
            label="Search Stay"
            placeholder="Penthouse, terrace, studio…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            containerClassName="lg:col-span-2"
          />
          <DatePicker
            label="Check-in"
            value={checkIn}
            onChange={(e) => setCheckIn(e.target.value)}
          />
          <DatePicker
            label="Check-out"
            value={checkOut}
            minDate={checkIn || undefined}
            onChange={(e) => setCheckOut(e.target.value)}
          />
          <Select
            label="Guests"
            value={guests}
            onChange={(e) => setGuests(e.target.value)}
            options={[
              { value: "", label: "Any guests" },
              { value: "1", label: "1+ guest" },
              { value: "2", label: "2+ guests" },
              { value: "3", label: "3+ guests" },
              { value: "4", label: "4+ guests" },
              { value: "5", label: "5 guests" },
            ]}
          />
          <Select
            label="Max Nightly Rate"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            options={[
              { value: "", label: "Any budget" },
              { value: "2500", label: "Up to ₹2,500" },
              { value: "3500", label: "Up to ₹3,500" },
              { value: "5500", label: "Up to ₹5,500" },
            ]}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-sand pt-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-1 inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-ink-muted">
              <SlidersHorizontal className="h-3.5 w-3.5 text-terracotta" /> Amenities:
            </span>
            {AMENITY_CHIPS.map((item) => {
              const selected = amenities.includes(item);
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => toggleAmenity(item)}
                  className={cn(
                    "rounded-full border px-3 py-1 text-xs font-medium transition-colors cursor-pointer",
                    selected
                      ? "border-terracotta bg-terracotta text-ivory"
                      : "border-taupe/60 bg-ivory text-walnut hover:border-gold"
                  )}
                >
                  {item}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <Button type="button" variant="ghost" size="sm" onClick={resetFilters} leftIcon={<RotateCcw className="h-3.5 w-3.5" />}>
              Reset
            </Button>
            <Button type="submit" variant="gold" size="sm" leftIcon={<Search className="h-3.5 w-3.5" />}>
              Apply Filters
            </Button>
          </div>
        </div>
      </form>
    </GlassCard>
  );
}
