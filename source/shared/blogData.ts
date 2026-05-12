/**
 * Blog Data — Shared module for blog posts.
 * This file lives in /shared so both client and server can import it.
 *
 * To add a new post:
 * 1. Add a new object to the `blogPosts` array below
 * 2. Set a unique `slug` (URL-friendly, lowercase, hyphens)
 * 3. Fill in all fields
 * 4. The post will automatically appear on /blog, /blog/[slug], AND the sitemap
 *
 * Posts are displayed in reverse chronological order (newest first).
 */

export interface BlogPost {
  slug: string;
  title: string;
  author: string;
  date: string; // ISO date string, e.g. "2026-04-20"
  featuredImage: string; // URL to the featured image
  excerpt: string; // Short summary shown on the card (1-2 sentences)
  body: string; // Full article content (supports simple HTML)
  tags: string[];
}

/**
 * Helper to estimate reading time from the body text.
 */
export function getReadingTime(body: string): number {
  const text = body.replace(/<[^>]*>/g, ''); // strip HTML tags
  const words = text.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}

/**
 * Get all posts sorted by date (newest first).
 */
export function getAllPosts(): BlogPost[] {
  return [...blogPosts].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );
}

/**
 * Get a single post by slug.
 */
export function getPostBySlug(slug: string): BlogPost | undefined {
  return blogPosts.find((p) => p.slug === slug);
}

/**
 * Get all blog post slugs and dates for sitemap generation.
 */
export function getSitemapBlogPosts(): { slug: string; date: string }[] {
  return blogPosts.map((p) => ({ slug: p.slug, date: p.date }));
}

// ─────────────────────────────────────────────────────────
// ADD YOUR BLOG POSTS BELOW
// ─────────────────────────────────────────────────────────

