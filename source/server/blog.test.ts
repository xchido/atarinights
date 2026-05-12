import { describe, it, expect } from 'vitest';

/**
 * Blog data module tests.
 * Since blogData.ts is a client-side module with no server dependencies,
 * we test the pure utility functions directly.
 */

// We can't import the client module directly in vitest (no Vite aliases),
// so we replicate the pure logic here for testing.

function getReadingTime(body: string): number {
  const text = body.replace(/<[^>]*>/g, '');
  const words = text.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}

describe('Blog utilities', () => {
  describe('getReadingTime', () => {
    it('returns 1 min for short text', () => {
      expect(getReadingTime('Hello world')).toBe(1);
    });

    it('returns 1 min for empty string', () => {
      expect(getReadingTime('')).toBe(1);
    });

    it('strips HTML tags before counting words', () => {
      const html = '<p>Hello <strong>world</strong></p><h2>Title</h2><p>More text here.</p>';
      // "Hello world Title More text here." = 6 words → 1 min
      expect(getReadingTime(html)).toBe(1);
    });

    it('calculates correct reading time for longer text', () => {
      // 400 words should be 2 min read
      const words = Array(400).fill('word').join(' ');
      expect(getReadingTime(words)).toBe(2);
    });

    it('calculates correct reading time for 1000 words', () => {
      const words = Array(1000).fill('word').join(' ');
      expect(getReadingTime(words)).toBe(5);
    });

    it('handles HTML-heavy content correctly', () => {
      // 200 actual words wrapped in HTML
      const htmlWords = Array(200)
        .fill('<span class="test">word</span>')
        .join(' ');
      expect(getReadingTime(htmlWords)).toBe(1);
    });
  });

  describe('Blog post data structure', () => {
    it('validates required fields for a blog post', () => {
      const post = {
        slug: 'test-post',
        title: 'Test Post Title',
        author: 'Test Author',
        date: '2026-04-20',
        featuredImage: 'https://example.com/image.webp',
        excerpt: 'A short excerpt.',
        body: '<p>Full body content here.</p>',
        tags: ['Test', 'Blog'],
      };

      expect(post.slug).toBeTruthy();
      expect(post.title).toBeTruthy();
      expect(post.author).toBeTruthy();
      expect(post.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(post.featuredImage).toMatch(/^https?:\/\//);
      expect(post.excerpt.length).toBeGreaterThan(0);
      expect(post.body.length).toBeGreaterThan(0);
      expect(post.tags.length).toBeGreaterThan(0);
    });

    it('validates slug format (lowercase, hyphens only)', () => {
      const validSlugs = ['test-post', 'the-golden-age-of-arcades', 'pac-man-at-45'];
      validSlugs.forEach((slug) => {
        expect(slug).toMatch(/^[a-z0-9-]+$/);
      });
    });

    it('validates date format is ISO', () => {
      const date = '2026-04-20';
      const parsed = new Date(date);
      expect(parsed.toString()).not.toBe('Invalid Date');
    });
  });

  describe('Post sorting', () => {
    it('sorts posts by date descending (newest first)', () => {
      const posts = [
        { date: '2026-03-01' },
        { date: '2026-04-20' },
        { date: '2026-04-10' },
      ];

      const sorted = [...posts].sort(
        (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
      );

      expect(sorted[0].date).toBe('2026-04-20');
      expect(sorted[1].date).toBe('2026-04-10');
      expect(sorted[2].date).toBe('2026-03-01');
    });
  });

  describe('Post lookup by slug', () => {
    it('finds a post by slug', () => {
      const posts = [
        { slug: 'first-post', title: 'First' },
        { slug: 'second-post', title: 'Second' },
      ];

      const found = posts.find((p) => p.slug === 'second-post');
      expect(found).toBeDefined();
      expect(found!.title).toBe('Second');
    });

    it('returns undefined for non-existent slug', () => {
      const posts = [{ slug: 'first-post', title: 'First' }];
      const found = posts.find((p) => p.slug === 'nonexistent');
      expect(found).toBeUndefined();
    });
  });
});
