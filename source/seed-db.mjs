import 'dotenv/config';
import mysql from 'mysql2/promise';

function slugify(name) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

const venuesData = [
  {
    name: 'EightyTwo', slug: slugify('EightyTwo'), region: 'LA Area', city: 'Los Angeles', state: 'CA',
    address: '707 E 4th Pl, Los Angeles 90013', lat: 34.0397, lng: -118.2326,
    phone: '(213) 626-8200', website: 'https://eightytwo.la', agePolicy: '21+', venueType: 'Barcade',
    hours: 'Tue–Fri 5pm–2am · Sat–Sun 2pm–2am · Mon closed', foodOnsite: 1, pinballFocus: 1, freePlay: 0,
    freePlayNotes: 'Free entry',
    highlights: '55+ rotating vintage pinball & arcade machines · full craft bar · 10 draft beers · nightly DJs · 3,000 sq ft outdoor patio · pinball tournaments Tuesdays',
    games: ['Pinball', 'Pac-Man', 'Galaga', 'Street Fighter II', 'Donkey Kong'], active: 1, featured: 1,
  },
  {
    name: 'Barcade', slug: slugify('Barcade LA'), region: 'LA Area', city: 'Los Angeles', state: 'CA',
    address: '5684 York Blvd, Los Angeles 90042', lat: 34.1105, lng: -118.2032,
    phone: '(323) 274-4798', website: 'https://barcade.com', agePolicy: 'Mixed', venueType: 'Barcade',
    hours: 'Mon–Fri 4pm–2am · Sat–Sun 12pm–2am', foodOnsite: 1, pinballFocus: 1, freePlay: 1,
    freePlayNotes: 'Tokens included with drinks',
    highlights: 'National barcade chain · 50+ vintage arcade games · rotating craft beer selection · bar food menu · Highland Park neighborhood',
    games: ['Pac-Man', 'Galaga', 'Donkey Kong', 'Frogger', 'Centipede', 'Asteroids'], active: 1, featured: 0,
  },
  {
    name: 'Player One', slug: slugify('Player One'), region: 'LA Area', city: 'North Hollywood', state: 'CA',
    address: '5126 Lankershim Blvd, North Hollywood 91601', lat: 34.1697, lng: -118.3767,
    phone: '(818) 358-4451', website: 'https://playeronearcadebar.com', agePolicy: '21+', venueType: 'Barcade',
    hours: 'Tue–Thu 5pm–12am · Fri–Sat 5pm–2am · Sun 3pm–12am · Mon closed', foodOnsite: 1, pinballFocus: 1, freePlay: 0,
    freePlayNotes: 'Coin-operated',
    highlights: 'Themed cocktails inspired by classic games · retro console stations · regular gaming tournaments · NoHo Arts District location',
    games: ['Street Fighter', 'Mortal Kombat', 'NBA Jam', 'Tekken', 'Marvel vs Capcom'], active: 1, featured: 0,
  },
  {
    name: "Walt's Bar", slug: slugify("Walts Bar"), region: 'LA Area', city: 'Los Angeles', state: 'CA',
    address: '4680 Eagle Rock Blvd, Los Angeles 90041', lat: 34.1397, lng: -118.2097,
    phone: '(323) 739-6767', website: 'https://waltsbar.com', agePolicy: '21+', venueType: 'Barcade',
    hours: 'Daily 5pm–2am', foodOnsite: 0, pinballFocus: 1, freePlay: 0,
    freePlayNotes: 'Coin-operated',
    highlights: 'Neighborhood dive bar with pinball & arcade games · Eagle Rock · laid-back atmosphere · cheap drinks · jukebox',
    games: ['Pinball', 'Ms. Pac-Man', 'Galaga'], active: 1, featured: 0,
  },
  {
    name: 'Blipsy Bar', slug: slugify('Blipsy Bar'), region: 'LA Area', city: 'Los Angeles', state: 'CA',
    address: '369 N Western Ave, Los Angeles 90004', lat: 34.0794, lng: -118.3087,
    phone: '(323) 461-7067', website: 'https://instagram.com/blipsybar', agePolicy: '21+', venueType: 'Barcade',
    hours: 'Daily 8pm–2am', foodOnsite: 0, pinballFocus: 1, freePlay: 0,
    freePlayNotes: 'Coin-operated',
    highlights: 'Former pizza parlor turned dive barcade · classic arcade games · pinball · strong drinks · eclectic East Hollywood vibes',
    games: ['Pinball', 'Pac-Man', 'Space Invaders'], active: 1, featured: 0,
  },
  {
    name: 'Neon Retro Arcade', slug: slugify('Neon Retro Arcade'), region: 'LA Area', city: 'Pasadena', state: 'CA',
    address: '28 S Raymond Ave, Pasadena 91105', lat: 34.1447, lng: -118.1514,
    phone: '(626) 568-2924', website: 'https://neonretroarcade.com', agePolicy: 'All Ages', venueType: 'Arcade',
    hours: 'Mon–Thu 11am–11pm · Fri–Sat 11am–12am · Sun 11am–10pm', foodOnsite: 0, pinballFocus: 1, freePlay: 1,
    freePlayNotes: '$15/hr unlimited play',
    highlights: '50+ classic arcade games & pinball all on free play · family-friendly · Old Town Pasadena · birthday party packages · neon-lit atmosphere',
    games: ['Pac-Man', 'Galaga', 'Space Invaders', 'Donkey Kong', 'Frogger', 'Pinball'], active: 1, featured: 1,
  },
  {
    name: 'Vintage Arcade Superstore', slug: slugify('Vintage Arcade Superstore'), region: 'LA Area', city: 'Glendale', state: 'CA',
    address: '4334 San Fernando Rd, Glendale 91204', lat: 34.1397, lng: -118.2557,
    phone: '(818) 246-2255', website: 'https://vintagearcade.net', agePolicy: 'All Ages', venueType: 'Arcade',
    hours: 'Mon–Sat 11am–7pm · Sun 12pm–5pm', foodOnsite: 0, pinballFocus: 1, freePlay: 1,
    freePlayNotes: 'Free to play showroom',
    highlights: 'Buy, sell & play vintage arcade machines · massive showroom · restoration services · free to play while browsing · collector paradise',
    games: ['Pac-Man', 'Galaga', 'Defender', 'Robotron', 'Tempest', 'Asteroids'], active: 1, featured: 0,
  },
  {
    name: 'Coin-Op Game Room — North Park', slug: slugify('Coin-Op Game Room North Park'), region: 'San Diego', city: 'San Diego', state: 'CA',
    address: '3926 30th St, San Diego 92104', lat: 32.7451, lng: -117.1296,
    phone: '(619) 255-8523', website: 'https://coinopgameroom.com', agePolicy: '21+', venueType: 'Barcade',
    hours: 'Mon–Thu 4pm–12am · Fri 4pm–2am · Sat 11am–2am · Sun 11am–12am', foodOnsite: 1, pinballFocus: 1, freePlay: 1,
    freePlayNotes: 'Quarters 50¢–$1',
    highlights: '40+ classic arcade games · pinball · artisan pizza · craft cocktails & local beers · North Park neighborhood · outdoor patio',
    games: ['Pac-Man', 'Street Fighter II', 'NBA Jam', 'Pinball', 'Skee-Ball'], active: 1, featured: 0,
  },
  {
    name: 'Coin-Op Game Room — Gaslamp', slug: slugify('Coin-Op Game Room Gaslamp'), region: 'San Diego', city: 'San Diego', state: 'CA',
    address: '789 Sixth Ave, San Diego 92101', lat: 32.7157, lng: -117.1611,
    phone: '(619) 546-6441', website: 'https://coinopgameroom.com', agePolicy: '21+', venueType: 'Barcade',
    hours: 'Mon–Thu 4pm–12am · Fri 4pm–2am · Sat 11am–2am · Sun 11am–12am', foodOnsite: 1, pinballFocus: 1, freePlay: 1,
    freePlayNotes: 'Quarters 50¢–$1',
    highlights: '40+ classic arcade games · pinball · artisan pizza · craft cocktails · Gaslamp Quarter location · two floors',
    games: ['Pac-Man', 'Galaga', 'Mortal Kombat', 'Pinball', 'Air Hockey'], active: 1, featured: 0,
  },
  {
    name: 'Arcade Monsters San Diego', slug: slugify('Arcade Monsters San Diego'), region: 'San Diego', city: 'San Diego', state: 'CA',
    address: '704 J St, San Diego 92101', lat: 32.7162, lng: -117.1584,
    phone: '(888) 652-5055', website: 'https://arcademonsters.com', agePolicy: 'All Ages', venueType: 'Arcade',
    hours: 'Check website for current hours', foodOnsite: 1, pinballFocus: 1, freePlay: 1,
    freePlayNotes: 'Unlimited wristbands',
    highlights: '13,000 sq ft · 2 floors · 200+ arcade games · 19 pinball machines · blacklight murals & anime art · restaurant & full bar · party rooms',
    games: ['Pac-Man', 'Street Fighter', 'Dance Dance Revolution', 'Pinball', 'Mario Kart'], active: 1, featured: 1,
  },
  {
    name: "Captain's Arcade Showroom", slug: slugify("Captains Arcade Showroom"), region: 'Orange County', city: 'Orange County', state: 'CA',
    address: 'Orange County, CA (see website for address)', lat: 33.7879, lng: -117.8531,
    phone: 'See website', website: 'https://captainsarcadeshowroom.com', agePolicy: 'All Ages', venueType: 'Arcade',
    hours: 'By appointment / event days (check website)', foodOnsite: 0, pinballFocus: 1, freePlay: 0,
    freePlayNotes: 'Pay per play',
    highlights: '70+ new & refurbished pinball machines for sale & play · official Stern Pinball distributor · event space available',
    games: ['Pinball'], active: 1, featured: 0,
  },
  {
    name: 'Arcade 2084', slug: slugify('Arcade 2084'), region: 'Orange County', city: 'Anaheim', state: 'CA',
    address: 'Anaheim Packing House area (check social)', lat: 33.8366, lng: -117.9143,
    phone: 'N/A', website: 'https://instagram.com/arcade2084', agePolicy: 'All Ages', venueType: 'Arcade',
    hours: 'Select weekends only — check social media in advance', foodOnsite: 0, pinballFocus: 1, freePlay: 1,
    freePlayNotes: '$10 all-night',
    highlights: 'Private golden-age 1980s collection in immaculate condition · $10 = free play all night · pinball + console center (Atari, Nintendo) · 80s soundtrack',
    games: ['Pac-Man', 'Galaga', 'Donkey Kong', 'Atari 2600', 'Nintendo NES', 'Pinball'], active: 1, featured: 0,
  },
  {
    name: 'Retrovolt Arcade', slug: slugify('Retrovolt Arcade'), region: 'Inland Empire', city: 'Calimesa', state: 'CA',
    address: '544 Myrtlewood Dr, Calimesa 92320', lat: 34.0019, lng: -117.0589,
    phone: '(951) 675-7582', website: 'https://retrovoltarcade.com', agePolicy: 'All Ages', venueType: 'Arcade',
    hours: 'Wed–Fri 5pm–11pm · Sat–Sun 11am–11pm · Mon–Tue closed', foodOnsite: 0, pinballFocus: 1, freePlay: 1,
    freePlayNotes: '$10/hr or day pass',
    highlights: '44 arcade games + 24 pinball all on free play · family-friendly · private party room · owner-operated & passionate about preservation',
    games: ['Pac-Man', 'Galaga', 'Pinball', 'Donkey Kong', 'Space Invaders'], active: 1, featured: 0,
  },
  {
    name: 'Emporium Arcade Bar', slug: slugify('Emporium Arcade Bar'), region: 'San Francisco', city: 'San Francisco', state: 'CA',
    address: '616 Divisadero St, San Francisco 94117', lat: 37.7749, lng: -122.4371,
    phone: '(415) 295-5312', website: 'https://emporiumarcadebar.com', agePolicy: '21+', venueType: 'Barcade',
    hours: 'Mon–Fri 4pm–2am · Sat–Sun 2pm–2am', foodOnsite: 1, pinballFocus: 1, freePlay: 0,
    freePlayNotes: 'Tokens $0.25',
    highlights: 'Inside 100-yr-old Harding Theater · largest arcade selection in SF · pinball, pool, air hockey, shuffleboard, skee-ball, foosball · nightly DJs · live stage',
    games: ['Pinball', 'Pool', 'Air Hockey', 'Skee-Ball', 'Pac-Man', 'Street Fighter'], active: 1, featured: 0,
  },
  {
    name: 'Free Gold Watch', slug: slugify('Free Gold Watch'), region: 'San Francisco', city: 'San Francisco', state: 'CA',
    address: '1767 Waller St, San Francisco 94117', lat: 37.7694, lng: -122.4481,
    phone: '(415) 876-4444', website: 'https://freegoldwatch.com', agePolicy: 'All Ages', venueType: 'Arcade',
    hours: 'Mon–Tue 10am–7pm · Wed–Thu 10am–8pm · Fri 10am–7pm · Sat–Sun 1pm–6/7pm', foodOnsite: 0, pinballFocus: 1, freePlay: 0,
    freePlayNotes: 'Pay per play',
    highlights: "60+ pinball machines — most in SF · hybrid screen-print shop & arcade · 'Secret Ju-Ju Gallery' vintage loan machines from Pacific Pinball Museum",
    games: ['Pinball'], active: 1, featured: 0,
  },
  {
    name: 'Musée Mécanique', slug: slugify('Musee Mecanique'), region: 'San Francisco', city: 'San Francisco', state: 'CA',
    address: "Pier 45, Fisherman's Wharf, SF 94133", lat: 37.8099, lng: -122.4153,
    phone: '(415) 346-2000', website: 'https://museemecanique.com', agePolicy: 'All Ages', venueType: 'Museum',
    hours: 'Daily 10am–8pm', foodOnsite: 0, pinballFocus: 1, freePlay: 1,
    freePlayNotes: 'Free admission',
    highlights: '300+ mechanical machines from 1800s–present · free entry · pay per machine · penny arcade relics, fortune tellers, vintage pinball · historic SF institution since 1933',
    games: ['Vintage Mechanical Games', 'Pinball', 'Fortune Tellers', 'Penny Arcade'], active: 1, featured: 0,
  },
  {
    name: 'Pacific Pinball Museum', slug: slugify('Pacific Pinball Museum'), region: 'Bay Area', city: 'Alameda', state: 'CA',
    address: '1510 Webster St, Alameda 94501', lat: 37.7721, lng: -122.2477,
    phone: '(510) 769-1349', website: 'https://pacificpinball.org', agePolicy: 'All Ages', venueType: 'Museum',
    hours: 'Tue–Thu 11am–9pm · Fri–Sat 11am–10pm · Sun 11am–9pm · Mon closed', foodOnsite: 0, pinballFocus: 1, freePlay: 1,
    freePlayNotes: 'Unlimited (admission)',
    highlights: '100+ playable pinball machines 1940s–present · 5 chronological rooms · non-profit · rotating exhibits · STEAM education · leagues & family programs',
    games: ['Pinball'], active: 1, featured: 0,
  },
  {
    name: 'High Scores Arcade — Alameda', slug: slugify('High Scores Arcade Alameda'), region: 'Bay Area', city: 'Alameda', state: 'CA',
    address: '1414 Park St, Alameda 94501', lat: 37.7762, lng: -122.2416,
    phone: '(609) 468-3083', website: 'https://highscoresarcade.com', agePolicy: 'All Ages', venueType: 'Arcade',
    hours: 'Thu 5pm–10pm · Fri 3pm–12am · Sat–Sun 12:30pm–12am · Mon–Wed closed', foodOnsite: 0, pinballFocus: 1, freePlay: 1,
    freePlayNotes: '$10/hr unlimited',
    highlights: "170+ game collection (one of West Coast's largest) · 40+ on floor at a time · cheap beer & seltzer for adults · Donkey Kong, Tron, Spy Hunter, Neo Geo",
    games: ['Donkey Kong', 'Tron', 'Spy Hunter', 'Neo Geo', 'Pac-Man', 'Galaga'], active: 1, featured: 0,
  },
  {
    name: 'High Scores Arcade — Monterey', slug: slugify('High Scores Arcade Monterey'), region: 'Central Coast', city: 'Monterey', state: 'CA',
    address: '459 Alvarado St, Monterey 93940', lat: 36.6002, lng: -121.8947,
    phone: '(609) 468-3083', website: 'https://highscoresarcade.com', agePolicy: 'All Ages', venueType: 'Arcade',
    hours: 'Check website for current hours', foodOnsite: 0, pinballFocus: 1, freePlay: 1,
    freePlayNotes: '$10/hr unlimited',
    highlights: 'Sister location to Alameda · 40+ games from same massive 170+ collection · $10/hr unlimited play · opened 2023 · excellent Central Coast destination',
    games: ['Pac-Man', 'Galaga', 'Donkey Kong', 'Street Fighter'], active: 1, featured: 0,
  },
  {
    name: 'Pixels Arcade & Taproom', slug: slugify('Pixels Arcade Taproom'), region: 'Bay Area', city: 'San Rafael', state: 'CA',
    address: '1137 4th St, San Rafael 94901', lat: 37.9735, lng: -122.5310,
    phone: '(415) 785-3125', website: 'https://pixelsarcadetaproom.com', agePolicy: 'Mixed', venueType: 'Barcade',
    hours: 'Mon 6pm–10pm · Tue–Thu 3pm–10pm · Fri 1pm–11pm · Sat–Sun 11am–10/11pm', foodOnsite: 1, pinballFocus: 1, freePlay: 1,
    freePlayNotes: '$10–12/hr free play',
    highlights: "Marin County's only retro arcade taproom · 30+ arcade games · 12 pinball machines · console lounge · self-pour craft beer · wood-fired pizza · karaoke nights",
    games: ['Pac-Man', 'Pinball', 'Console Games', 'Galaga'], active: 1, featured: 0,
  },
  {
    name: 'Coin-Op Game Room — Sacramento', slug: slugify('Coin-Op Game Room Sacramento'), region: 'Sacramento', city: 'Sacramento', state: 'CA',
    address: '908 K St, Sacramento 95814', lat: 38.5816, lng: -121.4944,
    phone: '(916) 661-6983', website: 'https://coinopgameroom.com', agePolicy: '21+', venueType: 'Barcade',
    hours: 'Tue–Thu 5pm–12am · Fri 5pm–2am · Sat 2pm–2am · Sun 2pm–12am · Mon closed', foodOnsite: 1, pinballFocus: 1, freePlay: 0,
    freePlayNotes: 'Quarters 50¢–$1',
    highlights: '40+ classic arcade games · pinball · artisan pizza by slice/pie · craft cocktails & local beers · outdoor patio w/ giant Jenga · near Golden One Center',
    games: ['Pac-Man', 'Galaga', 'Pinball', 'Skee-Ball'], active: 1, featured: 0,
  },
];

