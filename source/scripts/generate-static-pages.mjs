/**
 * Static Site Generation (SSG) for OG Meta Tags
 *
 * This script runs AFTER `vite build` to generate pre-rendered HTML files
 * for every known page route. Each file contains the correct OG meta tags,
 * JSON-LD structured data, and noscript content baked in.
 *
 * The Manus platform serves static files from the dist/public directory.
 * For SPA routes (like /blog/some-slug), the platform looks for:
 *   dist/public/blog/some-slug/index.html
 * or falls back to the root index.html.
 *
 * By generating route-specific index.html files, we ensure social media
 * crawlers (which don't execute JS) see the correct OG tags.
 *
 * This script imports the metaTags module (compiled by esbuild) to reuse
 * the same logic that works in dev mode.
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createConnection } from 'mysql2/promise';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, '..');
const distPublic = path.resolve(projectRoot, 'dist', 'public');
const indexHtmlPath = path.resolve(distPublic, 'index.html');

// ── Import blog data directly (shared module) ──
// We dynamically import the shared blogData since it's TypeScript
// Instead, we'll parse it from the compiled output or use tsx

// Since this runs after build, we need to get blog slugs.
// The simplest approach: import from the shared source using tsx runtime
// But since this is .mjs, we'll read the blog data from the source directly.

// Helper: read all blog slugs from the shared blogData.ts
function getBlogSlugs() {
  const blogDataPath = path.resolve(projectRoot, 'shared', 'blogData.ts');
  const content = fs.readFileSync(blogDataPath, 'utf-8');
  const slugMatches = content.matchAll(/slug:\s*['"]([^'"]+)['"]/g);
  const slugs = [];
  for (const match of slugMatches) {
    // Skip the interface definition line "slug: string;"
    if (match[1] !== 'string') {
      slugs.push(match[1]);
    }
  }
  return slugs;
}

// Static pages that need pre-rendered HTML
const STATIC_ROUTES = [
  '/',
  '/browse',
  '/events',
  '/blog',
  '/submit',
  '/submit-event',
  '/about',
  '/privacy',
  '/contact',
];

const BASE_URL = 'https://atarinights.com';
const DEFAULT_OG_IMAGE = `${BASE_URL}/manus-storage/og-image-twitter_d328108f.png`;

// ── Meta tag data for each static route ──
const STATIC_META = {
  '/': {
    title: 'AtariNights \u2014 Retro Arcade & Barcade Directory | USA',
    description: 'Find retro arcades, barcades, and pinball bars near you. Browse 43+ venues across California and beyond. Filters for free play, 21+, family-friendly, and more.',
    ogType: 'website',
    image: DEFAULT_OG_IMAGE,
  },
  '/browse': {
    title: 'Best Retro Arcades & Barcades | AtariNights',
    description: 'Find the best retro arcades near you. Browse 43+ barcades, pinball bars, and free-play venues — with filters for 21+, family-friendly, and open now.',
    ogType: 'website',
    image: DEFAULT_OG_IMAGE,
  },
  '/events': {
    title: 'Retro Arcade Events & Tournaments — California 2026 | AtariNights',
    description: 'Upcoming retro arcade events, tournaments, and free-play nights across California. Find pinball competitions, high-score challenges, and barcade specials.',
    ogType: 'website',
    image: 'https://d2xsxph8kpxj0f.cloudfront.net/310519663569159339/mVbh6ie3Em5UNHaTTrs7Uv/events-hero-YZg5DvfEzib2szuigEABA3.webp',
  },
  '/blog': {
    title: 'Retro Arcade & Barcade Blog | AtariNights',
    description: 'Read guides, city spotlights, and news from the retro arcade scene. Tips for finding the best barcades, pinball bars, and free-play venues near you.',
    ogType: 'website',
    image: DEFAULT_OG_IMAGE,
  },
  '/submit': {
    title: 'Add Your Retro Arcade or Barcade | AtariNights',
    description: "Own or manage a retro arcade, barcade, or pinball bar? Add your venue to AtariNights — the USA's retro arcade directory. Free submission for all venues.",
    ogType: 'website',
    image: DEFAULT_OG_IMAGE,
  },
  '/submit-event': {
    title: 'Submit an Arcade Event | AtariNights',
    description: 'Have an upcoming arcade tournament, free play night, or special event? Submit it to the AtariNights events calendar.',
    ogType: 'website',
    image: DEFAULT_OG_IMAGE,
  },
  '/about': {
    title: "About AtariNights — America's Retro Arcade Directory",
    description: "AtariNights is America's retro arcade directory — built by collectors, for players. We track barcades, free-play venues, and pinball bars across all 50 states.",
    ogType: 'website',
    image: DEFAULT_OG_IMAGE,
  },
  '/privacy': {
    title: 'Privacy Policy | AtariNights',
    description: 'Privacy policy for AtariNights.com — how we collect, use, and protect your information.',
    ogType: 'website',
    image: DEFAULT_OG_IMAGE,
  },
  '/contact': {
    title: 'Contact Us | AtariNights',
    description: 'Get in touch with the AtariNights team. Questions, feedback, or partnership inquiries welcome.',
    ogType: 'website',
    image: DEFAULT_OG_IMAGE,
  },
};

// ── Blog post meta data (read from source) ──
function getBlogPostMeta(slug) {
  const blogDataPath = path.resolve(projectRoot, 'shared', 'blogData.ts');
  const content = fs.readFileSync(blogDataPath, 'utf-8');

  // More robust: find the post block by splitting on object boundaries
  const posts = content.split(/\n  \{/);
  for (const block of posts) {
    if (block.includes(`slug: '${slug}'`) || block.includes(`slug: "${slug}"`)) {
      const titleMatch = block.match(/title:\s*'((?:[^'\\]|\\.)*)'/s) || block.match(/title:\s*"((?:[^"\\]|\\.)*)"/s);
      const excerptMatch = block.match(/excerpt:\s*'((?:[^'\\]|\\.)*)'/s) || block.match(/excerpt:\s*"((?:[^"\\]|\\.)*)"/s);
      const featuredImageMatch = block.match(/featuredImage:\s*'((?:[^'\\]|\\.)*)'/s) || block.match(/featuredImage:\s*"((?:[^"\\]|\\.)*)"/s);
      const dateMatch = block.match(/date:\s*'((?:[^'\\]|\\.)*)'/s) || block.match(/date:\s*"((?:[^"\\]|\\.)*)"/s);

      // Unescape the captured values (handle \' and \" etc.)
      const unescape = (str) => str ? str.replace(/\\'/g, "'").replace(/\\"/g, '"') : '';

      const title = titleMatch ? unescape(titleMatch[1]) : slug;
      const excerpt = excerptMatch ? unescape(excerptMatch[1]) : '';
      const featuredImage = featuredImageMatch ? unescape(featuredImageMatch[1]) : DEFAULT_OG_IMAGE;
      const date = dateMatch ? unescape(dateMatch[1]) : '';

      return { title, excerpt, featuredImage, date };
    }
  }
  return null;
}

/**
 * Escape HTML entities for attribute values.
 */
