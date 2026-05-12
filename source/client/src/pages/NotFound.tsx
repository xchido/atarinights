/* NotFound — 404 GAME OVER screen
   Design: Red background, GAME OVER in Press Start 2P,
   pixel art explosion, continue/insert coin options */

import { Link } from 'wouter';
import { motion } from 'framer-motion';

export default function NotFound() {
  return (
    <div
      className="min-h-[80vh] flex items-center justify-center"
      style={{ background: 'linear-gradient(180deg, #1a0505 0%, #330000 50%, #1a0505 100%)' }}
    >
      <motion.div
        className="text-center px-4"
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
      >
        {/* Explosion emoji */}
        <motion.div
          className="text-6xl mb-6"
          animate={{ scale: [1, 1.2, 1], rotate: [0, 5, -5, 0] }}
          transition={{ duration: 0.5, repeat: 2 }}
        >
          💥
        </motion.div>

        {/* GAME OVER */}
        <h1 className="font-arcade text-xl md:text-3xl text-[var(--danger-red)] glow-red mb-4">
          GAME OVER
        </h1>

        {/* Score */}
        <p className="font-terminal text-3xl text-[var(--cream)] mb-8">
          SCORE: 000404
        </p>

        {/* Options */}
        <div className="flex flex-col gap-4 items-center">
          <Link href="/">
            <span className="font-terminal text-2xl text-[var(--signal-orange)] hover:text-[var(--highlight-gold)] transition-colors animate-blink">
              ▶ CONTINUE (GO HOME)
            </span>
          </Link>
          <button
            onClick={() => window.history.back()}
            className="font-terminal text-2xl text-[var(--cream)]/60 hover:text-[var(--signal-orange)] transition-colors"
          >
            ▶ INSERT COIN (TRY AGAIN)
          </button>
        </div>

        <p className="font-body text-xs text-[var(--cream)]/20 mt-12">
          GAME OVER — SCORE: 000404 — INSERT COIN TO CONTINUE
        </p>
      </motion.div>
    </div>
  );
}