const eventsData = [
  { venueSlug: 'eightytwo', title: 'Pinball Tournament Tuesday', description: 'Weekly pinball tournament with prizes', eventType: 'Tournament', startTime: '2026-04-22 19:00:00', recurring: 'weekly' },
  { venueSlug: 'neon-retro-arcade', title: 'Free Play Friday', description: 'Extended hours free play night', eventType: 'Free Play Night', startTime: '2026-04-25 18:00:00', recurring: 'weekly' },
  { venueSlug: 'arcade-monsters-san-diego', title: 'Retro Gaming Championship', description: 'Monthly high score competition across classic titles', eventType: 'Tournament', startTime: '2026-05-03 14:00:00', recurring: 'monthly' },
  { venueSlug: 'emporium-arcade-bar', title: 'DJ Arcade Night', description: 'Live DJ set with arcade gaming', eventType: 'Special Event', startTime: '2026-04-26 21:00:00', recurring: null },
  { venueSlug: 'pacific-pinball-museum', title: 'Pinball League Night', description: 'Competitive pinball league — all skill levels welcome', eventType: 'Tournament', startTime: '2026-04-23 18:00:00', recurring: 'weekly' },
  { venueSlug: 'retrovolt-arcade', title: 'Family Game Day', description: 'Special family rates and kid-friendly tournaments', eventType: 'Special Event', startTime: '2026-04-27 11:00:00', recurring: 'monthly' },
  { venueSlug: 'coin-op-game-room-north-park', title: 'Craft Beer & Quarters Night', description: 'New craft beer tappings + discounted tokens', eventType: 'Special Event', startTime: '2026-04-24 17:00:00', recurring: 'weekly' },
  { venueSlug: 'high-scores-arcade-alameda', title: 'High Score Challenge', description: 'Beat the high score on featured games for prizes', eventType: 'Tournament', startTime: '2026-05-01 17:00:00', recurring: 'monthly' },
];

