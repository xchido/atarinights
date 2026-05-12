/* About — Site story, mission, credits
   Design: Warm storytelling with retro images, arcade voice */

import { motion } from 'framer-motion';
import { Link } from 'wouter';

const ABOUT_IMG = 'https://d2xsxph8kpxj0f.cloudfront.net/310519663569159339/mVbh6ie3Em5UNHaTTrs7Uv/about-hero-SGGaspmE7x9FEzzH8RPy6E.webp';
const ARCADE_IMG = 'https://d2xsxph8kpxj0f.cloudfront.net/310519663569159339/mVbh6ie3Em5UNHaTTrs7Uv/arcade-interior-hahzkJNVxgHo839iGJSKEr.webp';

export default function About() {
  return (
    <div className="pb-10">
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0">
          <img src={ABOUT_IMG} alt="" className="w-full h-full object-cover opacity-30" />
          <div className="absolute inset-0 bg-gradient-to-b from-[var(--bg-primary)]/70 to-[var(--bg-primary)]" />
        </div>
        <div className="relative container py-16 md:py-24 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <h1 className="font-arcade text-sm md:text-lg text-[var(--signal-orange)] glow-orange mb-4">
              ABOUT ATARINIGHTS — RETRO ARCADE DIRECTORY
            </h1>
            <p className="font-terminal text-2xl md:text-4xl text-[var(--cream)] max-w-3xl mx-auto">
              "In 1972, Atari changed everything. We're still chasing that high."
            </p>
          </motion.div>
        </div>
      </section>

      <div className="container py-8 max-w-4xl">
        {/* Story section */}
        <motion.section
          className="mb-12"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.4 }}
        >
          <h2 className="font-terminal text-2xl text-[var(--signal-orange)] mb-4">THE MISSION</h2>
          <div className="pixel-border p-6 bg-[var(--bg-secondary)]">
            <p className="font-body text-sm text-[var(--cream)]/80 leading-relaxed mb-4">
              AtariNights.com was born from a simple frustration: there was no single, reliable place to find every retro arcade, barcade, and pinball venue in California. Sure, you could Google around, check Yelp reviews from 2019, or ask on Reddit — but the information was scattered, outdated, and incomplete.
            </p>
            <p className="font-body text-sm text-[var(--cream)]/80 leading-relaxed mb-4">
              We set out to build the definitive directory. Every venue verified. Every address confirmed. Every hour checked. From the neon-lit corridors of EightyTwo in downtown LA to the historic Musée Mécanique on San Francisco's Fisherman's Wharf — if it has cabinets, we want it here.
            </p>
            <p className="font-body text-sm text-[var(--cream)]/80 leading-relaxed">
              This isn't just a database. It's a love letter to the golden age of the arcade — that magical era from 1978 to 1995 when a quarter could buy you three lives and a shot at immortality on the high score board.
            </p>
          </div>
        </motion.section>

        {/* Arcade interior image */}
        <motion.div
          className="pixel-border mb-12 overflow-hidden"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.4 }}
        >
          <img
            src={ARCADE_IMG}
            alt="Classic arcade interior"
            className="w-full h-[300px] md:h-[400px] object-cover"
          />
        </motion.div>

        {/* The Arcade Archivist */}
        <motion.section
          className="mb-12"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.4 }}
        >
          <h2 className="font-terminal text-2xl text-[var(--signal-orange)] mb-4">THE ARCADE ARCHIVIST</h2>
          <div className="pixel-border p-6 bg-[var(--bg-secondary)]">
            <p className="font-body text-sm text-[var(--cream)]/80 leading-relaxed mb-4">
              AtariNights is curated by The Arcade Archivist — a lifelong collector, player, and historian of video game culture. Deepest expertise runs from 1972 (the founding of Atari) through 1999 (the twilight of the arcade era), but the passion extends to every era of gaming.
            </p>
            <p className="font-body text-sm text-[var(--cream)]/80 leading-relaxed">
              The Archivist's philosophy is simple: <strong className="text-[var(--signal-orange)]">every player belongs here</strong>. Whether you're a hardcore pinball wizard chasing multiball, a family looking for a fun Saturday afternoon, a bar-hopper seeking craft cocktails with your Galaga, or a competitive gamer hunting tournament brackets — there's a cabinet with your name on it.
            </p>
          </div>
        </motion.section>

        {/* How to contribute */}
        <motion.section
          className="mb-12"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.4 }}
        >
          <h2 className="font-terminal text-2xl text-[var(--signal-orange)] mb-4">HOW TO CONTRIBUTE</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="pixel-border p-5 bg-[var(--bg-secondary)]">
              <h3 className="font-terminal text-xl text-[var(--highlight-gold)] mb-2">SUBMIT A VENUE</h3>
              <p className="font-body text-xs text-[var(--cream)]/60 mb-3">
                Know a retro arcade we're missing? Submit it and help grow the directory.
              </p>
              <Link href="/submit">
                <span className="font-terminal text-lg text-[var(--signal-orange)] hover:text-[var(--highlight-gold)]">
                  ▶ SUBMIT VENUE
                </span>
              </Link>
            </div>
            <div className="pixel-border p-5 bg-[var(--bg-secondary)]">
              <h3 className="font-terminal text-xl text-[var(--highlight-gold)] mb-2">CLAIM A LISTING</h3>
              <p className="font-body text-xs text-[var(--cream)]/60 mb-3">
                Own or manage a venue? Claim your listing to update info and add events.
              </p>
              <Link href="/browse">
                <span className="font-terminal text-lg text-[var(--signal-orange)] hover:text-[var(--highlight-gold)]">
                  ▶ FIND YOUR VENUE
                </span>
              </Link>
            </div>
          </div>
        </motion.section>

        {/* Easter egg hint */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, duration: 0.4 }}
        >
          <div className="text-center py-8">
            <p className="font-body text-xs text-[var(--cream)]/20">
              Psst... true arcade veterans know the code. ↑↑↓↓←→←→BA
            </p>
          </div>
        </motion.section>
      </div>
    </div>
  );
}
