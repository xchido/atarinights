/* Submit — New venue submission form
   Design: Retro-styled form with pixel borders and arcade voice
   Now wired to tRPC API with owner notification */

import { useState } from 'react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { trpc } from '@/lib/trpc';

export default function Submit() {
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({
    venueName: '',
    address: '',
    phone: '',
    website: '',
    agePolicy: '',
    venueType: '',
    hours: '',
    notableGames: '',
    highlights: '',
    submitterEmail: '',
    foodOnsite: false,
    pinballFocus: false,
    freePlay: false,
    familyFriendly: false,
    tournaments: false,
  });

  const submitMutation = trpc.submissions.submit.useMutation({
    onSuccess: () => {
      setSubmitted(true);
      toast.success('Venue submitted successfully! An admin will review it shortly.');
    },
    onError: (error) => {
      toast.error(error.message || 'Failed to submit venue. Please try again.');
    },
  });

  const updateField = (field: string, value: string | boolean) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.venueName || !form.address) {
      toast.error('Venue name and address are required!');
      return;
    }
    if (!form.submitterEmail) {
      toast.error('Your email is required so we can notify you when approved!');
      return;
    }
    if (!form.website) {
      toast.error('A website or social media link is required for verification!');
      return;
    }
    submitMutation.mutate({
      venueName: form.venueName,
      address: form.address,
      phone: form.phone || undefined,
      website: form.website,
      agePolicy: form.agePolicy || undefined,
      venueType: form.venueType || undefined,
      hours: form.hours || undefined,
      notableGames: form.notableGames || undefined,
      highlights: form.highlights || undefined,
      submitterEmail: form.submitterEmail,
      foodOnsite: form.foodOnsite,
      pinballFocus: form.pinballFocus,
      freePlay: form.freePlay,
      familyFriendly: form.familyFriendly,
      tournaments: form.tournaments,
    });
  };

  const resetForm = () => {
    setSubmitted(false);
    setForm({
      venueName: '', address: '', phone: '', website: '', agePolicy: '',
      venueType: '', hours: '', notableGames: '', highlights: '',
      submitterEmail: '', foodOnsite: false, pinballFocus: false,
      freePlay: false, familyFriendly: false, tournaments: false,
    });
  };

  if (submitted) {
    return (
      <div className="container py-20 text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
        >
          <p className="font-arcade text-sm text-[var(--success-green)] glow-green mb-4">
            1-UP!
          </p>
          <p className="font-terminal text-3xl text-[var(--cream)] mb-4">
            YOUR VENUE HAS BEEN SUBMITTED
          </p>
          <p className="font-body text-sm text-[var(--cream)]/60 mb-8">
            Your submission is in the queue and will be reviewed soon. Insert quarters to continue.
          </p>
          <button
            onClick={resetForm}
            className="font-terminal text-xl text-[var(--signal-orange)] hover:text-[var(--highlight-gold)]"
          >
            ▶ SUBMIT ANOTHER
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="pb-10">
      {/* Page header */}
      <section className="border-b-2 border-[var(--burnt-sienna)] bg-[var(--bg-secondary)] py-6">
        <div className="container">
          <h1 className="font-arcade text-xs md:text-sm text-[var(--signal-orange)] glow-orange mb-2">
            SUBMIT A VENUE
          </h1>
          <p className="font-terminal text-2xl text-[var(--cream)]">
            Know a retro arcade we're missing? Help us grow the directory.
          </p>
        </div>
      </section>

      <div className="container py-6 max-w-3xl">
        <form onSubmit={handleSubmit}>
          <motion.div
            className="pixel-border p-6 bg-[var(--bg-secondary)] space-y-5"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            {/* Verification notice */}
            <div className="bg-[var(--bg-primary)] border border-[var(--signal-orange)] p-4 mb-2">
              <p className="font-terminal text-sm text-[var(--signal-orange)] mb-1">⚠ VERIFICATION REQUIRED</p>
              <p className="font-body text-sm text-[var(--cream)]/70">
                All submissions are reviewed before going live. We will verify the venue's website to confirm it is a real, operating location. Submissions without a valid website or contact email will not be approved.
              </p>
            </div>

            {/* Venue Name */}
            <FormField label="VENUE NAME *" required>
              <input
                type="text"
                value={form.venueName}
                onChange={(e) => updateField('venueName', e.target.value)}
                className="form-input"
                placeholder="e.g. Player One Arcade Bar"
                required
              />
            </FormField>

            {/* Address */}
            <FormField label="ADDRESS *" required>
              <input
                type="text"
                value={form.address}
                onChange={(e) => updateField('address', e.target.value)}
                className="form-input"
                placeholder="Full street address"
                required
              />
            </FormField>

            {/* Phone + Website */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField label="PHONE">
                <input
                  type="tel"
                  value={form.phone}
                  onChange={(e) => updateField('phone', e.target.value)}
                  className="form-input"
                  placeholder="(555) 123-4567"
                />
              </FormField>
              <FormField label="WEBSITE *" required>
                <input
                  type="url"
                  value={form.website}
                  onChange={(e) => updateField('website', e.target.value)}
                  className="form-input"
                  placeholder="https://..."
                  required
                />
              </FormField>
            </div>

            {/* Age Policy + Venue Type */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField label="AGE POLICY">
                <select
                  value={form.agePolicy}
                  onChange={(e) => updateField('agePolicy', e.target.value)}
                  className="form-input"
                >
                  <option value="">Select...</option>
                  <option value="All Ages">All Ages</option>
                  <option value="21+">21+ Only</option>
                  <option value="Mixed">Mixed (varies by time)</option>
                </select>
              </FormField>
              <FormField label="VENUE TYPE">
                <select
                  value={form.venueType}
                  onChange={(e) => updateField('venueType', e.target.value)}
                  className="form-input"
                >
                  <option value="">Select...</option>
                  <option value="Barcade">Barcade</option>
                  <option value="Arcade">Arcade Only</option>
                  <option value="Museum">Museum</option>
                  <option value="Pinball Lounge">Pinball Lounge</option>
                </select>
              </FormField>
            </div>

            {/* Features */}
            <FormField label="FEATURES">
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                {[
                  { key: 'foodOnsite', label: '🍔 Food On-Site' },
                  { key: 'pinballFocus', label: '🎯 Pinball Focus' },
                  { key: 'freePlay', label: '🎮 Free Play' },
                  { key: 'familyFriendly', label: '👨‍👩‍👧 Family Friendly' },
                  { key: 'tournaments', label: '🏆 Tournaments' },
                ].map(feat => (
                  <button
                    key={feat.key}
                    type="button"
                    onClick={() => updateField(feat.key, !form[feat.key as keyof typeof form])}
                    className={`font-terminal text-sm px-2 py-1.5 border transition-all text-left ${
                      form[feat.key as keyof typeof form]
                        ? 'border-[var(--signal-orange)] text-[var(--signal-orange)] bg-[var(--signal-orange)]/10'
                        : 'border-[var(--burnt-sienna)]/50 text-[var(--cream)]/60'
                    }`}
                  >
                    {form[feat.key as keyof typeof form] ? '☑' : '☐'} {feat.label}
                  </button>
                ))}
              </div>
            </FormField>

            {/* Hours */}
            <FormField label="HOURS">
              <textarea
                value={form.hours}
                onChange={(e) => updateField('hours', e.target.value)}
                className="form-input h-20 resize-none"
                placeholder="e.g. Mon-Fri 5pm-2am, Sat-Sun 2pm-2am"
              />
            </FormField>

            {/* Notable Games */}
            <FormField label="NOTABLE GAMES">
              <textarea
                value={form.notableGames}
                onChange={(e) => updateField('notableGames', e.target.value)}
                className="form-input h-20 resize-none"
                placeholder="List notable arcade games, pinball machines, etc."
              />
            </FormField>

            {/* Highlights */}
            <FormField label="HIGHLIGHTS / NOTES">
              <textarea
                value={form.highlights}
                onChange={(e) => updateField('highlights', e.target.value)}
                className="form-input h-24 resize-none"
                placeholder="What makes this venue special?"
              />
            </FormField>

            {/* Submitter email */}
            <FormField label="YOUR EMAIL *" required>
              <input
                type="email"
                value={form.submitterEmail}
                onChange={(e) => updateField('submitterEmail', e.target.value)}
                className="form-input"
                placeholder="you@email.com"
                required
              />
              <p className="font-body text-xs text-[var(--cream)]/40 mt-1">
                We'll notify you when your submission is reviewed and approved.
              </p>
            </FormField>

            {/* Submit button */}
            <button
              type="submit"
              disabled={submitMutation.isPending}
              className={`font-terminal text-xl text-[var(--bg-primary)] bg-[var(--signal-orange)] px-6 py-3 border-2 border-[var(--burnt-sienna)] hover:bg-[var(--highlight-gold)] transition-colors w-full ${
                submitMutation.isPending ? 'opacity-60 cursor-not-allowed' : ''
              }`}
            >
              {submitMutation.isPending ? '▶ SUBMITTING...' : '▶ SUBMIT VENUE'}
            </button>
          </motion.div>
        </form>
      </div>

      <style>{`
        .form-input {
          width: 100%;
          font-family: var(--font-body);
          font-size: 14px;
          padding: 0.625rem 0.75rem;
          background: var(--bg-primary);
          color: var(--cream);
          border: 2px solid var(--burnt-sienna);
          outline: none;
          transition: border-color 0.2s;
        }
        .form-input:focus {
          border-color: var(--signal-orange);
        }
        .form-input::placeholder {
          color: rgba(245, 222, 179, 0.3);
        }
      `}</style>
    </div>
  );
}

function FormField({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) {
  return (
    <div>
      <label className="font-terminal text-base text-[var(--cream)]/60 block mb-1">
        {label}
      </label>
      {children}
    </div>
  );
}
