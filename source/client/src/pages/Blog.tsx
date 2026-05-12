/* Blog Listing Page — /blog
   Design: Grid of blog post cards with retro pixel aesthetic,
   featured image, title, date, excerpt, and Read More button */

import { Link } from 'wouter';
import { motion } from 'framer-motion';
import { getAllPosts, getReadingTime } from '@/lib/blogData';
import { Calendar, Clock, ArrowRight } from 'lucide-react';

export default function Blog() {
  const posts = getAllPosts();

  return (
    <div className="pb-16">
      {/* Header */}
      <section
        className="relative py-12 md:py-16 text-center overflow-hidden"
        style={{ background: 'linear-gradient(180deg, #1A0E08 0%, var(--bg-primary) 100%)' }}
      >
        <div className="absolute inset-0 opacity-10 pointer-events-none"
          style={{
            backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(255,165,0,0.1) 2px, rgba(255,165,0,0.1) 4px)',
          }}
        />
        <div className="container relative z-10">
          <motion.h1
            className="font-arcade text-sm md:text-lg text-[var(--signal-orange)] glow-orange mb-3"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            RETRO ARCADE & BARCADE BLOG
          </motion.h1>
          <motion.p
            className="font-terminal text-2xl md:text-3xl text-[var(--cream)]/70"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.5 }}
          >
            Stories, guides, and culture from the world of retro gaming
          </motion.p>
        </div>
      </section>

      {/* Blog Grid */}
      <section className="container py-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {posts.map((post, i) => (
            <motion.article
              key={post.slug}
              className="pixel-border bg-[var(--bg-secondary)] overflow-hidden group flex flex-col"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1, duration: 0.4 }}
            >
              {/* Featured Image */}
              <Link href={`/blog/${post.slug}`}>
                <div className="relative overflow-hidden aspect-video">
                  <img
                    src={post.featuredImage}
                    alt={post.title}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[var(--bg-secondary)] via-transparent to-transparent opacity-60" />
                  {/* Scanline overlay */}
                  <div
                    className="absolute inset-0 pointer-events-none opacity-20"
                    style={{
                      backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 1px, rgba(0,0,0,0.3) 1px, rgba(0,0,0,0.3) 2px)',
                    }}
                  />
                </div>
              </Link>

              {/* Card Content */}
              <div className="p-5 flex flex-col flex-1">
                {/* Tags */}
                <div className="flex flex-wrap gap-2 mb-3">
                  {post.tags.map((tag) => (
                    <span
                      key={tag}
                      className="font-terminal text-xs px-2 py-0.5 bg-[var(--bg-accent)] text-[var(--signal-orange)] border border-[var(--burnt-sienna)]/50"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                {/* Title */}
                <Link href={`/blog/${post.slug}`}>
                  <h2 className="font-terminal text-xl md:text-2xl text-[var(--cream)] hover:text-[var(--signal-orange)] transition-colors mb-2 leading-tight cursor-pointer">
                    {post.title}
                  </h2>
                </Link>

                {/* Meta */}
                <div className="flex items-center gap-4 mb-3 text-[var(--cream)]/40">
                  <span className="flex items-center gap-1 font-body text-xs">
                    <Calendar size={12} />
                    {new Date(post.date).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </span>
                  <span className="flex items-center gap-1 font-body text-xs">
                    <Clock size={12} />
                    {getReadingTime(post.body)} min read
                  </span>
                </div>

                {/* Excerpt */}
                <p className="font-body text-sm text-[var(--cream)]/60 leading-relaxed mb-4 flex-1">
                  {post.excerpt}
                </p>

                {/* Read More */}
                <Link href={`/blog/${post.slug}`}>
                  <span className="inline-flex items-center gap-2 font-terminal text-lg text-[var(--signal-orange)] hover:text-[var(--highlight-gold)] transition-colors group/link cursor-pointer">
                    ▶ READ MORE
                    <ArrowRight
                      size={16}
                      className="transition-transform group-hover/link:translate-x-1"
                    />
                  </span>
                </Link>
              </div>
            </motion.article>
          ))}
        </div>

        {/* Empty state */}
        {posts.length === 0 && (
          <div className="text-center py-20">
            <p className="font-arcade text-xs text-[var(--signal-orange)] glow-orange mb-3">
              NO POSTS YET
            </p>
            <p className="font-terminal text-2xl text-[var(--cream)]/50">
              Insert coin to continue...
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