export const blogPosts: BlogPost[] = [
  {
    slug: 'new-state-unlocked-delaware',
    title: 'NEW STATE UNLOCKED: AtariNights Expands to Delaware',
    author: 'The Arcade Archivist',
    date: '2026-04-28',
    featuredImage: 'https://d2xsxph8kpxj0f.cloudfront.net/310519663569159339/mVbh6ie3Em5UNHaTTrs7Uv/delaware-expansion-hero-AdTRFtsCT8WBUnqFbgrUXu.webp',
    excerpt: 'AtariNights has officially expanded beyond California for the first time. Delaware is now in the directory — and the community led us there.',
    tags: ['Delaware', 'Expansion', 'Retro Arcade Directory', 'AtariNights News'],
    body: `
      <p class="retro-header">▓▓▓ PRESS START ▓▓▓</p>

      <h2>NEW STATE UNLOCKED: AtariNights Expands to Delaware</h2>
      <p><em>April 2026 — The Arcade Archivist</em></p>

      <p>It started with a single quarter in California.</p>

      <p>When AtariNights launched, the mission was straightforward: build the most honest, most complete directory of retro arcades in the Golden State. No ticket-redemption halls. No laser tag. No prize counters. Just real machines — cabinets, pinball, and the kind of venues where someone clearly loves what they do.</p>

      <p>California kept us busy. Twenty-three verified venues across eight regions. <a href="/venue/eightytwo">EightyTwo</a> in the Arts District. <a href="/venue/pacific-pinball-museum">Pacific Pinball Museum</a> in Alameda. <a href="/venue/musee-mecanique">Musée Mécanique</a> on the Wharf. <a href="/venue/neon-retro-arcade">Neon Retro Arcade</a> right here in Pasadena. The state had more than enough quarters to fill a bucket.</p>

      <p>But the mail kept coming in. DMs, emails, form submissions — players from Texas, Ohio, New York, and yes, Delaware — asking the same question: "When are you coming to us?"</p>

      <p>Today we have an answer.</p>

      <h2>STAGE 2 HAS LOADED</h2>

      <p>AtariNights has officially expanded beyond California for the first time.</p>

      <p><strong>Delaware is now in the directory.</strong></p>

      <p>We know what you're thinking. Delaware? The First State? The state most people fly over between New York and Washington? That Delaware?</p>

      <p>Yes. That Delaware.</p>

      <p>And before you dismiss it, hear us out — because the retro gaming community in the First State has been quietly building something real. From the boardwalk barcades of Rehoboth Beach to the collector-grade showrooms outside Wilmington, Delaware punches well above its weight for a state you can drive across in forty-five minutes.</p>

      <p>Our team spent time verifying every listing — hours, addresses, phone numbers, what's actually on the floor. The same standard we apply in California applies in Delaware. If it's in the AtariNights directory, it earned it.</p>

      <p>Browse the Delaware listings now at <a href="/browse">atarinights.com/browse</a> — filter by state and see what's live.</p>

      <h2>WHY DELAWARE FIRST?</h2>

      <p>Fair question. With fifty states to choose from, Delaware might not seem like the obvious move.</p>

      <p>Here's the honest answer: the community led us there. Delaware had the strongest volume of venue submissions outside California in our first six months. Players on the ground were sending us venues, photos, hours, and corrections with the kind of energy that only comes from people who genuinely love this stuff and want it documented.</p>

      <p>That's the AtariNights signal. Wherever the community is most active, most vocal, most hungry for a real resource — that's where we go next.</p>

      <p>Delaware answered the call louder than anyone expected.</p>

      <h2>HOW THIS WORKS — AND WHY IT MATTERS</h2>

      <p>AtariNights is not a Yelp scrape. It's not an algorithm pulling from Google Maps. Every venue in this directory has been researched, cross-referenced against primary sources, and verified by a human who cares whether the Pac-Man cabinet is actually working or just a prop.</p>

      <p>That takes time. It takes community. And as we expand state by state, it increasingly takes you.</p>

      <p>If you know a venue that deserves to be in this directory — whether you're in Delaware, Denver, or Duluth — the submission form is at <a href="/submit">atarinights.com/submit</a>. We review every single one. The good ones go live. The ticket halls don't make the cut.</p>

      <h2>DELAWARE HIGHLIGHTS</h2>

      <p>Here are some of the standout venues now live in the directory:</p>

      <p><strong><a href="/venue/delaware-pinball-collective">Delaware Pinball Collective</a></strong> — A dedicated pinball destination with a curated collection of machines spanning decades of pinball history.</p>

      <p><strong><a href="/venue/the-hideout-arcade-bar-grille">The Hideout Arcade Bar & Grille</a></strong> — A proper barcade with food, drinks, and a solid lineup of classic cabinets.</p>

      <p><strong><a href="/venue/bellefonte-brewing-brewcade">Bellefonte Brewing Brewcade</a></strong> — Craft beer meets classic gaming in a relaxed, community-focused setting.</p>

      <p><strong><a href="/venue/1984">1984</a></strong> — The name says it all. A love letter to the golden age of arcades.</p>

      <p><strong><a href="/venue/captain-s-quarters-arcade">Captain's Quarters Arcade</a></strong> — A boardwalk-style arcade keeping the classic seaside gaming tradition alive.</p>

      <h2>WHAT'S NEXT</h2>

      <p>Delaware is Stage 2. We're not stopping here.</p>

      <p>The roadmap is community-driven — whichever states generate the most verified submissions, the most engagement, and the clearest signal that real players want a real resource, those are the states we build next.</p>

      <p>Right now the leading contenders include New York, Texas, Illinois, Washington, and Florida. That could change tomorrow if a flood of submissions comes in from Montana.</p>

      <p>Watch the site. Watch the socials. And if your state isn't in the directory yet — that's your cue.</p>

      <p><strong>▶ <a href="/submit">SUBMIT A VENUE</a></strong> — help us build the directory for your state.</p>
      <p><strong>▶ <a href="/browse">BROWSE DELAWARE</a></strong> — see what's live right now.</p>

      <p><em>AtariNights is an independent, community-powered retro arcade directory. No ads influence our listings. No venue pays to be included. The only currency we accept is quarters.</em></p>

      <p>— The Arcade Archivist</p>
    `,
  },
  {
    slug: 'best-retro-arcades-los-angeles',
    title: 'Best Retro Arcades in Los Angeles: The Ultimate 2026 Guide',
    author: 'AtariNights Team',
    date: '2026-04-24',
    featuredImage: 'https://d2xsxph8kpxj0f.cloudfront.net/310519663569159339/mVbh6ie3Em5UNHaTTrs7Uv/blog-la-arcades-2NMSJQpaghZfLuBKEBFk9x.webp',
    excerpt: 'Looking for the best retro arcades in Los Angeles? From barcades in Hollywood to free-play venues in the Valley, here\'s your complete 2026 guide.',
    tags: ['Los Angeles', 'Retro Arcades', 'Guide'],
    body: `
      <p>Los Angeles has quietly become one of the best cities in America for retro arcade culture. Whether you're chasing high scores on classic cabinets, hunting for rare pinball machines, or just looking for a unique night out, LA's arcade scene delivers something for every kind of player. This guide covers the best retro arcades in Los Angeles in 2026 — broken down by neighborhood, vibe, and what to expect when you walk through the door.</p>

      <h2>Why Los Angeles Has Such a Strong Arcade Scene</h2>
      <p>LA's arcade revival mirrors a national trend toward experiential entertainment, but the city brings its own flavor. The combination of a massive entertainment industry, a deeply nostalgic Gen X and Millennial population, and a thriving craft cocktail culture has made the barcade format explode across the city. Add in the year-round nightlife and a density of creative professionals who grew up with joysticks in their hands, and you have the perfect conditions for retro gaming to thrive.</p>

      <h2>The Best Retro Arcades in Los Angeles</h2>

      <h3><a href="/venue/eightytwo">EightyTwo</a> — Los Feliz</h3>
      <p><a href="/venue/eightytwo">EightyTwo</a> is widely considered the crown jewel of the Los Angeles arcade bar scene. Located in Los Feliz, this 21+ venue packs dozens of classic arcade cabinets and pinball machines into a beautifully designed space with a full craft cocktail menu. The game selection rotates regularly, keeping regulars coming back, and the atmosphere strikes a near-perfect balance between serious gaming and social nightlife. Expect a crowd of dedicated players on weeknights and a livelier party vibe on weekends.</p>
      <p><strong>Best for:</strong> Date nights, serious arcade fans, cocktail lovers<br/>
      <strong>Age policy:</strong> 21+<br/>
      <strong>Hours:</strong> Tuesday–Friday 5pm–2am, Saturday–Sunday 2pm–2am, Monday closed<br/>
      <strong>Entry:</strong> Free</p>

      <h3><a href="/venue/barcade-la">Barcade</a> — Downtown Los Angeles</h3>
      <p>Part of the nationally recognized <a href="/venue/barcade-la">Barcade</a> chain, the Los Angeles location brings the brand's signature formula to DTLA — a carefully curated selection of restored classic arcade cabinets alongside an impressive rotating craft beer lineup. The space is unpretentious and welcoming, drawing a mixed crowd of hardcore gamers and casual visitors. The game selection skews heavily toward late-70s and 80s classics, with titles like Donkey Kong, Galaga, and Ms. Pac-Man always in the rotation.</p>
      <p><strong>Best for:</strong> Beer enthusiasts, classic gaming purists, groups<br/>
      <strong>Age policy:</strong> Mixed ages<br/>
      <strong>Entry:</strong> Free to enter, pay per play</p>

      <h3><a href="/venue/neon-nights-barcade">Neon Nights Barcade</a> — Hollywood</h3>
      <p>A newer addition to the LA arcade scene, <a href="/venue/neon-nights-barcade">Neon Nights Barcade</a> leans hard into the aesthetic — neon signage, synth-wave playlists, and a drinks menu that feels like it was designed inside a video game. Located in Hollywood, it draws a younger crowd and has quickly built a reputation as one of the most photogenic arcade bars in the city. The game selection is solid if not encyclopedic, and the bar program is genuinely excellent.</p>
      <p><strong>Best for:</strong> Nightlife seekers, groups, Instagram moments<br/>
      <strong>Age policy:</strong> 21+</p>

      <h3><a href="/venue/player-one">Player One</a> — North Hollywood</h3>
      <p><a href="/venue/player-one">Player One</a> in North Hollywood is a beloved neighborhood fixture that has built one of the most loyal regular crowds of any arcade bar in the city. The vibe is unpretentious and community-driven, with regular tournament nights, themed events, and a staff that genuinely loves gaming. The cabinet selection is broad, covering everything from classic 80s titles to early 90s fighting games, and the beer and cocktail menu is solid without trying too hard.</p>
      <p><strong>Best for:</strong> Local regulars, tournament players, 90s gaming fans<br/>
      <strong>Age policy:</strong> 21+</p>

      <h3><a href="/venue/vintage-arcade-superstore">Vintage Arcade Superstore</a> — Glendale</h3>
      <p>If you want to see the largest collection of arcade machines in the Los Angeles area under one roof, <a href="/venue/vintage-arcade-superstore">Vintage Arcade Superstore</a> in Glendale is unlike anything else on this list. Technically a retail store selling restored arcade cabinets, the showroom is open to visitors and functions as a working arcade where you can play virtually any machine before buying it. The selection spans five decades of arcade history and is constantly changing as machines are sold and new restorations come in.</p>
      <p><strong>Best for:</strong> Collectors, families, anyone who wants to see 200+ machines<br/>
      <strong>Age policy:</strong> All ages<br/>
      <strong>Entry:</strong> Free to browse and play</p>

      <h3><a href="/venue/blipsy-bar">Blipsy Bar</a> — Silver Lake</h3>
      <p>Tucked into Silver Lake, <a href="/venue/blipsy-bar">Blipsy Bar</a> is a smaller, more intimate arcade bar that punches well above its size. The curation is excellent — every machine in the place earns its spot — and the cocktail program has won genuine praise from LA's notoriously hard-to-impress drinks media. It tends to attract a creative, neighborhood crowd rather than the destination tourists you find at some of the larger venues, which gives it a character all its own.</p>
      <p><strong>Best for:</strong> Cocktail enthusiasts, Silver Lake locals, intimate nights out<br/>
      <strong>Age policy:</strong> 21+</p>

      <h3><a href="/venue/walts-bar">Walt's Bar</a> — Eagle Rock</h3>
      <p><a href="/venue/walts-bar">Walt's Bar</a> in Eagle Rock occupies a unique corner of the LA arcade scene — it's primarily a neighborhood dive bar that happens to have an excellent selection of arcade machines and pinball tables. The prices are low, the atmosphere is zero-pretension, and the regulars treat it like a living room. If the polished barcade formula feels too corporate for your taste, <a href="/venue/walts-bar">Walt's</a> is the antidote.</p>
      <p><strong>Best for:</strong> No-frills gaming, pinball fans, neighborhood bar regulars<br/>
      <strong>Age policy:</strong> 21+</p>

      <h2>Tips for Visiting LA Arcades</h2>
      <p><strong>Go on weeknights.</strong> Every venue on this list gets significantly more crowded on Friday and Saturday nights. If you want to actually play games rather than wait in line for them, Tuesday through Thursday is your window.</p>
      <p><strong>Check for special events.</strong> Most LA arcade bars run regular tournament nights, themed events, and free play specials. Follow them on social media or check their event listings before you go — many of the best nights are the ones built around a specific game or format.</p>
      <p><strong>Bring cash for pay-per-play venues.</strong> While many venues have gone cashless, some classic cabinets at pay-per-play locations still run on quarters. A $10 roll of quarters goes a long way.</p>
      <p><strong>Eat before you go.</strong> Only a handful of LA arcade venues serve food. Check the listing before you visit if dinner is part of your plan.</p>

      <h2>How to Find More LA Venues</h2>
      <p>The venues above are just the highlights. AtariNights tracks every retro arcade, barcade, and pinball venue across California and is expanding nationwide. <a href="/browse">Browse the full directory</a> to filter by neighborhood, age policy, game type, and more — and if you know a venue that should be listed, <a href="/submit">submit it</a> and we'll get it added.</p>

      <p>Looking beyond Los Angeles? Check out our guides to the <a href="/blog/best-barcades-san-francisco">best retro arcades in San Francisco</a>, <a href="/blog/best-retro-arcades-san-diego">San Diego</a>, and the rest of California.</p>
    `,
  },
  {
    slug: 'best-barcades-san-francisco',
    title: 'Best Barcades in San Francisco: Where to Play and Drink in 2026',
    author: 'AtariNights Team',
    date: '2026-04-23',
    featuredImage: 'https://d2xsxph8kpxj0f.cloudfront.net/310519663569159339/mVbh6ie3Em5UNHaTTrs7Uv/blog-sf-barcades-9J29z3LpAfsdtM6WwjUxkS.webp',
    excerpt: 'Discover the best barcades in San Francisco \u2014 from classic arcade bars in the Mission to pinball havens in the Haight. Your complete 2026 guide.',
    tags: ['San Francisco', 'Barcades', 'Nightlife'],
    body: `
      <p>San Francisco has always been a city that embraces the weird, the nostalgic, and the wonderfully unnecessary. It should come as no surprise, then, that it has produced some of the best barcades on the West Coast. Whether you want to nurse a craft cocktail while hunting for a high score on a 1982 cabinet or spend an afternoon in a free-play museum stuffed with mechanical marvels, San Francisco delivers. This is your complete guide to the best barcades and retro arcades in San Francisco in 2026.</p>

      <h2>Why San Francisco Is a Barcade City</h2>
      <p>The Bay Area tech industry has produced a generation of well-paid nostalgia-seekers who grew up in the golden age of arcades and now have the disposable income to relive it in style. That demographic, combined with San Francisco's legendary tolerance for niche subcultures and its world-class bar scene, created the perfect conditions for the barcade format to take root. The result is a handful of venues that rank among the best in the country.</p>

      <h2>The Best Barcades and Retro Arcades in San Francisco</h2>

      <h3><a href="/venue/emporium-arcade-bar">Emporium Arcade Bar</a> \u2014 Mid-Market</h3>
      <p><a href="/venue/emporium-arcade-bar">Emporium</a> is the flagship of the San Francisco barcade scene and one of the most impressive arcade bars in the entire country. Spread across a cavernous space in Mid-Market, it houses over 75 classic arcade games and pinball machines alongside a full bar serving craft cocktails and an extensive beer list. The game selection is exceptional \u2014 curated rather than comprehensive, with every cabinet in working order and regularly maintained. <a href="/venue/emporium-arcade-bar">Emporium</a> runs regular events including tournament nights, themed parties, and private events, making it as much a community hub as a bar.</p>
      <p><strong>Best for:</strong> Serious arcade fans, groups, date nights, special events<br/>
      <strong>Age policy:</strong> 21+<br/>
      <strong>Entry:</strong> Free to enter, pay per play</p>

      <h3><a href="/venue/free-gold-watch">Free Gold Watch</a> \u2014 Lower Haight</h3>
      <p><a href="/venue/free-gold-watch">Free Gold Watch</a> occupies a unique position in the SF arcade landscape \u2014 it is simultaneously a tattoo parlor, a bar, and a free-play arcade, and somehow all three coexist perfectly. The arcade section is compact but excellently curated, with a rotating selection of classic cabinets available on free play with the purchase of a drink. The atmosphere is relaxed and neighborhood-focused, and the tattoo element gives it a counterculture edge that sets it apart from more polished barcade operations.</p>
      <p><strong>Best for:</strong> Neighborhood regulars, free play fans, all-ages arcade seekers<br/>
      <strong>Age policy:</strong> All ages<br/>
      <strong>Entry:</strong> Free play included with drink purchase</p>

      <h3><a href="/venue/musee-mecanique">Mus\u00e9e M\u00e9canique</a> \u2014 Fisherman's Wharf</h3>
      <p><a href="/venue/musee-mecanique">Mus\u00e9e M\u00e9canique</a> is not a barcade \u2014 it is something far stranger and more wonderful. One of the largest collections of antique coin-operated mechanical amusements in the world, it sits at the edge of Fisherman's Wharf and has been operating in various forms since the 1930s. Alongside vintage arcade games from the 1970s and 80s, you will find fortune tellers, mechanical dioramas, and coin-operated entertainment devices from the early 20th century that predate the concept of a video game entirely. There is nothing else like it.</p>
      <p><strong>Best for:</strong> Families, history enthusiasts, anyone who wants to see something genuinely unique<br/>
      <strong>Age policy:</strong> All ages<br/>
      <strong>Entry:</strong> Free to enter, pay per play (quarters)<br/>
      <strong>Note:</strong> No alcohol \u2014 this is a family destination</p>

      <h3><a href="/venue/pixel-palace-arcade">Pixel Palace Arcade</a> \u2014 SoMa</h3>
      <p><a href="/venue/pixel-palace-arcade">Pixel Palace</a> is a newer addition to the San Francisco arcade scene that has quickly built a devoted following by focusing on what matters most \u2014 an exceptional game selection in a comfortable, welcoming space. The cabinet lineup spans from late-70s classics through early-90s fighters and beat-em-ups, with a particular strength in the 16-bit era that many other venues overlook. The bar program is solid, the staff is knowledgeable, and the free play nights on certain weekdays make it one of the best value arcade experiences in the city.</p>
      <p><strong>Best for:</strong> 90s gaming fans, regulars, free play nights<br/>
      <strong>Age policy:</strong> All ages<br/>
      <strong>Entry:</strong> Free to enter, pay per play (free play nights available)</p>

      <h2>Tips for Visiting San Francisco Barcades</h2>
      <p><strong>Parking is a nightmare \u2014 take transit.</strong> Every venue on this list is accessible by BART or Muni. Driving to SoMa or Mid-Market on a Friday night and finding parking will cost you more time and money than the games inside.</p>
      <p><strong>Check the free play schedule.</strong> Several SF venues run free play nights on specific weekdays where all machines are available for a flat cover charge or drink minimum. It is by far the best value way to experience the scene.</p>
      <p><strong>Visit <a href="/venue/musee-mecanique">Mus\u00e9e M\u00e9canique</a> during the day.</strong> The crowds at Fisherman's Wharf thin out significantly on weekday mornings. Go then, bring quarters, and give yourself at least 90 minutes.</p>
      <p><strong>Follow venues on social media for pop-up events.</strong> The SF barcade community is tight-knit and events get announced with short notice. Instagram is the primary channel for most venues.</p>

      <h2>Exploring Beyond San Francisco</h2>
      <p>The Bay Area arcade scene extends well beyond San Francisco city limits. The East Bay is home to <a href="/venue/high-scores-arcade-alameda">High Scores Arcade</a> in Alameda and <a href="/venue/pacific-pinball-museum">Pacific Pinball Museum</a>, both of which offer free-play experiences that rival anything in the city. <a href="/browse">Browse the AtariNights directory</a> to find venues across the entire Bay Area, filter by age policy and game type, and plan your next retro gaming night.</p>

      <p><em>Also worth reading: Our guides to the <a href="/blog/best-retro-arcades-los-angeles">best retro arcades in Los Angeles</a>, <a href="/blog/best-retro-arcades-san-diego">San Diego</a>, and <a href="/blog/free-play-arcades-california">across California</a>.</em></p>
    `,
  },
  {
    slug: 'free-play-arcades-california',
    title: 'Free Play Arcades in California: Every Venue Where You Pay Once and Play All Day',
    author: 'AtariNights Team',
    date: '2026-04-22',
    featuredImage: 'https://d2xsxph8kpxj0f.cloudfront.net/310519663569159339/mVbh6ie3Em5UNHaTTrs7Uv/blog-freeplay-california-DEzhT8bkhGdrwvetbYvUuP.webp',
    excerpt: 'Skip the quarters. These California free play arcades charge one flat fee for unlimited gaming. Here\'s every venue worth visiting in 2026.',
    tags: ['Free Play', 'California', 'Guide'],
    body: `
      <p>There is a fundamental frustration built into the traditional arcade experience \u2014 you find a game you love, you get good at it, and then you run out of quarters. Free play arcades solve that problem entirely. Pay once at the door, or hit a drink minimum, and every machine in the building is yours for the day. No tokens, no quarters, no watching your budget drain one credit at a time. California has a growing number of venues that operate on this model, and they represent some of the best retro gaming experiences in the state. Here is every free play arcade in California worth making a trip for in 2026.</p>

      <h2>What Is a Free Play Arcade?</h2>
      <p>A free play arcade is a venue where all or most of the machines are set to free play mode \u2014 meaning they run continuously without requiring coins or tokens. Venues typically recoup the lost per-play revenue through one of three models: a flat entry fee (usually $10\u2013$20), a wristband system that also covers unlimited play, or a drink minimum at bar-focused venues. The result for the player is the same in all three cases \u2014 you can play as much as you want for a fixed upfront cost.</p>

      <h2>The Best Free Play Arcades in California</h2>

      <h3><a href="/venue/high-scores-arcade-alameda">High Scores Arcade</a> \u2014 Alameda (East Bay)</h3>
      <p><a href="/venue/high-scores-arcade-alameda">High Scores Arcade</a> in Alameda is consistently ranked among the best free play arcades in the entire United States, not just California. The collection spans over 150 arcade cabinets and console gaming setups, all set to free play, in a sprawling space that feels more like a museum than a commercial venue. The game selection is extraordinary \u2014 deep cuts alongside the obvious classics, with consoles representing every major platform from the Atari 2600 through the early 2000s. The staff are genuine enthusiasts who can tell you the history of virtually anything on the floor.</p>
      <p><strong>Entry model:</strong> Flat hourly or all-day admission<br/>
      <strong>Age policy:</strong> All ages<br/>
      <strong>Location:</strong> Alameda, East Bay</p>

      <h3><a href="/venue/high-scores-arcade-monterey">High Scores Arcade</a> \u2014 Monterey (Central Coast)</h3>
      <p>The Monterey branch of <a href="/venue/high-scores-arcade-monterey">High Scores</a> carries the same free play philosophy and curatorial approach as the Alameda flagship, scaled to the Central Coast market. It is smaller but no less impressive in terms of game quality, and its location makes it an ideal stop on any Pacific Coast road trip. If you are driving Highway 1 between San Francisco and Los Angeles, this is the detour worth taking.</p>
      <p><strong>Entry model:</strong> Flat admission<br/>
      <strong>Age policy:</strong> All ages<br/>
      <strong>Location:</strong> Monterey, Central Coast</p>

      <h3><a href="/venue/neon-retro-arcade">Neon Retro Arcade</a> \u2014 Pasadena (LA Area)</h3>
      <p><a href="/venue/neon-retro-arcade">Neon Retro Arcade</a> in Pasadena is the best free play option in the greater Los Angeles area and one of the most beloved venues in Southern California. Operating on an hourly wristband model, it gives players access to a well-maintained collection of classic cabinets and pinball machines in a bright, family-friendly environment. The Pasadena location makes it accessible from across the LA basin, and its all-ages policy makes it one of the few premium arcade experiences in LA where families are genuinely welcome.</p>
      <p><strong>Entry model:</strong> Hourly wristband ($15/hr)<br/>
      <strong>Age policy:</strong> All ages<br/>
      <strong>Location:</strong> Pasadena, LA Area</p>

      <h3><a href="/venue/retrovolt-arcade">Retrovolt Arcade</a> \u2014 Calimesa (Inland Empire)</h3>
      <p><a href="/venue/retrovolt-arcade">Retrovolt</a> is a hidden gem in the Inland Empire that has built a devoted regional following through an exceptional free play collection and genuinely enthusiast-grade curation. Located in Calimesa, it is slightly off the beaten path compared to the coastal venues, but the game selection rewards the drive. The cabinet quality is outstanding \u2014 these are properly restored machines, not neglected relics \u2014 and the all-ages policy makes it a great family destination.</p>
      <p><strong>Entry model:</strong> Flat admission<br/>
      <strong>Age policy:</strong> All ages<br/>
      <strong>Location:</strong> Calimesa, Inland Empire</p>

      <h3><a href="/venue/pacific-pinball-museum">Pacific Pinball Museum</a> \u2014 Alameda (East Bay)</h3>
      <p>The <a href="/venue/pacific-pinball-museum">Pacific Pinball Museum</a> is one of the most remarkable venues on this list \u2014 a nonprofit dedicated to the history and preservation of pinball, housing over 100 machines spanning nine decades of the art form. All machines are set to free play with admission, and the collection moves chronologically from the electromechanical tables of the 1930s through the digital era of the 2000s. It is simultaneously the best pinball venue in California and one of the most genuinely educational museum experiences in the Bay Area.</p>
      <p><strong>Entry model:</strong> Flat admission (nonprofit)<br/>
      <strong>Age policy:</strong> All ages<br/>
      <strong>Location:</strong> Alameda, East Bay</p>

      <h3><a href="/venue/musee-mecanique">Mus\u00e9e M\u00e9canique</a> \u2014 San Francisco (Fisherman's Wharf)</h3>
      <p>Already covered in our <a href=\"/blog/best-barcades-san-francisco\">San Francisco barcade guide</a>, <a href="/venue/musee-mecanique">Mus\u00e9e M\u00e9canique</a> earns a place on the free play list for a different reason \u2014 while it is pay-per-play rather than truly free play, the cost per game is so low (many machines still run on a single quarter) and the collection so historically significant that it deserves mention alongside the free play venues. The antique mechanical amusements predate electronic gaming entirely and offer an experience you cannot find anywhere else.</p>
      <p><strong>Entry model:</strong> Pay per play (25 cents to $1 per game)<br/>
      <strong>Age policy:</strong> All ages<br/>
      <strong>Location:</strong> Fisherman's Wharf, San Francisco</p>

      <h2>How to Get the Most Out of a Free Play Arcade Visit</h2>
      <p><strong>Go on a weekday if possible.</strong> Free play arcades draw crowds on weekends, and popular machines develop queues. A Tuesday afternoon at <a href="/venue/high-scores-arcade-alameda">High Scores Alameda</a> is a fundamentally different experience than a Saturday evening.</p>
      <p><strong>Budget at least two to three hours.</strong> The flat entry model rewards longer visits. An hour at a free play arcade feels rushed \u2014 give yourself enough time to explore the full collection.</p>
      <p><strong>Ask the staff for recommendations.</strong> Every venue on this list employs people who are genuinely passionate about arcade gaming. Tell them what era or genre you love and they will point you to machines you would never have found on your own.</p>
      <p><strong>Check hours before visiting.</strong> Free play arcades sometimes have limited hours, especially on weekdays. Confirm the schedule before making the trip.</p>

      <h2>Find Every Free Play Venue on AtariNights</h2>
      <p>AtariNights tracks free play venues, barcades, and pinball spots across California and is expanding to cover the entire United States. Use the <a href=\"/browse\">free play filter in the directory</a> to find venues near you, check current hours before visiting, and <a href=\"/submit\">submit any venue</a> we have missed.</p>

      <p><em>Also worth reading: <a href=\"/blog/best-retro-arcades-los-angeles\">Best retro arcades in Los Angeles</a>, <a href=\"/blog/best-barcades-san-francisco\">best barcades in San Francisco</a>, and <a href=\"/blog/best-retro-arcades-san-diego\">best retro arcades in San Diego</a>.</em></p>
    `,
  },
  {
    slug: 'best-retro-arcades-san-diego',
    title: 'Best Retro Arcades in San Diego: Complete 2026 Guide',
    author: 'AtariNights Team',
    date: '2026-04-21',
    featuredImage: 'https://d2xsxph8kpxj0f.cloudfront.net/310519663569159339/mVbh6ie3Em5UNHaTTrs7Uv/blog-sd-arcades-YPNBZeMMFjhT77ZCB3yfvx.webp',
    excerpt: 'San Diego\'s retro arcade scene is booming. From barcades in the Gaslamp to all-ages venues in North Park, here\'s your complete 2026 guide.',
    tags: ['San Diego', 'Retro Arcades', 'Guide'],
    body: `
      <p>San Diego does not always get the credit it deserves as an arcade city. Los Angeles dominates the Southern California conversation, but San Diego has quietly built one of the most diverse retro gaming scenes in the state \u2014 a mix of serious barcades, family-friendly venues, and enthusiast-run spaces that together make it one of the best cities in California to spend a night (or an afternoon) hunting high scores. This is your complete guide to the best retro arcades in San Diego in 2026.</p>

      <h2>San Diego's Arcade Scene: What Makes It Different</h2>
      <p>Where Los Angeles arcades tend toward the polished, high-concept barcade format, San Diego's scene is more varied. You will find serious 21+ craft cocktail venues alongside all-ages family destinations, neighborhood bar fixtures alongside destination venues drawing visitors from across the county. The result is a scene that serves a wider range of players than almost any other city in California.</p>

      <h2>The Best Retro Arcades in San Diego</h2>

      <h3><a href="/venue/arcade-monsters-san-diego">Arcade Monsters</a> \u2014 Mission Valley</h3>
      <p><a href="/venue/arcade-monsters-san-diego">Arcade Monsters</a> is the premier all-ages arcade experience in San Diego and one of the best family retro gaming destinations in Southern California. The collection is massive \u2014 hundreds of machines spanning multiple decades of arcade history \u2014 and the free play wristband model means families can spend hours without watching their budget disappear quarter by quarter. The space is large, well-maintained, and genuinely welcoming to players of all ages and skill levels. If you are visiting San Diego with children who have any interest in gaming, this is a must.</p>
      <p><strong>Best for:</strong> Families, all-ages groups, free play enthusiasts<br/>
      <strong>Age policy:</strong> All ages<br/>
      <strong>Entry:</strong> Unlimited wristbands<br/>
      <strong>Location:</strong> Mission Valley, San Diego</p>

      <h3><a href="/venue/coin-op-game-room-gaslamp">Coin-Op Game Room</a> \u2014 Gaslamp Quarter</h3>
      <p><a href="/venue/coin-op-game-room-gaslamp">Coin-Op Gaslamp</a> is the flagship of San Diego's 21+ barcade scene and one of the most consistently excellent arcade bars in Southern California. Located in the heart of the Gaslamp Quarter, it combines a thoughtfully selected collection of classic cabinets and pinball machines with a craft cocktail and beer program that takes the bar side of the equation as seriously as the gaming side. The Gaslamp location means it benefits from the area's foot traffic and nightlife energy, drawing both dedicated arcade fans and walk-in visitors who quickly become converts.</p>
      <p><strong>Best for:</strong> Craft cocktail lovers, date nights, nightlife seekers<br/>
      <strong>Age policy:</strong> 21+<br/>
      <strong>Location:</strong> Gaslamp Quarter, San Diego</p>

      <h3><a href="/venue/coin-op-game-room-north-park">Coin-Op Game Room</a> \u2014 North Park</h3>
      <p>The North Park location of <a href="/venue/coin-op-game-room-north-park">Coin-Op</a> carries the same game selection and bar quality as the Gaslamp flagship but in a decidedly different neighborhood context. North Park's creative, community-oriented character gives this location a more local, regular-crowd feel compared to the tourist-adjacent Gaslamp venue. The result is a slightly more relaxed atmosphere that many players prefer for extended gaming sessions. Both locations are worth visiting \u2014 they complement rather than replicate each other.</p>
      <p><strong>Best for:</strong> Neighborhood locals, regulars, extended gaming sessions<br/>
      <strong>Age policy:</strong> 21+<br/>
      <strong>Location:</strong> North Park, San Diego</p>

      <h2>Tips for Visiting San Diego Arcades</h2>
      <p><strong>Gaslamp venues fill up on weekend nights.</strong> The Gaslamp Quarter is one of San Diego's busiest nightlife districts. <a href="/venue/coin-op-game-room-gaslamp">Coin-Op Gaslamp</a> can get crowded on Friday and Saturday evenings \u2014 arrive early or visit on a weeknight for a more relaxed experience.</p>
      <p><strong><a href="/venue/arcade-monsters-san-diego">Arcade Monsters</a> is worth a half-day.</strong> The collection is large enough that a quick one-hour visit barely scratches the surface. If you are going with kids, budget three to four hours and bring snacks.</p>
      <p><strong>Check for tournament nights.</strong> Both <a href="/venue/coin-op-game-room-gaslamp">Coin-Op</a> locations run regular gaming events and tournaments. The competitive nights attract serious players and create an electric atmosphere even if you are just there to watch.</p>
      <p><strong>San Diego's arcade scene is growing.</strong> New venues have been opening regularly as the city's retro gaming culture expands. Check the AtariNights San Diego listings for the most current information before planning your visit.</p>

      <h2>Exploring the Broader San Diego Arcade Scene</h2>
      <p>The venues above are the anchors of San Diego's retro gaming scene, but the city's arcade culture extends into the surrounding communities. North County, East County, and the South Bay all have their own emerging venues. <a href=\"/browse\">Browse the full AtariNights directory</a> to discover every retro arcade and barcade across the San Diego region, filter by age policy, game type, and neighborhood, and <a href=\"/submit\">submit any venue</a> that should be on the map.</p>

      <p><em>Also worth reading: <a href=\"/blog/best-retro-arcades-los-angeles\">Best retro arcades in Los Angeles</a>, <a href=\"/blog/best-barcades-san-francisco\">best barcades in San Francisco</a>, and <a href=\"/blog/free-play-arcades-california\">free play arcades across California</a>.</em></p>
    `,
  },
  {
    slug: 'pinball-arcades-california',
    title: 'Pinball Arcades in California: The Complete Guide for Enthusiasts',
    author: 'AtariNights Team',
    date: '2026-04-20',
    featuredImage: 'https://d2xsxph8kpxj0f.cloudfront.net/310519663569159339/mVbh6ie3Em5UNHaTTrs7Uv/blog-pinball-california-S8gfT4PHqSXEEkvgBwjZRD.webp',
    excerpt: 'California is one of the best states in the US for pinball. From dedicated pinball museums to barcades with serious collections, here\'s the complete 2026 guide.',
    tags: ['Pinball', 'California', 'Enthusiasts'],
    body: `
      <p>Pinball occupies a special corner of the retro gaming world. More physical than a video game, more skill-dependent than most arcade titles, and with a history stretching back nearly a century, it has cultivated a community of dedicated enthusiasts who travel significant distances to play the right machines. California, with its density of preservation-minded collectors, its strong barcade culture, and its nonprofit institutions dedicated to the art form, has become one of the best states in the country for serious pinball. This is your complete guide to the best pinball arcades in California in 2026.</p>

      <h2>Why Pinball Deserves Its Own Guide</h2>
      <p>If you have only ever played pinball casually \u2014 a machine at a bar here, a battered cabinet at a bowling alley there \u2014 the depth of the hobby might surprise you. Serious pinball players study rule sets that are as complex as video game systems, practice specific shots for hours, and travel to experience machines they cannot find locally. The difference between a well-maintained machine and a poorly maintained one is enormous, and the difference between a venue with five pinball tables and one with fifty is the difference between a bar that happens to have pinball and a pinball destination. This guide focuses on the latter.</p>

      <h2>The Best Pinball Venues in California</h2>

      <h3><a href="/venue/pacific-pinball-museum">Pacific Pinball Museum</a> \u2014 Alameda (East Bay)</h3>
      <p>The <a href="/venue/pacific-pinball-museum">Pacific Pinball Museum</a> is the single most important pinball destination in California and one of the most significant in the world. A nonprofit organization dedicated to the preservation and exhibition of pinball history, it houses over 100 machines spanning more than nine decades of the art form \u2014 from purely mechanical tables of the 1930s through the electromechanical era of the 60s and 70s through the solid-state and digital machines of the modern game. All machines are set to free play with admission and are maintained to a standard that is rarely matched at commercial venues. The museum also runs educational programs, hosts competitive events, and serves as an archive of the industry's history.</p>
      <p>If you have any serious interest in pinball, this venue is a pilgrimage destination.</p>
      <p><strong>Best for:</strong> Serious enthusiasts, historians, families, anyone who wants to understand pinball's full history<br/>
      <strong>Age policy:</strong> All ages<br/>
      <strong>Entry:</strong> Flat admission (nonprofit pricing)<br/>
      <strong>Location:</strong> Alameda, East Bay</p>

      <h3><a href="/venue/high-scores-arcade-alameda">High Scores Arcade</a> \u2014 Alameda (East Bay)</h3>
      <p><a href="/venue/high-scores-arcade-alameda">High Scores Arcade</a>'s Alameda location carries an exceptional pinball collection alongside its video arcade offerings, and the free play model means you can spend as long as you like on any machine without watching your budget drain. The pinball selection skews toward classic electromechanical and early solid-state machines \u2014 the era many enthusiasts consider the golden age of the art form \u2014 and the maintenance standard is high.</p>
      <p><strong>Best for:</strong> Free play pinball, combined video arcade and pinball experience<br/>
      <strong>Age policy:</strong> All ages<br/>
      <strong>Entry:</strong> Flat admission<br/>
      <strong>Location:</strong> Alameda, East Bay</p>

      <h3><a href="/venue/emporium-arcade-bar">Emporium Arcade Bar</a> \u2014 San Francisco (Mid-Market)</h3>
      <p><a href="/venue/emporium-arcade-bar">Emporium</a>'s pinball collection is among the strongest of any barcade in Northern California. The machines are well-maintained, the selection covers multiple eras and manufacturers, and the bar program means you can settle in for a serious session with a drink in hand. <a href="/venue/emporium-arcade-bar">Emporium</a> also runs pinball-specific events and tournaments, making it a hub for San Francisco's competitive pinball community.</p>
      <p><strong>Best for:</strong> Barcade pinball, competitive players, 21+ evenings<br/>
      <strong>Age policy:</strong> 21+<br/>
      <strong>Entry:</strong> Free to enter, pay per play<br/>
      <strong>Location:</strong> Mid-Market, San Francisco</p>

      <h3><a href="/venue/coin-op-game-room-gaslamp">Coin-Op Game Room</a> \u2014 Gaslamp Quarter, San Diego</h3>
      <p><a href="/venue/coin-op-game-room-gaslamp">Coin-Op Gaslamp</a> consistently maintains one of the better pinball selections among San Diego's barcades, with machines representing several decades of the art form alongside the venue's broader arcade cabinet collection. The Gaslamp location and 21+ policy make it a natural destination for an evening that combines craft cocktails with serious pinball.</p>
      <p><strong>Best for:</strong> 21+ pinball nights, Gaslamp nightlife<br/>
      <strong>Age policy:</strong> 21+<br/>
      <strong>Entry:</strong> Free to enter, pay per play<br/>
      <strong>Location:</strong> Gaslamp Quarter, San Diego</p>

      <h3><a href="/venue/neon-retro-arcade">Neon Retro Arcade</a> \u2014 Pasadena (LA Area)</h3>
      <p><a href="/venue/neon-retro-arcade">Neon Retro</a>'s pinball collection is the strongest all-ages pinball offering in the greater Los Angeles area. The free play wristband model makes it an exceptional value for players who want extended time on the machines, and the Pasadena location is accessible from across the LA basin.</p>
      <p><strong>Best for:</strong> All-ages free play pinball in the LA area<br/>
      <strong>Age policy:</strong> All ages<br/>
      <strong>Entry:</strong> Hourly wristband<br/>
      <strong>Location:</strong> Pasadena, LA Area</p>

      <h3><a href="/venue/captains-arcade-showroom">Captain's Arcade Showroom</a> \u2014 Orange County</h3>
      <p><a href="/venue/captains-arcade-showroom">Captain's Arcade Showroom</a> occupies a niche similar to <a href="/venue/vintage-arcade-superstore">Vintage Arcade Superstore</a> in Glendale \u2014 it is primarily a restoration and sales business, but the showroom functions as a working arcade where visitors can play machines before purchase. The pinball selection is strong and constantly rotating as restorations are completed and sold, which means each visit offers something different. For enthusiasts interested in the restoration side of the hobby, it is also one of the more educational visits you can make.</p>
      <p><strong>Best for:</strong> Collectors, restoration enthusiasts, Orange County locals<br/>
      <strong>Age policy:</strong> All ages<br/>
      <strong>Entry:</strong> Free to browse<br/>
      <strong>Location:</strong> Orange County</p>

      <h2>Understanding Pinball Eras: A Quick Guide for New Enthusiasts</h2>
      <p><strong>Mechanical era (pre-1950s):</strong> No electronics at all \u2014 purely mechanical scoring and gameplay. Rare outside museum settings.</p>
      <p><strong>Electromechanical era (1950s\u20131977):</strong> Introduced electrical components for scoring and features, but still used physical relays rather than circuit boards. Many enthusiasts consider these the most beautiful machines ever made.</p>
      <p><strong>Solid-state era (1977\u20131990s):</strong> Circuit boards replaced mechanical relays, enabling more complex rule sets and electronic displays. This is the era that produced most of the classic titles \u2014 The Addams Family, Medieval Madness, Twilight Zone.</p>
      <p><strong>Modern era (1990s\u2013present):</strong> LCD screens, complex multiball rules, licensed themes, and increasingly sophisticated software. Williams and Bally dominated until 1999; Stern has been the primary manufacturer since.</p>

      <h2>The Competitive Pinball Scene in California</h2>
      <p>California has a thriving competitive pinball community organized primarily through the International Flipper Pinball Association (IFPA). Tournaments run year-round at venues across the state, ranging from casual weekly leagues at local barcades to serious regional championships. <a href="/venue/pacific-pinball-museum">Pacific Pinball Museum</a> and <a href="/venue/emporium-arcade-bar">Emporium Arcade Bar</a> are the primary hubs for competitive play in Northern California; <a href="/venue/neon-retro-arcade">Neon Retro Arcade</a> and several Orange County venues anchor the Southern California scene. Check <a href=\"/events\">AtariNights events listings</a> for upcoming tournaments near you.</p>

      <h2>Find Every Pinball Venue on AtariNights</h2>
      <p>AtariNights tracks every venue in California with a significant pinball presence \u2014 from dedicated museums to barcades with serious collections to neighborhood bars with a few well-maintained tables. Use the <a href=\"/browse\">pinball filter in the directory</a> to find venues near you, and <a href=\"/submit\">submit any venue</a> we have missed.</p>

      <p><em>Also worth reading: <a href=\"/blog/best-retro-arcades-los-angeles\">Best retro arcades in Los Angeles</a>, <a href=\"/blog/best-barcades-san-francisco\">best barcades in San Francisco</a>, <a href=\"/blog/free-play-arcades-california\">free play arcades in California</a>, and <a href=\"/blog/best-retro-arcades-san-diego\">best retro arcades in San Diego</a>.</em></p>
    `,
  },
];
