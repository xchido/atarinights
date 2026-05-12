/**
 * OG Image Auto-Generation for Blog Posts
 *
 * Generates unique 1200x630 social media preview images for blog posts
 * using the built-in AI image generation service. Images are cached in the
 * database (ogImages table) so they persist across server restarts and are
 * only generated once per post.
 *
 * The generated images feature the post title, category badge, date,
 * and AtariNights branding rendered in a retro pixel art style.
 */

import { generateImage } from './_core/imageGeneration';
import { getPostBySlug, type BlogPost } from '../shared/blogData';
import { storageGetSignedUrl } from './storage';
import { ENV } from './_core/env';
import { getDb } from './db';
import { ogImages } from '../drizzle/schema';
import { eq, and } from 'drizzle-orm';

// In-memory cache of slug → imageUrl for fast repeated lookups within a single server lifecycle
const ogImageCache = new Map<string, string>();

/**
 * Clear the in-memory OG image cache. Used in tests.
 */
export function clearOgImageCache(): void {
  ogImageCache.clear();
}

/**
 * Check if an OG image already exists for the given slug.
 * Checks in-memory cache first, then the database.
 * Returns the stored image URL if it exists, null otherwise.
 */
async function checkExistingOgImage(slug: string): Promise<string | null> {
  // Check in-memory cache first
  if (ogImageCache.has(slug)) {
    return ogImageCache.get(slug)!;
  }

  // Check the database for a persisted record
  try {
    const dbInstance = await getDb();
    if (!dbInstance) return null;

    const existing = await dbInstance
      .select()
      .from(ogImages)
      .where(and(eq(ogImages.entityType, 'blog'), eq(ogImages.entitySlug, slug)))
      .limit(1);

    if (existing.length > 0) {
      const url = existing[0].imageUrl;
      ogImageCache.set(slug, url);
      return url;
    }
  } catch (err) {
    // Database not available, continue without cache
    console.error('[OG Image] DB lookup failed:', err);
  }

  return null;
}

/**
 * Build the AI prompt for generating a blog post OG image.
 * The prompt creates a retro pixel art style image with the post title,
 * category badge, date, and AtariNights branding.
 */
function buildOgPrompt(post: BlogPost): string {
  // Determine the visual theme based on tags
  let themeHint = 'retro arcade machines with neon lights';
  const tagsLower = post.tags.map(t => t.toLowerCase());
  if (tagsLower.some(t => t.includes('delaware') || t.includes('expansion'))) {
    themeHint = 'a US map with glowing state outlines and arcade cabinets';
  } else if (tagsLower.some(t => t.includes('los angeles') || t.includes('california'))) {
    themeHint = 'Los Angeles skyline at night with neon arcade signs and palm trees';
  } else if (tagsLower.some(t => t.includes('pinball'))) {
    themeHint = 'vintage pinball machines with flashing bumpers and chrome rails';
  } else if (tagsLower.some(t => t.includes('barcade') || t.includes('bar'))) {
    themeHint = 'a neon-lit barcade interior with cocktails and arcade cabinets';
  } else if (tagsLower.some(t => t.includes('guide') || t.includes('best'))) {
    themeHint = 'a row of glowing arcade cabinets in a dark room with colorful CRT screens';
  } else if (tagsLower.some(t => t.includes('event') || t.includes('tournament'))) {
    themeHint = 'an arcade tournament scene with a crowd watching a high score battle';
  }

  const categoryLabel = post.tags.length > 0 ? post.tags[0] : 'Retro Arcade';
  const dateLabel = new Date(post.date).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });

  return `Create a 1200x630 pixel social media preview image in retro 16-bit pixel art style. ` +
    `The image should feature ${themeHint}. ` +
    `Include large, bold, readable text that says "${post.title}" in a retro pixel font. ` +
    `In the top-left corner, add a small category badge that says "${categoryLabel}". ` +
    `In the bottom-left, add the date "${dateLabel}" in small pixel text. ` +
    `Add "ATARINIGHTS.COM" in smaller text at the bottom-right. ` +
    `Use a color palette of deep purple/black background with orange, cyan, and magenta neon accents. ` +
    `The overall mood should be nostalgic, vibrant, and eye-catching for social media sharing. ` +
    `Make sure the title text is clearly legible against the background.`;
}

