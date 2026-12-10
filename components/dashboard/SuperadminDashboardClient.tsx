"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  BarChart3,
  Building2,
  CalendarCheck2,
  Edit3,
  FileEdit,
  IndianRupee,
  Mail,
  MessageSquareHeart,
  Plus,
  ShieldAlert,
  Trash2,
  UserCheck,
  UserPlus,
  Users,
} from "lucide-react";
import {
  Badge,
  Button,
  GlassCard,
  Input,
  Modal,
  Rating,
  Select,
  Textarea,
  useToast,
} from "@/components/ui";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { DataTable, type ColumnDef } from "@/components/dashboard/DataTable";
import { StatCard } from "@/components/dashboard/StatCard";
import { StayFormModal, type EditableStay } from "@/components/dashboard/StayFormModal";
import { formatDateShort, formatINR } from "@/lib/utils";
import type { UserRole, UserStatus } from "@/models/User";

type TabId = "overview" | "users" | "stays" | "bookings" | "reviews" | "content" | "enquiries";

interface ManagedUser {
  _id: string;
  name: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  phone: string;
}

interface OverviewStats {
  totalUsers: number;
  totalAdmins: number;
  totalStays: number;
  publishedStays: number;
  totalBookings: number;
  statusCounts: Record<string, number>;
  totalRevenue: number;
  pendingReviews: number;
  newEnquiries: number;
  revenueByStay: Array<{ title: string; revenue: number; count: number }>;
}

interface ReviewRow {
  _id: string;
  stayId: { title?: string } | null;
  authorName: string;
  rating: number;
  comment: string;
  isPlayfulBadReview: boolean;
  approved: boolean;
}

interface EnquiryRow {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
  status: "new" | "reviewed" | "resolved";
  createdAt: string;
}

interface AdminStayRow extends EditableStay {
  _id: string;
  ownerId?: { name?: string; email?: string };
}

interface BookingRow {
  _id: string;
  reference: string;
  stayId: { title?: string } | null;
  guestName: string;
  guestEmail: string;
  checkIn: string;
  checkOut: string;
  priceBreakdown: { total: number };
  status: "pending" | "confirmed" | "cancelled" | "completed";
}

