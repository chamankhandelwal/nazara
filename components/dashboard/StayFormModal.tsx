"use client";

import React, { useState } from "react";
import Image from "next/image";
import {
  ArrowLeft,
  ArrowRight,
  CalendarOff,
  GripVertical,
  ImagePlus,
  Plus,
  Trash2,
  Upload,
} from "lucide-react";
import {
  Badge,
  Button,
  DatePicker,
  Input,
  Modal,
  Textarea,
  useToast,
} from "@/components/ui";
import type { StayImage } from "@/models/Stay";

export interface EditableStay {
  _id?: string;
  title: string;
  subtitle?: string;
  description: string;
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
  images: StayImage[];
  blockedDates: Array<{ start: string; end: string; reason?: string }>;
  published: boolean;
  featured: boolean;
}

const DEFAULT_AMENITIES = [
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
];

interface StayFormModalProps {
  open: boolean;
  onClose: () => void;
  initialStay?: EditableStay | null;
  onSaved: () => void;
}

const EMPTY_STAY: EditableStay = {
  title: "",
  subtitle: "",
  description: "",
  price: 2999,
  fees: { cleaningFee: 499, extraGuestFee: 500, baseGuests: 2 },
  capacity: 3,
  bedrooms: 1,
  beds: 2,
  bathrooms: 1,
  amenities: ["AC", "WiFi", "Private terrace", "Self check-in"],
  location: "Jaipur, Rajasthan, India",
  rules: ["Check-in 2:00 PM · Check-out 11:00 AM"],
  minNights: 1,
  images: [{ url: "/images/stays/penthouse-hero.jpg", alt: "Nazara Stay Jaipur" }],
  blockedDates: [],
  published: true,
  featured: false,
};

export function StayFormModal({ open, onClose, initialStay, onSaved }: StayFormModalProps) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      size="xl"
      title={initialStay?._id ? "Edit Jaipur Stay" : "Create New Stay"}
      subtitle="Manage pricing, amenities, Cloudinary gallery order, and blocked dates."
    >
      {open && (
        <StayFormInner
          key={initialStay?._id ?? "new-stay"}
          onClose={onClose}
          initialStay={initialStay}
          onSaved={onSaved}
        />
      )}
    </Modal>
  );
}

