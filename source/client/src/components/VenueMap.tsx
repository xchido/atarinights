/* VenueMap — Leaflet interactive map with retro dark tiles
   Design: CartoDB Dark Matter tiles, custom colored markers by venue type
   Homepage behaviour: map is LOCKED (no zoom, no pan, no hover flyTo)
   until user clicks the overlay to activate it. */

import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { type VenueFrontend } from '@shared/venueTypes';
import { useAppStore } from '@/lib/store';
import { Link } from 'wouter';
import { useEffect, useRef, useState } from 'react';

// Custom marker icons by venue type
function createMarkerIcon(color: string, isHighlighted: boolean = false): L.DivIcon {
  const size = isHighlighted ? 16 : 12;
  const glow = isHighlighted ? `box-shadow: 0 0 12px ${color};` : '';
  return L.divIcon({
    className: 'custom-marker',
    html: `<div style="
      width: ${size}px;
      height: ${size}px;
      background: ${color};
      border: 2px solid #F5DEB3;
      border-radius: 2px;
      ${glow}
      transform: rotate(45deg);
    "></div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -size / 2],
  });
}

function getMarkerColor(venue: VenueFrontend): string {
  if (venue.featured) return '#FFD700'; // Gold for featured
  if (venue.agePolicy === '21+') return '#FF6600'; // Orange for barcade
  if (venue.venueType === 'Museum') return '#FFD700'; // Gold for museum
  return '#44AA44'; // Green for all-ages
}

// Component to add alt text to Leaflet map tile images for SEO
function MapAccessibility({ venueCount }: { venueCount: number }) {
  const map = useMap();

  useEffect(() => {
    const container = map.getContainer();
    container.setAttribute('role', 'img');
    container.setAttribute('aria-label', `Interactive map showing ${venueCount} retro arcade venues across the United States`);

    const addAltToTiles = () => {
      const tiles = container.querySelectorAll('.leaflet-tile-pane img');
      tiles.forEach((img) => {
        if (!img.getAttribute('alt') || img.getAttribute('alt') === '') {
          img.setAttribute('alt', 'Map tile for retro arcade locations');
        }
      });
    };

    addAltToTiles();
    map.on('moveend zoomend load', addAltToTiles);

    const observer = new MutationObserver(addAltToTiles);
    const tilePane = container.querySelector('.leaflet-tile-pane');
    if (tilePane) {
      observer.observe(tilePane, { childList: true, subtree: true });
    }

    return () => {
      map.off('moveend zoomend load', addAltToTiles);
      observer.disconnect();
    };
  }, [map, venueCount]);

  return null;
}

// Component to auto-fit bounds to all venues on initial load
function FitBoundsOnLoad({ venues }: { venues: VenueFrontend[] }) {
  const map = useMap();
  const hasFitted = useRef(false);

  useEffect(() => {
    if (hasFitted.current || venues.length === 0) return;
    hasFitted.current = true;

    const bounds = L.latLngBounds(venues.map(v => [v.lat, v.lng] as [number, number]));
    map.fitBounds(bounds, { padding: [30, 30], maxZoom: 10 });
  }, [map, venues]);

  return null;
}

// Component to lock ALL map interactions until user clicks the overlay
function LockMapUntilClick({ onActivate }: { onActivate: () => void }) {
  const map = useMap();

  useEffect(() => {
    // Disable everything
    map.dragging.disable();
    map.scrollWheelZoom.disable();
    map.doubleClickZoom.disable();
    map.touchZoom.disable();
    map.boxZoom.disable();
    map.keyboard.disable();

    // Hide zoom controls while locked
    const container = map.getContainer();
    const zoomControl = container.querySelector('.leaflet-control-zoom') as HTMLElement;
    if (zoomControl) zoomControl.style.display = 'none';
  }, [map]);

  // When activated, re-enable everything
  useEffect(() => {
    return () => {
      // cleanup: re-enable on unmount (when overlay is removed)
      map.dragging.enable();
      map.scrollWheelZoom.enable();
      map.doubleClickZoom.enable();
      map.touchZoom.enable();
      map.boxZoom.enable();
      map.keyboard.enable();

      const container = map.getContainer();
      const zoomControl = container.querySelector('.leaflet-control-zoom') as HTMLElement;
      if (zoomControl) zoomControl.style.display = '';
    };
  }, [map]);

  return null;
}

// Component to handle map fly-to on venue selection (only when map is activated)
function MapController({ venues, selectedId, active }: { venues: VenueFrontend[]; selectedId: number | null; active: boolean }) {
  const map = useMap();

  useEffect(() => {
    if (!active) return; // Don't fly when map is locked
    if (selectedId) {
      const venue = venues.find(v => v.id === selectedId);
      if (venue) {
        map.flyTo([venue.lat, venue.lng], 14, { duration: 0.5 });
      }
    }
  }, [selectedId, venues, map, active]);

  return null;
}

interface VenueMapProps {
  venues: VenueFrontend[];
  center?: [number, number];
  zoom?: number;
  singleVenue?: boolean;
  className?: string;
}

export default function VenueMap({
  venues: venueList,
  center = [36.7783, -119.4179],
  zoom = 6,
  singleVenue = false,
  className = '',
}: VenueMapProps) {
  const { hoveredVenueId, setSelectedVenueId } = useAppStore();
  const [mapActivated, setMapActivated] = useState(singleVenue); // Single venue pages are always active

  if (venueList.length === 0) return null;

  // Auto-center on single venue
  const mapCenter = singleVenue && venueList.length === 1
    ? [venueList[0].lat, venueList[0].lng] as [number, number]
    : center;
  const mapZoom = singleVenue ? 15 : zoom;

  return (
    <div className="relative w-full h-full">
      <MapContainer
        center={mapCenter}
        zoom={mapZoom}
        className={`w-full h-full min-h-[300px] ${className}`}
        scrollWheelZoom={false}
        zoomControl={true}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/">CARTO</a>'
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        />

        <MapAccessibility venueCount={venueList.length} />
        {!singleVenue && <FitBoundsOnLoad venues={venueList} />}
        {!mapActivated && <LockMapUntilClick onActivate={() => setMapActivated(true)} />}
        {!singleVenue && <MapController venues={venueList} selectedId={hoveredVenueId} active={mapActivated} />}

        {venueList.map(venue => {
          const isHighlighted = mapActivated && hoveredVenueId === venue.id;
          const color = getMarkerColor(venue);
          const icon = createMarkerIcon(color, isHighlighted);

          return (
            <Marker
              key={venue.id}
              position={[venue.lat, venue.lng]}
              icon={icon}
              eventHandlers={{
                click: () => {
                  if (mapActivated) {
                    setSelectedVenueId(venue.id);
                  }
                },
              }}
            >
              {mapActivated && (
                <Popup>
                  <div className="font-body text-sm min-w-[180px]">
                    <p className="font-arcade text-[8px] text-[var(--signal-orange)] mb-1">
                      {venue.name}
                    </p>
                    <p className="font-terminal text-base text-[var(--cream)]/80 mb-1">
                      {venue.city} · {venue.agePolicy}
                    </p>
                    <Link
                      href={`/venue/${venue.slug}`}
                      className="font-terminal text-base text-[var(--signal-orange)] hover:text-[var(--highlight-gold)]"
                    >
                      ▶ VIEW VENUE
                    </Link>
                  </div>
                </Popup>
              )}
            </Marker>
          );
        })}
      </MapContainer>

      {/* Click-to-activate overlay — only shown on multi-venue maps */}
      {!singleVenue && !mapActivated && (
        <div
          onClick={() => setMapActivated(true)}
          className="absolute inset-0 z-[1000] flex items-center justify-center cursor-pointer bg-black/20 hover:bg-black/10 transition-colors"
        >
          <div className="font-terminal text-lg md:text-xl text-[var(--cream)] bg-[var(--bg-primary)]/80 border-2 border-[var(--signal-orange)] px-6 py-3 animate-pulse pointer-events-none">
            CLICK TO ACTIVATE MAP
          </div>
        </div>
      )}
    </div>
  );
}
