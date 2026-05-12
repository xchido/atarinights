import { describe, it, expect, vi, beforeEach } from 'vitest';

// Mock the database module before importing metaTags
vi.mock('../server/db', () => ({
  getVenueBySlug: vi.fn(),
}));

// Mock the OG image module to prevent actual image generation in meta tag tests
vi.mock('../server/ogImage', () => ({
  getBlogOgImageUrl: vi.fn().mockResolvedValue(''),
}));

import { getMetaTagsForUrl, injectMetaTags } from './_core/metaTags';
import { getVenueBySlug } from './db';

const mockedGetVenueBySlug = vi.mocked(getVenueBySlug);

// Sample HTML template matching the real index.html structure
const sampleHtml = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <title>AtariNights — California's Retro Arcade Directory</title>
    <meta name="description" content="The definitive directory of retro arcades, barcades, and pinball venues across California. Where every night is game night." />
    <meta property="og:type" content="website" />
    <meta property="og:url" content="https://atarinights.com" />
    <meta property="og:title" content="AtariNights — Retro Arcade Directory" />
    <meta property="og:description" content="Find retro arcades, barcades, and pinball venues near you. Where every night is game night." />
    <meta property="og:image" content="https://atarinights.com/manus-storage/og-image-twitter_d328108f.png" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:type" content="image/png" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="AtariNights — Retro Arcade Directory" />
    <meta name="twitter:description" content="Find retro arcades, barcades, and pinball venues near you. Where every night is game night." />
    <meta name="twitter:image" content="https://atarinights.com/manus-storage/og-image-twitter_d328108f.png" />
  </head>
  <body><div id="root"></div></body>
