# Next.js App Router, WordPress Headless CMS & Vercel Deployment Guide

## 1. Architecture Overview (Next.js 16 App Router)

This parish website runs on **Next.js App Router** with React Server Components, TypeScript, and Tailwind CSS v4:

- **App Router Pages (Server Components with ISR)**:
  - `/` (`app/page.tsx`, `revalidate = 60`)
  - `/about` (`app/about/page.tsx`, `revalidate = 300`)
  - `/history` (`app/history/page.tsx`, `revalidate = 300`)
  - `/ministries` (`app/ministries/page.tsx`, `revalidate = 300`)
  - `/news` (`app/news/page.tsx`, `revalidate = 60`)
  - `/news/[slug]` (`app/news/[slug]/page.tsx`, `revalidate = 60`, `generateStaticParams` + `generateMetadata`)
  - `/media` (`app/media/page.tsx`, `revalidate = 120`)
  - `/downloads` (`app/downloads/page.tsx`, `revalidate = 120`)
  - `/contact` (`app/contact/page.tsx`, `revalidate = 300`)
- **WordPress Server Data Layer (`src/lib/wordpress.ts`)**:
  - Uses native Next.js `fetch(..., { next: { revalidate, tags } })` exclusively on the server.
  - Never exposes `WORDPRESS_API_URL` or `REVALIDATION_SECRET` to browser bundles.
  - Falls back cleanly to built-in seed data (`src/server/wpDemoStore.ts`) when `WORDPRESS_API_URL` is unset or an upstream WordPress host is unreachable.
- **API Route Handlers**:
  - `POST /api/revalidate` (`app/api/revalidate/route.ts`) — timing-safe `REVALIDATION_SECRET` check + `revalidateTag(tag, { expire: 0 })` / `revalidatePath(path)`.
  - `POST /api/contact` (`app/api/contact/route.ts`) — server-side contact inquiry validation.
  - `GET /api/pdfs/[slug]` (`app/api/pdfs/[slug]/route.ts`) — serves PDF documents inline or as attachment (`?download=1`).
  - `GET /api/cms/isr-config` (`app/api/cms/isr-config/route.ts`) — non-sensitive ISR intervals and cache tags summary.
- **SEO & Crawling**:
  - Dynamic Metadata API (`app/layout.tsx`, per-page `metadata`, and `generateMetadata` on `/news/[slug]`).
  - Schema.org `Church` JSON-LD in `app/layout.tsx`.
  - Dynamic `/sitemap.xml` (`app/sitemap.ts`) and `/robots.txt` (`app/robots.ts`).

---

## 2. Environment Variables

Configure these in `.env.local` for local testing and in **Vercel -> Project Settings -> Environment Variables** for production:

```bash
# Required when connecting a live WordPress backend:
WORDPRESS_API_URL="https://your-wordpress-site.com/wp-json/wp/v2"

# Required to authorize POST /api/revalidate webhooks (32+ random characters):
REVALIDATION_SECRET="replace-with-a-long-random-secret"

# Optional public site URL for canonical metadata, OpenGraph, and sitemap.xml:
NEXT_PUBLIC_SITE_URL="https://your-vercel-app.vercel.app"

# Optional Google Maps JavaScript API key for the Contact page interactive map:
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=""

# Optional per-domain ISR fallback windows (seconds):
REVALIDATE_PAGES_SECONDS=300
REVALIDATE_NEWS_SECONDS=60
REVALIDATE_MEDIA_SECONDS=120
REVALIDATE_DOWNLOADS_SECONDS=120
REVALIDATE_SETTINGS_SECONDS=300
```

---

## 3. Manual WordPress CMS Setup

1. **Install the Must-Use Plugin**:
   Upload `wordpress-config/parish-headless-cms.php` to your WordPress server at:
   `wp-content/mu-plugins/parish-headless-cms.php`
2. **Configure `wp-config.php`** (above `/* That's all, stop editing! */`):
   ```php
   define('PARISH_FRONTEND_REVALIDATE_URL', 'https://your-vercel-app.vercel.app/api/revalidate');
   define('PARISH_REVALIDATION_SECRET', 'your-exact-same-long-random-secret');
   ```
3. **Expose ACF Field Groups to REST API**:
   In WordPress Admin -> **ACF -> Field Groups**, enable **Show in REST API** on field groups attached to Pages, Posts, `church_video`, `church_pdf`, `church_event`, and `church_ministry`.
