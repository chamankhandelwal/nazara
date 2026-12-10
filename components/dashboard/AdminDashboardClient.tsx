"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  Building2,
  CalendarClock,
  CheckCircle2,
  Edit3,
  Eye,
  EyeOff,
  IndianRupee,
  Plus,
  Trash2,
} from "lucide-react";
import { Badge, Button, Select, useToast } from "@/components/ui";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { DataTable, type ColumnDef } from "@/components/dashboard/DataTable";
import { StatCard } from "@/components/dashboard/StatCard";
import { StayFormModal, type EditableStay } from "@/components/dashboard/StayFormModal";
import { formatDateShort, formatINR } from "@/lib/utils";
import type { UserRole } from "@/models/User";

interface AdminStayRow extends EditableStay {
  _id: string;
  slug: string;
  ownerId?: { name?: string; email?: string };
}

interface AdminBookingRow {
  _id: string;
  reference: string;
  stayId: { _id: string; title: string } | null;
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  priceBreakdown: { total: number; nights: number };
  status: "pending" | "confirmed" | "cancelled" | "completed";
}

export function AdminDashboardClient({
  actor,
}: {
  actor: { id: string; name: string; email: string; role: UserRole };
}) {
  const { toast } = useToast();
  const [stays, setStays] = useState<AdminStayRow[]>([]);
  const [bookings, setBookings] = useState<AdminBookingRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("all");

  const [stayModalOpen, setStayModalOpen] = useState(false);
  const [editingStay, setEditingStay] = useState<EditableStay | null>(null);

  const loadData = useCallback(async () => {
    try {
      const [sRes, bRes] = await Promise.all([
        fetch("/api/admin/stays"),
        fetch("/api/admin/bookings"),
      ]);
      if (sRes.ok) {
        const sData = await sRes.json();
        setStays(sData.stays ?? []);
      }
      if (bRes.ok) {
        const bData = await bRes.json();
        setBookings(bData.bookings ?? []);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const togglePublish = async (stay: AdminStayRow) => {
    const res = await fetch(`/api/admin/stays/${stay._id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ published: !stay.published }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast(data.error ?? "Unable to update visibility", "error");
      return;
    }
    toast(stay.published ? "Stay unpublished" : "Stay published", "success");
    loadData();
  };

  const deleteStay = async (stayId: string) => {
    const res = await fetch(`/api/admin/stays/${stayId}`, { method: "DELETE" });
    const data = await res.json();
    if (!res.ok) {
      toast(data.error ?? "Unable to delete stay", "error");
      return;
    }
    toast("Stay deleted", "success");
    loadData();
  };

  const updateBookingStatus = async (bookingId: string, status: AdminBookingRow["status"]) => {
    const res = await fetch(`/api/bookings/${bookingId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast(data.error ?? "Unable to update booking", "error");
      return;
    }
    toast(data.message ?? "Booking updated", "success");
    loadData();
  };

  const filteredBookings =
    statusFilter === "all" ? bookings : bookings.filter((b) => b.status === statusFilter);

  const revenue = bookings
    .filter((b) => b.status === "confirmed" || b.status === "completed")
    .reduce((sum, b) => sum + (b.priceBreakdown?.total ?? 0), 0);

  const stayColumns: ColumnDef<AdminStayRow>[] = [
    {
      key: "title",
      header: "Stay",
      sortValue: (s) => s.title,
      render: (s) => (
        <div>
          <p className="font-semibold text-walnut">{s.title}</p>
          <p className="text-xs text-ink-muted">
            {s.capacity} guests · {s.bedrooms} BR · {s.images.length} photo(s)
          </p>
        </div>
      ),
    },
    {
      key: "price",
      header: "Rate",
      sortValue: (s) => s.price,
      render: (s) => <span className="font-semibold text-walnut">{formatINR(s.price)}/nt</span>,
    },
    {
      key: "published",
      header: "Visibility",
      sortValue: (s) => (s.published ? 1 : 0),
      render: (s) => (
        <Badge variant={s.published ? "success" : "olive"}>
          {s.published ? "Published" : "Draft"}
        </Badge>
      ),
    },
    {
      key: "actions",
      header: "Actions",
      render: (s) => (
        <div className="flex flex-wrap gap-2">
          <Button
            variant="ghost"
            size="sm"
            leftIcon={<Edit3 className="h-3.5 w-3.5" />}
            onClick={() => {
              setEditingStay(s);
              setStayModalOpen(true);
            }}
          >
            Edit
          </Button>
          <Button
            variant="ghost"
            size="sm"
            leftIcon={s.published ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
            onClick={() => togglePublish(s)}
          >
            {s.published ? "Unpublish" : "Publish"}
          </Button>
          <Button
            variant="danger"
            size="sm"
            leftIcon={<Trash2 className="h-3.5 w-3.5" />}
            onClick={() => deleteStay(s._id)}
          >
            Delete
          </Button>
        </div>
      ),
    },
  ];

  const bookingColumns: ColumnDef<AdminBookingRow>[] = [
    {
      key: "reference",
      header: "Ref",
      sortValue: (b) => b.reference,
      render: (b) => <span className="font-mono text-xs font-semibold text-terracotta">{b.reference}</span>,
    },
    {
      key: "guest",
      header: "Guest",
      sortValue: (b) => b.guestName,
      render: (b) => (
        <div>
          <p className="font-medium text-walnut">{b.guestName}</p>
          <p className="text-xs text-ink-muted">
            {b.guestPhone} · {b.guestEmail}
          </p>
        </div>
      ),
    },
    {
      key: "stay",
      header: "Stay & Dates",
      sortValue: (b) => b.checkIn,
      render: (b) => (
        <div>
          <p className="text-xs font-semibold text-walnut">{b.stayId?.title ?? "Stay"}</p>
          <p className="text-xs text-ink-muted">
            {formatDateShort(b.checkIn)} → {formatDateShort(b.checkOut)} ({b.guests} guests)
          </p>
        </div>
      ),
    },
    {
      key: "total",
      header: "Total",
      sortValue: (b) => b.priceBreakdown.total,
      render: (b) => <span className="font-semibold text-walnut">{formatINR(b.priceBreakdown.total)}</span>,
    },
    {
      key: "status",
      header: "Status",
      sortValue: (b) => b.status,
      render: (b) => {
        const variantMap = {
          pending: "warning",
          confirmed: "success",
          completed: "nazar",
          cancelled: "danger",
        } as const;
        return <Badge variant={variantMap[b.status]}>{b.status}</Badge>;
      },
    },
    {
      key: "actions",
      header: "Update",
      render: (b) => (
        <div className="flex flex-wrap gap-1.5">
          {b.status === "pending" && (
            <>
              <Button variant="gold" size="sm" onClick={() => updateBookingStatus(b._id, "confirmed")}>
                Confirm
              </Button>
              <Button variant="danger" size="sm" onClick={() => updateBookingStatus(b._id, "cancelled")}>
                Decline
              </Button>
            </>
          )}
          {b.status === "confirmed" && (
            <>
              <Button variant="terracotta" size="sm" onClick={() => updateBookingStatus(b._id, "completed")}>
                Complete
              </Button>
              <Button variant="ghost" size="sm" onClick={() => updateBookingStatus(b._id, "cancelled")}>
                Cancel
              </Button>
            </>
          )}
        </div>
      ),
    },
  ];

  return (
    <DashboardShell
      user={actor}
      title="Host Property Console"
      subtitle="Manage your stays, Cloudinary gallery photos, blocked dates, and guest bookings."
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Managed Stays"
          value={stays.length}
          hint={`${stays.filter((s) => s.published).length} published`}
          icon={<Building2 className="h-5 w-5" />}
        />
        <StatCard
          label="Pending Requests"
          value={bookings.filter((b) => b.status === "pending").length}
          icon={<CalendarClock className="h-5 w-5" />}
        />
        <StatCard
          label="Confirmed Bookings"
          value={bookings.filter((b) => b.status === "confirmed").length}
          icon={<CheckCircle2 className="h-5 w-5" />}
        />
        <StatCard
          label="Confirmed Revenue"
          value={formatINR(revenue)}
          icon={<IndianRupee className="h-5 w-5" />}
        />
      </div>

      {/* Stays Section */}
      <div className="mt-10 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-serif text-2xl font-semibold text-walnut">My Stays</h2>
          <Button
            variant="gold"
            leftIcon={<Plus className="h-4 w-4" />}
            onClick={() => {
              setEditingStay(null);
              setStayModalOpen(true);
            }}
          >
            Add New Stay
          </Button>
        </div>

        <DataTable
          data={stays}
          columns={stayColumns}
          rowKey={(s) => s._id}
          loading={loading}
          searchPlaceholder="Search stays…"
          searchValue={(s) => `${s.title} ${s.location}`}
          emptyTitle="No stays created yet"
          emptyDescription="Create your first Jaipur property listing."
        />
      </div>

      {/* Incoming Bookings Section */}
      <div className="mt-12 space-y-4">
        <h2 className="font-serif text-2xl font-semibold text-walnut">Incoming Bookings</h2>
        <DataTable
          data={filteredBookings}
          columns={bookingColumns}
          rowKey={(b) => b._id}
          loading={loading}
          searchPlaceholder="Search by guest, email, or reference…"
          searchValue={(b) => `${b.reference} ${b.guestName} ${b.guestEmail} ${b.stayId?.title ?? ""}`}
          emptyTitle="No matching bookings"
          emptyDescription="Booking requests for your properties will appear here."
          toolbarExtra={
            <Select
              aria-label="Filter bookings by status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              options={[
                { value: "all", label: "All statuses" },
                { value: "pending", label: "Pending" },
                { value: "confirmed", label: "Confirmed" },
                { value: "completed", label: "Completed" },
                { value: "cancelled", label: "Cancelled" },
              ]}
            />
          }
        />
      </div>

      <StayFormModal
        open={stayModalOpen}
        onClose={() => setStayModalOpen(false)}
        initialStay={editingStay}
        onSaved={loadData}
      />
    </DashboardShell>
  );
}
