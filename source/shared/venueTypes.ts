/**
 * Frontend-friendly venue shape.
 * The database stores booleans as integers (0/1) and lat/lng as decimal strings.
 * This type matches what the tRPC API returns after Superjson deserialization.
 */
export interface VenueFrontend {
  id: number;
  slug: string;
  name: string;
  region: string;
  city: string;
  state: string;
  address: string;
  lat: number;
  lng: number;
  phone: string;
  website: string;
  agePolicy: 'All Ages' | '21+' | 'Mixed';
  venueType: string;
  hours: string | null;
  foodOnsite: boolean;
  pinballFocus: boolean;
  freePlay: boolean;
  freePlayNotes: string | null;
  highlights: string | null;
  games: string[];
  active: boolean;
  featured: boolean;
}

/**
 * Convert a raw DB venue row (integers for booleans, decimal strings for lat/lng) to the frontend shape.
 */
export function toVenueFrontend(raw: any): VenueFrontend {
  return {
    id: raw.id,
    slug: raw.slug,
    name: raw.name,
    region: raw.region,
    city: raw.city,
    state: raw.state ?? 'CA',
    address: raw.address,
    lat: typeof raw.lat === 'string' ? parseFloat(raw.lat) : Number(raw.lat),
    lng: typeof raw.lng === 'string' ? parseFloat(raw.lng) : Number(raw.lng),
    phone: raw.phone ?? '',
    website: raw.website ?? '',
    agePolicy: raw.agePolicy,
    venueType: raw.venueType,
    hours: raw.hours ?? null,
    foodOnsite: raw.foodOnsite === 1 || raw.foodOnsite === true,
    pinballFocus: raw.pinballFocus === 1 || raw.pinballFocus === true,
    freePlay: raw.freePlay === 1 || raw.freePlay === true,
    freePlayNotes: raw.freePlayNotes ?? null,
    highlights: raw.highlights ?? null,
    games: Array.isArray(raw.games) ? raw.games : (typeof raw.games === 'string' ? JSON.parse(raw.games) : []),
    active: raw.active === 1 || raw.active === true,
    featured: raw.featured === 1 || raw.featured === true,
  };
}