function StayFormInner({
  onClose,
  initialStay,
  onSaved,
}: {
  onClose: () => void;
  initialStay?: EditableStay | null;
  onSaved: () => void;
}) {
  const { toast } = useToast();
  const [form, setForm] = useState<EditableStay>(() =>
    initialStay ? JSON.parse(JSON.stringify(initialStay)) : EMPTY_STAY
  );
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [imageUrlInput, setImageUrlInput] = useState("");
  const [blockStart, setBlockStart] = useState("");
  const [blockEnd, setBlockEnd] = useState("");
  const [blockReason, setBlockReason] = useState("");

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploading(true);
    try {
      for (const file of Array.from(files)) {
        const fd = new FormData();
        fd.append("file", file);
        const res = await fetch("/api/upload", { method: "POST", body: fd });
        const data = await res.json();
        if (!res.ok) {
          toast(data.error ?? "Upload failed", "error");
          break;
        }
        setForm((prev) => ({
          ...prev,
          images: [...prev.images, { url: data.url, publicId: data.publicId, alt: prev.title }],
        }));
      }
      toast("Image(s) uploaded to Cloudinary", "success");
    } catch {
      toast("Upload failed", "error");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const addImageByUrl = () => {
    if (!imageUrlInput.trim()) return;
    setForm((prev) => ({
      ...prev,
      images: [...prev.images, { url: imageUrlInput.trim(), alt: prev.title || "Nazara Stay" }],
    }));
    setImageUrlInput("");
  };

  const moveImage = (from: number, to: number) => {
    if (to < 0 || to >= form.images.length) return;
    setForm((prev) => {
      const next = [...prev.images];
      const [moved] = next.splice(from, 1);
      next.splice(to, 0, moved);
      return { ...prev, images: next };
    });
  };

  const removeImage = async (idx: number) => {
    const target = form.images[idx];
    setForm((prev) => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== idx),
    }));
    if (target?.publicId) {
      await fetch("/api/upload", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ publicId: target.publicId }),
      }).catch(() => null);
    }
  };

  const addBlockedRange = () => {
    if (!blockStart || !blockEnd || new Date(blockEnd) <= new Date(blockStart)) {
      toast("Blocked end date must be after start date.", "error");
      return;
    }
    setForm((prev) => ({
      ...prev,
      blockedDates: [
        ...prev.blockedDates,
        { start: blockStart, end: blockEnd, reason: blockReason.trim() || "Host blocked" },
      ],
    }));
    setBlockStart("");
    setBlockEnd("");
    setBlockReason("");
  };

  const toggleAmenity = (amenity: string) => {
    setForm((prev) => ({
      ...prev,
      amenities: prev.amenities.includes(amenity)
        ? prev.amenities.filter((a) => a !== amenity)
        : [...prev.amenities, amenity],
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const endpoint = form._id ? `/api/admin/stays/${form._id}` : "/api/admin/stays";
      const method = form._id ? "PATCH" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error ?? "Unable to save stay", "error");
        return;
      }

      toast(form._id ? "Stay updated!" : "New stay created!", "success");
      onSaved();
      onClose();
    } catch {
      toast("Network error while saving stay", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Core Info */}
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Stay Title"
            value={form.title}
            onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
            required
            containerClassName="sm:col-span-2"
          />
          <Input
            label="Subtitle"
            value={form.subtitle ?? ""}
            onChange={(e) => setForm((p) => ({ ...p, subtitle: e.target.value }))}
            containerClassName="sm:col-span-2"
          />
          <Textarea
            label="Description"
            rows={3}
            value={form.description}
            onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
            required
            containerClassName="sm:col-span-2"
          />
        </div>

        {/* Pricing & Capacity */}
        <div className="grid gap-4 sm:grid-cols-4">
          <Input
            label="Nightly Rate (₹)"
            type="number"
            min={0}
            value={form.price}
            onChange={(e) => setForm((p) => ({ ...p, price: Number(e.target.value) }))}
            required
          />
          <Input
            label="Cleaning Fee (₹)"
            type="number"
            min={0}
            value={form.fees.cleaningFee}
            onChange={(e) =>
              setForm((p) => ({
                ...p,
                fees: { ...p.fees, cleaningFee: Number(e.target.value) },
              }))
            }
          />
          <Input
            label="Extra Guest Fee (₹/nt)"
            type="number"
            min={0}
            value={form.fees.extraGuestFee}
            onChange={(e) =>
              setForm((p) => ({
                ...p,
                fees: { ...p.fees, extraGuestFee: Number(e.target.value) },
              }))
            }
          />
          <Input
            label="Base Guests"
            type="number"
            min={1}
            value={form.fees.baseGuests}
            onChange={(e) =>
              setForm((p) => ({
                ...p,
                fees: { ...p.fees, baseGuests: Number(e.target.value) },
              }))
            }
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-5">
          <Input
            label="Max Guests"
            type="number"
            min={1}
            value={form.capacity}
            onChange={(e) => setForm((p) => ({ ...p, capacity: Number(e.target.value) }))}
          />
          <Input
            label="Bedrooms"
            type="number"
            min={0}
            value={form.bedrooms}
            onChange={(e) => setForm((p) => ({ ...p, bedrooms: Number(e.target.value) }))}
          />
          <Input
            label="Beds"
            type="number"
            min={1}
            value={form.beds}
            onChange={(e) => setForm((p) => ({ ...p, beds: Number(e.target.value) }))}
          />
          <Input
            label="Bathrooms"
            type="number"
            min={1}
            value={form.bathrooms}
            onChange={(e) => setForm((p) => ({ ...p, bathrooms: Number(e.target.value) }))}
          />
          <Input
            label="Min Nights"
            type="number"
            min={1}
            value={form.minNights}
            onChange={(e) => setForm((p) => ({ ...p, minNights: Number(e.target.value) }))}
          />
        </div>

        {/* Multi-image Cloudinary Upload + Drag-to-Reorder */}
        <div className="space-y-3 rounded-2xl border border-sand bg-cream/60 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h4 className="font-serif text-lg font-semibold text-walnut">
                Property Gallery (Drag to reorder)
              </h4>
              <p className="text-xs text-ink-muted">
                First image is the main card cover. Upload via Cloudinary or add a local path.
              </p>
            </div>
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-gold bg-gold-glow/40 px-4 py-2 text-xs font-semibold text-walnut hover:bg-gold-glow/60">
              <Upload className="h-3.5 w-3.5" />
              {uploading ? "Uploading…" : "Upload Photos"}
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handleFileUpload}
                className="hidden"
                disabled={uploading}
              />
            </label>
          </div>

          <div className="flex gap-2">
            <Input
              placeholder="Or paste image URL (e.g. /images/stays/penthouse-lounge.jpg)"
              value={imageUrlInput}
              onChange={(e) => setImageUrlInput(e.target.value)}
              containerClassName="flex-1"
            />
            <Button type="button" variant="ghost" onClick={addImageByUrl} leftIcon={<ImagePlus className="h-4 w-4" />}>
              Add URL
            </Button>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {form.images.map((img, idx) => (
              <div
                key={`${img.url}-${idx}`}
                draggable
                onDragStart={() => setDragIndex(idx)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => {
                  if (dragIndex !== null && dragIndex !== idx) {
                    moveImage(dragIndex, idx);
                  }
                  setDragIndex(null);
                }}
                className="group relative overflow-hidden rounded-xl border border-gold/40 bg-ivory p-1.5"
              >
                <div className="relative aspect-[4/3] overflow-hidden rounded-lg bg-sand">
                  <Image
                    src={img.url}
                    alt={img.alt ?? form.title}
                    fill
                    sizes="180px"
                    className="object-cover"
                  />
                </div>
                <div className="mt-1.5 flex items-center justify-between gap-1 text-xs">
                  <span className="inline-flex items-center gap-0.5 text-olive">
                    <GripVertical className="h-3 w-3 cursor-grab" />
                    {idx === 0 ? "Cover" : `#${idx + 1}`}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => moveImage(idx, idx - 1)}
                      disabled={idx === 0}
                      aria-label="Move image left"
                      className="rounded p-1 hover:bg-sand disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowLeft className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveImage(idx, idx + 1)}
                      disabled={idx === form.images.length - 1}
                      aria-label="Move image right"
                      className="rounded p-1 hover:bg-sand disabled:opacity-30 cursor-pointer"
                    >
                      <ArrowRight className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeImage(idx)}
                      aria-label="Delete image"
                      className="rounded p-1 text-[#a63a2b] hover:bg-[#a63a2b]/10 cursor-pointer"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Amenities */}
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted">Amenities</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {DEFAULT_AMENITIES.map((item) => {
              const active = form.amenities.includes(item);
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => toggleAmenity(item)}
                  className={`rounded-full border px-3 py-1 text-xs font-medium cursor-pointer ${
                    active
                      ? "border-terracotta bg-terracotta text-ivory"
                      : "border-taupe/60 bg-ivory text-walnut"
                  }`}
                >
                  {item}
                </button>
              );
            })}
          </div>
        </div>

        {/* Blocked Dates Calendar Ranges */}
        <div className="space-y-3 rounded-2xl border border-sand bg-cream/60 p-4">
          <h4 className="flex items-center gap-1.5 font-serif text-lg font-semibold text-walnut">
            <CalendarOff className="h-4 w-4 text-terracotta" /> Blocked Dates Calendar
          </h4>
          <div className="grid gap-3 sm:grid-cols-4 sm:items-end">
            <DatePicker
              label="From"
              value={blockStart}
              onChange={(e) => setBlockStart(e.target.value)}
            />
            <DatePicker
              label="To"
              value={blockEnd}
              minDate={blockStart || undefined}
              onChange={(e) => setBlockEnd(e.target.value)}
            />
            <Input
              label="Reason"
              placeholder="Maintenance / private event"
              value={blockReason}
              onChange={(e) => setBlockReason(e.target.value)}
            />
            <Button type="button" variant="ghost" onClick={addBlockedRange} leftIcon={<Plus className="h-4 w-4" />}>
              Block Range
            </Button>
          </div>
          {form.blockedDates.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {form.blockedDates.map((range, i) => (
                <Badge key={i} variant="warning" className="gap-2 py-1">
                  <span>
                    {String(range.start).slice(0, 10)} → {String(range.end).slice(0, 10)}
                    {range.reason ? ` (${range.reason})` : ""}
                  </span>
                  <button
                    type="button"
                    aria-label="Remove blocked dates"
                    onClick={() =>
                      setForm((p) => ({
                        ...p,
                        blockedDates: p.blockedDates.filter((_, idx) => idx !== i),
                      }))
                    }
                    className="hover:text-[#a63a2b] cursor-pointer"
                  >
                    ×
                  </button>
                </Badge>
              ))}
            </div>
          )}
        </div>

        {/* House Rules & Visibility */}
        <div className="grid gap-4 sm:grid-cols-2">
          <Textarea
            label="House Rules (one per line)"
            rows={3}
            value={form.rules.join("\n")}
            onChange={(e) =>
              setForm((p) => ({
                ...p,
                rules: e.target.value
                  .split("\n")
                  .map((r) => r.trim())
                  .filter(Boolean),
              }))
            }
          />
          <div className="flex flex-col justify-center gap-3 rounded-xl border border-sand bg-cream/60 p-4">
            <label className="flex items-center gap-2.5 text-sm font-medium text-walnut cursor-pointer">
              <input
                type="checkbox"
                checked={form.published}
                onChange={(e) => setForm((p) => ({ ...p, published: e.target.checked }))}
                className="h-4 w-4 accent-terracotta"
              />
              Published (visible on public stays catalog)
            </label>
            <label className="flex items-center gap-2.5 text-sm font-medium text-walnut cursor-pointer">
              <input
                type="checkbox"
                checked={form.featured}
                onChange={(e) => setForm((p) => ({ ...p, featured: e.target.checked }))}
                className="h-4 w-4 accent-gold"
              />
              Featured Pick (highlighted on homepage)
            </label>
          </div>
        </div>

        <div className="flex justify-end gap-3 border-t border-sand pt-4">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="gold" loading={saving}>
            {form._id ? "Save Changes" : "Create Stay"}
          </Button>
        </div>
      </form>
  );
}
