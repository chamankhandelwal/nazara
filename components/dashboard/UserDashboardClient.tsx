"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { CalendarCheck2, Star, User as UserIcon, XCircle } from "lucide-react";
import {
  Badge,
  Button,
  GlassCard,
  Input,
  Modal,
  SectionHeading,
  Textarea,
  useToast,
} from "@/components/ui";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { DataTable, type ColumnDef } from "@/components/dashboard/DataTable";
import { StatCard } from "@/components/dashboard/StatCard";
import { formatDateShort, formatINR } from "@/lib/utils";
import type { UserRole } from "@/models/User";

interface UserBookingRow {
  _id: string;
  reference: string;
  stayId: { _id: string; title: string; slug: string } | null;
  checkIn: string;
  checkOut: string;
  guests: number;
  priceBreakdown: { total: number; nights: number };
  status: "pending" | "confirmed" | "cancelled" | "completed";
}

export function UserDashboardClient({
  actor,
}: {
  actor: { id: string; name: string; email: string; role: UserRole };
}) {
  const { toast } = useToast();
  const [bookings, setBookings] = useState<UserBookingRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState(actor.name);
  const [phone, setPhone] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);

  const [reviewTarget, setReviewTarget] = useState<UserBookingRow | null>(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const [bRes, pRes] = await Promise.all([
        fetch("/api/bookings"),
        fetch("/api/user/profile"),
      ]);
      if (bRes.ok) {
        const bData = await bRes.json();
        setBookings(bData.bookings ?? []);
      }
      if (pRes.ok) {
        const pData = await pRes.json();
        if (pData.profile) {
          setName(pData.profile.name ?? actor.name);
          setPhone(pData.profile.phone ?? "");
        }
      }
    } finally {
      setLoading(false);
    }
  }, [actor.name]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const cancelBooking = async (bookingId: string) => {
    const res = await fetch(`/api/bookings/${bookingId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "cancelled" }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast(data.error ?? "Could not cancel booking", "error");
      return;
    }
    toast("Booking cancelled.", "success");
    loadData();
  };

  const submitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewTarget?.stayId?._id) return;
    setSubmittingReview(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          stayId: reviewTarget.stayId._id,
          rating: reviewRating,
          comment: reviewComment,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error ?? "Unable to post review", "error");
        return;
      }
      toast("Thank you! Your review is live.", "success");
      setReviewTarget(null);
      setReviewComment("");
    } finally {
      setSubmittingReview(false);
    }
  };

  const saveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const res = await fetch("/api/user/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, phone }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error ?? "Unable to save profile", "error");
        return;
      }
      toast("Profile updated.", "success");
    } finally {
      setSavingProfile(false);
    }
  };

  const statusBadge = (status: UserBookingRow["status"]) => {
    const map = {
      pending: "warning",
      confirmed: "success",
      completed: "nazar",
      cancelled: "danger",
    } as const;
    return <Badge variant={map[status]}>{status}</Badge>;
  };

  const columns: ColumnDef<UserBookingRow>[] = [
    {
      key: "reference",
      header: "Reference",
      sortValue: (r) => r.reference,
      render: (r) => (
        <Link
          href={`/bookings/${r.reference}/confirmation`}
          className="font-mono text-xs font-semibold text-terracotta hover:underline"
        >
          {r.reference}
        </Link>
      ),
    },
    {
      key: "stay",
      header: "Property",
      sortValue: (r) => r.stayId?.title ?? "",
      render: (r) => (
        <div>
          <p className="font-medium text-walnut">{r.stayId?.title ?? "Nazara Stay"}</p>
          <p className="text-xs text-ink-muted">
            {r.guests} guest(s) · {r.priceBreakdown.nights} night(s)
          </p>
        </div>
      ),
    },
    {
      key: "dates",
      header: "Dates",
      sortValue: (r) => r.checkIn,
      render: (r) => (
        <span className="text-xs text-walnut">
          {formatDateShort(r.checkIn)} → {formatDateShort(r.checkOut)}
        </span>
      ),
    },
    {
      key: "total",
      header: "Total",
      sortValue: (r) => r.priceBreakdown.total,
      render: (r) => <span className="font-semibold text-walnut">{formatINR(r.priceBreakdown.total)}</span>,
    },
    {
      key: "status",
      header: "Status",
      sortValue: (r) => r.status,
      render: (r) => statusBadge(r.status),
    },
    {
      key: "actions",
      header: "Actions",
      render: (r) => (
        <div className="flex flex-wrap gap-2">
          {r.status === "pending" && (
            <Button
              variant="danger"
              size="sm"
              leftIcon={<XCircle className="h-3.5 w-3.5" />}
              onClick={() => cancelBooking(r._id)}
            >
              Cancel
            </Button>
          )}
          {r.status === "completed" && r.stayId && (
            <Button
              variant="gold"
              size="sm"
              leftIcon={<Star className="h-3.5 w-3.5" />}
              onClick={() => {
                setReviewTarget(r);
                setReviewRating(5);
              }}
            >
              Review
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <DashboardShell
      user={actor}
      title={`Namaste, ${name}`}
      subtitle="Track your Jaipur stay requests, view confirmation slips, and manage your guest profile."
    >
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Total Bookings"
          value={bookings.length}
          icon={<CalendarCheck2 className="h-5 w-5" />}
        />
        <StatCard
          label="Upcoming / Active"
          value={bookings.filter((b) => b.status === "confirmed" || b.status === "pending").length}
          icon={<Star className="h-5 w-5" />}
        />
        <StatCard
          label="Completed Stays"
          value={bookings.filter((b) => b.status === "completed").length}
          icon={<UserIcon className="h-5 w-5" />}
        />
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <SectionHeading eyebrow="Guest History" title="My Bookings" className="mb-4" />
          <DataTable
            data={bookings}
            columns={columns}
            rowKey={(r) => r._id}
            loading={loading}
            searchPlaceholder="Search by reference or stay…"
            searchValue={(r) => `${r.reference} ${r.stayId?.title ?? ""} ${r.status}`}
            emptyTitle="No booking requests yet"
            emptyDescription="Explore our Jaipur rooftop sanctuaries to request your first stay."
            toolbarExtra={
              <Link href="/stays">
                <Button variant="gold" size="sm">
                  Book a Stay
                </Button>
              </Link>
            }
          />
        </div>

        <div className="lg:col-span-4">
          <SectionHeading eyebrow="Account" title="My Profile" className="mb-4" />
          <GlassCard coveGlow>
            <form onSubmit={saveProfile} className="space-y-4">
              <Input label="Email" value={actor.email} disabled />
              <Input
                label="Full Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
              <Input
                label="Phone Number"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="098290 11223"
              />
              <Button type="submit" variant="terracotta" className="w-full" loading={savingProfile}>
                Save Profile
              </Button>
            </form>
          </GlassCard>
        </div>
      </div>

      <Modal
        open={Boolean(reviewTarget)}
        onClose={() => setReviewTarget(null)}
        title="Share Your Nazara Experience"
        subtitle={reviewTarget?.stayId?.title ?? ""}
      >
        <form onSubmit={submitReview} className="space-y-4">
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
              Rating
            </label>
            <div className="mt-2 flex gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setReviewRating(star)}
                  className={`rounded-xl border px-3.5 py-2 text-sm font-semibold cursor-pointer ${
                    reviewRating >= star
                      ? "border-gold bg-gold-glow/40 text-walnut"
                      : "border-sand bg-ivory text-olive"
                  }`}
                >
                  {star} ★
                </button>
              ))}
            </div>
          </div>
          <Textarea
            label="Your Review"
            placeholder="How was the terrace view, cove lighting, and Jaipur hospitality?"
            value={reviewComment}
            onChange={(e) => setReviewComment(e.target.value)}
            required
          />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setReviewTarget(null)}>
              Cancel
            </Button>
            <Button type="submit" variant="gold" loading={submittingReview}>
              Publish Review
            </Button>
          </div>
        </form>
      </Modal>
    </DashboardShell>
  );
}
