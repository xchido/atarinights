/* SplashScreen — INSERT COIN animation
   Design: Black background, phosphor-green CRT flicker,
   pixel art cabinet, blinking INSERT COIN text, coin drop animation */

import { useEffect, useState, useCallback } from 'react';
import { useAppStore } from '@/lib/store';
import { motion, AnimatePresence } from 'framer-motion';

const SPLASH_CABINET_IMG = 'https://d2xsxph8kpxj0f.cloudfront.net/310519663569159339/mVbh6ie3Em5UNHaTTrs7Uv/splash-cabinet-ivpQAKKWH2tCUFZAnTP9Bb.webp';

export default function SplashScreen() {
  const { splashDismissed, dismissSplash } = useAppStore();
  const [coinDropped, setCoinDropped] = useState(false);
  const [powering, setPowering] = useState(false);

  const handleDismiss = useCallback(() => {
    if (powering) return;
    setCoinDropped(true);
    setTimeout(() => {
      setPowering(true);
      setTimeout(() => {
        dismissSplash();
      }, 500);
    }, 1200);
  }, [dismissSplash, powering]);

  useEffect(() => {
    if (splashDismissed) return;

    const handleKey = () => handleDismiss();
    const handleClick = () => handleDismiss();

    window.addEventListener('keydown', handleKey);
    window.addEventListener('click', handleClick);

    // Auto-dismiss after 4 seconds
    const timer = setTimeout(handleDismiss, 4000);

    return () => {
      window.removeEventListener('keydown', handleKey);
      window.removeEventListener('click', handleClick);
      clearTimeout(timer);
    };
  }, [splashDismissed, handleDismiss]);

  if (splashDismissed) return null;

  return (
    <AnimatePresence>
      <motion.div
        className={`fixed inset-0 z-[10000] flex flex-col items-center justify-center bg-black ${
          powering ? 'animate-crt-off' : ''
        }`}
        style={{
          animation: !powering ? 'crt-flicker 0.1s infinite' : undefined,
        }}
        initial={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        {/* Cabinet image */}
        <motion.img
          src={SPLASH_CABINET_IMG}
          alt="Arcade Cabinet"
          className="w-32 h-32 md:w-48 md:h-48 object-contain mb-6"
          style={{ imageRendering: 'pixelated' }}
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
        />

        {/* Coin drop animation */}
        {coinDropped && (
          <motion.div
            className="absolute text-4xl"
            style={{ top: '-50px' }}
            animate={{
              y: [0, 300, 270, 300, 290, 300],
              rotate: [0, 720, 740, 760, 770, 780],
            }}
            transition={{ duration: 1, ease: 'easeOut' }}
          >
            🪙
          </motion.div>
        )}

        {/* INSERT COIN text */}
        <motion.p
          className="font-arcade text-[#33ff33] text-sm md:text-base animate-blink glow-green mb-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
        >
          ▶ INSERT COIN
        </motion.p>

        {/* Subtext */}
        <motion.p
          className="font-terminal text-[#33ff33]/70 text-xl md:text-2xl"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
        >
          PRESS ANY KEY TO CONTINUE
        </motion.p>

        {/* Scanline overlay on splash */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,255,0,0.03) 2px, rgba(0,255,0,0.03) 4px)',
          }}
        />
      </motion.div>
    </AnimatePresence>
  );
}
