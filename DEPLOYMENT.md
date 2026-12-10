# Deployment Guide — Vercel + MongoDB Atlas + Cloudinary

## 1. Prerequisites
- A **MongoDB Atlas** cluster (free M0 tier works for launch)
- A **Cloudinary** account (for multi-image stay uploads)
- A **Vercel** account connected to your Git repository

---

## 2. MongoDB Atlas Setup
1. Create a cluster in MongoDB Atlas.
2. Create a database user with read/write permissions.
3. Under **Network Access**, allow Vercel serverless IPs (`0.0.0.0/0`, protected by strong DB credentials).
4. Copy the connection string:
   ```text
   mongodb+srv://<user>:<password>@<cluster>.mongodb.net/nazara-stays?retryWrites=true&w=majority
   ```

---

## 3. Cloudinary Setup
1. Log in to Cloudinary → **Dashboard**.
2. Copy your **Cloud Name**, **API Key**, and **API Secret**.
3. Uploads from `/dashboard/admin` are placed in the `nazara-stays` folder.

---

## 4. Environment Variables on Vercel
In your Vercel Project → **Settings → Environment Variables**, configure:

| Variable | Example / Notes |
|---|---|
| `MONGODB_URI` | Your MongoDB Atlas connection string |
| `NEXTAUTH_SECRET` | Generate with `openssl rand -base64 32` |
| `AUTH_SECRET` | Same 32+ byte secret as `NEXTAUTH_SECRET` |
| `NEXTAUTH_URL` | `https://your-project.vercel.app` |
| `AUTH_TRUST_HOST` | `true` |
| `CLOUDINARY_CLOUD_NAME` | Your Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | Your Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Your Cloudinary API secret |
| `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` | Your Cloudinary cloud name |
| `NEXT_PUBLIC_SITE_URL` | `https://your-project.vercel.app` |

---

## 5. Deploy & Seed
1. Push your repository and trigger a deploy on Vercel (`npm run build` runs automatically).
2. To seed initial stays, reviews, and accounts into your Atlas database, set `MONGODB_URI` locally in `.env.local` (pointing to Atlas) and run:
   ```bash
   npm run seed
   ```
3. Verify `/api/health` returns `{"ok":true,"db":"connected"}`.
4. **Before real public launch**:
   - Change all seeded demo passwords or delete demo accounts.
   - Remove the "Demo credentials" helper card in `components/auth/LoginForm.tsx`.
   - Upload real property photos and update nightly rates & fees in `/dashboard/admin`.