/**
 * Generate a unique OG image for a blog post and store it in S3.
 * Persists the mapping in the database so it survives server restarts.
 * Returns the /manus-storage/ URL for the generated image.
 */
export async function generateBlogOgImage(slug: string): Promise<string | null> {
  const post = getPostBySlug(slug);
  if (!post) return null;

  // Check if we already have a cached/persisted image
  const existing = await checkExistingOgImage(slug);
  if (existing) return existing;

  try {
    const prompt = buildOgPrompt(post);
    const result = await generateImage({ prompt });

    if (result.url) {
      // Persist to database for cross-restart durability
      try {
        const dbInstance = await getDb();
        if (dbInstance) {
          await dbInstance.insert(ogImages).values({
            entityType: 'blog',
            entitySlug: slug,
            storageKey: result.url.replace('/manus-storage/', ''),
            imageUrl: result.url,
          });
        }
      } catch (dbErr) {
        console.error('[OG Image] Failed to persist to DB:', dbErr);
      }

      // Also cache in memory
      ogImageCache.set(slug, result.url);
      return result.url;
    }
    return null;
  } catch (err) {
    console.error(`[OG Image] Failed to generate image for blog/${slug}:`, err);
    return null;
  }
}

/**
 * Get the OG image URL for a blog post.
 * Always tries to generate a unique social preview image first,
 * falling back to the post's featuredImage if generation fails.
 */
export async function getBlogOgImageUrl(slug: string): Promise<string> {
  const post = getPostBySlug(slug);
  if (!post) return '';

  // Always try to get or generate a unique OG image
  const ogUrl = await generateBlogOgImage(slug);
  if (ogUrl) return ogUrl;

  // Fall back to the post's featured image
  return post.featuredImage || '';
}

/**
 * Express route handler for /api/og/blog/:slug
 * Generates (or retrieves cached) OG image and redirects to it.
 */
export async function handleOgImageRequest(slug: string): Promise<{
  redirect?: string;
  error?: string;
  status: number;
}> {
  const post = getPostBySlug(slug);
  if (!post) {
    return { error: 'Blog post not found', status: 404 };
  }

  try {
    const imageUrl = await generateBlogOgImage(slug);
    if (imageUrl) {
      return { redirect: imageUrl, status: 302 };
    }
    // Fallback to featured image
    if (post.featuredImage) {
      return { redirect: post.featuredImage, status: 302 };
    }
    return { error: 'Failed to generate OG image', status: 500 };
  } catch (err) {
    console.error(`[OG Image] Error handling request for ${slug}:`, err);
    return { error: 'Internal server error', status: 500 };
  }
}

/**
 * Pre-generate OG images for all blog posts that don't have one cached.
 * Call this on server startup or via an admin endpoint.
 */
export async function preGenerateAllOgImages(): Promise<void> {
  const { getAllPosts } = await import('../shared/blogData');
  const posts = getAllPosts();

  console.log(`[OG Image] Pre-generating OG images for ${posts.length} blog posts...`);

  for (const post of posts) {
    if (!ogImageCache.has(post.slug)) {
      try {
        await generateBlogOgImage(post.slug);
        console.log(`[OG Image] Generated: ${post.slug}`);
      } catch (err) {
        console.error(`[OG Image] Failed: ${post.slug}`, err);
      }
      // Small delay between generations to avoid rate limiting
      await new Promise(resolve => setTimeout(resolve, 2000));
    }
  }

  console.log('[OG Image] Pre-generation complete.');
}
