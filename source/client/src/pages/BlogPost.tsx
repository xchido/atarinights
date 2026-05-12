/* BlogPost — Individual blog post page at /blog/:slug
   Design: Hero image, title, author, date, reading time,
   full body content, and Back to Blog link — retro pixel aesthetic */

import { useParams, Link } from 'wouter';
import { motion } from 'framer-motion';
import { getPostBySlug, getReadingTime, getAllPosts } from '@/lib/blogData';
import { ArrowLeft, Calendar, Clock, User } from 'lucide-react';
import { useEffect } from 'react';

export default function BlogPost() {
  const params = useParams<{ slug: string }>();
  const post = getPostBySlug(params.slug || '');

  // Scroll to top when navigating to a post
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [params.slug]);

  if (!post) {
    return (
      <div className="container py-20 text-center">
        <p className="font-arcade text-sm text-[var(--danger-red)] glow-red mb-4">POST NOT FOUND</p>
        <p className="font-terminal text-2xl text-[var(--cream)]/60 mb-6">
          This article has been unplugged.
        </p>
        <Link href="/blog">
          <span className="font-terminal text-xl text-[var(--signal-orange)] hover:text-[var(--highlight-gold)]">
            ▶ BACK TO BLOG
          </span>
        </Link>
      </div>
    );
  }

  const readingTime = getReadingTime(post.body);

  // Get related posts (same tags, excluding current)
  const relatedPosts = getAllPosts()
    .filter((p) => p.slug !== post.slug && p.tags.some((t) => post.tags.includes(t)))
    .slice(0, 2);

  return (
    <div className="pb-16">
      {/* Hero Image */}
      <motion.div
        className="relative w-full h-[300px] md:h-[450px] overflow-hidden"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6 }}
      >
        <img
          src={post.featuredImage}
          alt={post.title}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[var(--bg-primary)] via-[var(--bg-primary)]/50 to-transparent" />
        {/* Scanline overlay */}
        <div
          className="absolute inset-0 pointer-events-none opacity-15"
          style={{
            backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 1px, rgba(0,0,0,0.4) 1px, rgba(0,0,0,0.4) 2px)',
          }}
        />
      </motion.div>

      {/* Article Content */}
      <article className="container max-w-3xl mx-auto -mt-20 relative z-10">
        {/* Back link */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2, duration: 0.4 }}
        >
          <Link href="/blog">
            <span className="inline-flex items-center gap-2 font-terminal text-lg text-[var(--cream)]/60 hover:text-[var(--signal-orange)] transition-colors mb-6 block">
              <ArrowLeft size={16} /> BACK TO BLOG
            </span>
          </Link>
        </motion.div>

        {/* Tags */}
        <motion.div
          className="flex flex-wrap gap-2 mb-4"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.4 }}
        >
          {post.tags.map((tag) => (
            <span
              key={tag}
              className="font-terminal text-xs px-2 py-0.5 bg-[var(--bg-accent)] text-[var(--signal-orange)] border border-[var(--burnt-sienna)]/50"
            >
              {tag}
            </span>
          ))}
        </motion.div>

        {/* Title */}
        <motion.h1
          className="font-arcade text-xs md:text-sm lg:text-base text-[var(--signal-orange)] glow-orange mb-4 leading-relaxed"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35, duration: 0.4 }}
        >
          {post.title}
        </motion.h1>

        {/* Meta bar */}
        <motion.div
          className="flex flex-wrap items-center gap-4 md:gap-6 mb-8 pb-6 border-b-2 border-[var(--burnt-sienna)]/30"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.4 }}
        >
          <span className="flex items-center gap-2 font-terminal text-base text-[var(--cream)]/50">
            <User size={14} className="text-[var(--signal-orange)]" />
            {post.author}
          </span>
          <span className="flex items-center gap-2 font-terminal text-base text-[var(--cream)]/50">
            <Calendar size={14} className="text-[var(--signal-orange)]" />
            {new Date(post.date).toLocaleDateString('en-US', {
              month: 'long',
              day: 'numeric',
              year: 'numeric',
            })}
          </span>
          <span className="flex items-center gap-2 font-terminal text-base text-[var(--cream)]/50">
            <Clock size={14} className="text-[var(--signal-orange)]" />
            {readingTime} min read
          </span>
        </motion.div>

        {/* Article Body */}
        <motion.div
          className="blog-content"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.5 }}
          dangerouslySetInnerHTML={{ __html: post.body }}
        />

        {/* Divider */}
        <div className="my-10 border-t-2 border-[var(--burnt-sienna)]/30" />

        {/* Related Posts */}
        {relatedPosts.length > 0 && (
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.4 }}
          >
            <h2 className="font-terminal text-2xl text-[var(--signal-orange)] mb-6">
              CONTINUE PLAYING
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {relatedPosts.map((related) => (
                <Link key={related.slug} href={`/blog/${related.slug}`}>
                  <div className="pixel-border bg-[var(--bg-secondary)] p-4 hover:border-[var(--signal-orange)] transition-colors cursor-pointer group">
                    <div className="aspect-video overflow-hidden mb-3">
                      <img
                        src={related.featuredImage}
                        alt={related.title}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                        loading="lazy"
                      />
                    </div>
                    <h3 className="font-terminal text-lg text-[var(--cream)] group-hover:text-[var(--signal-orange)] transition-colors mb-1">
                      {related.title}
                    </h3>
                    <p className="font-body text-xs text-[var(--cream)]/40">
                      {new Date(related.date).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </motion.section>
        )}

        {/* Back to Blog CTA */}
        <div className="text-center mt-10">
          <Link href="/blog">
            <span className="inline-flex items-center gap-2 font-terminal text-xl text-[var(--signal-orange)] hover:text-[var(--highlight-gold)] transition-colors">
              <ArrowLeft size={18} /> BACK TO ALL POSTS
            </span>
          </Link>
        </div>
      </article>

      {/* JSON-LD for blog post */}
      <BlogPostJsonLd post={post} readingTime={readingTime} />
    </div>
  );
}

/**
 * Injects JSON-LD structured data (BlogPosting schema) for SEO.
 */
function BlogPostJsonLd({
  post,
  readingTime,
}: {
  post: import('@/lib/blogData').BlogPost;
  readingTime: number;
}) {
  useEffect(() => {
    const id = 'blogpost-jsonld';
    document.getElementById(id)?.remove();

    const jsonLd = {
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      headline: post.title,
      image: post.featuredImage,
      author: {
        '@type': 'Organization',
        name: post.author,
      },
      publisher: {
        '@type': 'Organization',
        name: 'AtariNights',
        url: 'https://atarinights.com',
      },
      datePublished: post.date,
      description: post.excerpt,
      url: `https://atarinights.com/blog/${post.slug}`,
      timeRequired: `PT${readingTime}M`,
      keywords: post.tags.join(', '),
    };

    const script = document.createElement('script');
    script.id = id;
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify(jsonLd);
    document.head.appendChild(script);

    return () => {
      document.getElementById(id)?.remove();
    };
  }, [post, readingTime]);

  return null;
}
