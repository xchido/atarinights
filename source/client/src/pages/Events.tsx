/* Events — Event listings with filters
   Design: Calendar-style list with venue links, retro styled */

import { useState, useMemo } from 'react';
import { Link } from 'wouter';
import { motion } from 'framer-motion';
import { trpc } from '@/lib/trpc';
import BadgePill from '@/components/BadgePill';
import { Calendar, MapPin } from 'lucide-react';
import { toast } from 'sonner';

const eventTypes = ['All', 'Tournament', 'Free Play Night', 'Special Event'];

export default function Events() {
  const [selectedType, setSelectedType] = useState('All');

  // Fetch all events from API
  const { data: allEvents = [], isLoading } = trpc.venues.events.useQuery();

  const filteredEvents = useMemo(() => {
    if (selectedType === 'All') return allEvents;
    return allEvents.filter((e: any) => e.eventType === selectedType);
  }, [allEvents, selectedType]);

  return (
    <div className="pb-10">
      {/* Page header */}
      <section className="border-b-2 border-[var(--burnt-sienna)] bg-[var(--bg-secondary)] py-6">
        <div className="container">
          <h1 className="font-arcade text-xs md:text-sm text-[var(--signal-orange)] glow-orange mb-2">
            RETRO ARCADE EVENTS & TOURNAMENTS
          </h1>
          <p className="font-terminal text-2xl text-[var(--cream)]">
            Tournaments, Free Play Nights & Special Events Near You
          </p>
        </div>
      </section>

      <div className="container py-6">
        {/* Filter pills */}
        <div className="flex flex-wrap gap-2 mb-6">
          {eventTypes.map(type => (
            <button
              key={type}
              onClick={() => setSelectedType(type)}
              className={`font-terminal text-lg px-4 py-1.5 border-2 transition-all ${
                selectedType === type
                  ? 'border-[var(--signal-orange)] bg-[var(--signal-orange)] text-[var(--bg-primary)]'
                  : 'border-[var(--burnt-sienna)] text-[var(--cream)] hover:border-[var(--signal-orange)]'
              }`}
            >
              {type === 'All' ? '🎮 ALL' : type === 'Tournament' ? '🏆 TOURNAMENTS' : type === 'Free Play Night' ? '🕹 FREE PLAY' : '⭐ SPECIAL'}
            </button>
          ))}
        </div>

        {/* Events list */}
        {isLoading ? (
          <div className="text-center py-16">
            <p className="font-terminal text-2xl text-[var(--signal-orange)] animate-pulse">
              LOADING EVENTS...
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredEvents.map((event: any, i: number) => {
              const date = new Date(event.startTime);

              return (
                <motion.div
                  key={event.id}
                  className="pixel-border p-5 bg-[var(--bg-secondary)] hover:shadow-[0_0_16px_rgba(255,102,0,0.3)] transition-shadow"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05, duration: 0.3 }}
                >
                  <div className="flex flex-col md:flex-row md:items-center gap-4">
                    {/* Date block */}
                    <div className="flex-shrink-0 text-center md:w-20">
                      <div className="font-terminal text-3xl text-[var(--signal-orange)]">
                        {date.getDate()}
                      </div>
                      <div className="font-terminal text-lg text-[var(--cream)]/60">
                        {date.toLocaleDateString('en-US', { month: 'short' }).toUpperCase()}
                      </div>
                    </div>

                    {/* Event info */}
                    <div className="flex-1">
                      <h3 className="font-terminal text-2xl text-[var(--cream)] mb-1">
                        {event.title}
                      </h3>
                      <p className="font-body text-sm text-[var(--cream)]/60 mb-2">
                        {event.description}
                      </p>
                      <div className="flex flex-wrap items-center gap-3">
                        <BadgePill type="tournament" label={event.eventType} />
                        {event.recurring && (
                          <span className="font-terminal text-sm text-[var(--cream)]/40">
                            <Calendar className="inline w-3 h-3 mr-1" />
                            {event.recurring}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Venue link */}
                    {event.venueSlug && (
                      <Link href={`/venue/${event.venueSlug}`}>
                        <div className="flex items-center gap-2 font-terminal text-lg text-[var(--signal-orange)] hover:text-[var(--highlight-gold)] transition-colors cursor-pointer">
                          <MapPin size={16} />
                          {event.venueName} ▶
                        </div>
                      </Link>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}

        {/* Submit event CTA */}
        <div className="text-center mt-8">
          <p className="font-terminal text-xl text-[var(--cream)]/60 mb-3">
            Running an event at your arcade?
          </p>
          <Link href="/submit-event">
            <span className="font-terminal text-xl text-[var(--bg-primary)] bg-[var(--signal-orange)] px-6 py-2 border-2 border-[var(--burnt-sienna)] hover:bg-[var(--highlight-gold)] transition-colors inline-block cursor-pointer">
              ▶ SUBMIT AN EVENT
            </span>
          </Link>
        </div>
      </div>
    </div>
  );
}