</html>`;

const mockVenue = (overrides: Record<string, unknown> = {}) => ({
  id: 1,
  slug: 'eightytwo',
  name: 'EightyTwo',
  region: 'Los Angeles',
  city: 'Los Angeles',
  state: 'CA',
  address: '707 E 4th Pl, Los Angeles, CA 90013',
  lat: '34.040000',
  lng: '-118.240000',
  phone: '(213) 626-8200',
  website: 'https://eightytwo.la',
  agePolicy: '21+',
  venueType: 'Barcade',
  hours: 'Mon-Sun 6pm-2am',
  foodOnsite: 0,
  pinballFocus: 1,
  freePlay: 0,
  freePlayNotes: null,
  highlights: '55+ rotating vintage pinball & arcade machines',
  games: ['Pac-Man', 'Galaga'],
  active: 1,
  featured: 1,
  createdAt: new Date(),
  updatedAt: new Date(),
  ...overrides,
} as any);

beforeEach(() => {
  vi.clearAllMocks();
});

describe('getMetaTagsForUrl', () => {
  it('returns default meta tags for the homepage', async () => {
    const meta = await getMetaTagsForUrl('/');
    expect(meta.ogTitle).toBe('AtariNights — Retro Arcade & Barcade Directory | USA');
    expect(meta.ogType).toBe('website');
    expect(meta.ogImage).toContain('og-image-twitter');
    expect(meta.canonicalUrl).toBe('https://atarinights.com');
  });

  it('returns default meta tags for unknown routes', async () => {
    const meta = await getMetaTagsForUrl('/some/random/page');
    expect(meta.ogTitle).toBe('AtariNights — Retro Arcade & Barcade Directory | USA');
    expect(meta.canonicalUrl).toBe('https://atarinights.com/some/random/page');
  });

  it('returns blog-specific meta tags for /blog/:slug', async () => {
    const meta = await getMetaTagsForUrl('/blog/best-retro-arcades-los-angeles');
    expect(meta.ogType).toBe('article');
    expect(meta.ogTitle).toContain('Los Angeles');
    expect(meta.ogUrl).toBe('https://atarinights.com/blog/best-retro-arcades-los-angeles');
    expect(meta.ogDescription).toBeTruthy();
    expect(meta.ogDescription.length).toBeGreaterThan(10);
    expect(meta.twitterTitle).toContain('Los Angeles');
    expect(meta.pageTitle).toContain('AtariNights');
    expect(meta.canonicalUrl).toBe('https://atarinights.com/blog/best-retro-arcades-los-angeles');
  });

  it('returns blog-specific image for blog posts with featured images', async () => {
    const meta = await getMetaTagsForUrl('/blog/best-retro-arcades-los-angeles');
    // The featured image should NOT be the default OG image
    expect(meta.ogImage).not.toContain('og-image-twitter');
    expect(meta.twitterImage).not.toContain('og-image-twitter');
    expect(meta.ogImageType).toBe('image/webp');
  });

  it('falls back to defaults for non-existent blog slugs', async () => {
    const meta = await getMetaTagsForUrl('/blog/this-post-does-not-exist');
    expect(meta.ogTitle).toBe('AtariNights — Retro Arcade & Barcade Directory | USA');
    expect(meta.ogType).toBe('website');
  });

  it('returns venue-specific meta tags for /venue/:slug', async () => {
    mockedGetVenueBySlug.mockResolvedValueOnce(mockVenue());

    const meta = await getMetaTagsForUrl('/venue/eightytwo');
    expect(meta.ogType).toBe('place');
    expect(meta.ogTitle).toBe('EightyTwo');
    expect(meta.ogUrl).toBe('https://atarinights.com/venue/eightytwo');
    expect(meta.ogDescription).toContain('55+ rotating vintage pinball');
    expect(meta.twitterTitle).toBe('EightyTwo');
    expect(meta.pageTitle).toContain('EightyTwo');
    expect(meta.pageTitle).toContain('Retro Arcade in Los Angeles');
    expect(meta.canonicalUrl).toBe('https://atarinights.com/venue/eightytwo');
  });

  it('falls back to defaults for non-existent venue slugs', async () => {
    mockedGetVenueBySlug.mockResolvedValueOnce(null);

    const meta = await getMetaTagsForUrl('/venue/nonexistent');
    expect(meta.ogTitle).toBe('AtariNights — Retro Arcade & Barcade Directory | USA');
    expect(meta.ogType).toBe('website');
  });

  it('handles venue DB errors gracefully', async () => {
    mockedGetVenueBySlug.mockRejectedValueOnce(new Error('DB connection failed'));

    const meta = await getMetaTagsForUrl('/venue/eightytwo');
    expect(meta.ogTitle).toBe('AtariNights — Retro Arcade & Barcade Directory | USA');
  });

  it('returns events-specific meta tags for /events', async () => {
    const meta = await getMetaTagsForUrl('/events');
    expect(meta.ogTitle).toContain('Events');
    expect(meta.ogTitle).toContain('AtariNights');
    expect(meta.ogUrl).toBe('https://atarinights.com/events');
    expect(meta.ogDescription).toContain('tournament');
    expect(meta.ogImage).toContain('events-hero');
    expect(meta.ogImageType).toBe('image/webp');
    expect(meta.twitterImage).toContain('events-hero');
    expect(meta.pageTitle).toContain('Events');
    expect(meta.canonicalUrl).toBe('https://atarinights.com/events');
  });

  it('returns blog-listing-specific meta tags for /blog', async () => {
    const meta = await getMetaTagsForUrl('/blog');
    expect(meta.ogTitle).toContain('Blog');
    expect(meta.ogTitle).toContain('AtariNights');
    expect(meta.ogUrl).toBe('https://atarinights.com/blog');
    expect(meta.ogDescription).toContain('arcade');
    expect(meta.pageTitle).toContain('Blog');
    expect(meta.canonicalUrl).toBe('https://atarinights.com/blog');
  });

  it('strips query strings and hashes from URLs', async () => {
    const meta = await getMetaTagsForUrl('/blog/best-retro-arcades-los-angeles?ref=twitter#section');
    expect(meta.ogType).toBe('article');
    expect(meta.ogTitle).toContain('Los Angeles');
  });

  it('generates venue description from name/type/city when highlights are empty', async () => {
    mockedGetVenueBySlug.mockResolvedValueOnce(mockVenue({
      slug: 'test-arcade',
      name: 'Test Arcade',
      city: 'Test City',
      highlights: null,
    }));

    const meta = await getMetaTagsForUrl('/venue/test-arcade');
    expect(meta.ogDescription).toContain('Test Arcade');
    expect(meta.ogDescription).toContain('Test City');
  });

  // ── Unique meta descriptions ──

  it('returns unique metaDescription for /browse', async () => {
    const meta = await getMetaTagsForUrl('/browse');
    expect(meta.ogTitle).toContain('Retro Arcades');
    expect(meta.metaDescription).toContain('retro arcades');
    expect(meta.ogUrl).toBe('https://atarinights.com/browse');
  });

  it('returns unique metaDescription for /about', async () => {
    const meta = await getMetaTagsForUrl('/about');
    expect(meta.ogTitle).toContain('About');
    expect(meta.metaDescription).toContain('directory');
    expect(meta.ogUrl).toBe('https://atarinights.com/about');
  });

  it('returns unique metaDescription for /submit', async () => {
    const meta = await getMetaTagsForUrl('/submit');
    expect(meta.ogTitle).toContain('Add');
    expect(meta.metaDescription).toContain('venue');
  });

  it('returns unique metaDescription for /submit-event', async () => {
    const meta = await getMetaTagsForUrl('/submit-event');
    expect(meta.ogTitle).toContain('Event');
    expect(meta.metaDescription).toContain('event');
  });

  // ── JSON-LD structured data ──

  it('includes WebSite JSON-LD for homepage', async () => {
    const meta = await getMetaTagsForUrl('/');
    expect(meta.jsonLd).toBeDefined();
    expect(meta.jsonLd).toBeInstanceOf(Array);
    const websiteSchema = meta.jsonLd!.find((s: any) => s['@type'] === 'WebSite');
    expect(websiteSchema).toBeDefined();
    expect(websiteSchema!['name']).toBe('AtariNights');
    expect(websiteSchema!['potentialAction']).toBeDefined();
  });

  it('includes Article JSON-LD for blog posts', async () => {
    const meta = await getMetaTagsForUrl('/blog/best-retro-arcades-los-angeles');
    expect(meta.jsonLd).toBeDefined();
    expect(meta.jsonLd).toBeInstanceOf(Array);
    const articleSchema = meta.jsonLd!.find((s: any) => s['@type'] === 'Article');
    expect(articleSchema).toBeDefined();
    expect(articleSchema!['headline']).toContain('Los Angeles');
    expect(articleSchema!['datePublished']).toBeTruthy();
    expect(articleSchema!['author']).toBeDefined();
    expect(articleSchema!['publisher']).toBeDefined();
    expect(articleSchema!['publisher']['logo']).toBeDefined();
  });

  it('includes BreadcrumbList JSON-LD for blog posts', async () => {
    const meta = await getMetaTagsForUrl('/blog/best-retro-arcades-los-angeles');
    const breadcrumbs = meta.jsonLd!.find((s: any) => s['@type'] === 'BreadcrumbList');
    expect(breadcrumbs).toBeDefined();
    expect(breadcrumbs!['itemListElement']).toHaveLength(3);
  });

  it('includes BarOrPub schema for 21+ barcade venues', async () => {
    mockedGetVenueBySlug.mockResolvedValueOnce(mockVenue());

    const meta = await getMetaTagsForUrl('/venue/eightytwo');
    expect(meta.jsonLd).toBeDefined();
    const venueSchema = meta.jsonLd!.find((s: any) =>
      typeof s['@type'] === 'string' ? s['@type'] === 'BarOrPub' : (s['@type'] as string[]).includes('BarOrPub')
    );
    expect(venueSchema).toBeDefined();
    expect(venueSchema!['name']).toBe('EightyTwo');
    expect(venueSchema!['address']).toBeDefined();
    expect(venueSchema!['geo']).toBeDefined();
    expect(venueSchema!['telephone']).toBe('(213) 626-8200');
  });

  it('uses AmusementCenter schema for All Ages venues', async () => {
    mockedGetVenueBySlug.mockResolvedValueOnce(mockVenue({
      slug: 'family-arcade',
      name: 'Family Arcade',
      agePolicy: 'All Ages',
      venueType: 'Arcade',
    }));

    const meta = await getMetaTagsForUrl('/venue/family-arcade');
    const venueSchema = meta.jsonLd!.find((s: any) => s['name'] === 'Family Arcade');
    expect(venueSchema).toBeDefined();
    expect(venueSchema!['@type']).toBe('AmusementCenter');
  });

  it('includes BreadcrumbList for venue pages', async () => {
    mockedGetVenueBySlug.mockResolvedValueOnce(mockVenue());

    const meta = await getMetaTagsForUrl('/venue/eightytwo');
    const breadcrumbs = meta.jsonLd!.find((s: any) => s['@type'] === 'BreadcrumbList');
    expect(breadcrumbs).toBeDefined();
    expect(breadcrumbs!['itemListElement']).toHaveLength(3);
  });

  it('includes BreadcrumbList for events page', async () => {
    const meta = await getMetaTagsForUrl('/events');
    expect(meta.jsonLd).toBeDefined();
    const breadcrumbs = meta.jsonLd!.find((s: any) => s['@type'] === 'BreadcrumbList');
    expect(breadcrumbs).toBeDefined();
    expect(breadcrumbs!['itemListElement']).toHaveLength(2);
  });

  // ── Noscript content ──

  it('includes noscript content for homepage with navigation links', async () => {
    const meta = await getMetaTagsForUrl('/');
    expect(meta.noscriptContent).toBeDefined();
    expect(meta.noscriptContent).toContain('<h1>');
    expect(meta.noscriptContent).toContain('Browse All Venues');
    expect(meta.noscriptContent).toContain('/blog');
  });

  it('includes noscript content for blog posts with article text', async () => {
    const meta = await getMetaTagsForUrl('/blog/best-retro-arcades-los-angeles');
    expect(meta.noscriptContent).toBeDefined();
    expect(meta.noscriptContent).toContain('<h1>');
    expect(meta.noscriptContent).toContain('Los Angeles');
    expect(meta.noscriptContent).toContain('<article>');
    expect(meta.noscriptContent).toContain('Back to Blog');
  });

  it('includes noscript content for venue pages with venue details', async () => {
    mockedGetVenueBySlug.mockResolvedValueOnce(mockVenue());

    const meta = await getMetaTagsForUrl('/venue/eightytwo');
    expect(meta.noscriptContent).toBeDefined();
    expect(meta.noscriptContent).toContain('EightyTwo');
    expect(meta.noscriptContent).toContain('Los Angeles');
    expect(meta.noscriptContent).toContain('Pac-Man');
    expect(meta.noscriptContent).toContain('Browse All Venues');
  });

  it('includes noscript content for events page', async () => {
    const meta = await getMetaTagsForUrl('/events');
    expect(meta.noscriptContent).toBeDefined();
    expect(meta.noscriptContent).toContain('Tournaments');
    expect(meta.noscriptContent).toContain('AtariNights Home');
  });

  it('includes noscript content for blog listing with post links', async () => {
    const meta = await getMetaTagsForUrl('/blog');
    expect(meta.noscriptContent).toBeDefined();
    expect(meta.noscriptContent).toContain('<ul>');
    expect(meta.noscriptContent).toContain('/blog/');
    expect(meta.noscriptContent).toContain('AtariNights Home');
  });

  it('does not include noscript for unknown routes', async () => {
    const meta = await getMetaTagsForUrl('/some/random/page');
    expect(meta.noscriptContent).toBeUndefined();
  });

  // ── All pages have unique meta descriptions ──

  it('every known page has a unique metaDescription', async () => {
    const pages = ['/', '/browse', '/events', '/blog', '/about', '/submit', '/submit-event'];
    const descriptions = new Set<string>();
    for (const page of pages) {
      const meta = await getMetaTagsForUrl(page);
      expect(meta.metaDescription.length).toBeGreaterThan(20);
      descriptions.add(meta.metaDescription);
    }
    expect(descriptions.size).toBe(pages.length);
  });
});

describe('injectMetaTags', () => {
  it('replaces static meta tags with blog-specific values', async () => {
    const result = await injectMetaTags(sampleHtml, '/blog/best-retro-arcades-los-angeles');
    expect(result).toContain('og:type" content="article"');
    expect(result).toContain('og:title" content="Best Retro Arcades in Los Angeles');
    expect(result).toContain('twitter:title" content="Best Retro Arcades in Los Angeles');
    expect(result).not.toContain('og:title" content="AtariNights — Retro Arcade Directory"');
  });

  it('replaces the <title> tag with page-specific title', async () => {
    const result = await injectMetaTags(sampleHtml, '/blog/best-retro-arcades-los-angeles');
    expect(result).toContain('<title>Best Retro Arcades in Los Angeles');
    expect(result).toContain('AtariNights</title>');
    expect(result).not.toContain("<title>AtariNights — California's Retro Arcade Directory</title>");
  });

  it('injects canonical link tag', async () => {
    const result = await injectMetaTags(sampleHtml, '/blog/best-retro-arcades-los-angeles');
    expect(result).toContain('<link rel="canonical" href="https://atarinights.com/blog/best-retro-arcades-los-angeles"');
  });

  it('injects og:site_name meta tag', async () => {
    const result = await injectMetaTags(sampleHtml, '/');
    expect(result).toContain('og:site_name" content="AtariNights"');
  });

  it('keeps default OG image for the homepage', async () => {
    const result = await injectMetaTags(sampleHtml, '/');
    expect(result).toContain('og-image-twitter');
  });

  it('replaces venue meta tags correctly', async () => {
    mockedGetVenueBySlug.mockResolvedValueOnce(mockVenue({
      slug: 'test-venue',
      name: 'Test Venue',
      city: 'Test City',
      state: 'CA',
      highlights: 'Amazing retro games and great atmosphere',
    }));

    const result = await injectMetaTags(sampleHtml, '/venue/test-venue');
    expect(result).toContain('og:type" content="place"');
    expect(result).toContain('og:title" content="Test Venue"');
    expect(result).toContain('og:description" content="Amazing retro games and great atmosphere"');
    expect(result).toContain('<title>Test Venue');
    expect(result).toContain('Retro Arcade in Test City');
  });

  it('escapes HTML entities in meta tag values', async () => {
    mockedGetVenueBySlug.mockResolvedValueOnce(mockVenue({
      slug: 'venue-with-special-chars',
      name: 'Rock & Roll Arcade',
      highlights: 'Games & drinks "all night" <open late>',
    }));

    const result = await injectMetaTags(sampleHtml, '/venue/venue-with-special-chars');
    expect(result).toContain('Rock &amp; Roll Arcade');
    expect(result).toContain('&amp; drinks &quot;all night&quot;');
    expect(result).not.toContain('<open late>');
  });

  it('replaces <meta name="description"> with page-specific content', async () => {
    const result = await injectMetaTags(sampleHtml, '/events');
    expect(result).toContain('name="description" content="Find retro arcade tournaments');
    expect(result).not.toContain('The definitive directory');
  });

  // ── JSON-LD injection ──

  it('injects JSON-LD script tag before </head> for homepage', async () => {
    const result = await injectMetaTags(sampleHtml, '/');
    expect(result).toContain('<script type="application/ld+json">');
    expect(result).toContain('"@type":"WebSite"');
    const jsonLdIndex = result.indexOf('application/ld+json');
    const headCloseIndex = result.indexOf('</head>');
    expect(jsonLdIndex).toBeLessThan(headCloseIndex);
  });

  it('injects Article JSON-LD for blog posts', async () => {
    const result = await injectMetaTags(sampleHtml, '/blog/best-retro-arcades-los-angeles');
    expect(result).toContain('"@type":"Article"');
    expect(result).toContain('"headline"');
    expect(result).toContain('"BreadcrumbList"');
  });

  it('injects venue schema JSON-LD for venue pages', async () => {
    mockedGetVenueBySlug.mockResolvedValueOnce(mockVenue());

    const result = await injectMetaTags(sampleHtml, '/venue/eightytwo');
    expect(result).toContain('"BarOrPub"');
    expect(result).toContain('"GeoCoordinates"');
    expect(result).toContain('"BreadcrumbList"');
  });

  it('injects BreadcrumbList JSON-LD for events page', async () => {
    const result = await injectMetaTags(sampleHtml, '/events');
    expect(result).toContain('"BreadcrumbList"');
    expect(result).toContain('application/ld+json');
  });

  // ── Noscript content injection ──

  it('injects noscript content inside <div id="root"> for homepage', async () => {
    const result = await injectMetaTags(sampleHtml, '/');
    expect(result).not.toContain('<div id="root"></div>');
    expect(result).toContain('<div id="root"><h1>');
    expect(result).toContain('Browse All Venues');
  });

  it('injects noscript content for blog posts', async () => {
    const result = await injectMetaTags(sampleHtml, '/blog/best-retro-arcades-los-angeles');
    expect(result).toContain('<div id="root"><h1>');
    expect(result).toContain('Los Angeles');
    expect(result).toContain('<article>');
  });

  it('injects noscript content for venue pages', async () => {
    mockedGetVenueBySlug.mockResolvedValueOnce(mockVenue());

    const result = await injectMetaTags(sampleHtml, '/venue/eightytwo');
    expect(result).toContain('<div id="root"><h1>');
    expect(result).toContain('EightyTwo');
    expect(result).toContain('Pac-Man');
  });

  it('does not inject noscript for unknown routes', async () => {
    const result = await injectMetaTags(sampleHtml, '/some/random/page');
    expect(result).toContain('<div id="root"></div>');
  });
});