function escapeAttr(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

/**
 * Generate a pre-rendered index.html for a given route with proper meta tags.
 */
function generatePageHtml(baseHtml, route, meta) {
  let html = baseHtml;

  const ogUrl = route === '/' ? BASE_URL : `${BASE_URL}${route}`;

  // Replace <title>
  html = html.replace(
    /<title>[^<]*<\/title>/,
    `<title>${escapeAttr(meta.title)}</title>`
  );

  // Replace <meta name="description">
  html = html.replace(
    /<meta name="description" content="[^"]*"\s*\/?>/,
    `<meta name="description" content="${escapeAttr(meta.description)}" />`
  );

  // Replace OG meta tags
  html = html.replace(
    /<meta property="og:type" content="[^"]*"\s*\/?>/,
    `<meta property="og:type" content="${escapeAttr(meta.ogType || 'website')}" />`
  );
  html = html.replace(
    /<meta property="og:url" content="[^"]*"\s*\/?>/,
    `<meta property="og:url" content="${escapeAttr(ogUrl)}" />`
  );
  html = html.replace(
    /<meta property="og:title" content="[^"]*"\s*\/?>/,
    `<meta property="og:title" content="${escapeAttr(meta.title)}" />`
  );
  html = html.replace(
    /<meta property="og:description" content="[^"]*"\s*\/?>/,
    `<meta property="og:description" content="${escapeAttr(meta.description)}" />`
  );
  html = html.replace(
    /<meta property="og:image" content="[^"]*"\s*\/?>/,
    `<meta property="og:image" content="${escapeAttr(meta.image)}" />`
  );

  // Replace Twitter meta tags
  html = html.replace(
    /<meta name="twitter:card" content="[^"]*"\s*\/?>/,
    `<meta name="twitter:card" content="summary_large_image" />`
  );
  html = html.replace(
    /<meta name="twitter:title" content="[^"]*"\s*\/?>/,
    `<meta name="twitter:title" content="${escapeAttr(meta.title)}" />`
  );
  html = html.replace(
    /<meta name="twitter:description" content="[^"]*"\s*\/?>/,
    `<meta name="twitter:description" content="${escapeAttr(meta.description)}" />`
  );
  html = html.replace(
    /<meta name="twitter:image" content="[^"]*"\s*\/?>/,
    `<meta name="twitter:image" content="${escapeAttr(meta.image)}" />`
  );

  // Add og:site_name if not present
  if (!html.includes('og:site_name')) {
    html = html.replace(
      /<meta property="og:type"/,
      `<meta property="og:site_name" content="AtariNights" />\n    <meta property="og:type"`
    );
  }

  // Add canonical link
  if (!html.includes('rel="canonical"')) {
    html = html.replace('</head>', `<link rel="canonical" href="${escapeAttr(ogUrl)}" />\n</head>`);
  } else {
    html = html.replace(
      /<link rel="canonical" href="[^"]*"\s*\/?>/,
      `<link rel="canonical" href="${escapeAttr(ogUrl)}" />`
    );
  }

  return html;
}

