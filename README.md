# JEZKA. — Portfolio, Journal, Shop & Admin

Next.js 15 (App Router, TypeScript, Tailwind) + Supabase (Postgres, Auth, Storage).
All public content comes from the database and is managed from `/admin`. No code changes needed to add work.

## 1. Create the Supabase project

1. Create a project at supabase.com.
2. **SQL Editor →** run `supabase/migrations/0001_init.sql` (tables, row-level security, `media` storage bucket).
3. *(Optional)* run `supabase/seed.sql` — demo drafts marked `[DEMO]`, never shown publicly. Delete them from the admin when done.
4. **Authentication → Providers → Email:** turn **off** “Allow new users to sign up”.
5. **Authentication → Users → Add user:** create Jezka’s account (email + strong password).
6. Grant admin access in the SQL editor:
   ```sql
   select public.make_admin('jezka@example.com');
   ```
7. **Authentication → URL Configuration:** set Site URL to your domain and add `https://YOUR-DOMAIN/auth/callback` to Redirect URLs (needed for “Forgot password”).

## 2. Environment variables

Copy `.env.example` to `.env.local` (and add the same values in Vercel → Settings → Environment Variables):

| Variable | Where | Notes |
|---|---|---|
| `SUPABASE_URL` | Project Settings → API | server-only |
| `SUPABASE_ANON_KEY` | Project Settings → API | server-only |
| `SUPABASE_SERVICE_ROLE_KEY` | Project Settings → API | server-only; used only for login/contact rate limiting. Never prefix with `NEXT_PUBLIC_`. |
| `NEXT_PUBLIC_SITE_URL` | your domain | canonical URLs, sitemap, reset emails |

No admin password is stored in code or env — it lives only in Supabase Auth (hashed).

## 3. Run

```bash
npm install
npm run dev      # http://localhost:3000  ·  admin at /admin
npm run build && npm start
```

Deploy: push to GitHub → import in Vercel → add the env vars.

## Content workflow

Login → Dashboard → Portfolio → Add project → fill details → upload assets → **Save Draft** → **Preview** → **Publish**.
Editing a published item → **Save Changes** updates the live site within seconds. **Unpublish** removes it from the site without deleting data. **Archive** hides it but keeps it. **Delete** asks you to type the title.

- **Photos/videos:** every slot is an empty labelled placeholder until you choose a file. Upload in *Media Library* (or directly from any picker). Set **alt text** and click the image to set its **focal point** — crops keep that spot in view. *Replace file* swaps it everywhere it’s used. Files still in use can’t be deleted.
- **Hero portrait & About photo:** *Settings → Profile → Photos*.
- **Homepage / About copy, toolkit, expertise, social links, SEO defaults:** *Settings*.
- **Shop:** each product needs its Lynk URL before it can be published as “Available”; the Buy button opens it in a new tab.
- **Journal:** Markdown body, categories (Creative Notes, Work & Growth, Personal Reflections, Faith & Life), optional future publish date to schedule. No cover → a typographic cover in brand colours is used.
- **Video:** upload MP4/WebM/MOV or paste a YouTube/Vimeo link; choose 16:9 or 9:16 and a poster. Never autoplays.

## Security summary

- Supabase Auth (bcrypt-hashed passwords); sessions in **HttpOnly, SameSite=Lax, Secure (prod)** cookies — the browser never sees the session token.
- `/admin/**` is guarded three times: middleware redirect, server-side admin check on every page, and on **every** server action. Row-level security in Postgres and Storage enforces the same rule even if the app were bypassed.
- Only users in `public.admins` with role `admin` can sign in (role column ready for an `editor` role later).
- Login rate limit: 10 attempts / 15 min per IP and 5 per email; generic errors never reveal whether an email exists. Contact form: 5 / hour per IP + honeypot.
- CSRF: Next.js server actions only accept same-origin POSTs (Origin/Host check); cookies are SameSite=Lax.
- Uploads: type and size checked before upload, then re-verified on the server against the stored object (rejected files are deleted); the bucket itself enforces MIME allow-list and 100 MB. File names are random UUIDs.
- Markdown is rendered without raw HTML (no script injection). Admin pages are `noindex` and `no-store`.

## Backups

- Enable Supabase **daily backups / PITR** (Project Settings → Database → Backups; PITR needs a paid plan).
- Manual database export: `pg_dump "$DATABASE_URL" > backup-$(date +%F).sql` (connection string in Project Settings → Database).
- Media: Storage → `media` bucket → download, or `supabase storage cp -r ss:///media ./media-backup` with the Supabase CLI.

## Structure

```
app/(site)/          public pages: /, /about, /work, /work/[slug], /journal, /journal/[slug], /shop, /shop/[slug], /contact
app/admin/(auth)/    login, forgot-password, reset-password
app/admin/(panel)/   dashboard, portfolio, journal, products, media, messages, settings
app/admin/preview/   admin-only draft preview using the real public layout
app/admin/actions/   server actions (all CRUD, each re-checks admin)
components/site      public UI (hero, marquee, cards, views, video player)
components/admin     admin UI (forms, media picker, uploader, gallery editor)
lib/                 data access, auth guard, rate limiting, defaults
supabase/            schema + RLS + storage policies, optional demo seed
```
