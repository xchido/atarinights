import { describe, it, expect, vi, beforeEach } from 'vitest';

// Mock the image generation module
vi.mock('./_core/imageGeneration', () => ({
  generateImage: vi.fn(),
}));

// Mock the storage module
vi.mock('./storage', () => ({
  storageGetSignedUrl: vi.fn(),
  storagePut: vi.fn(),
}));

// Mock the env
vi.mock('./_core/env', () => ({
  ENV: {
    forgeApiUrl: 'http://mock-forge.test',
    forgeApiKey: 'mock-key',
  },
}));

// Mock the database module — return null (no DB) by default
vi.mock('./db', () => ({
  getDb: vi.fn().mockResolvedValue(null),
}));

import { generateImage } from './_core/imageGeneration';
import { storageGetSignedUrl } from './storage';
import { getDb } from './db';
import { handleOgImageRequest, generateBlogOgImage, getBlogOgImageUrl, clearOgImageCache } from './ogImage';

const mockedGenerateImage = vi.mocked(generateImage);
const mockedStorageGetSignedUrl = vi.mocked(storageGetSignedUrl);
const mockedGetDb = vi.mocked(getDb);

describe('OG Image Generation', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    clearOgImageCache();
    // Default: no DB available
    mockedGetDb.mockResolvedValue(null);
  });

  describe('handleOgImageRequest', () => {
    it('returns 404 for non-existent blog post slug', async () => {
      const result = await handleOgImageRequest('non-existent-slug-xyz');
      expect(result.status).toBe(404);
      expect(result.error).toBe('Blog post not found');
    });

    it('returns a redirect for a valid blog post slug', async () => {
      mockedGenerateImage.mockResolvedValueOnce({
        url: '/manus-storage/generated/test.png',
      });

      const result = await handleOgImageRequest('best-retro-arcades-los-angeles');
      expect(result.status).toBe(302);
      expect(result.redirect).toBeDefined();
    });

    it('falls back to featuredImage when generation fails', async () => {
      mockedGenerateImage.mockRejectedValueOnce(new Error('Generation failed'));

      const result = await handleOgImageRequest('best-retro-arcades-los-angeles');
      // Should still return a redirect to the featured image
      expect(result.status).toBe(302);
      expect(result.redirect).toContain('blog-la-arcades');
    });
  });

  describe('generateBlogOgImage', () => {
    it('returns null for non-existent slug', async () => {
      const result = await generateBlogOgImage('does-not-exist');
      expect(result).toBeNull();
    });

    it('generates an image and returns the URL', async () => {
      mockedGenerateImage.mockResolvedValueOnce({
        url: '/manus-storage/generated/og-test.png',
      });

      const result = await generateBlogOgImage('best-retro-arcades-los-angeles');
      expect(result).toBe('/manus-storage/generated/og-test.png');
      expect(mockedGenerateImage).toHaveBeenCalledOnce();
      // Verify the prompt contains the post title
      const callArgs = mockedGenerateImage.mock.calls[0][0];
      expect(callArgs.prompt).toContain('Best Retro Arcades in Los Angeles');
    });

    it('uses in-memory cached image on second call', async () => {
      mockedGenerateImage.mockResolvedValueOnce({
        url: '/manus-storage/generated/cached.png',
      });

      // First call generates
      const first = await generateBlogOgImage('new-state-unlocked-delaware');
      expect(first).toBe('/manus-storage/generated/cached.png');
      expect(mockedGenerateImage).toHaveBeenCalledOnce();

      // Second call should use in-memory cache (returns same URL directly)
      const second = await generateBlogOgImage('new-state-unlocked-delaware');
      expect(second).toBe('/manus-storage/generated/cached.png');
      // generateImage should NOT be called again
      expect(mockedGenerateImage).toHaveBeenCalledOnce();
    });

    it('handles generation failure gracefully', async () => {
      mockedGenerateImage.mockRejectedValueOnce(new Error('API timeout'));

      const result = await generateBlogOgImage('free-play-arcades-california');
      expect(result).toBeNull();
    });

    it('persists to database when DB is available', async () => {
      const mockInsert = vi.fn().mockReturnValue({
        values: vi.fn().mockResolvedValue(undefined),
      });
      mockedGetDb.mockResolvedValue({ insert: mockInsert, select: vi.fn().mockReturnValue({ from: vi.fn().mockReturnValue({ where: vi.fn().mockReturnValue({ limit: vi.fn().mockResolvedValue([]) }) }) }) } as any);

      mockedGenerateImage.mockResolvedValueOnce({
        url: '/manus-storage/generated/persisted.png',
      });

      const result = await generateBlogOgImage('pinball-arcades-california');
      expect(result).toBe('/manus-storage/generated/persisted.png');
      expect(mockInsert).toHaveBeenCalled();
    });

    it('retrieves from database when image exists there', async () => {
      const mockSelect = vi.fn().mockReturnValue({
        from: vi.fn().mockReturnValue({
          where: vi.fn().mockReturnValue({
            limit: vi.fn().mockResolvedValue([{
              imageUrl: '/manus-storage/og-images/blog/from-db.png',
            }]),
          }),
        }),
      });
      mockedGetDb.mockResolvedValue({ select: mockSelect } as any);

      const result = await generateBlogOgImage('best-retro-arcades-los-angeles');
      expect(result).toBe('/manus-storage/og-images/blog/from-db.png');
      // Should NOT call generateImage since it found it in DB
      expect(mockedGenerateImage).not.toHaveBeenCalled();
    });
  });

  describe('getBlogOgImageUrl', () => {
    it('returns empty string for non-existent slug', async () => {
      const result = await getBlogOgImageUrl('does-not-exist');
      expect(result).toBe('');
    });

    it('returns generated OG image URL when generation succeeds', async () => {
      mockedGenerateImage.mockResolvedValueOnce({
        url: '/manus-storage/generated/og-unique.png',
      });

      const result = await getBlogOgImageUrl('pinball-arcades-california');
      expect(result).toBe('/manus-storage/generated/og-unique.png');
    });

    it('falls back to featuredImage when generation fails', async () => {
      mockedGenerateImage.mockRejectedValueOnce(new Error('API down'));

      const result = await getBlogOgImageUrl('best-retro-arcades-los-angeles');
      // Should fall back to the post's featuredImage
      expect(result).toContain('blog-la-arcades');
    });
  });

  describe('prompt generation', () => {
    it('includes theme hints based on tags', async () => {
      mockedGenerateImage.mockResolvedValueOnce({
        url: '/manus-storage/generated/themed.png',
      });

      await generateBlogOgImage('best-retro-arcades-los-angeles');
      const callArgs = mockedGenerateImage.mock.calls[0][0];
      // LA post should have LA-themed hint
      expect(callArgs.prompt).toContain('Los Angeles');
    });

    it('includes AtariNights branding in prompt', async () => {
      mockedGenerateImage.mockResolvedValueOnce({
        url: '/manus-storage/generated/branded.png',
      });

      await generateBlogOgImage('best-barcades-san-francisco');
      const callArgs = mockedGenerateImage.mock.calls[0][0];
      expect(callArgs.prompt).toContain('ATARINIGHTS.COM');
    });

    it('includes category badge and date in prompt', async () => {
      mockedGenerateImage.mockResolvedValueOnce({
        url: '/manus-storage/generated/category.png',
      });

      await generateBlogOgImage('new-state-unlocked-delaware');
      const callArgs = mockedGenerateImage.mock.calls[0][0];
      // Should include a category from the post's tags
      expect(callArgs.prompt).toContain('category badge');
      // Should include the date
      expect(callArgs.prompt).toMatch(/\w+ \d{4}/); // e.g., "Apr 2026"
    });
  });
});
