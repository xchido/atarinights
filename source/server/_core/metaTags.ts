/**
 * Dynamic OG / Twitter Card meta tag injection + SEO content injection.
 *
 * Parses the request URL and returns page-specific meta values for:
 *   - /blog/:slug  → blog post title, excerpt, featured image, Article JSON-LD + BreadcrumbList
 *   - /venue/:slug → venue name, highlights/description, EntertainmentBusiness JSON-LD + BreadcrumbList
 *   - /events      → events listing page with dedicated hero image + BreadcrumbList
 *   - /blog        → blog listing page + BreadcrumbList
 *   - /browse      → browse/directory page + BreadcrumbList
 *   - /about       → about page + BreadcrumbList
 *   - /submit      → submit page + BreadcrumbList
 *   - all others   → site-wide defaults with WebSite schema
 *
 * The `injectMetaTags` function replaces the static meta block in the
 * HTML template AND injects:
 * - Unique <title> and <meta name="description">
 * - Canonical <link> tag with full absolute URL
 * - JSON-LD structured data in <head> (multiple schemas per page)
 * - <noscript> block with meaningful text content in <body>
 */

import { getPostBySlug, getAllPosts, getReadingTime } from '../../shared/blogData';
import { getVenueBySlug } from '../db';
import { getBlogOgImageUrl } from '../ogImage';

const BASE_URL = 'https://atarinights.com';
const DEFAULT_OG_IMAGE = `${BASE_URL}/manus-storage/og-image-twitter_d328108f.png`;
const EVENTS_OG_IMAGE = 'https://d2xsxph8kpxj0f.cloudfront.net/310519663569159339/mVbh6ie3Em5UNHaTTrs7Uv/events-hero-YZg5DvfEzib2szuigEABA3.webp';

// Updated per SEO audit
const DEFAULT_TITLE = 'AtariNights — Retro Arcade & Barcade Directory | USA';
const DEFAULT_DESCRIPTION =
  'Find retro arcades, barcades, and pinball bars near you. Browse 43+ venues across California and beyond. Filters for free play, 21+, family-friendly, and more.';

export interface MetaTags {
  ogType: string;
  ogUrl: string;
  ogTitle: string;
  ogDescription: string;
  ogImage: string;
  ogImageWidth: string;
  ogImageHeight: string;
  ogImageType: string;
  twitterCard: string;
  twitterTitle: string;
  twitterDescription: string;
  twitterImage: string;
  pageTitle: string;
  /** Unique page description for <meta name="description"> */
  metaDescription: string;
  /** Canonical URL for the page */
  canonicalUrl: string;
  /** JSON-LD structured data objects (will be serialized to script tags) */
  jsonLd?: Record<string, unknown>[];
  /** Plain-text content for <noscript> block so crawlers see real content */
  noscriptContent?: string;
}

function defaults(overrides: Partial<MetaTags> = {}): MetaTags {
  return {
    ogType: 'website',
    ogUrl: BASE_URL,
    ogTitle: DEFAULT_TITLE,
    ogDescription: DEFAULT_DESCRIPTION,
    ogImage: DEFAULT_OG_IMAGE,
    ogImageWidth: '1200',
    ogImageHeight: '630',
    ogImageType: 'image/png',
    twitterCard: 'summary_large_image',
    twitterTitle: DEFAULT_TITLE,
    twitterDescription: DEFAULT_DESCRIPTION,
    twitterImage: DEFAULT_OG_IMAGE,
    pageTitle: DEFAULT_TITLE,
    metaDescription: DEFAULT_DESCRIPTION,
    canonicalUrl: BASE_URL,
    ...overrides,
  };
}

/**
 * Truncate a string to a maximum length, appending "…" if truncated.
 */
function truncate(str: string, max: number): string {
  if (str.length <= max) return str;
  return str.slice(0, max - 1) + '…';
}

/**
 * Strip HTML tags from a string.
 */
function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, '').trim();
}

/**
 * Determine the image MIME type from a URL.
 */
