# Roles & Permissions Matrix — Nazara Stays Jaipur

Every permission is enforced in **two layers**:
1. **Middleware (`middleware.ts`)**: Protects `/dashboard/:path*`, `/api/admin/:path*`, `/api/superadmin/:path*`, and `/api/upload/:path*` at the edge using JWT session claims (`role` and `status`).
2. **Server-side Guards (`lib/auth-guards.ts`)**: Every API route handler and Server Action calls `requireRole([...])` (and `requireStayAccess(stayId, actor)` for stay/booking mutations), which re-verifies the user's live `role` and `status` directly in MongoDB.

---

## Role Definitions

| Role | Intended Persona | Summary |
|---|---|---|
| `user` | Guest | Browse stays, submit booking requests, view "My Bookings", cancel own `pending` bookings, submit reviews after `completed` stays. |
| `admin` | Property Host (e.g. Udit) | Manage **only their own** stays (create, edit, delete, images, pricing, blocked dates, publish/unpublish) and manage bookings for **their own** stays. |
| `superadmin` | Aarambh Group Leadership | Full platform control: all stays & bookings across all admins, user & **admin management** (create/edit/suspend/delete admins, change any role), review moderation, site content editor, contact enquiries, and site-wide analytics. |

---

## Permission Matrix

| Capability | Guest (Unauth) | `user` | `admin` | `superadmin` |
|---|:---:|:---:|:---:|:---:|
| Browse published stays & details | ✅ | ✅ | ✅ | ✅ |
| Check date availability & price breakdown | ✅ | ✅ | ✅ | ✅ |
| Submit contact enquiry | ✅ | ✅ | ✅ | ✅ |
| Register new account (always assigned `user`) | ✅ | — | — | — |
| Submit booking request (`pending`) | ❌ | ✅ | ✅ | ✅ |
| View own bookings & cancel own `pending` booking | ❌ | ✅ | ✅ | ✅ |
| Leave review on own `completed` stay | ❌ | ✅ | ✅ | ✅ |
| View own profile & update name/phone | ❌ | ✅ | ✅ | ✅ |
| Create stay (assigned `ownerId = actor.id`) | ❌ | ❌ | ✅ | ✅ |
| Edit / delete / publish stay | ❌ | ❌ | Own stays only | All stays |
| Upload / reorder / delete Cloudinary images | ❌ | ❌ | Own stays only | All stays |
| Set blocked dates on stay calendar | ❌ | ❌ | Own stays only | All stays |
| Confirm / cancel / complete incoming bookings | ❌ | ❌ | Own stays only | All stays |
| View all users & change any user's role | ❌ | ❌ | ❌ | ✅ |
| Create, edit, suspend, or delete `admin` accounts | ❌ | ❌ | ❌ | ✅ |
| Approve / hide / delete reviews | ❌ | ❌ | ❌ | ✅ |
| Edit site content (`SiteContent`) | ❌ | ❌ | ❌ | ✅ |
| View & update contact enquiries | ❌ | ❌ | ❌ | ✅ |
| View site-wide revenue & occupancy stats | ❌ | ❌ | ❌ | ✅ |

---

## Security Rules

- **Privilege escalation prevention**: Public `/api/auth/register` ignores any client-supplied `role` and always sets `role: "user"`.
- **Self-protection**: Superadmins cannot suspend or delete their own currently signed-in account via `/api/superadmin/users/[id]`.
- **Suspended accounts**: Immediately rejected during credential sign-in (`auth.ts`), in `middleware.ts`, and in `requireRole()` on every database-backed API call.
