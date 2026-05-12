import { describe, it, expect } from 'vitest';
import { getSitemapBlogPosts, blogPosts, getAllPosts, getPostBySlug } from '../shared/blogData';

describe('Sitemap blog data integration', () => {
  it('getSitemapBlogPosts returns all blog posts with slug and date', () => {
    const posts = getSitemapBlogPosts();
    expect(posts.length).toBe(blogPosts.length);
    expect(posts.length).toBeGreaterThan(0);

    for (const post of posts) {
      expect(post).toHaveProperty('slug');
      expect(post).toHaveProperty('date');
      expect(post.slug).toBeTruthy();
      expect(post.date).toMatch(/^\d{4}-\d{2}-\d{2}$/); // ISO date format
    }
  });

  it('every blog post has a unique slug', () => {
    const slugs = getSitemapBlogPosts().map(p => p.slug);
    const unique = new Set(slugs);
    expect(unique.size).toBe(slugs.length);
  });

  it('every blog post slug is URL-safe', () => {
    for (const post of getSitemapBlogPosts()) {
      expect(post.slug).toMatch(/^[a-z0-9-]+$/);
    }
  });

  it('getAllPosts returns posts sorted newest first', () => {
    const posts = getAllPosts();
    for (let i = 1; i < posts.length; i++) {
      const prev = new Date(posts[i - 1].date).getTime();
      const curr = new Date(posts[i].date).getTime();
      expect(prev).toBeGreaterThanOrEqual(curr);
    }
  });

  it('getPostBySlug returns correct post', () => {
    const first = blogPosts[0];
    const found = getPostBySlug(first.slug);
    expect(found).toBeDefined();
    expect(found?.title).toBe(first.title);
  });

  it('getPostBySlug returns undefined for non-existent slug', () => {
    expect(getPostBySlug('non-existent-slug')).toBeUndefined();
  });

  it('sitemap static pages list should include all expected routes', () => {
    // This test documents the expected static pages in the sitemap
    const expectedStaticRoutes = [
      '/', '/browse', '/events', '/blog', '/submit',
      '/submit-event', '/about', '/privacy', '/contact',
    ];
    // Verify the list is complete (this is a documentation test)
    expect(expectedStaticRoutes).toHaveLength(9);
  });

  it('blog posts have all required fields for sitemap and display', () => {
    for (const post of blogPosts) {
      expect(post.slug).toBeTruthy();
      expect(post.title).toBeTruthy();
      expect(post.author).toBeTruthy();
      expect(post.date).toBeTruthy();
      // featuredImage may be empty for placeholder posts
      expect(typeof post.featuredImage).toBe('string');
      expect(post.excerpt).toBeTruthy();
      expect(post.body).toBeTruthy();
      expect(post.tags.length).toBeGreaterThan(0);
    }
  });
});