/**
 * Routes that are parents of other routes (they share a path prefix with child routes).
 * These MUST be written as directory/index.html to avoid filesystem conflicts.
 */
const PARENT_ROUTES = new Set(['/blog']);

/**
 * Write an HTML file for a given route.
 *
 * For leaf routes (no children): write as extensionless file at the exact URL path.
 * This ensures the platform's CDN serves it when that exact path is requested.
 *
 * For parent routes (e.g., /blog which has children /blog/slug): write as
 * directory/index.html to avoid filesystem conflicts with child files.
 */
function writePageFile(route, html) {
  if (route === '/') {
    // Homepage: overwrite the root index.html
    fs.writeFileSync(indexHtmlPath, html, 'utf-8');
    console.log(`  ✓ / (root index.html)`);
    return;
  }

  const routePath = route.slice(1); // remove leading /

  if (PARENT_ROUTES.has(route)) {
    // Parent route: write as directory/index.html
    const dirPath = path.resolve(distPublic, routePath);
    fs.mkdirSync(dirPath, { recursive: true });
    fs.writeFileSync(path.resolve(dirPath, 'index.html'), html, 'utf-8');
    console.log(`  ✓ ${route} (dir/index.html)`);
  } else {
    // Leaf route: write as extensionless file at exact path
    const parentDir = path.resolve(distPublic, path.dirname(routePath));
    fs.mkdirSync(parentDir, { recursive: true });
    const filePath = path.resolve(distPublic, routePath);
    fs.writeFileSync(filePath, html, 'utf-8');
    console.log(`  ✓ ${route} (extensionless)`);
  }
}

