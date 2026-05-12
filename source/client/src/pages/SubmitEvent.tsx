/* Submit Event Page — Event submission form with verification requirements
   Design: Retro-styled form matching the venue submission page */

import { useState } from 'react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { trpc } from '@/lib/trpc';
import { Link } from 'wouter';

export default function SubmitEvent() {
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({
    eventTitle: '',
    description: '',
    eventType: '' as '' | 'Tournament' | 'Free Play Night' | 'Special Event',
    venueName: '',
    venueAddress: '',
    startTime: '',
    recurring: '',
    eventPageUrl: '',
    submitterEmail: '',
    submitterName: '',
  });

  const submitMutation = trpc.eventSubmissions.submit.useMutation({
    onSuccess: () => {
      setSubmitted(true);
      toast.success('Event submitted successfully! An admin will review it shortly.');
    },
    onError: (error) => {
      toast.error(error.message || 'Failed to submit event. Please try again.');
    },
  });

  const updateField = (field: string, value: string) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.eventTitle) {
      toast.error('Event title is required!');
      return;
    }
    if (!form.eventType) {
      toast.error('Please select an event type!');
      return;
    }
    if (!form.venueName) {
      toast.error('Venue name is required!');
      return;
    }
    if (!form.startTime) {
      toast.error('Event date/time is required!');
      return;
    }
    if (!form.eventPageUrl) {
      toast.error('An official event page URL is required for verification!');
      return;
    }
    if (!form.submitterEmail) {
      toast.error('Your email is required so we can notify you when approved!');
      return;
    }

    submitMutation.mutate({
      eventTitle: form.eventTitle,
      description: form.description || undefined,
      eventType: form.eventType as 'Tournament' | 'Free Play Night' | 'Special Event',
      venueName: form.venueName,
      venueAddress: form.venueAddress || undefined,
      startTime: new Date(form.startTime),
      recurring: form.recurring || undefined,
      eventPageUrl: form.eventPageUrl,
      submitterEmail: form.submitterEmail,
      submitterName: form.submitterName || undefined,
    });
  };

  const resetForm = () => {
    setSubmitted(false);
    setForm({
      eventTitle: '', description: '', eventType: '', venueName: '',
      venueAddress: '', startTime: '', recurring: '', eventPageUrl: '',
      submitterEmail: '', submitterName: '',
    });
  };

  if (submitted) {
    return (
      <div className="pb-10">
        <section className="border-b-2 border-[var(--burnt-sienna)] bg-[var(--bg-secondary)] py-6">
          <div className="container">
            <h1 className="font-arcade text-xs md:text-sm text-[var(--signal-orange)] glow-orange mb-2">
              SUBMIT AN EVENT
            </h1>
          </div>
        </section>
        <motion.div
          className="container py-16 text-center"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
        >
          <div className="font-terminal text-6xl text-[var(--signal-orange)] mb-4">🏆</div>
          <h2 className="font-terminal text-3xl text-[var(--highlight-gold)] mb-3">EVENT SUBMITTED!</h2>
          <p className="font-body text-sm text-[var(--cream)]/60 mb-2">
            Your event has been received and is in the review queue.
          </p>
          <p className="font-body text-sm text-[var(--cream)]/60 mb-8">
            We'll verify the event page URL and notify you at your email once approved.
          </p>
          <div className="flex gap-4 justify-center">
            <button
              onClick={resetForm}
              className="font-terminal text-xl text-[var(--signal-orange)] hover:text-[var(--highlight-gold)]"
            >
              ▶ SUBMIT ANOTHER
            </button>
            <Link href="/events">
              <span className="font-terminal text-xl text-[var(--cream)]/60 hover:text-[var(--cream)]">
                ▶ VIEW EVENTS
              </span>
            </Link>
          </div>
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
            SUBMIT AN EVENT
          </h1>
          <p className="font-terminal text-2xl text-[var(--cream)]">
            Running a tournament, free play night, or special event? Let us know.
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
                All event submissions are reviewed before going live. Each event must have its own page on the venue's official website or social media. We will verify the event page URL to confirm it is a real, scheduled event. Submissions without a valid event page URL or contact email will not be approved.
              </p>
            </div>

            {/* Event Title */}
            <FormField label="EVENT TITLE *" required>
              <input
                type="text"
                value={form.eventTitle}
                onChange={(e) => updateField('eventTitle', e.target.value)}
                className="form-input"
                placeholder="e.g. Street Fighter II Tournament"
                required
              />
            </FormField>

            {/* Event Type + Date */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField label="EVENT TYPE *" required>
                <select
                  value={form.eventType}
                  onChange={(e) => updateField('eventType', e.target.value)}
                  className="form-input"
                  required
                >
                  <option value="">Select...</option>
                  <option value="Tournament">Tournament</option>
                  <option value="Free Play Night">Free Play Night</option>
                  <option value="Special Event">Special Event</option>
                </select>
              </FormField>
              <FormField label="EVENT DATE & TIME *" required>
                <input
                  type="datetime-local"
                  value={form.startTime}
                  onChange={(e) => updateField('startTime', e.target.value)}
                  className="form-input"
                  required
                />
              </FormField>
            </div>

            {/* Venue Name + Address */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField label="VENUE NAME *" required>
                <input
                  type="text"
                  value={form.venueName}
                  onChange={(e) => updateField('venueName', e.target.value)}
                  className="form-input"
                  placeholder="e.g. EightyTwo"
                  required
                />
              </FormField>
              <FormField label="VENUE ADDRESS">
                <input
                  type="text"
                  value={form.venueAddress}
                  onChange={(e) => updateField('venueAddress', e.target.value)}
                  className="form-input"
                  placeholder="Full street address"
                />
              </FormField>
            </div>

            {/* Recurring */}
            <FormField label="RECURRING SCHEDULE">
              <input
                type="text"
                value={form.recurring}
                onChange={(e) => updateField('recurring', e.target.value)}
                className="form-input"
                placeholder="e.g. Every Tuesday, Monthly, One-time"
              />
            </FormField>

            {/* Description */}
            <FormField label="DESCRIPTION">
              <textarea
                value={form.description}
                onChange={(e) => updateField('description', e.target.value)}
                className="form-input h-24 resize-none"
                placeholder="What's the event about? Entry fees, prizes, format, etc."
              />
            </FormField>

            {/* Event Page URL — REQUIRED */}
            <FormField label="OFFICIAL EVENT PAGE URL *" required>
              <input
                type="url"
                value={form.eventPageUrl}
                onChange={(e) => updateField('eventPageUrl', e.target.value)}
                className="form-input"
                placeholder="https://venue-website.com/events/your-event"
                required
              />
              <p className="font-body text-xs text-[var(--cream)]/40 mt-1">
                Link to the event's own page on the venue website, Facebook event, Eventbrite, etc.
              </p>
            </FormField>

            {/* Submitter Info */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                  We'll notify you when your event is reviewed and approved.
                </p>
              </FormField>
              <FormField label="YOUR NAME">
                <input
                  type="text"
                  value={form.submitterName}
                  onChange={(e) => updateField('submitterName', e.target.value)}
                  className="form-input"
                  placeholder="Optional"
                />
              </FormField>
            </div>

            {/* Submit button */}
            <button
              type="submit"
              disabled={submitMutation.isPending}
              className={`font-terminal text-xl text-[var(--bg-primary)] bg-[var(--signal-orange)] px-6 py-3 border-2 border-[var(--burnt-sienna)] hover:bg-[var(--highlight-gold)] transition-colors w-full ${
                submitMutation.isPending ? 'opacity-60 cursor-not-allowed' : ''
              }`}
            >
              {submitMutation.isPending ? '▶ SUBMITTING...' : '▶ SUBMIT EVENT'}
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
          color: rgba(244, 237, 225, 0.3);
        }
      `}</style>
    </div>
  );
}

/** Reusable form field wrapper */
function FormField({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) {
  return (
    <div>
      <label className="font-terminal text-lg text-[var(--cream)]/80 block mb-1.5">
        {label}
      </label>
      {children}
    </div>
  );
}
