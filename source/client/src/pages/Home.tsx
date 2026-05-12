/* Home Page — AtariNights Homepage
   Design: Hero with California pixel art, giant search bar, quick filter pills,
   stats marquee, split map+card grid, featured venues, events ticker */

import { useState, useMemo, useEffect } from 'react';
import { Link } from 'wouter';
import { motion } from 'framer-motion';
import { trpc } from '@/lib/trpc';
import { toVenueFrontend } from '@shared/venueTypes';
import { useAppStore } from '@/lib/store';
import VenueCard from '@/components/VenueCard';
import VenueMap from '@/components/VenueMap';
import BadgePill from '@/components/BadgePill';
import { getAllPosts, getReadingTime } from '@shared/blogData';

const HERO_IMG = 'https://d2xsxph8kpxj0f.cloudfront.net/310519663569159339/mVbh6ie3Em5UNHaTTrs7Uv/hero-banner-Q2BbRbHzanEMDhBSpJwY4f.webp';
const US_MAP_IMG = 'https://d2xsxph8kpxj0f.cloudfront.net/310519663569159339/mVbh6ie3Em5UNHaTTrs7Uv/us-map-retro-RqqnPUKGc7aQYF4bFGpvBQ.webp';

const quickFilters = [
  { label: '🍺 BARCADE', filter: 'barcade' },
  { label: '👨‍👩‍👧 FAMILY', filter: 'family' },
  { label: '🎯 PINBALL', filter: 'pinball' },
  { label: '🎮 FREE PLAY', filter: 'freeplay' },
  { label: '21+', filter: '21plus' },
];