// ── Main ──
async function main() {
  console.log('\n🎮 Generating static pages with OG meta tags...\n');

  if (!fs.existsSync(indexHtmlPath)) {
    console.error('ERROR: dist/public/index.html not found. Run `vite build` first.');
    process.exit(1);
  }

  const baseHtml = fs.readFileSync(indexHtmlPath, 'utf-8');
  let count = 0;

  // 1. Generate static pages
  console.log('Static pages:');
  for (const route of STATIC_ROUTES) {
    const meta = STATIC_META[route];
    const html = generatePageHtml(baseHtml, route, meta);
    writePageFile(route, html);
    count++;
  }

  // 2. Generate blog post pages
  console.log('\nBlog posts:');
  const blogSlugs = getBlogSlugs();
  for (const slug of blogSlugs) {
    const postMeta = getBlogPostMeta(slug);
    if (!postMeta) {
      console.warn(`  ⚠ Skipping /blog/${slug} — could not parse meta`);
      continue;
    }

    const meta = {
      title: `${postMeta.title} | AtariNights`,
      description: postMeta.excerpt.length > 160
        ? postMeta.excerpt.slice(0, 159) + '…'
        : postMeta.excerpt,
      ogType: 'article',
      image: postMeta.featuredImage.startsWith('http')
        ? postMeta.featuredImage
        : `${BASE_URL}${postMeta.featuredImage}`,
    };

    const html = generatePageHtml(baseHtml, `/blog/${slug}`, meta);
    writePageFile(`/blog/${slug}`, html);
    count++;
  }

  // 3. Generate venue pages (from database)
  console.log('\nVenue pages:');
  const venueCount = await generateVenuePages(baseHtml);
  count += venueCount;

  console.log(`\n✅ Generated ${count} static pages with OG meta tags.\n`);
}

/**
 * Fetch all active venues from the database and generate SSG pages for each.
 * Uses mysql2 directly since we can't import the Drizzle ORM in a plain .mjs script.
 */
async function generateVenuePages(baseHtml) {
  const dbUrl = process.env.DATABASE_URL;
  if (!dbUrl) {
    console.warn('  ⚠ DATABASE_URL not set — skipping venue SSG');
    return 0;
  }

  let connection;
  try {
    // Parse the DATABASE_URL and connect
    const url = new URL(dbUrl);
    connection = await createConnection({
      host: url.hostname,
      port: parseInt(url.port) || 3306,
      user: url.username,
      password: decodeURIComponent(url.password),
      database: url.pathname.slice(1),
      ssl: { rejectUnauthorized: false },
    });

    const [rows] = await connection.execute(
      'SELECT slug, name, city, state, region, venueType, highlights, agePolicy, freePlay FROM venues WHERE active = 1 ORDER BY name'
    );

    let count = 0;
    for (const venue of rows) {
      const slug = venue.slug;
      const name = venue.name;
      const city = venue.city;
      const state = venue.state || 'CA';
      const venueType = venue.venueType || 'Arcade';
      const highlights = venue.highlights || '';

      // Build a description from venue data
      const descParts = [];
      descParts.push(`${name} is a ${venueType.toLowerCase()} in ${city}, ${state}`);
      if (venue.freePlay) descParts.push('featuring free play');
      if (venue.agePolicy === '21+') descParts.push('(21+ only)');
      else if (venue.agePolicy === 'All Ages') descParts.push('(all ages)');
      if (highlights) {
        const shortHighlights = highlights.length > 80 ? highlights.slice(0, 79) + '…' : highlights;
        descParts.push(`— ${shortHighlights}`);
      }
      let description = descParts.join(' ');
      if (description.length > 160) description = description.slice(0, 159) + '…';

      const meta = {
        title: `${name} — Retro Arcade in ${city}, ${state} | AtariNights`,
        description,
        ogType: 'business.business',
        image: DEFAULT_OG_IMAGE,
      };

      const html = generatePageHtml(baseHtml, `/venue/${slug}`, meta);
      writePageFile(`/venue/${slug}`, html);
      count++;
    }

    console.log(`  (${count} venues from database)`);
    return count;
  } catch (err) {
    console.warn(`  ⚠ Database error during venue SSG: ${err.message}`);
    return 0;
  } finally {
    if (connection) await connection.end();
  }
}

main().catch((err) => {
  console.error('SSG Error:', err);
  process.exit(1);
});
