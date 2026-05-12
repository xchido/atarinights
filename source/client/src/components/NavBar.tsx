/* NavBar — Retro arcade top navigation
   Design: Woodgrain cabinet header with pixel-art joystick logo,
   Press Start 2P brand, VT323 nav links, audio toggle */

import { Link, useLocation } from 'wouter';
import { useAppStore } from '@/lib/store';
import { useState } from 'react';
import { Menu, X } from 'lucide-react';

const navLinks = [
  { href: '/', label: 'HOME' },
  { href: '/browse', label: 'BROWSE' },
  { href: '/events', label: 'EVENTS' },
  { href: '/blog', label: 'BLOG' },
  { href: '/submit', label: 'SUBMIT' },
  { href: '/about', label: 'ABOUT' },
];

export default function NavBar() {
  const [location] = useLocation();
  const { audioEnabled, toggleAudio } = useAppStore();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <nav className="sticky top-0 z-50 border-b-3 border-[var(--burnt-sienna)]"
      style={{ background: 'linear-gradient(180deg, #3B2314 0%, #2A1A0E 100%)' }}>
      <div className="container flex items-center justify-between h-14 md:h-16">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 group">
          <span className="text-2xl" role="img" aria-label="joystick">🕹️</span>
          <span className="font-arcade text-[var(--signal-orange)] text-[10px] md:text-xs glow-orange tracking-wider">
            ATARI NIGHTS
          </span>
        </Link>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-1">
          {navLinks.map(link => (
            <Link
              key={link.href}
              href={link.href}
              className={`font-terminal text-lg px-3 py-1.5 transition-all duration-200 hover:text-[var(--signal-orange)] hover:bg-[var(--bg-accent)]/50 ${
                location === link.href
                  ? 'text-[var(--signal-orange)] border-b-2 border-[var(--signal-orange)]'
                  : 'text-[var(--cream)]'
              }`}
            >
              {link.label}
            </Link>
          ))}
        </div>

        {/* Right side: Audio toggle + Mobile menu */}
        <div className="flex items-center gap-3">
          <button
            onClick={toggleAudio}
            className="font-terminal text-lg text-[var(--cream)] hover:text-[var(--signal-orange)] transition-colors p-1"
            aria-label={audioEnabled ? 'Mute audio' : 'Enable audio'}
          >
            {audioEnabled ? '🔊' : '🔇'}
          </button>

          <button
            className="md:hidden text-[var(--cream)] hover:text-[var(--signal-orange)] transition-colors"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Nav Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-[var(--burnt-sienna)] bg-[var(--bg-secondary)]">
          {navLinks.map(link => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className={`block font-terminal text-xl px-6 py-3 border-b border-[var(--bg-accent)]/30 transition-colors ${
                location === link.href
                  ? 'text-[var(--signal-orange)] bg-[var(--bg-accent)]/30'
                  : 'text-[var(--cream)] hover:text-[var(--signal-orange)] hover:bg-[var(--bg-accent)]/20'
              }`}
            >
              ▶ {link.label}
            </Link>
          ))}
        </div>
      )}
    </nav>
  );
}