export default function Home() {
  useEffect(() => {
    document.title = 'AtariNights — Retro Arcade & Barcade Directory | USA';
  }, []);

  const {
    searchQuery, setSearchQuery,
    selectedRegion, showFoodOnly, showPinballOnly, showFreePlayOnly,
    showMap, toggleMap,
  } = useAppStore();

  const [activeQuickFilter, setActiveQuickFilter] = useState<string | null>(null);

  // Fetch all venues from API (for search/filter)
  const { data: rawVenues = [], isLoading: venuesLoading } = trpc.venues.list.useQuery({
    search: searchQuery || undefined,
    region: selectedRegion !== 'All' ? selectedRegion : undefined,
    foodOnly: showFoodOnly || undefined,
    pinballOnly: showPinballOnly || undefined,
    freePlayOnly: showFreePlayOnly || undefined,
  });

  // Fetch latest 6 newly added venues
  const { data: rawLatestVenues = [], isLoading: latestLoading } = trpc.venues.latest.useQuery();

  // Fetch featured venues
  const { data: rawFeatured = [] } = trpc.venues.featured.useQuery();

  // Fetch venue count
  const { data: venueCount = 0 } = trpc.venues.count.useQuery();

  // Fetch upcoming 10 events (nearest date first)
  const { data: rawUpcomingEvents = [] } = trpc.venues.upcomingEvents.useQuery();

  // Convert DB rows to frontend shape
  const allVenues = useMemo(() => rawVenues.map(toVenueFrontend), [rawVenues]);
  const featuredVenues = useMemo(() => rawFeatured.map(toVenueFrontend), [rawFeatured]);
  const latestVenues = useMemo(() => rawLatestVenues.map(toVenueFrontend), [rawLatestVenues]);

  // Determine if user is actively searching/filtering
  const isSearching = !!(searchQuery || (selectedRegion && selectedRegion !== 'All') || showFoodOnly || showPinballOnly || showFreePlayOnly || activeQuickFilter);

  // Apply quick filters client-side on top of server-filtered results
  const filteredVenues = useMemo(() => {
    let result = allVenues;

    if (activeQuickFilter === 'barcade') {
      result = result.filter(v => v.agePolicy === '21+' || v.venueType === 'Barcade');
    } else if (activeQuickFilter === 'family') {
      result = result.filter(v => v.agePolicy === 'All Ages');
    } else if (activeQuickFilter === 'pinball') {
      result = result.filter(v => v.pinballFocus);
    } else if (activeQuickFilter === 'freeplay') {
      result = result.filter(v => v.freePlay);
    } else if (activeQuickFilter === '21plus') {
      result = result.filter(v => v.agePolicy === '21+');
    }

    return result;
  }, [allVenues, activeQuickFilter]);

  const statsText = `▓ ${venueCount} VENUES  ▓  8 REGIONS  ▓  CALIFORNIA  ▓  EXPANDING SOON  ▓`;

  return (
    <div className="pb-10">
      {/* ============ HERO SECTION ============ */}
      <section className="relative overflow-hidden">
        {/* Background image */}
        <div className="absolute inset-0">
          <img
            src={HERO_IMG}
            alt="Retro pixel art California arcade scene at sunset with palm trees and neon lights"
            className="w-full h-full object-cover opacity-40"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[var(--bg-primary)]/60 via-transparent to-[var(--bg-primary)]" />
        </div>

        <div className="relative container py-12 md:py-20">
          <motion.div
            className="text-center max-w-4xl mx-auto"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            {/* Headline */}
            <h1 className="font-arcade text-[clamp(1.5rem,6vw,3.75rem)] text-[var(--signal-orange)] glow-orange mb-4 leading-relaxed whitespace-nowrap">
              ATARI NIGHTS
            </h1>
            <p className="font-terminal text-2xl md:text-4xl text-[var(--cream)] mb-8">
              Retro Arcade & Barcade Directory<br />
              Where Every Night is Game Night
            </p>

            {/* Search bar */}
            <div className="relative max-w-2xl mx-auto mb-6">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="SEARCH VENUES, GAMES, OR CITIES..."
                className="w-full font-body text-sm md:text-base px-5 py-3.5 bg-[var(--bg-secondary)] text-[var(--cream)] border-3 border-[var(--burnt-sienna)] placeholder:text-[var(--cream)]/30 focus:outline-none focus:border-[var(--signal-orange)] focus:shadow-[0_0_16px_rgba(255,102,0,0.3)] transition-all"
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[var(--signal-orange)] font-terminal text-xl">
                🔍
              </span>
            </div>

            {/* Quick filter pills */}
            <div className="flex flex-wrap justify-center gap-2">
              {quickFilters.map(f => (
                <button
                  key={f.filter}
                  onClick={() => setActiveQuickFilter(activeQuickFilter === f.filter ? null : f.filter)}
                  className={`font-terminal text-base md:text-lg px-3 py-1 border-2 transition-all duration-200 ${
                    activeQuickFilter === f.filter
                      ? 'border-[var(--signal-orange)] bg-[var(--signal-orange)] text-[var(--bg-primary)]'
                      : 'border-[var(--burnt-sienna)] text-[var(--cream)] hover:border-[var(--signal-orange)] hover:text-[var(--signal-orange)]'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* ============ STATS TICKER (STATIC) ============ */}
      <section className="border-y-2 border-[var(--burnt-sienna)] bg-[var(--bg-secondary)] py-2">
        <div className="text-center">
          <span className="font-terminal text-lg text-[var(--signal-orange)]">
            {statsText}
          </span>
        </div>
      </section>

      {/* ============ MAP + VENUE SECTION ============ */}
      <section className="container py-8">
        {/* Results count */}
        <div className="flex items-center justify-between mb-6">
          <p className="font-terminal text-xl text-[var(--signal-orange)]">
            {isSearching
              ? (venuesLoading ? '▓ LOADING... ▓' : `▓ SHOWING ${filteredVenues.length} OF ${venueCount} VENUES ▓`)
              : (latestLoading ? '▓ LOADING... ▓' : `▓ NEWEST ADDITIONS ▓`)
            }
          </p>
          <div className="flex gap-2">
            <button
              onClick={toggleMap}
              className="md:hidden font-terminal text-lg text-[var(--cream)] border-2 border-[var(--burnt-sienna)] px-3 py-1 hover:border-[var(--signal-orange)] hover:text-[var(--signal-orange)] transition-colors"
            >
              {showMap ? '✕ HIDE MAP' : '🗺 MAP VIEW'}
            </button>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-6">
          {/* Map */}
          <div className={`${showMap ? 'block' : 'hidden'} lg:block lg:w-[40%] ${showMap ? 'h-[350px]' : ''} lg:h-[600px] lg:sticky lg:top-20 pixel-border`}>
            <VenueMap venues={isSearching ? filteredVenues : allVenues} />
          </div>

          {/* Card Grid */}
          <div className="flex-1">
            {(isSearching ? venuesLoading : latestLoading) ? (
              <div className="text-center py-16">
                <p className="font-terminal text-2xl text-[var(--signal-orange)] animate-pulse">
                  LOADING VENUES...
                </p>
              </div>
            ) : (isSearching ? filteredVenues : latestVenues).length === 0 ? (
              <div className="text-center py-16">
                <p className="font-arcade text-sm text-[var(--danger-red)] glow-red mb-4">
                  GAME OVER
                </p>
                <p className="font-terminal text-2xl text-[var(--cream)]/60">
                  No venues found. Try a different search, Player 1.
                </p>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {(isSearching ? filteredVenues : latestVenues).map((venue, i) => (
                    <motion.div
                      key={venue.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.05, duration: 0.3 }}
                    >
                      <VenueCard venue={venue} />
                    </motion.div>
                  ))}
                </div>
                {!isSearching && (
                  <div className="text-center mt-6">
                    <Link href="/browse">
                      <span className="font-terminal text-lg text-[var(--signal-orange)] border-2 border-[var(--burnt-sienna)] px-6 py-2 hover:border-[var(--signal-orange)] hover:bg-[var(--signal-orange)] hover:text-[var(--bg-primary)] transition-all inline-block">
                        ▶ VIEW ALL {venueCount} VENUES
                      </span>
                    </Link>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </section>

      {/* ============ LATEST FROM THE BLOG ============ */}
      <section className="container py-8">
        <h2 className="font-arcade text-xs md:text-sm text-[var(--signal-orange)] glow-orange mb-6 text-center">
          ▓ LATEST FROM THE BLOG
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          {getAllPosts().slice(0, 3).map((post, i) => (
            <motion.div
              key={post.slug}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1, duration: 0.3 }}
            >
              <Link href={`/blog/${post.slug}`}>
                <div className="pixel-border bg-[var(--bg-secondary)] overflow-hidden hover:shadow-[0_0_16px_rgba(255,102,0,0.3)] transition-shadow cursor-pointer h-full flex flex-col">
                  {post.featuredImage && (
                    <div className="aspect-[16/9] overflow-hidden">
                      <img
                        src={post.featuredImage}
                        alt={post.title}
                        className="w-full h-full object-cover opacity-80 hover:opacity-100 transition-opacity"
                      />
                    </div>
                  )}
                  <div className="p-4 flex flex-col flex-1">
                    <p className="font-terminal text-xs text-[var(--signal-orange)] mb-2">
                      {new Date(post.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })} · {getReadingTime(post.body)} MIN READ
                    </p>
                    <h3 className="font-terminal text-lg text-[var(--cream)] mb-2 leading-snug">
                      {post.title}
                    </h3>
                    <p className="font-body text-sm text-[var(--cream)]/60 flex-1 line-clamp-3">
                      {post.excerpt}
                    </p>
                    <span className="font-terminal text-sm text-[var(--signal-orange)] mt-3 inline-block hover:text-[var(--highlight-gold)] transition-colors">
                      READ MORE →
                    </span>
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
        <div className="text-center">
          <Link href="/blog">
            <span className="font-terminal text-lg text-[var(--signal-orange)] border-2 border-[var(--burnt-sienna)] px-6 py-2 hover:border-[var(--signal-orange)] hover:bg-[var(--signal-orange)] hover:text-[var(--bg-primary)] transition-all inline-block">
              ▶ VIEW ALL POSTS
            </span>
          </Link>
        </div>
      </section>

      {/* ============ FEATURED VENUES ============ */}
      <section className="container py-8">
        <h2 className="font-arcade text-xs md:text-sm text-[var(--highlight-gold)] glow-gold mb-6 text-center">
          ★ STAFF PICKS — HIGH SCORE VENUES
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {featuredVenues.map(venue => (
            <VenueCard key={venue.id} venue={venue} defaultExpanded hideToggle />
          ))}
        </div>
      </section>

      {/* ============ EVENTS TICKER ============ */}
      <section className="border-y-2 border-[var(--burnt-sienna)] bg-[var(--bg-secondary)] py-4">
        <h3 className="font-terminal text-xl text-[var(--signal-orange)] text-center mb-3">
          UPCOMING EVENTS
        </h3>
        <div className="overflow-x-auto">
          <div className="flex gap-4 px-4 justify-center flex-wrap">
            {rawUpcomingEvents.length === 0 ? (
              <p className="font-terminal text-lg text-[var(--cream)]/40 text-center w-full">
                No upcoming events — check back soon!
              </p>
            ) : rawUpcomingEvents.map((event: any) => (
              <Link key={event.id} href={event.venueSlug ? `/venue/${event.venueSlug}` : '#'}>
                <div className="pixel-border p-3 min-w-[250px] bg-[var(--bg-primary)] hover:shadow-[0_0_16px_rgba(255,102,0,0.3)] transition-shadow cursor-pointer">
                  <p className="font-terminal text-base text-[var(--signal-orange)]">
                    {event.title}
                  </p>
                  <p className="font-body text-xs text-[var(--cream)]/60 mt-1">
                    {event.venueName} · {new Date(event.startTime).toLocaleDateString()}
                  </p>
                  <BadgePill type="tournament" label={event.eventType} />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ============ EXPLORE USA — EXPANDING NATIONWIDE ============ */}
      <section className="container py-12">
        <div className="flex flex-col md:flex-row items-center gap-8">
          <div className="md:w-1/3">
            <img
              src={US_MAP_IMG}
              alt="USA Retro Arcade Map"
              className="w-full max-w-[300px] mx-auto opacity-80"
              style={{ imageRendering: 'auto' }}
            />
          </div>
          <div className="md:w-2/3 text-center md:text-left">
            <h2 className="font-arcade text-xs md:text-sm text-[var(--signal-orange)] glow-orange mb-4">
              EXPLORE THE US & BEYOND
            </h2>
            <p className="font-terminal text-2xl text-[var(--cream)] mb-4">
              From the boardwalks of San Diego to the streets of Miami.<br /><br />
              {venueCount} retro arcades, barcades, and pinball venues across 8 regions.
            </p>
            <p className="font-terminal text-xl text-[var(--highlight-gold)] mb-6">
              ★ EXPANDING NATIONWIDE — More states coming soon! Atari Nights is building the ultimate retro arcade resource for ALL of the USA. Stay tuned, Player 1.
            </p>
            <div className="flex flex-wrap gap-3 justify-center md:justify-start">
              <Link href="/browse">
                <span className="inline-block font-terminal text-xl text-[var(--bg-primary)] bg-[var(--signal-orange)] px-6 py-2 border-2 border-[var(--burnt-sienna)] hover:bg-[var(--highlight-gold)] transition-colors">
                  ▶ BROWSE ALL VENUES
                </span>
              </Link>
              <Link href="/submit">
                <span className="inline-block font-terminal text-xl text-[var(--signal-orange)] bg-transparent px-6 py-2 border-2 border-[var(--signal-orange)] hover:bg-[var(--signal-orange)] hover:text-[var(--bg-primary)] transition-colors">
                  ▶ ADD YOUR ARCADE
                </span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
