/* Contact — Boilerplate contact page
   Design: Retro arcade aesthetic matching the rest of AtariNights */

import { motion } from 'framer-motion';
import { Link } from 'wouter';

export default function Contact() {
  return (
    <div className="pb-10">
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[var(--bg-primary)] to-[var(--bg-secondary)]">
        <div className="container py-12 md:py-16 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <h1 className="font-arcade text-sm md:text-lg text-[var(--signal-orange)] glow-orange mb-4">
              CONTACT US
            </h1>
            <p className="font-terminal text-xl md:text-2xl text-[var(--cream)]/70">
              Player 2 has entered the chat
            </p>
          </motion.div>
        </div>
      </section>

      <div className="container py-8 max-w-4xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.4 }}
        >
          {/* General Contact */}
          <section className="mb-8">
            <h2 className="font-terminal text-xl text-[var(--signal-orange)] mb-3">GET IN TOUCH</h2>
            <div className="pixel-border p-6 bg-[var(--bg-secondary)]">
              <p className="font-body text-sm text-[var(--cream)]/80 leading-relaxed mb-4">
                Have a question, suggestion, or just want to talk retro gaming? We'd love to hear from you.
                Whether you're an arcade owner, a pinball wizard, or just someone who remembers the magic of
                dropping a quarter into a cabinet — reach out anytime.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
                <ContactCard
                  icon="📧"
                  title="EMAIL"
                  detail="hello@atarinights.com"
                  description="For general inquiries, partnerships, and press"
                />
                <ContactCard
                  icon="🕹️"
                  title="RESPONSE TIME"
                  detail="24–48 HOURS"
                  description="We read every message and respond as quickly as we can"
                />
              </div>
            </div>
          </section>

          {/* Venue Submissions */}
          <section className="mb-8">
            <h2 className="font-terminal text-xl text-[var(--signal-orange)] mb-3">SUBMIT A VENUE OR EVENT</h2>
            <div className="pixel-border p-6 bg-[var(--bg-secondary)]">
              <p className="font-body text-sm text-[var(--cream)]/80 leading-relaxed mb-4">
                Want to add your arcade, barcade, or retro gaming venue to our directory? Or have an upcoming
                event you'd like listed? Use our dedicated submission forms — they're the fastest way to get
                your listing reviewed and published.
              </p>
              <div className="flex flex-wrap gap-4 mt-4">
                <Link href="/submit">
                  <span className="inline-block font-terminal text-lg text-[var(--bg-primary)] bg-[var(--signal-orange)] hover:bg-[var(--highlight-gold)] px-5 py-2 transition-colors">
                    ▶ SUBMIT A VENUE
                  </span>
                </Link>
                <Link href="/submit-event">
                  <span className="inline-block font-terminal text-lg text-[var(--bg-primary)] bg-[var(--signal-orange)] hover:bg-[var(--highlight-gold)] px-5 py-2 transition-colors">
                    ▶ SUBMIT AN EVENT
                  </span>
                </Link>
              </div>
            </div>
          </section>

          {/* Corrections & Updates */}
          <section className="mb-8">
            <h2 className="font-terminal text-xl text-[var(--signal-orange)] mb-3">CORRECTIONS & UPDATES</h2>
            <div className="pixel-border p-6 bg-[var(--bg-secondary)]">
              <p className="font-body text-sm text-[var(--cream)]/80 leading-relaxed mb-4">
                Found incorrect information on a listing? Hours changed? Venue closed or moved? Let us know
                and we'll update the directory. We strive to keep every listing accurate and current.
              </p>
              <p className="font-body text-sm text-[var(--cream)]/80 leading-relaxed">
                Please email us at <span className="text-[var(--highlight-gold)] font-terminal">hello@atarinights.com</span> with
                the venue name and the details that need updating.
              </p>
            </div>
          </section>

          {/* Legal & Takedowns */}
          <section className="mb-8">
            <h2 className="font-terminal text-xl text-[var(--signal-orange)] mb-3">LEGAL & TAKEDOWN REQUESTS</h2>
            <div className="pixel-border p-6 bg-[var(--bg-secondary)]">
              <p className="font-body text-sm text-[var(--cream)]/80 leading-relaxed">
                If you are a venue owner and would like your listing removed, or if you have a legal concern
                regarding content on this site, please contact us at{' '}
                <span className="text-[var(--highlight-gold)] font-terminal">hello@atarinights.com</span>.
                We take all requests seriously and will respond promptly.
              </p>
            </div>
          </section>

          {/* Disclaimer */}
          <section className="mb-8">
            <div className="text-center py-4">
              <p className="font-terminal text-sm text-[var(--cream)]/40">
                AtariNights.com is not affiliated with Atari, Inc. or any of the venues listed on this site.
              </p>
            </div>
          </section>
        </motion.div>
      </div>
    </div>
  );
}

/* Contact info card */
function ContactCard({
  icon,
  title,
  detail,
  description,
}: {
  icon: string;
  title: string;
  detail: string;
  description: string;
}) {
  return (
    <div className="bg-[var(--bg-primary)]/50 border border-[var(--burnt-sienna)]/30 p-4">
      <div className="text-2xl mb-2">{icon}</div>
      <h3 className="font-terminal text-lg text-[var(--highlight-gold)] mb-1">{title}</h3>
      <p className="font-terminal text-sm text-[var(--signal-orange)]">{detail}</p>
      <p className="font-body text-xs text-[var(--cream)]/50 mt-1">{description}</p>
    </div>
  );
}
