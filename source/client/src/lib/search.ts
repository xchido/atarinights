import Fuse from 'fuse.js';
import { venues, type Venue } from './venueData';

const fuseOptions = {
  keys: [
    { name: 'name', weight: 0.4 },
    { name: 'city', weight: 0.2 },
    { name: 'region', weight: 0.15 },
    { name: 'highlights', weight: 0.1 },
    { name: 'games', weight: 0.15 },
  ],
  threshold: 0.35,
  includeScore: true,
};

const fuse = new Fuse(venues, fuseOptions);

export function searchVenues(query: string): Venue[] {
  if (!query.trim()) return venues;
  const results = fuse.search(query);
  return results.map(r => r.item);
}

export function filterVenues(
  venueList: Venue[],
  filters: {
    region?: string;
    agePolicy?: string;
    foodOnly?: boolean;
    pinballOnly?: boolean;
    freePlayOnly?: boolean;
  }
): Venue[] {
  return venueList.filter(v => {
    if (filters.region && filters.region !== 'All' && v.region !== filters.region) return false;
    if (filters.agePolicy && filters.agePolicy !== 'All' && v.agePolicy !== filters.agePolicy) return false;
    if (filters.foodOnly && !v.foodOnsite) return false;
    if (filters.pinballOnly && !v.pinballFocus) return false;
    if (filters.freePlayOnly && !v.freePlay) return false;
    return true;
  });
}

export function sortVenues(venueList: Venue[], sortBy: 'name' | 'region'): Venue[] {
  return [...venueList].sort((a, b) => {
    if (sortBy === 'name') return a.name.localeCompare(b.name);
    if (sortBy === 'region') return a.region.localeCompare(b.region) || a.name.localeCompare(b.name);
    return 0;
  });
}

// Haversine distance in miles
export function getDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 3959; // Earth radius in miles
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}
