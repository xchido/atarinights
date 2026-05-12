# Bug Report: Manus Platform Blocks Social Media Crawlers & Prevents Google Indexing

**Project:** AtariNights.com (atarinights)  
**Domains:** atarinights.com, www.atarinights.com, atarinight-mvbh6ie3.manus.space  
**Date:** April 30, 2026  
**Submitted by:** AtariNights project owner  

---

## Executive Summary

The Manus hosting platform has two architectural behaviors that prevent social media link previews and severely hinder Google indexing for Single Page Applications (SPAs) deployed on the platform:

1. **The platform's CDN/static layer intercepts all page route requests and serves the root `index.html`**, bypassing the Express server entirely. This means server-side meta tag injection (the standard solution for SPA SEO) does not work — Express never receives the request for page routes.

2. **Facebook's Sharing Debugger reported a 403 Forbidden response** when scraping AtariNights.com pages, suggesting the platform's WAF/bot protection layer (Cloudflare) blocks social media crawlers before requests reach the application server.

These issues consumed approximately **8 checkpoints and an estimated 150,000–200,000 tokens** across multiple debugging sessions before a workaround was found. The workaround (Static Site Generation of extensionless files) is functional but fragile and should not be necessary — the platform should route page requests to Express when a server is configured.

---

## Issue 1: Social Media Crawlers Blocked (403 Forbidden)

### Symptoms

When sharing any AtariNights.com URL on Facebook, Twitter/X, LinkedIn, Slack, or WhatsApp, no link preview appears. Facebook's Sharing Debugger confirms:

> **URL:** https://atarinights.com/blog/best-retro-arcades-los-angeles  
> **Response Code:** 403  
> **og:title:** Falls back to just "atarinights.com"  
> **og:image:** None shown

### Root Cause

The 403 is **not** coming from the Express application. It originates from the Manus platform's infrastructure layer (confirmed by `server: cloudflare` response header). The platform's Cloudflare WAF/bot protection is blocking requests from social media crawler user-agents (e.g., `facebookexternalhit/1.1`) before they reach the Express server.

### Evidence

