/* Footer — Retro arcade footer
   Design: Dark walnut with burnt sienna border top, pixel art divider */

import { Link } from 'wouter';
import { trpc } from '@/lib/trpc';

function FooterVenueCount() {
  const { data: count } = trpc.venues.count.useQuery();
  return <>{count ?? '...'}</>;
}

export default function Footer() {
  return (
    <footer className="border-t-3 border-[var(--burnt-sienna)] bg-[var(--bg-secondary)] mt-auto">
      <div className="container py-8">
        {/* Top row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
          {/* Brand */}
          <div>
            <h3 className="font-arcade text-[var(--signal-orange)] text-[10px] glow-orange mb-3">
              ATARI NIGHTS
            </h3>
            <p className="font-terminal text-lg text-[var(--cream)]/70">
              Retro Arcade Directory<br />
              Where Every Night is Game Night
            </p>
          </div>

          {/* Navigation */}
          <div>
            <h4 className="font-terminal text-xl text-[var(--signal-orange)] mb-3">NAVIGATE</h4>
            <div className="flex flex-col gap-1">
              {[
                { href: '/', label: 'Home' },
                { href: '/browse', label: 'Browse Venues' },
                { href: '/events', label: 'Events' },
                { href: '/submit', label: 'Submit a Venue' },
                { href: '/blog', label: 'Blog' },
                { href: '/about', label: 'About' },
              ].map(link => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="font-body text-sm text-[var(--cream)]/60 hover:text-[var(--signal-orange)] transition-colors"
                >
                  ▶ {link.label}
                </Link>
              ))}
            </div>
          </div>

          {/* Info */}
          <div>
            <h4 className="font-terminal text-xl text-[var(--signal-orange)] mb-3">INFO</h4>
            <p className="font-body text-xs text-[var(--cream)]/50 leading-relaxed">
              Data sourced from public listings. Hours and availability may change — verify before visiting.
              Not affiliated with Atari, Inc.
            </p>
            <p className="font-terminal text-sm text-[var(--highlight-gold)] mt-3">
              <FooterVenueCount /> VENUES LOADED · MORE ADDED ALL THE TIME
            </p>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-[var(--burnt-sienna)]/30 pt-4">
          <div className="flex flex-col items-center gap-2">
            <div className="flex gap-4">
              <Link
                href="/privacy"
                className="font-body text-xs text-[var(--cream)]/40 hover:text-[var(--signal-orange)] transition-colors"
              >
                Privacy Policy
              </Link>
              <span className="text-[var(--cream)]/20">|</span>
              <Link
                href="/contact"
                className="font-body text-xs text-[var(--cream)]/40 hover:text-[var(--signal-orange)] transition-colors"
              >
                Contact
              </Link>
            </div>
            <p className="font-terminal text-sm text-center text-[var(--cream)]/40">
              © ATARI NIGHTS 2026 — All your base are belong to us. For informational purposes only.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}


