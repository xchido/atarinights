/* Browse — Full directory with all filters exposed
   Design: Filter sidebar + card grid, retro styled */

import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { trpc } from '@/lib/trpc';
import { toVenueFrontend } from '@shared/venueTypes';
import { useAppStore } from '@/lib/store';
import VenueCard from '@/components/VenueCard';
import VenueMap from '@/components/VenueMap';
import { Filter, X, LayoutGrid, List } from 'lucide-react';

export default function Browse() {
  const {
    searchQuery, setSearchQuery,
    selectedRegion, setSelectedRegion,
    selectedAgePolicy, setSelectedAgePolicy,
    showFoodOnly, toggleFoodOnly,
    showPinballOnly, togglePinballOnly,
    showFreePlayOnly, toggleFreePlayOnly,
    sortBy, setSortBy,
    viewMode, setViewMode,
    showMap, toggleMap,
    resetFilters,
  } = useAppStore();

  const [showFilters, setShowFilters] = useState(false);

  // Fetch venues from API with server-side filtering
  const { data: rawVenues = [], isLoading } = trpc.venues.list.useQuery({
    search: searchQuery || undefined,
    region: selectedRegion !== 'All' ? selectedRegion : undefined,
    foodOnly: showFoodOnly || undefined,
    pinballOnly: showPinballOnly || undefined,
    freePlayOnly: showFreePlayOnly || undefined,
  });

  // Fetch regions from API
  const { data: dbRegions = [] } = trpc.venues.regions.useQuery();
  const regions = ['All', ...dbRegions];

  // Fetch total venue count
  const { data: totalCount = 0 } = trpc.venues.count.useQuery();

  // Convert DB rows to frontend shape and apply client-side filters
  const filteredVenues = useMemo(() => {
    let result = rawVenues.map(toVenueFrontend);

    // Age policy filter (client-side since not in API)
    if (selectedAgePolicy !== 'All') {
      result = result.filter(v => v.agePolicy === selectedAgePolicy);
    }

    // Sort
    if (sortBy === 'name') {
      result.sort((a, b) => a.name.localeCompare(b.name));
    } else if (sortBy === 'region') {
      result.sort((a, b) => a.region.localeCompare(b.region) || a.name.localeCompare(b.name));
    }

    return result;
  }, [rawVenues, selectedAgePolicy, sortBy]);

  const activeFilterCount = [
    selectedRegion !== 'All',
    selectedAgePolicy !== 'All',
    showFoodOnly,
    showPinballOnly,
    showFreePlayOnly,
  ].filter(Boolean).length;

  return (
    <div className="pb-10">
      {/* Page header */}
      <section className="border-b-2 border-[var(--burnt-sienna)] bg-[var(--bg-secondary)] py-6">
        <div className="container">
          <h1 className="font-arcade text-xs md:text-sm text-[var(--signal-orange)] glow-orange mb-2">
            BROWSE RETRO ARCADES & BARCADES
          </h1>
          <p className="font-terminal text-2xl text-[var(--cream)]">
            All Retro Arcades Near You
          </p>
        </div>
      </section>

      <div className="container py-6">
        {/* Search + controls bar */}
        <div className="flex flex-col md:flex-row gap-3 mb-6">
          <div className="flex-1 relative">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="SEARCH VENUES, GAMES, OR CITIES..."
              className="w-full font-body text-sm px-4 py-3 bg-[var(--bg-secondary)] text-[var(--cream)] border-2 border-[var(--burnt-sienna)] placeholder:text-[var(--cream)]/30 focus:outline-none focus:border-[var(--signal-orange)] transition-all"
            />
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`font-terminal text-lg px-4 py-2 border-2 transition-all flex items-center gap-2 ${
                showFilters || activeFilterCount > 0
                  ? 'border-[var(--signal-orange)] text-[var(--signal-orange)]'
                  : 'border-[var(--burnt-sienna)] text-[var(--cream)]'
              }`}
            >
              <Filter size={16} />
              FILTERS {activeFilterCount > 0 && `(${activeFilterCount})`}
            </button>
            <button
              onClick={toggleMap}
              className="font-terminal text-lg px-4 py-2 border-2 border-[var(--burnt-sienna)] text-[var(--cream)] hover:border-[var(--signal-orange)] hover:text-[var(--signal-orange)] transition-all hidden md:block"
            >
              {showMap ? '✕ MAP' : '🗺 MAP'}
            </button>
            <button
              onClick={() => setViewMode(viewMode === 'grid' ? 'list' : 'grid')}
              className="font-terminal text-lg px-3 py-2 border-2 border-[var(--burnt-sienna)] text-[var(--cream)] hover:border-[var(--signal-orange)] hover:text-[var(--signal-orange)] transition-all"
            >
              {viewMode === 'grid' ? <List size={18} /> : <LayoutGrid size={18} />}
            </button>
          </div>
        </div>

        {/* Filter panel */}
        {showFilters && (
          <motion.div
            className="pixel-border p-4 bg-[var(--bg-secondary)] mb-6"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            transition={{ duration: 0.2 }}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-terminal text-xl text-[var(--signal-orange)]">FILTER OPTIONS</h3>
              <button
                onClick={resetFilters}
                className="font-terminal text-base text-[var(--cream)]/50 hover:text-[var(--danger-red)] transition-colors flex items-center gap-1"
              >
                <X size={14} /> RESET
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Region */}
              <div>
                <label className="font-terminal text-base text-[var(--cream)]/60 block mb-1">REGION</label>
                <select
                  value={selectedRegion}
                  onChange={(e) => setSelectedRegion(e.target.value)}
                  className="w-full font-body text-sm px-3 py-2 bg-[var(--bg-primary)] text-[var(--cream)] border-2 border-[var(--burnt-sienna)] focus:outline-none focus:border-[var(--signal-orange)]"
                >
                  {regions.map(r => (
                    <option key={r} value={r}>{r}</option>
                  ))}
                </select>
              </div>

              {/* Age Policy */}
              <div>
                <label className="font-terminal text-base text-[var(--cream)]/60 block mb-1">AGE POLICY</label>
                <select
                  value={selectedAgePolicy}
                  onChange={(e) => setSelectedAgePolicy(e.target.value)}
                  className="w-full font-body text-sm px-3 py-2 bg-[var(--bg-primary)] text-[var(--cream)] border-2 border-[var(--burnt-sienna)] focus:outline-none focus:border-[var(--signal-orange)]"
                >
                  <option value="All">All</option>
                  <option value="All Ages">All Ages</option>
                  <option value="21+">21+</option>
                  <option value="Mixed">Mixed</option>
                </select>
              </div>

              {/* Sort */}
              <div>
                <label className="font-terminal text-base text-[var(--cream)]/60 block mb-1">SORT BY</label>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as 'name' | 'region')}
                  className="w-full font-body text-sm px-3 py-2 bg-[var(--bg-primary)] text-[var(--cream)] border-2 border-[var(--burnt-sienna)] focus:outline-none focus:border-[var(--signal-orange)]"
                >
                  <option value="name">Name A–Z</option>
                  <option value="region">Region</option>
                </select>
              </div>

              {/* Feature toggles */}
              <div>
                <label className="font-terminal text-base text-[var(--cream)]/60 block mb-1">FEATURES</label>
                <div className="space-y-1">
                  <FilterToggle label="🍔 Food On-Site" active={showFoodOnly} onToggle={toggleFoodOnly} />
                  <FilterToggle label="🎯 Pinball Focus" active={showPinballOnly} onToggle={togglePinballOnly} />
                  <FilterToggle label="🎮 Free Play" active={showFreePlayOnly} onToggle={toggleFreePlayOnly} />
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Results count */}
        <p className="font-terminal text-lg text-[var(--signal-orange)] mb-4">
          {isLoading ? '▓ LOADING... ▓' : `▓ SHOWING ${filteredVenues.length} OF ${totalCount} VENUES ▓`}
        </p>

        {/* Map + Grid layout */}
        <div className="flex flex-col lg:flex-row gap-6">
          {showMap && (
            <div className="lg:w-[40%] h-[350px] lg:h-[600px] lg:sticky lg:top-20 pixel-border">
              <VenueMap venues={filteredVenues} />
            </div>
          )}

          <div className="flex-1">
            {isLoading ? (
              <div className="text-center py-16">
                <p className="font-terminal text-2xl text-[var(--signal-orange)] animate-pulse">
                  LOADING VENUES...
                </p>
              </div>
            ) : filteredVenues.length === 0 ? (
              <div className="text-center py-16">
                <p className="font-arcade text-sm text-[var(--danger-red)] glow-red mb-4">GAME OVER</p>
                <p className="font-terminal text-2xl text-[var(--cream)]/60">
                  No venues found. Try a different search, Player 1.
                </p>
                <button
                  onClick={resetFilters}
                  className="font-terminal text-xl text-[var(--signal-orange)] mt-4 hover:text-[var(--highlight-gold)]"
                >
                  ▶ RESET FILTERS
                </button>
              </div>
            ) : (
              <div className={viewMode === 'grid'
                ? 'grid grid-cols-1 md:grid-cols-2 gap-4'
                : 'flex flex-col gap-3'
              }>
                {filteredVenues.map((venue, i) => (
                  <motion.div
                    key={venue.id}
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.03, duration: 0.25 }}
                  >
                    <VenueCard venue={venue} />
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function FilterToggle({ label, active, onToggle }: { label: string; active: boolean; onToggle: () => void }) {
  return (
    <button
      onClick={onToggle}
      className={`font-terminal text-sm px-2 py-0.5 border transition-all w-full text-left ${
        active
          ? 'border-[var(--signal-orange)] text-[var(--signal-orange)] bg-[var(--signal-orange)]/10'
          : 'border-[var(--burnt-sienna)]/50 text-[var(--cream)]/60 hover:text-[var(--cream)]'
      }`}
    >
      {active ? '☑' : '☐'} {label}
    </button>
  );
}
