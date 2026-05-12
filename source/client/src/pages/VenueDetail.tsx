/* VenueDetail — Individual venue page
   Design: Full venue info with pixel-border panels, embedded map,
   highlights, games, events, reviews */

import { useParams, Link } from 'wouter';
import { motion } from 'framer-motion';
import { trpc } from '@/lib/trpc';
import { toVenueFrontend } from '@shared/venueTypes';
import VenueMap from '@/components/VenueMap';
import BadgePill from '@/components/BadgePill';
import { useState, useMemo, useEffect } from 'react';
import { ArrowLeft, Phone, Globe, MapPin, Clock } from 'lucide-react';
import { toast } from 'sonner';

export default function VenueDetail() {
  const params = useParams<{ slug: string }>();
  const { data: rawVenue, isLoading, error } = trpc.venues.getBySlug.useQuery(
    { slug: params.slug || '' },
    { enabled: !!params.slug }
  );

  const venue = useMemo(() => rawVenue ? toVenueFrontend(rawVenue) : null, [rawVenue]);

  // Fetch events for this venue
  const { data: events = [] } = trpc.venues.events.useQuery(
    { venueId: rawVenue?.id },
    { enabled: !!rawVenue?.id }
  );

  // Fetch reviews for this venue
  const { data: reviews = [] } = trpc.venues.reviews.useQuery(
    { venueId: rawVenue?.id! },
    { enabled: !!rawVenue?.id }
  );

  // Fetch average rating
  const { data: ratingData } = trpc.venues.averageRating.useQuery(
    { venueId: rawVenue?.id! },
    { enabled: !!rawVenue?.id }
  );

  if (isLoading) {
    return (
      <div className="container py-20 text-center">
        <p className="font-terminal text-2xl text-[var(--signal-orange)] animate-pulse">
          LOADING VENUE...
        </p>
      </div>
    );
  }

  if (!venue || error) {
    return (
      <div className="container py-20 text-center">
        <p className="font-arcade text-sm text-[var(--danger-red)] glow-red mb-4">VENUE NOT FOUND</p>
        <p className="font-terminal text-2xl text-[var(--cream)]/60 mb-6">
          This cabinet has been unplugged.
        </p>
        <Link href="/browse">
          <span className="font-terminal text-xl text-[var(--signal-orange)] hover:text-[var(--highlight-gold)]">
            ▶ BACK TO BROWSE
          </span>
        </Link>
      </div>
    );
  }

  return (
    <div className="pb-10">
      {/* JSON-LD Structured Data */}
      <VenueJsonLd venue={venue} rating={ratingData} reviewCount={reviews.length} />

      {/* Back nav */}
      <div className="container pt-4">
        <Link href="/browse">
          <span className="inline-flex items-center gap-2 font-terminal text-lg text-[var(--cream)]/60 hover:text-[var(--signal-orange)] transition-colors">
            <ArrowLeft size={16} /> BACK TO DIRECTORY
          </span>
        </Link>
      </div>

      {/* Header */}
      <motion.section
        className="container py-6"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <div className="flex flex-wrap items-start gap-3 mb-4">
          {venue.featured && <BadgePill type="featured" />}
          <BadgePill type={venue.agePolicy === '21+' ? '21+' : venue.agePolicy === 'Mixed' ? 'mixed' : 'all-ages'} />
          {venue.pinballFocus && <BadgePill type="pinball" />}
          {venue.freePlay && <BadgePill type="free-play" />}
          {venue.foodOnsite && <BadgePill type="food" />}
        </div>

        <h1 className="font-arcade text-sm md:text-lg text-[var(--signal-orange)] glow-orange mb-2 leading-relaxed">
          {venue.name}
        </h1>
        <h2 className="font-terminal text-2xl text-[var(--cream)]/80">
          Retro Arcade in {venue.city}, {venue.state}
        </h2>
        {ratingData && ratingData.count > 0 && (
          <p className="font-terminal text-lg text-[var(--highlight-gold)] mt-2">
            ★ {ratingData.avg.toFixed(1)} ({ratingData.count} review{ratingData.count !== 1 ? 's' : ''})
          </p>
        )}
      </motion.section>

      {/* Main content grid */}
      <div className="container grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left column: Info + Map */}
        <div className="lg:col-span-2 space-y-6">
          {/* Info Panel */}
          <motion.div
            className="pixel-border p-5 bg-[var(--bg-secondary)]"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.4 }}
          >
            <h2 className="font-terminal text-2xl text-[var(--signal-orange)] mb-4">VENUE INFO</h2>
            <div className="space-y-3">
              <InfoRow icon={<MapPin size={16} />} label="Address">
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(venue.address)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[var(--signal-orange)] hover:text-[var(--highlight-gold)] transition-colors"
                >
                  {venue.address} ▶
                </a>
              </InfoRow>
              <InfoRow icon={<Phone size={16} />} label="Phone">
                {venue.phone !== 'N/A' && venue.phone !== 'See website' ? (
                  <a href={`tel:${venue.phone}`} className="text-[var(--signal-orange)] hover:text-[var(--highlight-gold)]">
                    {venue.phone}
                  </a>
                ) : (
                  <span className="text-[var(--cream)]/50">{venue.phone}</span>
                )}
              </InfoRow>
              <InfoRow icon={<Globe size={16} />} label="Website">
                <a
                  href={venue.website.startsWith('http') ? venue.website : `https://${venue.website}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[var(--signal-orange)] hover:text-[var(--highlight-gold)] transition-colors"
                >
                  {venue.website.replace(/^https?:\/\//, '')} ▶
                </a>
              </InfoRow>
              <InfoRow icon={<Clock size={16} />} label="Hours">
                <span className="text-[var(--cream)]">{venue.hours}</span>
              </InfoRow>
              {venue.freePlayNotes && (
                <InfoRow icon={<span>🎮</span>} label="Admission">
                  <span className="text-[var(--success-green)]">{venue.freePlayNotes}</span>
                </InfoRow>
              )}
            </div>
          </motion.div>

          {/* Embedded Map */}
          <motion.div
            className="pixel-border h-[300px] md:h-[400px]"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.4 }}
          >
            <VenueMap venues={[venue]} singleVenue={true} />
          </motion.div>

          {/* Highlights */}
          {venue.highlights && (
            <motion.div
              className="pixel-border p-5 bg-[var(--bg-secondary)]"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.4 }}
            >
              <h2 className="font-terminal text-2xl text-[var(--signal-orange)] mb-3">HIGHLIGHTS</h2>
              <p className="font-body text-sm text-[var(--cream)]/80 leading-relaxed">
                {venue.highlights}
              </p>
            </motion.div>
          )}

          {/* Games */}
          {venue.games.length > 0 && (
            <motion.div
              className="pixel-border p-5 bg-[var(--bg-secondary)]"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.4 }}
            >
              <h2 className="font-terminal text-2xl text-[var(--signal-orange)] mb-3">GAME SPOTLIGHT</h2>
              <div className="flex flex-wrap gap-2">
                {venue.games.map((game: string, i: number) => (
                  <span
                    key={i}
                    className="font-terminal text-base px-3 py-1 bg-[var(--bg-accent)] text-[var(--cream)] border border-[var(--burnt-sienna)]"
                  >
                    🕹 {game}
                  </span>
                ))}
              </div>
            </motion.div>
          )}
        </div>

        {/* Right column: Events + Reviews + Claim */}
        <div className="space-y-6">
          {/* Events */}
          {events.length > 0 && (
            <motion.div
              className="pixel-border p-5 bg-[var(--bg-secondary)]"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.4 }}
            >
              <h2 className="font-terminal text-2xl text-[var(--signal-orange)] mb-3">EVENTS</h2>
              <div className="space-y-3">
                {events.map((event: any) => (
                  <div key={event.id} className="border-b border-[var(--burnt-sienna)]/30 pb-3 last:border-0">
                    <p className="font-terminal text-lg text-[var(--cream)]">{event.title}</p>
                    <p className="font-body text-xs text-[var(--cream)]/50 mt-1">
                      {new Date(event.startTime).toLocaleDateString('en-US', {
                        weekday: 'long', month: 'short', day: 'numeric',
                      })}
                      {event.recurring && ` · ${event.recurring}`}
                    </p>
                    <BadgePill type="tournament" label={event.eventType} />
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* Reviews */}
          <motion.div
            className="pixel-border p-5 bg-[var(--bg-secondary)]"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.4 }}
          >
            <h2 className="font-terminal text-2xl text-[var(--signal-orange)] mb-3">
              ENTER YOUR INITIALS
            </h2>
            <p className="font-body text-xs text-[var(--cream)]/50 mb-4">
              Leave a review for {venue.name}
            </p>
            <ReviewSection venueId={rawVenue!.id} venueName={venue.name} />

            {/* Existing reviews */}
            {reviews.length > 0 && (
              <div className="mt-6 space-y-3 border-t border-[var(--burnt-sienna)]/30 pt-4">
                <p className="font-terminal text-lg text-[var(--cream)]/60 mb-2">
                  PLAYER REVIEWS ({reviews.length})
                </p>
                {reviews.map((r: any) => (
                  <div key={r.id} className="border-b border-[var(--burnt-sienna)]/20 pb-3 last:border-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-terminal text-base text-[var(--highlight-gold)]">
                        {'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}
                      </span>
                      <span className="font-terminal text-sm text-[var(--cream)]/50">
                        {r.authorName}
                      </span>
                    </div>
                    {r.comment && (
                      <p className="font-body text-xs text-[var(--cream)]/70">{r.comment}</p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </motion.div>

          {/* Claim listing */}
          <motion.div
            className="pixel-border p-5 bg-[var(--bg-secondary)] text-center"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.4 }}
          >
            <p className="font-terminal text-lg text-[var(--cream)]/60 mb-3">
              Are you the owner?
            </p>
            <button
              onClick={() => toast('Claim feature coming soon! Contact us at hello@atarinights.com')}
              className="font-terminal text-xl text-[var(--bg-primary)] bg-[var(--signal-orange)] px-4 py-2 border-2 border-[var(--burnt-sienna)] hover:bg-[var(--highlight-gold)] transition-colors w-full"
            >
              ▶ CLAIM THIS VENUE
            </button>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

function InfoRow({ icon, label, children }: { icon: React.ReactNode; label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-3">
      <span className="text-[var(--signal-orange)] mt-0.5 flex-shrink-0">{icon}</span>
      <div>
        <span className="font-terminal text-base text-[var(--cream)]/50 block">{label}</span>
        <span className="font-body text-sm">{children}</span>
      </div>
    </div>
  );
}

function ReviewSection({ venueId, venueName }: { venueId: number; venueName: string }) {
  const [rating, setRating] = useState(0);
  const [authorName, setAuthorName] = useState('');
  const [review, setReview] = useState('');
  const utils = trpc.useUtils();

  const submitReview = trpc.venues.submitReview.useMutation({
    onSuccess: () => {
      toast.success('1-UP! REVIEW SUBMITTED');
      setRating(0);
      setAuthorName('');
      setReview('');
      utils.venues.reviews.invalidate({ venueId });
      utils.venues.averageRating.invalidate({ venueId });
    },
    onError: () => {
      toast.error('Failed to submit review. Try again, Player 1.');
    },
  });

  const handleSubmit = () => {
    if (rating === 0 || !authorName.trim()) return;
    submitReview.mutate({
      venueId,
      authorName: authorName.trim(),
      rating,
      comment: review.trim() || undefined,
    });
  };

  return (
    <div>
      {/* Author name */}
      <input
        type="text"
        value={authorName}
        onChange={(e) => setAuthorName(e.target.value.slice(0, 50))}
        placeholder="YOUR NAME / INITIALS"
        className="w-full font-terminal text-base p-2 mb-3 bg-[var(--bg-primary)] text-[var(--cream)] border-2 border-[var(--burnt-sienna)] placeholder:text-[var(--cream)]/30 focus:outline-none focus:border-[var(--signal-orange)]"
        maxLength={50}
      />

      {/* Star rating */}
      <div className="flex gap-1 mb-3">
        {[1, 2, 3, 4, 5].map(star => (
          <button
            key={star}
            onClick={() => setRating(star)}
            className={`text-2xl transition-all ${
              star <= rating ? 'text-[var(--highlight-gold)]' : 'text-[var(--bg-accent)]'
            } hover:text-[var(--highlight-gold)]`}
          >
            ★
          </button>
        ))}
      </div>

      {/* Review text */}
      <textarea
        value={review}
        onChange={(e) => setReview(e.target.value.slice(0, 500))}
        placeholder="Share your experience..."
        className="w-full font-body text-sm p-3 bg-[var(--bg-primary)] text-[var(--cream)] border-2 border-[var(--burnt-sienna)] placeholder:text-[var(--cream)]/30 focus:outline-none focus:border-[var(--signal-orange)] resize-none h-24"
        maxLength={500}
      />
      <p className="font-body text-xs text-[var(--cream)]/30 mt-1 text-right">
        {review.length}/500
      </p>

      <button
        onClick={handleSubmit}
        disabled={rating === 0 || !authorName.trim() || submitReview.isPending}
        className="font-terminal text-lg text-[var(--bg-primary)] bg-[var(--signal-orange)] px-4 py-2 border-2 border-[var(--burnt-sienna)] hover:bg-[var(--highlight-gold)] transition-colors w-full mt-2 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {submitReview.isPending ? 'SUBMITTING...' : '▶ SUBMIT REVIEW'}
      </button>
    </div>
  );
}

/**
 * Injects JSON-LD structured data (LocalBusiness schema) into the page head
 * for richer Google search results.
 */
function VenueJsonLd({
  venue,
  rating,
  reviewCount,
}: {
  venue: import('@shared/venueTypes').VenueFrontend;
  rating?: { avg: number; count: number } | null;
  reviewCount: number;
}) {
  useEffect(() => {
    const id = 'venue-jsonld';
    // Remove any existing script from a previous render
    document.getElementById(id)?.remove();

    const websiteUrl = venue.website
      ? venue.website.startsWith('http')
        ? venue.website
        : `https://${venue.website}`
      : undefined;

    // Parse address into components (best-effort: "123 Main St, City, ST 12345")
    const addressParts = venue.address.split(',').map(s => s.trim());
    const streetAddress = addressParts[0] || venue.address;
    const addressLocality = venue.city;
    const addressRegion = venue.state || 'CA';

    // Determine @type based on venueType
    const types: string[] = ['LocalBusiness', 'EntertainmentBusiness'];
    if (venue.venueType?.toLowerCase().includes('bar') || venue.agePolicy === '21+') {
      types.push('BarOrPub');
    }

    const jsonLd: Record<string, any> = {
      '@context': 'https://schema.org',
      '@type': types.length === 1 ? types[0] : types,
      name: venue.name,
      url: `https://atarinights.com/venue/${venue.slug}`,
      description: venue.highlights || `${venue.name} is a ${venue.venueType} in ${venue.city}, ${venue.state}.`,
      address: {
        '@type': 'PostalAddress',
        streetAddress,
        addressLocality,
        addressRegion,
        addressCountry: 'US',
      },
      geo: {
        '@type': 'GeoCoordinates',
        latitude: venue.lat,
        longitude: venue.lng,
      },
    };

    if (venue.phone && venue.phone !== 'N/A' && venue.phone !== 'See website') {
      jsonLd.telephone = venue.phone;
    }
    if (websiteUrl) {
      jsonLd.sameAs = websiteUrl;
    }
    if (venue.hours) {
      jsonLd.openingHours = venue.hours;
    }

    // Aggregate rating
    if (rating && rating.count > 0) {
      jsonLd.aggregateRating = {
        '@type': 'AggregateRating',
        ratingValue: rating.avg.toFixed(1),
        bestRating: '5',
        worstRating: '1',
        ratingCount: rating.count,
        reviewCount: reviewCount || rating.count,
      };
    }

    // Additional properties
    if (venue.freePlay) {
      jsonLd.priceRange = 'Free Play';
    }
    if (venue.foodOnsite) {
      jsonLd.servesCuisine = 'Bar Food';
    }

    const script = document.createElement('script');
    script.id = id;
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify(jsonLd);
    document.head.appendChild(script);

    return () => {
      document.getElementById(id)?.remove();
    };
  }, [venue, rating, reviewCount]);

  return null;
}
