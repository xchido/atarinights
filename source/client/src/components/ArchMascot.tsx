/* ArchMascot — Pixel sprite ticker at bottom of page
   ARCH walks across the bottom with scrolling ticker messages */

import { motion } from 'framer-motion';
import { trpc } from '@/lib/trpc';

export default function ArchMascot() {
  const { data: venueCount } = trpc.venues.count.useQuery();
  const count = venueCount ?? '...';

  const tickerMessages = [
    `PLAYER 1 — WELCOME TO ATARI NIGHTS`,
    `${count} VENUES LOADED`,
    `CALIFORNIA HIGH SCORE BOARD ACTIVE`,
    `INSERT COIN TO CONTINUE`,
    `WHERE EVERY NIGHT IS GAME NIGHT`,
  ];

  const tickerText = tickerMessages.join('  ·  ');

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 bg-[var(--bg-primary)] border-t-2 border-[var(--burnt-sienna)] h-8 overflow-hidden hidden sm:flex items-center">
      {/* ARCH mascot — simple pixel cabinet with legs */}
      <motion.div
        className="flex-shrink-0 ml-2 text-lg"
        animate={{ x: [0, 4, 0, -4, 0] }}
        transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
      >
        🕹️
      </motion.div>

      {/* Ticker text */}
      <div className="flex-1 overflow-hidden ml-3">
        <div className="animate-marquee whitespace-nowrap">
          <span className="font-terminal text-base text-[var(--signal-orange)]">
            {tickerText}  ·  {tickerText}
          </span>
        </div>
      </div>
    </div>
  );
}
