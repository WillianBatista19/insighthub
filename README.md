# InsightHub

A simple, self-hosted alternative to Google Analytics — paste one script tag into your site and watch pageviews, visitors, and custom events show up on a clean dashboard.

[![CI](https://github.com/WillianBatista19/insighthub/actions/workflows/ci.yml/badge.svg)](https://github.com/WillianBatista19/insighthub/actions/workflows/ci.yml)

![InsightHub dashboard](.github/screenshots/dashboard.png)

<details>
<summary>Settings page (install snippet, API key, plan usage)</summary>

![InsightHub settings page](.github/screenshots/settings.png)

</details>

## Features

- One-line JS snippet tracks pageviews and custom events automatically, no cookie banner required
- Dashboard with visitors-over-time chart, top pages, traffic sources, and top countries by geo-IP lookup
- Multi-site support with a per-user API key per site, and a 3-step onboarding wizard for new accounts
- FREE plan usage limits (10,000 events/month) enforced at collection time, with an in-app usage bar and warning banner
- Full auth (email/password) with protected dashboard routes, built on NextAuth v5 and Prisma/PostgreSQL

## Tech stack

- [Next.js 16](https://nextjs.org/) (App Router) + TypeScript
- [Tailwind CSS](https://tailwindcss.com/) + [shadcn/ui](https://ui.shadcn.com/) components
- [Prisma](https://www.prisma.io/) ORM + PostgreSQL ([Supabase](https://supabase.com/))
- [NextAuth v5](https://authjs.dev/) (Credentials provider, JWT sessions)
- [Recharts](https://recharts.org/) for charts
- [geoip-lite](https://github.com/geoip-lite/node-geoip) for country detection
- Deployed on [Vercel](https://vercel.com/)

## Live demo

**[insighthub-umber.vercel.app](https://insighthub-umber.vercel.app)**

```
email:    demo@insighthub.com
password: demo1234
```

## How to run locally

```bash
git clone https://github.com/WillianBatista19/insighthub.git
cd insighthub
npm install

cp .env.example .env.local
# fill in DATABASE_URL, NEXTAUTH_SECRET, NEXTAUTH_URL in .env.local
# (Prisma CLI also reads a plain .env file for its own commands)

docker-compose up -d          # local PostgreSQL, or point DATABASE_URL at your own
npx prisma migrate dev --name init
npx prisma db seed            # demo account + sample data

npm run dev                   # http://localhost:3000
```

Useful commands during development:

```bash
npx prisma studio        # visual database browser
npx tsc --noEmit          # type-check without building
npm run lint              # ESLint
npm run build              # production build
```

## How to deploy

1. **Database** — create a free PostgreSQL project on [Supabase](https://supabase.com/) or [Railway](https://railway.app/). If you're on Supabase and deploying to a serverless platform (Vercel, etc.), use the **transaction-mode pooler connection string** (port `6543`, with `?pgbouncer=true` appended) — the session-mode pooler (port `5432`) has a low connection limit that serverless functions exhaust quickly.
2. **Push to GitHub**, then import the repo on [vercel.com](https://vercel.com/new).
3. Set these environment variables in the Vercel project settings:
   - `DATABASE_URL` — your production connection string
   - `NEXTAUTH_SECRET` — generate with `openssl rand -base64 32`
   - `NEXTAUTH_URL` — your deployed URL (e.g. `https://your-app.vercel.app`)
4. Deploy. Then run migrations against the production database once:
   ```bash
   DATABASE_URL="your-production-url" npx prisma migrate deploy
   DATABASE_URL="your-production-url" npx prisma db seed   # optional demo data
   ```

## Architecture

InsightHub is a single Next.js project — no separate backend. API routes under `app/api/` handle everything: authentication, the public `/api/collect` endpoint the tracker snippet posts to, and the `/api/analytics/*` routes the dashboard reads from. Server Components call the same shared query functions (`lib/analytics.ts`) directly rather than fetching their own API routes over HTTP, avoiding the cookie-forwarding problem that comes with a Server Component calling its own app's API. The `public/tracker.js` snippet is a static file that auto-detects the origin it was loaded from, so the same file works unmodified in development and production.