| Test | Result |
|------|--------|
| `curl -A "facebookexternalhit/1.1" https://atarinights.com/blog/...` from sandbox | HTTP 200 (sandbox IP not blocked) |
| Facebook Sharing Debugger (from Facebook's servers) | HTTP 403 |
| Express crawler-allowlist middleware installed | No effect on production 403 |
| robots.txt explicitly allows facebookexternalhit | No effect on production 403 |
| Response header `server: cloudflare` confirmed | Platform uses Cloudflare |

### What This Means

The Manus platform's Cloudflare configuration does not whitelist social media crawler IP ranges. No project-level configuration file exists to override this behavior. The `robots.txt` and Express middleware fixes are irrelevant because the request is rejected at the Cloudflare layer before reaching the application.

---

## Issue 2: Hero Images Not Showing on Social Media

### Symptoms

When a link is shared on social media, the post-specific hero image (e.g., a blog post's featured image or a venue's photo) does not appear. Instead, either no image shows or the generic site-wide default image appears.

### Root Cause (Two Layers)

**Layer 1 — Platform CDN bypasses Express:** The platform serves the root `index.html` (which contains only default/generic OG meta tags) for ALL page routes. The Express server's dynamic meta tag injection system (`server/_core/metaTags.ts`) is never reached because the platform's CDN intercepts the request first.

**Layer 2 — 403 from Cloudflare:** Even if the CDN served the correct HTML, Facebook/Twitter crawlers are blocked by Cloudflare before they can read it.

### Platform Routing Architecture (Confirmed via Testing)

| Path Pattern | Routed To | Evidence |
|-------------|-----------|----------|
| `/api/*` | Express server | Has `x-powered-by: Express` header |
| `/sitemap.xml` | Express server | Has `x-powered-by: Express` header |
| `/manus-storage/*` | Express/S3 proxy | Returns signed redirect |
| `/blog/some-slug` | CDN static fallback | No `x-powered-by`, serves root `index.html` |
| `/venue/some-slug` | CDN static fallback | No `x-powered-by`, serves root `index.html` |
| `/browse`, `/events`, etc. | CDN static fallback | No `x-powered-by`, serves root `index.html` |
| Any unknown path | CDN static fallback | Serves root `index.html` (SPA fallback) |

This architecture makes it **impossible** for Express to inject dynamic OG meta tags for page routes, because Express never receives those requests.

---

## Issue 3: Google Not Indexing the Site

### Symptoms

Google Search Console reported **27 of 30 pages not indexed**. Pages were marked as "Discovered — currently not indexed" or "Crawled — currently not indexed." The site had been live for weeks with a valid sitemap submitted.

### Root Cause

Because the platform serves the same root `index.html` for every page route, Google's crawler sees:
- The same `<title>` tag on every page
- The same `<meta description>` on every page
- No unique content in the initial HTML (all content is rendered client-side via JavaScript)
- No structured data (JSON-LD) in the HTML source

While Googlebot can execute JavaScript, it deprioritizes pages that appear to be duplicates based on their initial HTML response. Every page on the site returned identical HTML (the SPA shell), making them appear as duplicates to Google's indexing system.

---

## Attempted Fixes (Chronological)

The following table documents every fix attempted, the checkpoint it was saved in, and whether it resolved the issue:

| # | Fix Attempted | Checkpoint | Result |
|---|--------------|-----------|--------|
| 1 | Added client-side OG meta tags via `document.head` manipulation | (early) | **Failed** — Crawlers don't execute JS |
| 2 | Added static OG tags to `index.html` | (early) | **Partial** — Only site-wide defaults, not page-specific |
| 3 | Built server-side `injectMetaTags()` system in Express (`metaTags.ts`) | `8299ab9` | **Failed on production** — Express never receives page route requests |
| 4 | Registered explicit Express routes (`app.get("/blog/:slug", ...)`) BEFORE `express.static` middleware | `00b032d` | **Failed on production** — Platform CDN intercepts before Express |
| 5 | Built OG image auto-generation endpoint (`/api/og/blog/:slug`) | `487b2f3` | **Works** (API routes reach Express), but the OG image URL in the HTML still requires the HTML itself to be served correctly |
| 6 | Updated `robots.txt` to explicitly allow all social media crawlers | `54da5c9` | **No effect** — 403 is at Cloudflare level, not robots.txt |
| 7 | Added Express crawler-allowlist middleware (bypass bot filtering for known crawlers) | `54da5c9` | **No effect** — Requests never reach Express |
| 8 | Searched for platform config files (manus.json, nginx.conf, WAF rules) | — | **None found** — No user-accessible config for Cloudflare/WAF |
| 9 | Implemented SSG: Generate `dist/public/blog/slug/index.html` files at build time | `53cdb7b` | **Failed** — Platform CDN doesn't do directory index resolution |
| 10 | Updated SSG: Generate extensionless files at exact URL paths (`dist/public/blog/slug` as a file) | `a79a705` | **WORKS** — Platform CDN serves extensionless files at their exact path |
| 11 | Extended SSG to include venue pages (DB query at build time) | `996592d` | **WORKS** — 58 total pages generated |

---

## The Workaround (What Finally Worked)

The only approach that works is generating **extensionless files** at the exact URL path during the build step. For example:

- `/blog/best-retro-arcades-los-angeles` → `dist/public/blog/best-retro-arcades-los-angeles` (a file, not a directory)
- `/venue/eightytwo` → `dist/public/venue/eightytwo` (a file, not a directory)

The platform's CDN serves these files directly when the URL matches. Each file is a complete HTML document with page-specific OG meta tags, JSON-LD structured data, and canonical URLs baked in.

### Limitations of This Workaround

| Limitation | Impact |
|-----------|--------|
| Files are served with `content-type: application/octet-stream` | Crawlers must content-sniff; some may not parse correctly |
| Requires a full rebuild + redeploy whenever content changes | New venues or blog posts won't have OG tags until next deploy |
| Cannot generate pages for content that doesn't exist at build time | Dynamic/user-generated content has no OG tags |
| `/blog` listing page can't have an extensionless file (conflicts with `/blog/` directory) | Blog listing page shows default OG tags |
| The 403 from Cloudflare may still block Facebook's actual servers | Workaround only confirmed from sandbox IP; Facebook's IPs may still be blocked |

---

## Estimated Token/Credit Usage

Based on the number of checkpoints, debugging iterations, and conversation turns spent investigating and fixing these platform-level issues:

| Activity | Estimated Tokens | Sessions |
|----------|-----------------|----------|
| Initial OG meta tag implementation (client-side, then server-side) | ~15,000 | 1 |
| Server-side meta tag injection system (`metaTags.ts`) | ~20,000 | 1 |
| Explicit Express route registration (failed on production) | ~15,000 | 1 |
| OG image auto-generation endpoint + caching | ~25,000 | 1 |
| Debugging 403 issue (robots.txt, middleware, platform investigation) | ~30,000 | 1 |
| SSG implementation (directory/index.html approach — failed) | ~20,000 | 1 |
| SSG rewrite (extensionless files — worked) | ~15,000 | 1 |
| Venue SSG with DB query + production verification | ~15,000 | 1 |
| Google indexing investigation and SEO audit fixes | ~25,000 | 1 |
| **Total estimated** | **~180,000 tokens** | **8+ sessions** |

This represents approximately **8 checkpoints** and **multiple hours of agent time** spent working around platform-level limitations that should not exist for a server-enabled project.

---

## What Manus Should Fix

### Fix 1: Route Page Requests to Express When Server Is Configured

When a project has `features: db, server, user` (i.e., it has an Express backend), **all requests** — not just `/api/*` — should be routed to the Express server. The Express server already has a catch-all handler that serves the SPA's `index.html` after injecting dynamic meta tags. The platform's CDN should not intercept page routes and serve a stale/static `index.html` that bypasses the server.

**Expected behavior:** A request to `https://atarinights.com/blog/some-slug` should reach the Express server, which runs `injectMetaTags()` and returns the HTML with page-specific OG tags.

**Current behavior:** The platform's CDN serves the root `index.html` directly, and Express never sees the request.

### Fix 2: Whitelist Social Media Crawler IPs in Cloudflare

The platform's Cloudflare WAF configuration should whitelist the IP ranges used by:
- Facebook (`facebookexternalhit`)
- Twitter/X (`Twitterbot`)
- LinkedIn (`LinkedInBot`)
- Slack (`Slackbot`)
- WhatsApp
- Google (`Googlebot`)

These are legitimate crawlers that website owners universally want to allow. Blocking them breaks a fundamental web feature (link previews) for every site hosted on the platform.

### Fix 3: Serve Correct Content-Type for Extensionless Files

If the platform continues to serve static files from the CDN, extensionless files should be served with `content-type: text/html` (based on content sniffing or a configuration option), not `application/octet-stream`.

---

## Reproduction Steps

1. Deploy any Manus webdev project with `features: db, server, user`
2. Add server-side meta tag injection in the Express catch-all handler
3. Publish the project
4. Visit `https://developers.facebook.com/tools/debug`
5. Enter any page URL (not `/api/*`)
6. Observe: 403 Forbidden or default/generic OG tags (not the page-specific ones injected by Express)

---

## Current Status

The workaround (SSG extensionless files) is deployed and **partially working**:
- From the sandbox, all 58 pages return correct OG tags with HTTP 200
- Facebook's Sharing Debugger may still return 403 due to Cloudflare blocking Facebook's server IPs
- Google indexing should improve now that each page has unique HTML content, but this has not been confirmed yet

The fundamental platform issues (CDN bypassing Express, Cloudflare blocking crawlers) remain unresolved and require Manus engineering intervention.
