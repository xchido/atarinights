/* KonamiListener — Hidden cheat code Easter egg
   ↑↑↓↓←→←→BA triggers staff picks reveal */

import { useEffect, useRef, useState } from 'react';
import { useAppStore } from '@/lib/store';
import { motion, AnimatePresence } from 'framer-motion';

const KONAMI_CODE = [
  'ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown',
  'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight',
  'KeyB', 'KeyA',
];

export default function KonamiListener() {
  const { konamiActivated, activateKonami } = useAppStore();
  const [showOverlay, setShowOverlay] = useState(false);
  const inputRef = useRef<string[]>([]);

  useEffect(() => {
    if (konamiActivated) return;

    const handleKey = (e: KeyboardEvent) => {
      inputRef.current.push(e.code);
      if (inputRef.current.length > KONAMI_CODE.length) {
        inputRef.current.shift();
      }
      if (inputRef.current.join(',') === KONAMI_CODE.join(',')) {
        setShowOverlay(true);
        activateKonami();
        setTimeout(() => setShowOverlay(false), 2500);
      }
    };

    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [konamiActivated, activateKonami]);

  return (
    <AnimatePresence>
      {showOverlay && (
        <motion.div
          className="fixed inset-0 z-[9998] flex items-center justify-center bg-black/90"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
        >
          <motion.div
            className="text-center"
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 1.5, opacity: 0 }}
            transition={{ duration: 0.5 }}
          >
            <p className="font-arcade text-[var(--highlight-gold)] text-lg md:text-2xl glow-gold mb-4">
              CHEAT CODE ACTIVATED
            </p>
            <p className="font-terminal text-[var(--signal-orange)] text-2xl md:text-3xl">
              ★ STAFF PICKS UNLOCKED ★
            </p>
            <p className="font-terminal text-[var(--cream)]/60 text-xl mt-4">
              ↑↑↓↓←→←→BA
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