function guessImageType(url: string): string {
  if (url.endsWith('.webp')) return 'image/webp';
  if (url.endsWith('.jpg') || url.endsWith('.jpeg')) return 'image/jpeg';
  if (url.endsWith('.gif')) return 'image/gif';
  return 'image/png';
}

/**
 * Resolve a possibly-relative image URL to an absolute URL.
 */
function resolveImageUrl(url: string): string {
  if (!url) return DEFAULT_OG_IMAGE;
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  if (url.startsWith('/')) return `${BASE_URL}${url}`;
  return `${BASE_URL}/${url}`;
}

/**
 * Build a BreadcrumbList JSON-LD schema.
 */
function buildBreadcrumbs(crumbs: { label: string; path: string }[]): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((crumb, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: crumb.label,
      item: `${BASE_URL}${crumb.path}`,
    })),
  };
}

/**
 * Build meta tags for a given URL path.
 */
export async function getMetaTagsForUrl(urlPath: string): Promise<MetaTags> {
  // Normalise: strip query string and hash
  const cleanPath = urlPath.split('?')[0].split('#')[0];

  // ── Blog post: /blog/:slug ──
  const blogMatch = cleanPath.match(/^\/blog\/([^/]+)$/);
  if (blogMatch) {
    const slug = blogMatch[1];
    const post = getPostBySlug(slug);
    if (post) {
      // Use the auto-generated OG image if available, otherwise fall back to featuredImage
      let imageUrl = post.featuredImage;
      try {
        const ogImageUrl = await getBlogOgImageUrl(slug);
        if (ogImageUrl) imageUrl = ogImageUrl;
      } catch {
        // Fall back to featuredImage on any error
      }
      const image = resolveImageUrl(imageUrl);
      // Title format: "[Full Blog Post Title] | AtariNights"
      const title = `${post.title} | AtariNights`;
      const description = truncate(stripHtml(post.excerpt), 160);
      const readingTime = getReadingTime(post.body);
      const bodyText = stripHtml(post.body);
      const canonicalUrl = `${BASE_URL}/blog/${post.slug}`;

      // Article JSON-LD (per SEO audit Task 3C)
      const articleSchema: Record<string, unknown> = {
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: post.title,
        description: description,
        image: image,
        datePublished: post.date,
        dateModified: post.date,
        author: {
          '@type': 'Organization',
          name: 'AtariNights',
          url: BASE_URL,
        },
        publisher: {
          '@type': 'Organization',
          name: 'AtariNights',
          url: BASE_URL,
          logo: {
            '@type': 'ImageObject',
            url: `${BASE_URL}/manus-storage/og-image-twitter_d328108f.png`,
          },
        },
        mainEntityOfPage: {
          '@type': 'WebPage',
          '@id': canonicalUrl,
        },
        url: canonicalUrl,
        timeRequired: `PT${readingTime}M`,
        keywords: post.tags.join(', '),
      };

      // BreadcrumbList: Home > Blog > Post Title
      const breadcrumbs = buildBreadcrumbs([
        { label: 'Home', path: '/' },
        { label: 'Blog', path: '/blog' },
        { label: post.title, path: `/blog/${post.slug}` },
      ]);

      const noscriptContent = `<h1>${escapeHtml(post.title)}</h1>` +
        `<p>By ${escapeHtml(post.author)} · ${post.date} · ${readingTime} min read</p>` +
        `<p>${escapeHtml(description)}</p>` +
        `<article>${escapeHtml(truncate(bodyText, 2000))}</article>` +
        `<p>Tags: ${post.tags.map(t => escapeHtml(t)).join(', ')}</p>` +
        `<p><a href="${BASE_URL}/blog">Back to Blog</a> · <a href="${BASE_URL}">AtariNights Home</a></p>`;

      return defaults({
        ogType: 'article',
        ogUrl: canonicalUrl,
        ogTitle: post.title,
        ogDescription: description,
        ogImage: image,
        ogImageType: guessImageType(image),
        twitterTitle: post.title,
        twitterDescription: description,
        twitterImage: image,
        pageTitle: title,
        metaDescription: description,
        canonicalUrl,
        jsonLd: [articleSchema, breadcrumbs],
        noscriptContent,
      });
    }
  }

  // ── Venue detail: /venue/:slug ──
  const venueMatch = cleanPath.match(/^\/venue\/([^/]+)$/);
  if (venueMatch) {
    const slug = venueMatch[1];
    try {
      const venue = await getVenueBySlug(slug);
      if (venue) {
        // Title format: "[Venue Name] — Retro Arcade in [City], [State] | AtariNights"
        const title = `${venue.name} — Retro Arcade in ${venue.city}, ${venue.state} | AtariNights`;
        const highlightsText = venue.highlights ? stripHtml(venue.highlights) : '';
        // Dynamic description per audit Task 2
        const featuresList: string[] = [];
        if (venue.freePlay) featuresList.push('free play');
        if (venue.pinballFocus) featuresList.push('pinball');
        if (venue.foodOnsite) featuresList.push('food onsite');
        if (venue.agePolicy === '21+') featuresList.push('21+');
        const featuresStr = featuresList.length > 0 ? ` Features: ${featuresList.join(', ')}.` : '';
        const description = truncate(
          highlightsText ||
          `${venue.name} is a retro arcade in ${venue.city}, ${venue.state}.${featuresStr} Find hours, location, and games at AtariNights.`,
          160
        );
        const image = DEFAULT_OG_IMAGE;
        const canonicalUrl = `${BASE_URL}/venue/${venue.slug}`;

        // Determine @type based on venue characteristics (per audit Task 3B)
        let schemaType: string = 'EntertainmentBusiness';
        const venueTypeLower = (venue.venueType || '').toLowerCase();
        if (venue.agePolicy === '21+' || venueTypeLower.includes('bar') || venueTypeLower.includes('barcade')) {
          schemaType = 'BarOrPub';
        } else if (venueTypeLower.includes('family') || venue.agePolicy === 'All Ages') {
          schemaType = 'AmusementCenter';
        }

        const addressParts = venue.address.split(',').map((s: string) => s.trim());
        const streetAddress = addressParts[0] || venue.address;

        const venueSchema: Record<string, unknown> = {
          '@context': 'https://schema.org',
          '@type': schemaType,
          name: venue.name,
          url: canonicalUrl,
          description: highlightsText || `${venue.name} is a retro arcade in ${venue.city}, ${venue.state}.`,
          image: image,
          address: {
            '@type': 'PostalAddress',
            streetAddress,
            addressLocality: venue.city,
            addressRegion: venue.state || 'CA',
            addressCountry: 'US',
          },
          geo: {
            '@type': 'GeoCoordinates',
            latitude: parseFloat(venue.lat),
            longitude: parseFloat(venue.lng),
          },
          priceRange: '$$',
        };
        if (venue.phone) venueSchema.telephone = venue.phone;
        if (venue.website) {
          venueSchema.sameAs = [venue.website.startsWith('http') ? venue.website : `https://${venue.website}`];
        }
        if (venue.pinballFocus) {
          venueSchema.amenityFeature = [{ '@type': 'LocationFeatureSpecification', name: 'Pinball Machines', value: true }];
        }

        // BreadcrumbList: Home > Browse > Venue Name
        const breadcrumbs = buildBreadcrumbs([
          { label: 'Home', path: '/' },
          { label: 'Browse', path: '/browse' },
          { label: venue.name, path: `/venue/${venue.slug}` },
        ]);

        // Build noscript content
        const games = venue.games as string[] | null;
        const gamesList = games && games.length > 0 ? `<p>Notable games: ${games.slice(0, 10).map(g => escapeHtml(g)).join(', ')}</p>` : '';
        const noscriptContent = `<h1>${escapeHtml(venue.name)}</h1>` +
          `<h2>Retro Arcade in ${escapeHtml(venue.city)}, ${escapeHtml(venue.state)}</h2>` +
          `<p>${escapeHtml(venue.address)}</p>` +
          (venue.phone ? `<p>Phone: ${escapeHtml(venue.phone)}</p>` : '') +
          (venue.website ? `<p>Website: <a href="${escapeAttr(venue.website.startsWith('http') ? venue.website : 'https://' + venue.website)}">${escapeHtml(venue.website)}</a></p>` : '') +
          (venue.hours ? `<p>Hours: ${escapeHtml(venue.hours)}</p>` : '') +
          (highlightsText ? `<p>${escapeHtml(highlightsText)}</p>` : '') +
          gamesList +
          `<p>Age Policy: ${escapeHtml(venue.agePolicy)}</p>` +
          (venue.freePlay ? '<p>Free Play Available</p>' : '') +
          (venue.pinballFocus ? '<p>Pinball Focus</p>' : '') +
          (venue.foodOnsite ? '<p>Food Onsite</p>' : '') +
          `<p><a href="${BASE_URL}/browse">Browse All Venues</a> · <a href="${BASE_URL}">AtariNights Home</a></p>`;

        return defaults({
          ogType: 'place',
          ogUrl: canonicalUrl,
          ogTitle: venue.name,
          ogDescription: description,
          ogImage: image,
          ogImageType: guessImageType(image),
          twitterTitle: venue.name,
          twitterDescription: description,
          twitterImage: image,
          pageTitle: title,
          metaDescription: description,
          canonicalUrl,
          jsonLd: [venueSchema, breadcrumbs],
          noscriptContent,
        });
      }
    } catch (err) {
      console.error('[MetaTags] Error fetching venue:', err);
    }
  }

  // ── Events listing: /events ──
  if (cleanPath === '/events') {
    const eventsImage = EVENTS_OG_IMAGE;
    const eventsTitle = 'Retro Arcade Events & Tournaments Near You | AtariNights';
    const eventsDesc = 'Find retro arcade tournaments, pinball competitions, and classic gaming events near you. AtariNights tracks events at 43+ venues across the USA.';
    const canonicalUrl = `${BASE_URL}/events`;
    const breadcrumbs = buildBreadcrumbs([
      { label: 'Home', path: '/' },
      { label: 'Events', path: '/events' },
    ]);
    const noscriptContent = `<h1>Retro Arcade Events &amp; Tournaments Near You</h1>` +
      `<p>${escapeHtml(eventsDesc)}</p>` +
      `<p>Browse upcoming tournaments, free play nights, and special events at retro arcades and barcades.</p>` +
      `<p><a href="${BASE_URL}">AtariNights Home</a> · <a href="${BASE_URL}/browse">Browse Venues</a></p>`;
    return defaults({
      ogUrl: canonicalUrl,
      ogTitle: eventsTitle,
      ogDescription: eventsDesc,
      ogImage: eventsImage,
      ogImageType: guessImageType(eventsImage),
      twitterTitle: eventsTitle,
      twitterDescription: eventsDesc,
      twitterImage: eventsImage,
      pageTitle: eventsTitle,
      metaDescription: eventsDesc,
      canonicalUrl,
      jsonLd: [breadcrumbs],
      noscriptContent,
    });
  }

  // ── Blog listing: /blog ──
  if (cleanPath === '/blog') {
    const blogTitle = 'Retro Arcade Guides, Reviews & News | AtariNights Blog';
    const blogDesc = 'Retro arcade guides, barcade reviews, and city-by-city breakdowns across the USA. AtariNights covers the best places to play classic arcade games near you.';
    const canonicalUrl = `${BASE_URL}/blog`;
    const breadcrumbs = buildBreadcrumbs([
      { label: 'Home', path: '/' },
      { label: 'Blog', path: '/blog' },
    ]);
    const allPosts = getAllPosts();
    const postLinks = allPosts.map(p =>
      `<li><a href="${BASE_URL}/blog/${p.slug}">${escapeHtml(p.title)}</a> — ${escapeHtml(truncate(stripHtml(p.excerpt), 100))} (${p.date})</li>`
    ).join('');
    const noscriptContent = `<h1>Retro Arcade Guides, Reviews &amp; News</h1>` +
      `<p>${escapeHtml(blogDesc)}</p>` +
      `<ul>${postLinks}</ul>` +
      `<p><a href="${BASE_URL}">AtariNights Home</a></p>`;
    return defaults({
      ogUrl: canonicalUrl,
      ogTitle: blogTitle,
      ogDescription: blogDesc,
      twitterTitle: blogTitle,
      twitterDescription: blogDesc,
      pageTitle: blogTitle,
      metaDescription: blogDesc,
      canonicalUrl,
      jsonLd: [breadcrumbs],
      noscriptContent,
    });
  }

  // ── Browse/directory: /browse ──
  if (cleanPath === '/browse') {
    const browseTitle = 'Best Retro Arcades & Barcades | AtariNights';
    const browseDesc = 'Find the best retro arcades near you. Browse 43+ barcades, pinball bars, and free-play venues — with filters for 21+, family-friendly, and open now.';
    const canonicalUrl = `${BASE_URL}/browse`;
    const breadcrumbs = buildBreadcrumbs([
      { label: 'Home', path: '/' },
      { label: 'Browse', path: '/browse' },
    ]);
    const noscriptContent = `<h1>Retro Arcades &amp; Barcades</h1>` +
      `<h2>Browse 43+ Barcades, Pinball Bars &amp; Arcade Venues</h2>` +
      `<p>${escapeHtml(browseDesc)}</p>` +
      `<p><a href="${BASE_URL}">AtariNights Home</a></p>`;
    return defaults({
      ogUrl: canonicalUrl,
      ogTitle: browseTitle,
      ogDescription: browseDesc,
      twitterTitle: browseTitle,
      twitterDescription: browseDesc,
      pageTitle: browseTitle,
      metaDescription: browseDesc,
      canonicalUrl,
      jsonLd: [breadcrumbs],
      noscriptContent,
    });
  }

  // ── About: /about ──
  if (cleanPath === '/about') {
    const aboutTitle = "About AtariNights — America's Retro Arcade Directory";
    const aboutDesc = "AtariNights is America's retro arcade directory — built by collectors, for players. We track barcades, free-play venues, and pinball bars across all 50 states.";
    const canonicalUrl = `${BASE_URL}/about`;
    const breadcrumbs = buildBreadcrumbs([
      { label: 'Home', path: '/' },
      { label: 'About', path: '/about' },
    ]);
    const noscriptContent = `<h1>About AtariNights</h1>` +
      `<h2>America&apos;s Retro Arcade Directory</h2>` +
      `<p>${escapeHtml(aboutDesc)}</p>` +
      `<p><a href="${BASE_URL}">AtariNights Home</a></p>`;
    return defaults({
      ogUrl: canonicalUrl,
      ogTitle: aboutTitle,
      ogDescription: aboutDesc,
      twitterTitle: aboutTitle,
      twitterDescription: aboutDesc,
      pageTitle: aboutTitle,
      metaDescription: aboutDesc,
      canonicalUrl,
      jsonLd: [breadcrumbs],
      noscriptContent,
    });
  }

  // ── Submit venue: /submit ──
  if (cleanPath === '/submit') {
    const submitTitle = 'Add Your Retro Arcade or Barcade | AtariNights';
    const submitDesc = "Own or manage a retro arcade, barcade, or pinball bar? Add your venue to AtariNights — the USA's retro arcade directory. Free submission for all venues.";
    const canonicalUrl = `${BASE_URL}/submit`;
    const breadcrumbs = buildBreadcrumbs([
      { label: 'Home', path: '/' },
      { label: 'Submit', path: '/submit' },
    ]);
    return defaults({
      ogUrl: canonicalUrl,
      ogTitle: submitTitle,
      ogDescription: submitDesc,
      twitterTitle: submitTitle,
      twitterDescription: submitDesc,
      pageTitle: submitTitle,
      metaDescription: submitDesc,
      canonicalUrl,
      jsonLd: [breadcrumbs],
    });
  }

  // ── Submit event: /submit-event ──
  if (cleanPath === '/submit-event') {
    const submitEventTitle = 'Submit an Arcade Event | AtariNights';
    const submitEventDesc = 'Have an upcoming arcade tournament, free play night, or special event? Submit it to the AtariNights events calendar.';
    const canonicalUrl = `${BASE_URL}/submit-event`;
    const breadcrumbs = buildBreadcrumbs([
      { label: 'Home', path: '/' },
      { label: 'Events', path: '/events' },
      { label: 'Submit Event', path: '/submit-event' },
    ]);
    return defaults({
      ogUrl: canonicalUrl,
      ogTitle: submitEventTitle,
      ogDescription: submitEventDesc,
      twitterTitle: submitEventTitle,
      twitterDescription: submitEventDesc,
      pageTitle: submitEventTitle,
      metaDescription: submitEventDesc,
      canonicalUrl,
      jsonLd: [breadcrumbs],
    });
  }

  // ── Homepage: / ──
  if (cleanPath === '/' || cleanPath === '') {
    const allPosts = getAllPosts();
    const recentPosts = allPosts.slice(0, 3);
    const postLinks = recentPosts.map(p =>
      `<li><a href="${BASE_URL}/blog/${p.slug}">${escapeHtml(p.title)}</a></li>`
    ).join('');
    const noscriptContent = `<h1>AtariNights — Retro Arcade &amp; Barcade Directory</h1>` +
      `<p>The USA's Retro Arcade Directory — Barcades, Pinball Bars &amp; Free-Play Venues Across California and Beyond.</p>` +
      `<nav>` +
      `<ul>` +
      `<li><a href="${BASE_URL}/browse">Browse All Venues</a></li>` +
      `<li><a href="${BASE_URL}/events">Events &amp; Tournaments</a></li>` +
      `<li><a href="${BASE_URL}/blog">Blog</a></li>` +
      `<li><a href="${BASE_URL}/submit">Submit a Venue</a></li>` +
      `<li><a href="${BASE_URL}/about">About</a></li>` +
      `</ul>` +
      `</nav>` +
      `<h2>Latest from the Blog</h2><ul>${postLinks}</ul>` +
      `<p><a href="${BASE_URL}/blog">View all blog posts</a></p>`;

    // WebSite schema with SearchAction (per audit Task 3A)
    const websiteSchema: Record<string, unknown> = {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: 'AtariNights',
      url: 'https://www.atarinights.com',
      description: "America's retro arcade and barcade directory. Find retro arcades, pinball bars, and free-play venues near you.",
      potentialAction: {
        '@type': 'SearchAction',
        target: {
          '@type': 'EntryPoint',
          urlTemplate: 'https://www.atarinights.com/browse?q={search_term_string}',
        },
        'query-input': 'required name=search_term_string',
      },
    };

    return defaults({
      canonicalUrl: BASE_URL,
      jsonLd: [websiteSchema],
      noscriptContent,
    });
  }

  // ── All other pages: site-wide defaults ──
  return defaults({ canonicalUrl: `${BASE_URL}${cleanPath}` });
}