4. **Update Parish Contact & Worship Details**:
   In WordPress Admin -> **Settings -> Parish Info**, enter your sanctuary address, telephone, email, and office hours, then click **Save Parish Settings & Revalidate**.

---

## 4. Deploying to Vercel

1. Push this repository to GitHub, GitLab, or Bitbucket.
2. Import the repository in **Vercel** (Vercel detects Next.js automatically via `package.json` and `vercel.json`).
3. Add `WORDPRESS_API_URL`, `REVALIDATION_SECRET`, `NEXT_PUBLIC_SITE_URL`, and (optionally) `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` under **Project Settings -> Environment Variables**.
4. Deploy (`npm run build` runs `next build`, pre-rendering static/ISR pages and bundling Route Handlers).
5. Copy your production Vercel URL (`https://your-vercel-app.vercel.app`) into `PARISH_FRONTEND_REVALIDATE_URL` in WordPress `wp-config.php`.

---

## 5. Testing Guide

Set your shell environment variables before testing against local (`http://localhost:3000`) or Vercel:

```bash
export APP_URL="http://localhost:3000"
export REVALIDATION_SECRET="replace-with-your-configured-secret"
```

### A. Security & Method Checks

1. **Non-POST Method Rejection (`405 Method Not Allowed`)**:
   ```bash
   curl -i "$APP_URL/api/revalidate"
   ```
   Expected: HTTP `405`.

2. **Missing or Invalid Secret Rejection (`401 Unauthorized`)**:
   ```bash
   curl -i -X POST "$APP_URL/api/revalidate" \
     -H "Content-Type: application/json" \
     -H "x-revalidation-secret: wrong-secret" \
     -d '{"contentType":"news","action":"update"}'
   ```
   Expected: HTTP `401` with `{"revalidated":false,"error":"Unauthorized: invalid or missing revalidation secret."}`.

3. **Invalid Payload / Content Type Rejection (`400 Bad Request`)**:
   ```bash
   curl -i -X POST "$APP_URL/api/revalidate" \
     -H "Content-Type: application/json" \
     -H "x-revalidation-secret: $REVALIDATION_SECRET" \
     -d '{"contentType":"invalid_type"}'
   ```
   Expected: HTTP `400`.

### B. Targeted Cache Tag Revalidation Checks

- **News (`news` tag)**:
  ```bash
  curl -s -X POST "$APP_URL/api/revalidate" \
    -H "Content-Type: application/json" \
    -H "x-revalidation-secret: $REVALIDATION_SECRET" \
    -d '{"contentType":"news","action":"publish","slug":"christmas-eve-and-christmas-day-liturgies"}'
  ```
- **Media / YouTube (`media` tag)**:
  ```bash
  curl -s -X POST "$APP_URL/api/revalidate" \
    -H "Content-Type: application/json" \
    -H "x-revalidation-secret: $REVALIDATION_SECRET" \
    -d '{"contentType":"media","action":"update"}'
  ```
- **Downloads / PDFs (`downloads` tag)**:
  ```bash
  curl -s -X POST "$APP_URL/api/revalidate" \
    -H "Content-Type: application/json" \
    -H "x-revalidation-secret: $REVALIDATION_SECRET" \
    -d '{"contentType":"downloads","action":"delete"}'
  ```
- **Church Settings (`settings` tag)**:
  ```bash
  curl -s -X POST "$APP_URL/api/revalidate" \
    -H "Content-Type: application/json" \
    -H "x-revalidation-secret: $REVALIDATION_SECRET" \
    -d '{"contentType":"settings","action":"update"}'
  ```
- **Single Page (`page:about-us` tag)**:
  ```bash
  curl -s -X POST "$APP_URL/api/revalidate" \
    -H "Content-Type: application/json" \
    -H "x-revalidation-secret: $REVALIDATION_SECRET" \
    -d '{"contentType":"pages","slug":"about-us","action":"update"}'
  ```

### C. PDF, Sitemap & Robots Checks

```bash
curl -sI "$APP_URL/api/pdfs/weekly-parish-bulletin-advent-iii.pdf"
curl -s "$APP_URL/sitemap.xml" | head -n 25
curl -s "$APP_URL/robots.txt"
```
