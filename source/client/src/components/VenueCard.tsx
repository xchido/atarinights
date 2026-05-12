/* VenueCard — Venue listing card with pixel border
   Design: Uniform height cards with optional "MORE" expand toggle.
   Walnut card with burnt sienna border, phosphor glow on hover,
   badge pills, open status, quick info */

import { useState } from 'react';
import { Link } from 'wouter';
import { type VenueFrontend } from '@shared/venueTypes';
import { useAppStore } from '@/lib/store';
import { motion, AnimatePresence } from 'framer-motion';
import BadgePill from './BadgePill';

interface VenueCardProps {
  venue: VenueFrontend;
  distance?: number;
  /** Start with details expanded (no animation on mount) */
  defaultExpanded?: boolean;
  /** Hide the MORE/LESS toggle button entirely */
  hideToggle?: boolean;
}

export default function VenueCard({ venue, distance, defaultExpanded = false, hideToggle = false }: VenueCardProps) {
  const { hoveredVenueId, setHoveredVenueId } = useAppStore();
  const isHovered = hoveredVenueId === venue.id;
  const [expanded, setExpanded] = useState(defaultExpanded);

  return (
    <motion.div
      onMouseEnter={() => setHoveredVenueId(venue.id)}
      onMouseLeave={() => setHoveredVenueId(null)}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div
        className={`flex flex-col transition-all duration-300 ${
          venue.featured ? 'pixel-border-gold' : 'pixel-border'
        } ${isHovered ? 'shadow-[0_0_24px_rgba(255,102,0,0.4)]' : ''}`}
        style={{
          background: isHovered
            ? 'linear-gradient(135deg, #5C3D1E 0%, #3B2314 100%)'
            : 'linear-gradient(135deg, #3B2314 0%, #2A1A0E 100%)',
          minHeight: '200px',
        }}
      >
        {/* Top section — always visible, links to venue */}
        <Link href={`/venue/${venue.slug}`}>
          <div className="p-4 cursor-pointer">
            {/* Featured badge */}
            {venue.featured && (
              <div className="font-terminal text-sm text-[var(--highlight-gold)] mb-2">
                ★ FEATURED VENUE
              </div>
            )}

            {/* Venue name */}
            <h3 className="font-arcade text-[9px] md:text-[10px] text-[var(--signal-orange)] glow-orange mb-2 leading-relaxed">
              {venue.name}
            </h3>

            {/* Region & City */}
            <p className="font-terminal text-lg text-[var(--cream)]/80 mb-3">
              {venue.city}, {venue.region}
            </p>

            {/* Badges */}
            <div className="flex flex-wrap gap-1.5">
              <BadgePill type={venue.agePolicy === '21+' ? '21+' : venue.agePolicy === 'Mixed' ? 'mixed' : 'all-ages'} />
              {venue.pinballFocus && <BadgePill type="pinball" />}
              {venue.freePlay && <BadgePill type="free-play" />}
              {venue.foodOnsite && <BadgePill type="food" />}
            </div>
          </div>
        </Link>

        {/* Expandable details — shown by default when defaultExpanded is true */}
        {defaultExpanded ? (
          <div className="px-4 pb-2 border-t border-[var(--burnt-sienna)]/40 pt-3">
            {venue.hours && (
              <p className="font-body text-xs text-[var(--cream)]/50 mb-2">
                {venue.hours}
              </p>
            )}
            {venue.freePlayNotes && (
              <p className="font-terminal text-sm text-[var(--success-green)] mb-2">
                {venue.freePlayNotes}
              </p>
            )}
            {distance !== undefined && (
              <p className="font-terminal text-sm text-[var(--highlight-gold)] mb-2">
                📍 {distance.toFixed(1)} mi away
              </p>
            )}
            <Link href={`/venue/${venue.slug}`}>
              <span className="font-terminal text-base text-[var(--signal-orange)] hover:text-[var(--highlight-gold)] transition-colors">
                ▶ VIEW VENUE
              </span>
            </Link>
          </div>
        ) : (
          <AnimatePresence>
            {expanded && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.25 }}
                className="overflow-hidden"
              >
                <div className="px-4 pb-2 border-t border-[var(--burnt-sienna)]/40 pt-3">
                  {venue.hours && (
                    <p className="font-body text-xs text-[var(--cream)]/50 mb-2">
                      {venue.hours}
                    </p>
                  )}
                  {venue.freePlayNotes && (
                    <p className="font-terminal text-sm text-[var(--success-green)] mb-2">
                      {venue.freePlayNotes}
                    </p>
                  )}
                  {distance !== undefined && (
                    <p className="font-terminal text-sm text-[var(--highlight-gold)] mb-2">
                      📍 {distance.toFixed(1)} mi away
                    </p>
                  )}
                  <Link href={`/venue/${venue.slug}`}>
                    <span className="font-terminal text-base text-[var(--signal-orange)] hover:text-[var(--highlight-gold)] transition-colors">
                      ▶ VIEW VENUE
                    </span>
                  </Link>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        )}

        {/* MORE / LESS toggle — hidden when hideToggle is true */}
        {!hideToggle && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              setExpanded(!expanded);
            }}
            className="mt-auto px-4 py-2 border-t border-[var(--burnt-sienna)]/30 font-terminal text-sm text-[var(--cream)]/60 hover:text-[var(--signal-orange)] transition-colors text-center w-full"
          >
            {expanded ? '▲ LESS' : '▼ MORE'}
          </button>
        )}
      </div>
    </motion.div>
  );
}
