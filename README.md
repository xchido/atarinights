# AtariNights.com — Full Project Export

**Exported:** May 12, 2026  
**Domain:** atarinights.com  
**Stack:** React 19 + Tailwind 4 + Express 4 + tRPC 11 + Drizzle ORM + MySQL (TiDB)

---

## Directory Structure

```
atarinights-export/
├── README.md                    ← This file
├── env-example.txt              ← All required environment variables with migration notes
├── atarinights-bug-report.md    ← Bug report for Manus Support (403 crawler issue)
├── database/
│   └── full_dump.sql            ← Full MySQL dump (schema + all data, 9 tables)
├── assets/
│   ├── ASSET_MANIFEST.md        ← CDN URL → local file mapping for re-hosting
│   ├── *.webp                   ← Optimized images (served via CloudFront)
│   └── *.png                    ← Original high-res images
└── source/
    ├── client/                  ← React frontend (pages, components, hooks)
    ├── server/                  ← Express backend (tRPC routers, auth, LLM, storage)
    ├── shared/                  ← Shared types, constants, blog data
    ├── drizzle/                 ← Database schema and migrations
    ├── scripts/                 ← Build scripts (SSG generator)
    ├── patches/                 ← Dependency patches
    ├── package.json             ← Dependencies and scripts
    ├── pnpm-lock.yaml           ← Lockfile
    ├── vite.config.ts           ← Vite + Express dev server config
    ├── vitest.config.ts         ← Test config
    ├── drizzle.config.ts        ← Drizzle ORM config
    ├── tsconfig.json             ← TypeScript config
    ├── seed-db.mjs              ← Database seeder (21 CA venues + events)
    ├── todo.md                  ← Full project history (136 completed items)
    └── ...                      ← Other config and documentation files
```

---

## Quick Start on New Host

1. Copy `source/` to your project directory
2. Rename `env-example.txt` to `.env` and fill in values
3. Run `pnpm install`
4. Import `database/full_dump.sql` into your MySQL database
5. Run `pnpm dev` to start the development server
6. Run `pnpm build` to create a production build

---

## Database Contents

| Table | Rows | Description |
|-------|------|-------------|
| venues | 43 | All registered arcade/barcade venues (CA + DE) |
| events | 8 | Upcoming arcade events and tournaments |
| venueSubmissions | 30 | User-submitted venues (pending/approved/rejected) |
| pendingEmails | 12 | LLM-composed approval notification emails |
| ogImages | 2 | Cached OG image references |
| users | 1 | Registered users (OAuth) |
| eventSubmissions | 0 | User-submitted events |
| reviews | 0 | Venue reviews |
| __drizzle_migrations | 7 | Migration history |

---

## Key Migration Notes

See `env-example.txt` for detailed migration instructions. The main items:

- **Auth:** Replace Manus OAuth with Auth0, Clerk, or similar
- **Storage:** Replace Manus Forge S3 proxy with direct AWS S3
- **LLM:** Replace Manus Forge LLM with OpenAI/Anthropic directly
- **Assets:** Replace CloudFront URLs with your new CDN (see `assets/ASSET_MANIFEST.md`)
- **Hosting:** On standard hosts (Railway, Render, Fly.io), ALL requests route to Express, so the server-side meta tag injection works without the SSG workaround