export function SuperadminDashboardClient({
  actor,
}: {
  actor: { id: string; name: string; email: string; role: UserRole };
}) {
  const { toast } = useToast();
  const [tab, setTab] = useState<TabId>("overview");
  const [loading, setLoading] = useState(true);

  const [stats, setStats] = useState<OverviewStats | null>(null);
  const [users, setUsers] = useState<ManagedUser[]>([]);
  const [stays, setStays] = useState<AdminStayRow[]>([]);
  const [bookings, setBookings] = useState<BookingRow[]>([]);
  const [reviews, setReviews] = useState<ReviewRow[]>([]);
  const [enquiries, setEnquiries] = useState<EnquiryRow[]>([]);
  const [contentMap, setContentMap] = useState<Record<string, Record<string, string>>>({});

  // User/Admin Create & Edit modal
  const [userModalOpen, setUserModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<ManagedUser | null>(null);
  const [userForm, setUserForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    role: "admin" as UserRole,
    status: "active" as UserStatus,
  });

  // Stay Create & Edit modal
  const [stayModalOpen, setStayModalOpen] = useState(false);
  const [editingStay, setEditingStay] = useState<EditableStay | null>(null);
  const [roleFilter, setRoleFilter] = useState("all");

  const loadAll = useCallback(async () => {
    try {
      const [ov, us, st, bk, rv, ct, eq] = await Promise.all([
        fetch("/api/superadmin/overview"),
        fetch("/api/superadmin/users"),
        fetch("/api/admin/stays"),
        fetch("/api/admin/bookings"),
        fetch("/api/superadmin/reviews"),
        fetch("/api/superadmin/content"),
        fetch("/api/superadmin/enquiries"),
      ]);

      if (ov.ok) setStats((await ov.json()).stats);
      if (us.ok) setUsers((await us.json()).users ?? []);
      if (st.ok) setStays((await st.json()).stays ?? []);
      if (bk.ok) setBookings((await bk.json()).bookings ?? []);
      if (rv.ok) setReviews((await rv.json()).reviews ?? []);
      if (ct.ok) setContentMap((await ct.json()).content ?? {});
      if (eq.ok) setEnquiries((await eq.json()).enquiries ?? []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const openCreateUser = () => {
    setEditingUser(null);
    setUserForm({
      name: "",
      email: "",
      phone: "",
      password: "",
      role: "admin",
      status: "active",
    });
    setUserModalOpen(true);
  };

  const openEditUser = (u: ManagedUser) => {
    setEditingUser(u);
    setUserForm({
      name: u.name,
      email: u.email,
      phone: u.phone,
      password: "",
      role: u.role,
      status: u.status,
    });
    setUserModalOpen(true);
  };

  const saveUser = async (e: React.FormEvent) => {
    e.preventDefault();
    const url = editingUser
      ? `/api/superadmin/users/${editingUser._id}`
      : "/api/superadmin/users";
    const method = editingUser ? "PATCH" : "POST";

    const payload: Record<string, string> = {
      name: userForm.name,
      phone: userForm.phone,
      role: userForm.role,
      status: userForm.status,
    };
    if (!editingUser) payload.email = userForm.email;
    if (userForm.password.trim()) payload.password = userForm.password;

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) {
      toast(data.error ?? "Unable to save user", "error");
      return;
    }
    toast(data.message ?? "Saved!", "success");
    setUserModalOpen(false);
    loadAll();
  };

  const toggleUserSuspend = async (u: ManagedUser) => {
    const nextStatus = u.status === "active" ? "suspended" : "active";
    const res = await fetch(`/api/superadmin/users/${u._id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast(data.error ?? "Unable to update status", "error");
      return;
    }
    toast(`${u.name} is now ${nextStatus}`, "success");
    loadAll();
  };

  const deleteUser = async (u: ManagedUser) => {
    const res = await fetch(`/api/superadmin/users/${u._id}`, { method: "DELETE" });
    const data = await res.json();
    if (!res.ok) {
      toast(data.error ?? "Unable to delete user", "error");
      return;
    }
    toast("Account deleted", "success");
    loadAll();
  };

  const updateBookingStatus = async (id: string, status: BookingRow["status"]) => {
    const res = await fetch(`/api/bookings/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast(data.error ?? "Update failed", "error");
      return;
    }
    toast(data.message ?? "Booking updated", "success");
    loadAll();
  };

  const toggleReview = async (rev: ReviewRow, patch: { approved?: boolean; isPlayfulBadReview?: boolean }) => {
    const res = await fetch("/api/superadmin/reviews", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: rev._id, ...patch }),
    });
    if (res.ok) {
      toast("Review updated", "success");
      loadAll();
    }
  };

  const deleteReview = async (id: string) => {
    const res = await fetch(`/api/superadmin/reviews?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      toast("Review deleted", "success");
      loadAll();
    }
  };

  const saveContentSection = async (key: "hero" | "contact" | "about" | "bad_reviews_intro") => {
    const res = await fetch("/api/superadmin/content", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ key, value: contentMap[key] ?? {} }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast(data.error ?? "Failed to update site content", "error");
      return;
    }
    toast(`Saved ${key} section`, "success");
  };

  const updateEnquiryStatus = async (id: string, status: EnquiryRow["status"]) => {
    const res = await fetch("/api/superadmin/enquiries", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    if (res.ok) {
      toast("Enquiry status updated", "success");
      loadAll();
    }
  };

  const filteredUsers =
    roleFilter === "all" ? users : users.filter((u) => u.role === roleFilter);

  const userColumns: ColumnDef<ManagedUser>[] = [
    {
      key: "name",
      header: "Account",
      sortValue: (u) => u.name,
      render: (u) => (
        <div>
          <p className="font-semibold text-walnut">{u.name}</p>
          <p className="text-xs text-ink-muted">{u.email}</p>
        </div>
      ),
    },
    {
      key: "role",
      header: "Role",
      sortValue: (u) => u.role,
      render: (u) => (
        <Badge variant={u.role === "superadmin" ? "terracotta" : u.role === "admin" ? "gold" : "olive"}>
          {u.role}
        </Badge>
      ),
    },
    {
      key: "status",
      header: "Status",
      sortValue: (u) => u.status,
      render: (u) => (
        <Badge variant={u.status === "active" ? "success" : "danger"}>{u.status}</Badge>
      ),
    },
    {
      key: "actions",
      header: "Actions",
      render: (u) => (
        <div className="flex flex-wrap gap-1.5">
          <Button variant="ghost" size="sm" leftIcon={<Edit3 className="h-3.5 w-3.5" />} onClick={() => openEditUser(u)}>
            Edit
          </Button>
          {u._id !== actor.id && (
            <>
              <Button
                variant={u.status === "active" ? "ghost" : "gold"}
                size="sm"
                leftIcon={u.status === "active" ? <ShieldAlert className="h-3.5 w-3.5" /> : <UserCheck className="h-3.5 w-3.5" />}
                onClick={() => toggleUserSuspend(u)}
              >
                {u.status === "active" ? "Suspend" : "Activate"}
              </Button>
              <Button variant="danger" size="sm" leftIcon={<Trash2 className="h-3.5 w-3.5" />} onClick={() => deleteUser(u)}>
                Delete
              </Button>
            </>
          )}
        </div>
      ),
    },
  ];

  const stayColumns: ColumnDef<AdminStayRow>[] = [
    {
      key: "title",
      header: "Stay",
      sortValue: (s) => s.title,
      render: (s) => (
        <div>
          <p className="font-semibold text-walnut">{s.title}</p>
          <p className="text-xs text-ink-muted">Host: {s.ownerId?.name ?? "Aarambh Group"}</p>
        </div>
      ),
    },
    {
      key: "price",
      header: "Nightly Rate",
      sortValue: (s) => s.price,
      render: (s) => <span className="font-semibold">{formatINR(s.price)}</span>,
    },
    {
      key: "published",
      header: "Status",
      render: (s) => (
        <Badge variant={s.published ? "success" : "olive"}>{s.published ? "Published" : "Draft"}</Badge>
      ),
    },
    {
      key: "actions",
      header: "Manage",
      render: (s) => (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            setEditingStay(s);
            setStayModalOpen(true);
          }}
        >
          Edit Stay
        </Button>
      ),
    },
  ];

  const bookingColumns: ColumnDef<BookingRow>[] = [
    {
      key: "ref",
      header: "Reference",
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
          <p className="text-xs text-ink-muted">{b.guestEmail}</p>
        </div>
      ),
    },
    {
      key: "stay",
      header: "Property & Dates",
      sortValue: (b) => b.checkIn,
      render: (b) => (
        <div>
          <p className="text-xs font-semibold text-walnut">{b.stayId?.title ?? "Stay"}</p>
          <p className="text-xs text-ink-muted">
            {formatDateShort(b.checkIn)} → {formatDateShort(b.checkOut)}
          </p>
        </div>
      ),
    },
    {
      key: "total",
      header: "Total",
      sortValue: (b) => b.priceBreakdown.total,
      render: (b) => <span className="font-semibold">{formatINR(b.priceBreakdown.total)}</span>,
    },
    {
      key: "status",
      header: "Status",
      sortValue: (b) => b.status,
      render: (b) => {
        const map = { pending: "warning", confirmed: "success", completed: "nazar", cancelled: "danger" } as const;
        return <Badge variant={map[b.status]}>{b.status}</Badge>;
      },
    },
    {
      key: "actions",
      header: "Actions",
      render: (b) => (
        <div className="flex flex-wrap gap-1.5">
          {b.status === "pending" && (
            <Button variant="gold" size="sm" onClick={() => updateBookingStatus(b._id, "confirmed")}>
              Confirm
            </Button>
          )}
          {b.status === "confirmed" && (
            <Button variant="terracotta" size="sm" onClick={() => updateBookingStatus(b._id, "completed")}>
              Complete
            </Button>
          )}
          {b.status !== "cancelled" && b.status !== "completed" && (
            <Button variant="danger" size="sm" onClick={() => updateBookingStatus(b._id, "cancelled")}>
              Cancel
            </Button>
          )}
        </div>
      ),
    },
  ];

  const reviewColumns: ColumnDef<ReviewRow>[] = [
    {
      key: "author",
      header: "Guest",
      sortValue: (r) => r.authorName,
      render: (r) => (
        <div>
          <p className="font-semibold text-walnut">{r.authorName}</p>
          <p className="text-xs text-ink-muted">{r.stayId?.title ?? "Nazara Stay"}</p>
        </div>
      ),
    },
    {
      key: "rating",
      header: "Rating",
      sortValue: (r) => r.rating,
      render: (r) => <Rating value={r.rating} playful={r.isPlayfulBadReview} />,
    },
    {
      key: "comment",
      header: "Comment",
      render: (r) => <p className="max-w-md text-xs text-walnut line-clamp-2">{r.comment}</p>,
    },
    {
      key: "approved",
      header: "Visibility",
      render: (r) => (
        <div className="flex flex-col gap-1">
          <Badge variant={r.approved ? "success" : "warning"}>
            {r.approved ? "Approved" : "Hidden"}
          </Badge>
          {r.isPlayfulBadReview && <Badge variant="terracotta">Playful Series</Badge>}
        </div>
      ),
    },
    {
      key: "actions",
      header: "Moderate",
      render: (r) => (
        <div className="flex flex-wrap gap-1.5">
          <Button variant="ghost" size="sm" onClick={() => toggleReview(r, { approved: !r.approved })}>
            {r.approved ? "Hide" : "Approve"}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => toggleReview(r, { isPlayfulBadReview: !r.isPlayfulBadReview })}
          >
            {r.isPlayfulBadReview ? "Standard" : "Playful"}
          </Button>
          <Button variant="danger" size="sm" onClick={() => deleteReview(r._id)}>
            Delete
          </Button>
        </div>
      ),
    },
  ];

  const enquiryColumns: ColumnDef<EnquiryRow>[] = [
    {
      key: "name",
      header: "Sender",
      sortValue: (e) => e.name,
      render: (e) => (
        <div>
          <p className="font-semibold text-walnut">{e.name}</p>
          <p className="text-xs text-ink-muted">
            {e.email} {e.phone ? `· ${e.phone}` : ""}
          </p>
        </div>
      ),
    },
    {
      key: "subject",
      header: "Message",
      render: (e) => (
        <div>
          <p className="font-medium text-walnut">{e.subject}</p>
          <p className="max-w-md text-xs text-ink-muted line-clamp-2">{e.message}</p>
        </div>
      ),
    },
    {
      key: "status",
      header: "Status",
      sortValue: (e) => e.status,
      render: (e) => (
        <Badge
          variant={e.status === "resolved" ? "success" : e.status === "reviewed" ? "nazar" : "warning"}
        >
          {e.status}
        </Badge>
      ),
    },
    {
      key: "actions",
      header: "Update",
      render: (e) => (
        <Select
          aria-label="Enquiry status"
          value={e.status}
          onChange={(ev) => updateEnquiryStatus(e._id, ev.target.value as EnquiryRow["status"])}
          options={[
            { value: "new", label: "New" },
            { value: "reviewed", label: "Reviewed" },
            { value: "resolved", label: "Resolved" },
          ]}
        />
      ),
    },
  ];

  const tabs: Array<{ id: TabId; label: string; icon: React.ReactNode }> = [
    { id: "overview", label: "Overview", icon: <BarChart3 className="h-4 w-4" /> },
    { id: "users", label: "Users & Admins", icon: <Users className="h-4 w-4" /> },
    { id: "stays", label: "All Stays", icon: <Building2 className="h-4 w-4" /> },
    { id: "bookings", label: "All Bookings", icon: <CalendarCheck2 className="h-4 w-4" /> },
    { id: "reviews", label: "Reviews", icon: <MessageSquareHeart className="h-4 w-4" /> },
    { id: "content", label: "Site Content", icon: <FileEdit className="h-4 w-4" /> },
    { id: "enquiries", label: "Enquiries", icon: <Mail className="h-4 w-4" /> },
  ];

  const maxRev = Math.max(1, ...(stats?.revenueByStay.map((s) => s.revenue) ?? [1]));

  return (
    <DashboardShell
      user={actor}
      title="Aarambh Group Superadmin"
      subtitle="Full control across hosts, stays, bookings, reviews, site copy, and guest enquiries."
    >
      {/* Navigation Tabs */}
      <div className="mb-8 flex flex-wrap gap-2">
        {tabs.map((t) => (
          <Button
            key={t.id}
            variant={tab === t.id ? "gold" : "ghost"}
            size="sm"
            leftIcon={t.icon}
            onClick={() => setTab(t.id)}
          >
            {t.label}
          </Button>
        ))}
      </div>

      {/* TAB: OVERVIEW */}
      {tab === "overview" && (
        <div className="space-y-8">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              label="Site Revenue"
              value={formatINR(stats?.totalRevenue ?? 0)}
              hint="Confirmed & completed bookings"
              icon={<IndianRupee className="h-5 w-5" />}
            />
            <StatCard
              label="Total Bookings"
              value={stats?.totalBookings ?? bookings.length}
              hint={`${stats?.statusCounts?.pending ?? 0} pending review`}
              icon={<CalendarCheck2 className="h-5 w-5" />}
            />
            <StatCard
              label="Users & Admins"
              value={stats?.totalUsers ?? users.length}
              hint={`${stats?.totalAdmins ?? 0} property admin(s)`}
              icon={<Users className="h-5 w-5" />}
            />
            <StatCard
              label="New Enquiries"
              value={stats?.newEnquiries ?? 0}
              hint={`${stats?.publishedStays ?? 0} published stays`}
              icon={<Mail className="h-5 w-5" />}
            />
          </div>

          <GlassCard coveGlow>
            <h2 className="font-serif text-2xl font-semibold text-walnut">
              Revenue by Jaipur Property
            </h2>
            <p className="mt-1 text-xs text-ink-muted">
              Confirmed and completed stays revenue distribution.
            </p>
            <div className="mt-6 space-y-4">
              {(stats?.revenueByStay ?? []).map((item) => {
                const pct = Math.round((item.revenue / maxRev) * 100);
                return (
                  <div key={item.title} className="space-y-1.5">
                    <div className="flex justify-between text-xs font-medium text-walnut">
                      <span className="truncate pr-4">{item.title}</span>
                      <span>
                        {formatINR(item.revenue)} ({item.count} stays)
                      </span>
                    </div>
                    <div className="h-3 overflow-hidden rounded-full bg-sand/80">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-terracotta via-gold to-gold-glow"
                        style={{ width: `${Math.max(4, pct)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </GlassCard>
        </div>
      )}

      {/* TAB: USERS & ADMINS */}
      {tab === "users" && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-serif text-2xl font-semibold text-walnut">
              Users &amp; Admin Management
            </h2>
            <Button variant="gold" leftIcon={<UserPlus className="h-4 w-4" />} onClick={openCreateUser}>
              Create Admin / User
            </Button>
          </div>
          <DataTable
            data={filteredUsers}
            columns={userColumns}
            rowKey={(u) => u._id}
            loading={loading}
            searchPlaceholder="Search by name or email…"
            searchValue={(u) => `${u.name} ${u.email} ${u.role}`}
            toolbarExtra={
              <Select
                aria-label="Filter by role"
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                options={[
                  { value: "all", label: "All roles" },
                  { value: "admin", label: "Admins" },
                  { value: "user", label: "Guests (user)" },
                  { value: "superadmin", label: "Superadmins" },
                ]}
              />
            }
          />
        </div>
      )}

      {/* TAB: ALL STAYS */}
      {tab === "stays" && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-serif text-2xl font-semibold text-walnut">All Properties</h2>
            <Button
              variant="gold"
              leftIcon={<Plus className="h-4 w-4" />}
              onClick={() => {
                setEditingStay(null);
                setStayModalOpen(true);
              }}
            >
              Add Property
            </Button>
          </div>
          <DataTable
            data={stays}
            columns={stayColumns}
            rowKey={(s) => s._id}
            loading={loading}
            searchPlaceholder="Search properties…"
            searchValue={(s) => `${s.title} ${s.ownerId?.name ?? ""}`}
          />
        </div>
      )}

      {/* TAB: ALL BOOKINGS */}
      {tab === "bookings" && (
        <div className="space-y-4">
          <h2 className="font-serif text-2xl font-semibold text-walnut">All Platform Bookings</h2>
          <DataTable
            data={bookings}
            columns={bookingColumns}
            rowKey={(b) => b._id}
            loading={loading}
            searchPlaceholder="Search by reference, guest, or stay…"
            searchValue={(b) => `${b.reference} ${b.guestName} ${b.guestEmail} ${b.stayId?.title ?? ""}`}
          />
        </div>
      )}

      {/* TAB: REVIEWS MODERATION */}
      {tab === "reviews" && (
        <div className="space-y-4">
          <h2 className="font-serif text-2xl font-semibold text-walnut">Review Moderation</h2>
          <DataTable
            data={reviews}
            columns={reviewColumns}
            rowKey={(r) => r._id}
            loading={loading}
            searchPlaceholder="Search reviews…"
            searchValue={(r) => `${r.authorName} ${r.comment}`}
          />
        </div>
      )}

      {/* TAB: SITE CONTENT EDITOR */}
      {tab === "content" && (
        <div className="grid gap-6 lg:grid-cols-2">
          <GlassCard coveGlow className="space-y-4">
            <h3 className="font-serif text-2xl font-semibold text-walnut">Homepage Hero Copy</h3>
            <Input
              label="Eyebrow"
              value={contentMap.hero?.eyebrow ?? ""}
              onChange={(e) =>
                setContentMap((m) => ({ ...m, hero: { ...(m.hero ?? {}), eyebrow: e.target.value } }))
              }
            />
            <Input
              label="Headline"
              value={contentMap.hero?.headline ?? ""}
              onChange={(e) =>
                setContentMap((m) => ({ ...m, hero: { ...(m.hero ?? {}), headline: e.target.value } }))
              }
            />
            <Textarea
              label="Subheadline"
              rows={3}
              value={contentMap.hero?.subheadline ?? ""}
              onChange={(e) =>
                setContentMap((m) => ({
                  ...m,
                  hero: { ...(m.hero ?? {}), subheadline: e.target.value },
                }))
              }
            />
            <Button variant="gold" onClick={() => saveContentSection("hero")}>
              Save Hero Copy
            </Button>
          </GlassCard>

          <GlassCard coveGlow className="space-y-4">
            <h3 className="font-serif text-2xl font-semibold text-walnut">Contact Information</h3>
            <Input
              label="Phone"
              value={contentMap.contact?.phone ?? ""}
              onChange={(e) =>
                setContentMap((m) => ({
                  ...m,
                  contact: { ...(m.contact ?? {}), phone: e.target.value },
                }))
              }
            />
            <Input
              label="Email"
              value={contentMap.contact?.email ?? ""}
              onChange={(e) =>
                setContentMap((m) => ({
                  ...m,
                  contact: { ...(m.contact ?? {}), email: e.target.value },
                }))
              }
            />
            <Textarea
              label="Contact Note"
              rows={3}
              value={contentMap.contact?.note ?? ""}
              onChange={(e) =>
                setContentMap((m) => ({
                  ...m,
                  contact: { ...(m.contact ?? {}), note: e.target.value },
                }))
              }
            />
            <Button variant="terracotta" onClick={() => saveContentSection("contact")}>
              Save Contact Info
            </Button>
          </GlassCard>

          <GlassCard coveGlow className="space-y-4 lg:col-span-2">
            <h3 className="font-serif text-2xl font-semibold text-walnut">
              &ldquo;Bad Reviews&rdquo; &amp; About Intro
            </h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Bad Reviews Title"
                value={contentMap.bad_reviews_intro?.title ?? ""}
                onChange={(e) =>
                  setContentMap((m) => ({
                    ...m,
                    bad_reviews_intro: { ...(m.bad_reviews_intro ?? {}), title: e.target.value },
                  }))
                }
              />
              <Input
                label="About Headline"
                value={contentMap.about?.headline ?? ""}
                onChange={(e) =>
                  setContentMap((m) => ({ ...m, about: { ...(m.about ?? {}), headline: e.target.value } }))
                }
              />
            </div>
            <div className="flex flex-wrap gap-3">
              <Button variant="gold" onClick={() => saveContentSection("bad_reviews_intro")}>
                Save Testimonials Header
              </Button>
              <Button variant="ghost" onClick={() => saveContentSection("about")}>
                Save About Header
              </Button>
            </div>
          </GlassCard>
        </div>
      )}

      {/* TAB: CONTACT ENQUIRIES */}
      {tab === "enquiries" && (
        <div className="space-y-4">
          <h2 className="font-serif text-2xl font-semibold text-walnut">Contact Enquiries</h2>
          <DataTable
            data={enquiries}
            columns={enquiryColumns}
            rowKey={(e) => e._id}
            loading={loading}
            searchPlaceholder="Search enquiries…"
            searchValue={(e) => `${e.name} ${e.email} ${e.subject} ${e.message}`}
          />
        </div>
      )}

      {/* User / Admin Create & Edit Modal */}
      <Modal
        open={userModalOpen}
        onClose={() => setUserModalOpen(false)}
        title={editingUser ? `Edit ${editingUser.name}` : "Create Admin / User"}
        subtitle="Manage account roles, suspension status, or reset password."
      >
        <form onSubmit={saveUser} className="space-y-4">
          <Input
            label="Full Name"
            value={userForm.name}
            onChange={(e) => setUserForm((p) => ({ ...p, name: e.target.value }))}
            required
          />
          {!editingUser && (
            <Input
              label="Email Address"
              type="email"
              value={userForm.email}
              onChange={(e) => setUserForm((p) => ({ ...p, email: e.target.value }))}
              required
            />
          )}
          <Input
            label="Phone"
            value={userForm.phone}
            onChange={(e) => setUserForm((p) => ({ ...p, phone: e.target.value }))}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <Select
              label="Role"
              value={userForm.role}
              onChange={(e) => setUserForm((p) => ({ ...p, role: e.target.value as UserRole }))}
              options={[
                { value: "admin", label: "Admin (Host)" },
                { value: "user", label: "User (Guest)" },
                { value: "superadmin", label: "Superadmin" },
              ]}
            />
            <Select
              label="Status"
              value={userForm.status}
              onChange={(e) => setUserForm((p) => ({ ...p, status: e.target.value as UserStatus }))}
              options={[
                { value: "active", label: "Active" },
                { value: "suspended", label: "Suspended" },
              ]}
            />
          </div>
          <Input
            label={editingUser ? "New Password (leave blank to keep)" : "Password"}
            type="password"
            value={userForm.password}
            onChange={(e) => setUserForm((p) => ({ ...p, password: e.target.value }))}
            required={!editingUser}
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" onClick={() => setUserModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="gold">
              {editingUser ? "Save Account" : "Create Account"}
            </Button>
          </div>
        </form>
      </Modal>

      <StayFormModal
        open={stayModalOpen}
        onClose={() => setStayModalOpen(false)}
        initialStay={editingStay}
        onSaved={loadAll}
      />
    </DashboardShell>
  );
}
