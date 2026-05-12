/**
 * Blog Data — Re-exports from shared module.
 * The actual data lives in /shared/blogData.ts so both client and server can use it.
 * This file exists for convenient client-side imports via @/lib/blogData.
 */
export {
  type BlogPost,
  getReadingTime,
  getAllPosts,
  getPostBySlug,
  getSitemapBlogPosts,
  blogPosts,
} from '../../../shared/blogData';