/**
 * Replace the static OG/Twitter meta tags in the HTML template with
 * dynamic values for the given URL. Also injects:
 * - Unique <title> and <meta name="description">
 * - Canonical <link rel="canonical">
 * - JSON-LD structured data in <head> (multiple schemas per page)
 * - <noscript> block with meaningful text content in <body>
 */
export async function injectMetaTags(html: string, urlPath: string): Promise<string> {
  const meta = await getMetaTagsForUrl(urlPath);

  // Replace <title> tag
  html = html.replace(
    /<title>[^<]*<\/title>/,
    `<title>${escapeHtml(meta.pageTitle)}</title>`
  );

  // Replace <meta name="description">
  html = html.replace(
    /<meta name="description" content="[^"]*"\s*\/?>/,
    `<meta name="description" content="${escapeAttr(meta.metaDescription)}" />`
  );

  // Inject or replace canonical link
  if (html.includes('<link rel="canonical"')) {
    html = html.replace(
      /<link rel="canonical" href="[^"]*"\s*\/?>/,
      `<link rel="canonical" href="${escapeAttr(meta.canonicalUrl)}" />`
    );
  } else {
    // Add canonical before </head>
    html = html.replace('</head>', `<link rel="canonical" href="${escapeAttr(meta.canonicalUrl)}" />\n</head>`);
  }

  // Replace OG meta tags
  html = html.replace(
    /<meta property="og:type" content="[^"]*"\s*\/?>/,
    `<meta property="og:type" content="${escapeAttr(meta.ogType)}" />`
  );
  html = html.replace(
    /<meta property="og:url" content="[^"]*"\s*\/?>/,
    `<meta property="og:url" content="${escapeAttr(meta.ogUrl)}" />`
  );
  html = html.replace(
    /<meta property="og:title" content="[^"]*"\s*\/?>/,
    `<meta property="og:title" content="${escapeAttr(meta.ogTitle)}" />`
  );
  html = html.replace(
    /<meta property="og:description" content="[^"]*"\s*\/?>/,
    `<meta property="og:description" content="${escapeAttr(meta.ogDescription)}" />`
  );
  html = html.replace(
    /<meta property="og:image" content="[^"]*"\s*\/?>/,
    `<meta property="og:image" content="${escapeAttr(meta.ogImage)}" />`
  );
  html = html.replace(
    /<meta property="og:image:width" content="[^"]*"\s*\/?>/,
    `<meta property="og:image:width" content="${escapeAttr(meta.ogImageWidth)}" />`
  );
  html = html.replace(
    /<meta property="og:image:height" content="[^"]*"\s*\/?>/,
    `<meta property="og:image:height" content="${escapeAttr(meta.ogImageHeight)}" />`
  );
  html = html.replace(
    /<meta property="og:image:type" content="[^"]*"\s*\/?>/,
    `<meta property="og:image:type" content="${escapeAttr(meta.ogImageType)}" />`
  );

  // Add og:site_name if not present
  if (!html.includes('og:site_name')) {
    html = html.replace(
      /<meta property="og:type"/,
      `<meta property="og:site_name" content="AtariNights" />\n    <meta property="og:type"`
    );
  }

  // Replace Twitter meta tags
  html = html.replace(
    /<meta name="twitter:card" content="[^"]*"\s*\/?>/,
    `<meta name="twitter:card" content="${escapeAttr(meta.twitterCard)}" />`
  );
  html = html.replace(
    /<meta name="twitter:title" content="[^"]*"\s*\/?>/,
    `<meta name="twitter:title" content="${escapeAttr(meta.twitterTitle)}" />`
  );
  html = html.replace(
    /<meta name="twitter:description" content="[^"]*"\s*\/?>/,
    `<meta name="twitter:description" content="${escapeAttr(meta.twitterDescription)}" />`
  );
  html = html.replace(
    /<meta name="twitter:image" content="[^"]*"\s*\/?>/,
    `<meta name="twitter:image" content="${escapeAttr(meta.twitterImage)}" />`
  );

  // Inject JSON-LD structured data before </head> (multiple schemas)
  if (meta.jsonLd && meta.jsonLd.length > 0) {
    const jsonLdScripts = meta.jsonLd
      .map(schema => `<script type="application/ld+json">${JSON.stringify(schema)}</script>`)
      .join('\n');
    html = html.replace('</head>', `${jsonLdScripts}\n</head>`);
  }

  // Inject content inside <div id="root"> so crawlers see meaningful content
  if (meta.noscriptContent) {
    html = html.replace(
      '<div id="root"></div>',
      `<div id="root">${meta.noscriptContent}</div>`
    );
  }

  return html;
}

/**
 * Escape HTML entities in text content.
 */
function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

/**
 * Escape for use inside HTML attribute values.
 */
function escapeAttr(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}
