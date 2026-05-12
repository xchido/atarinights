# SEO Audit - Homepage Images

Total images on page: 14 (not 15 as reported — splash screen adds 1 more = 15)
Images with alt text: 1 (California Arcade Map) + 1 (Arcade Cabinet on splash)
Images missing alt text: 13

## Breakdown:
- Image 0: Hero banner (cloudfront) — alt="" — NEEDS: "Retro pixel art California arcade scene at sunset"
- Images 1-12: Leaflet map tiles (basemaps.cartocdn.com) — alt="" — These are 12 map tiles rendered by Leaflet
- Image 13: California map pixel art — alt="California Arcade Map" — OK

## The 15th image (splash screen):
- Arcade Cabinet image — alt="Arcade Cabinet" — OK

## Strategy:
1. Hero banner: Add descriptive alt text in Home.tsx
2. Map tiles: Leaflet renders these with alt="" by default. Add role="img" and aria-label to the map container
3. Title: Current is "AtariNights — California's Retro Arcade Directory" (49 chars) — BUT document.title shows only 15 chars, need to set it via useEffect
4. Keywords: Add meta keywords tag