async function seed() {
  const conn = await mysql.createConnection(process.env.DATABASE_URL);

  // Clear existing data
  await conn.query('DELETE FROM events');
  await conn.query('DELETE FROM reviews');
  await conn.query('DELETE FROM venues');
  console.log('Cleared existing data');

  // Insert venues
  for (const v of venuesData) {
    await conn.query(
      `INSERT INTO venues (slug, name, region, city, state, address, lat, lng, phone, website, agePolicy, venueType, hours, foodOnsite, pinballFocus, freePlay, freePlayNotes, highlights, games, active, featured)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [v.slug, v.name, v.region, v.city, v.state, v.address, v.lat, v.lng, v.phone, v.website,
       v.agePolicy, v.venueType, v.hours, v.foodOnsite, v.pinballFocus, v.freePlay,
       v.freePlayNotes, v.highlights, JSON.stringify(v.games), v.active, v.featured]
    );
  }
  console.log(`Inserted ${venuesData.length} venues`);

  // Get venue IDs by slug for events
  const [venueRows] = await conn.query('SELECT id, slug FROM venues');
  const slugToId = {};
  for (const row of venueRows) {
    slugToId[row.slug] = row.id;
  }

  // Insert events
  for (const e of eventsData) {
    const venueId = slugToId[e.venueSlug];
    if (!venueId) {
      console.warn(`Venue not found for slug: ${e.venueSlug}`);
      continue;
    }
    await conn.query(
      `INSERT INTO events (venueId, title, description, eventType, startTime, recurring)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [venueId, e.title, e.description, e.eventType, e.startTime, e.recurring]
    );
  }
  console.log(`Inserted ${eventsData.length} events`);

  // Verify
  const [vCount] = await conn.query('SELECT COUNT(*) as count FROM venues');
  const [eCount] = await conn.query('SELECT COUNT(*) as count FROM events');
  console.log(`Verification: ${vCount[0].count} venues, ${eCount[0].count} events in database`);

  await conn.end();
  console.log('Seed complete!');
}

seed().catch(err => {
  console.error('Seed failed:', err);
  process.exit(1);
});
