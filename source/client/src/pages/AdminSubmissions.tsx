/* AdminSubmissions — Admin approval dashboard for venue & event submissions
   Design: Retro-styled admin panel matching AtariNights theme
   Access: Admin-only (role === 'admin') */

import { useState, useMemo, useEffect } from 'react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { trpc } from '@/lib/trpc';
import { useAuth } from '@/_core/hooks/useAuth';
import { getLoginUrl } from '@/const';
import { Link } from 'wouter';

type StatusFilter = 'all' | 'pending' | 'approved' | 'rejected';
type ActiveTab = 'venues' | 'events' | 'emails';

export default function AdminSubmissions() {
  const { user, loading, isAuthenticated } = useAuth();
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('pending');
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [autoExpanded, setAutoExpanded] = useState(false);
  const [reviewNotes, setReviewNotes] = useState<Record<number, string>>({});
  const [activeTab, setActiveTab] = useState<ActiveTab>('venues');

  // Event submission state
  const [eventStatusFilter, setEventStatusFilter] = useState<StatusFilter>('pending');
  const [expandedEventId, setExpandedEventId] = useState<number | null>(null);
  const [autoExpandedEvent, setAutoExpandedEvent] = useState(false);
  const [eventReviewNotes, setEventReviewNotes] = useState<Record<number, string>>({});
  const [eventVenueIds, setEventVenueIds] = useState<Record<number, string>>({});

  const isAdmin = isAuthenticated && user?.role === 'admin';

  // Venue submissions
  const queryStatus = statusFilter === 'all' ? undefined : statusFilter;
  const { data: submissions, isLoading, refetch } = trpc.submissions.list.useQuery(
    queryStatus ? { status: queryStatus } : undefined,
    { enabled: isAdmin }
  );
  const { data: counts } = trpc.submissions.counts.useQuery(
    undefined,
    { enabled: isAdmin }
  );

  // Event submissions
  const eventQueryStatus = eventStatusFilter === 'all' ? undefined : eventStatusFilter;
  const { data: eventSubmissions, isLoading: eventsLoading, refetch: refetchEvents } = trpc.eventSubmissions.list.useQuery(
    eventQueryStatus ? { status: eventQueryStatus } : undefined,
    { enabled: isAdmin }
  );
  const { data: eventCounts } = trpc.eventSubmissions.counts.useQuery(
    undefined,
    { enabled: isAdmin }
  );

  // Pending emails
  const { data: pendingEmailsList, isLoading: emailsLoading } = trpc.submissions.pendingEmails.useQuery(
    { onlyUnsent: false },
    { enabled: isAdmin }
  );

  // Venue list for event approval (to pick which venue the event belongs to)
  const { data: allVenues } = trpc.venues.list.useQuery(undefined, { enabled: isAdmin });

  const utils = trpc.useUtils();

  // Auto-expand first pending submission for quick review
  useEffect(() => {
    if (!autoExpanded && submissions && submissions.length > 0 && submissions[0].status === 'pending' && expandedId === null) {
      setExpandedId(submissions[0].id);
      setAutoExpanded(true);
    }
  }, [submissions, autoExpanded, expandedId]);

  useEffect(() => {
    if (!autoExpandedEvent && eventSubmissions && eventSubmissions.length > 0 && eventSubmissions[0].status === 'pending' && expandedEventId === null) {
      setExpandedEventId(eventSubmissions[0].id);
      setAutoExpandedEvent(true);
    }
  }, [eventSubmissions, autoExpandedEvent, expandedEventId]);

  const reviewMutation = trpc.submissions.review.useMutation({
    onSuccess: (data) => {
      if (data.submission?.status === 'approved') {
        let msg = 'Venue APPROVED and now LIVE on the site!';
        if (data.venueSlug) msg += ` Slug: ${data.venueSlug}`;
        if (data.emailComposed) msg += ' Approval email composed — check Pending Emails.';
        toast.success(msg);
      } else {
        toast.success('Venue REJECTED.');
      }
      refetch();
      utils.submissions.counts.invalidate();
      utils.submissions.pendingEmails.invalidate();
    },
    onError: (error) => {
      toast.error(error.message || 'Failed to update submission.');
    },
  });

  const eventReviewMutation = trpc.eventSubmissions.review.useMutation({
    onSuccess: (data) => {
      if (data.eventCreated) {
        let msg = 'Event APPROVED and now LIVE on the Events page!';
        if (data.emailComposed) msg += ' Approval email composed — check Pending Emails.';
        toast.success(msg);
      } else if (data.success) {
        toast.success('Event submission updated.');
      }
      refetchEvents();
      utils.eventSubmissions.counts.invalidate();
      utils.submissions.pendingEmails.invalidate();
    },
    onError: (error) => {
      toast.error(error.message || 'Failed to update event submission.');
    },
  });

  const markSentMutation = trpc.submissions.markEmailSent.useMutation({
    onSuccess: () => {
      toast.success('Email marked as sent!');
      utils.submissions.pendingEmails.invalidate();
    },
    onError: (error) => {
      toast.error(error.message || 'Failed to mark email as sent.');
    },
  });

  const handleReview = (id: number, status: 'approved' | 'rejected') => {
    reviewMutation.mutate({
      id,
      status,
      adminNotes: reviewNotes[id] || undefined,
    });
  };

  const handleEventReview = (id: number, status: 'approved' | 'rejected') => {
    const venueIdStr = eventVenueIds[id];
    const venueId = venueIdStr ? parseInt(venueIdStr, 10) : undefined;

    if (status === 'approved' && !venueId) {
      toast.error('Please select which venue this event belongs to before approving.');
      return;
    }

    eventReviewMutation.mutate({
      id,
      status,
      adminNotes: eventReviewNotes[id] || undefined,
      venueId,
    });
  };

  // Auth gate
  if (loading) {
    return (
      <div className="container py-20 text-center">
        <p className="font-terminal text-2xl text-[var(--signal-orange)] animate-pulse">
          LOADING ADMIN PANEL...
        </p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="container py-20 text-center">
        <p className="font-arcade text-sm text-[var(--danger-red)] glow-red mb-4">ACCESS DENIED</p>
        <p className="font-terminal text-2xl text-[var(--cream)] mb-6">
          You must be logged in as an admin to access this panel.
        </p>
        <a
          href={getLoginUrl()}
          className="font-terminal text-xl text-[var(--signal-orange)] hover:text-[var(--highlight-gold)]"
        >
          ▶ LOG IN
        </a>
      </div>
    );
  }

  if (user?.role !== 'admin') {
    return (
      <div className="container py-20 text-center">
        <p className="font-arcade text-sm text-[var(--danger-red)] glow-red mb-4">ACCESS DENIED</p>
        <p className="font-terminal text-2xl text-[var(--cream)] mb-6">
          Admin privileges required. This area is for site operators only.
        </p>
        <Link href="/">
          <span className="font-terminal text-xl text-[var(--signal-orange)] hover:text-[var(--highlight-gold)]">
            ▶ RETURN HOME
          </span>
        </Link>
      </div>
    );
  }

  return (
    <div className="pb-10">
      {/* Header */}
      <section className="border-b-2 border-[var(--burnt-sienna)] bg-[var(--bg-secondary)] py-6">
        <div className="container">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <h1 className="font-arcade text-xs md:text-sm text-[var(--signal-orange)] glow-orange mb-2">
                ADMIN — SUBMISSIONS
              </h1>
              <p className="font-terminal text-2xl text-[var(--cream)]">
                Review and approve submitted venues and events.
              </p>
            </div>
            <Link href="/">
              <span className="font-terminal text-lg text-[var(--cream)]/60 hover:text-[var(--signal-orange)] transition-colors">
                ▶ BACK TO SITE
              </span>
            </Link>
          </div>
        </div>
      </section>

      <div className="container py-6">
        {/* Main tab switcher */}
        <div className="flex gap-2 mb-6 flex-wrap">
          <TabButton active={activeTab === 'venues'} onClick={() => setActiveTab('venues')}
            badge={counts?.pending}>
            VENUES
          </TabButton>
          <TabButton active={activeTab === 'events'} onClick={() => setActiveTab('events')}
            badge={eventCounts?.pending}>
            EVENTS
          </TabButton>
          <TabButton active={activeTab === 'emails'} onClick={() => setActiveTab('emails')}
            badge={pendingEmailsList?.filter(e => e.sent === 0).length}>
            PENDING EMAILS
          </TabButton>
        </div>

        {/* ═══════════════════ VENUE SUBMISSIONS TAB ═══════════════════ */}
        {activeTab === 'venues' && <>
          {counts && (
            <div className="pixel-border p-4 bg-[var(--bg-secondary)] mb-6">
              <div className="flex flex-wrap gap-6 justify-center font-terminal text-lg">
                <span className="text-[var(--highlight-gold)]">▓ TOTAL: {counts.total}</span>
                <span className="text-[var(--signal-orange)]">▓ PENDING: {counts.pending}</span>
                <span className="text-[var(--success-green)]">▓ APPROVED: {counts.approved}</span>
                <span className="text-[var(--danger-red)]">▓ REJECTED: {counts.rejected}</span>
              </div>
            </div>
          )}

          <FilterTabs value={statusFilter} onChange={setStatusFilter} pendingCount={counts?.pending} />

          {isLoading ? (
            <LoadingState text="LOADING VENUE SUBMISSIONS..." />
          ) : !submissions || submissions.length === 0 ? (
            <EmptyState text={`No ${statusFilter === 'all' ? '' : statusFilter} venue submissions found.`} />
          ) : (
            <div className="space-y-4">
              {submissions.map((sub) => {
                const isExpanded = expandedId === sub.id;
                return (
                  <motion.div
                    key={sub.id}
                    className={`pixel-border p-4 bg-[var(--bg-secondary)] ${statusBorderColor(sub.status)}`}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                  >
                    <div
                      className="flex items-start justify-between gap-4 cursor-pointer"
                      onClick={() => setExpandedId(isExpanded ? null : sub.id)}
                    >
                      <div className="flex-1">
                        <div className="flex items-center gap-3 flex-wrap">
                          <h3 className="font-arcade text-[10px] text-[var(--signal-orange)]">{sub.venueName}</h3>
                          <StatusBadge status={sub.status} />
                        </div>
                        <p className="font-terminal text-base text-[var(--cream)]/60 mt-1">{sub.address}</p>
                        <p className="font-body text-xs text-[var(--cream)]/40 mt-1">
                          Submitted {new Date(sub.createdAt).toLocaleDateString()} {sub.submitterEmail ? `by ${sub.submitterEmail}` : ''}
                        </p>
                      </div>
                      <span className="font-terminal text-lg text-[var(--cream)]/40">{isExpanded ? '▲' : '▼'}</span>
                    </div>

                    {isExpanded && (
                      <motion.div className="mt-4 pt-4 border-t border-[var(--burnt-sienna)]/50"
                        initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                          <DetailRow label="VENUE TYPE" value={sub.venueType} />
                          <DetailRow label="AGE POLICY" value={sub.agePolicy} />
                          <DetailRow label="PHONE" value={sub.phone} />
                          <DetailRow label="WEBSITE" value={sub.website} isLink />
                        </div>

                        {/* Quick verify button */}
                        {sub.website && (
                          <div className="mb-3 p-3 bg-[var(--bg-primary)] border-2 border-dashed border-[var(--highlight-gold)]/50">
                            <p className="font-terminal text-xs text-[var(--highlight-gold)] mb-2">⚠ VERIFY THIS VENUE BEFORE APPROVING</p>
                            <a
                              href={sub.website.startsWith('http') ? sub.website : `https://${sub.website}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-block font-terminal text-base text-[var(--bg-primary)] bg-[var(--highlight-gold)] px-4 py-1.5 border-2 border-[var(--highlight-gold)] hover:opacity-80 transition-opacity"
                            >
                              🔍 OPEN WEBSITE TO VERIFY ↗
                            </a>
                          </div>
                        )}

                        {sub.hours && <DetailRow label="HOURS" value={sub.hours} />}
                        {sub.notableGames && <DetailRow label="NOTABLE GAMES" value={sub.notableGames} />}
                        {sub.highlights && <DetailRow label="HIGHLIGHTS" value={sub.highlights} />}

                        {sub.status === 'pending' && (
                          <div className="mt-3 p-2 bg-[var(--bg-primary)] border border-[var(--burnt-sienna)]/30 font-body text-xs text-[var(--cream)]/50">
                            ℹ Approving will: create a live venue on the site, generate an approval email for the submitter.
                          </div>
                        )}

                        <div className="flex flex-wrap gap-2 mt-3">
                          {sub.foodOnsite === 1 && <FeatureBadge label="🍔 FOOD" />}
                          {sub.pinballFocus === 1 && <FeatureBadge label="🎯 PINBALL" />}
                          {sub.freePlay === 1 && <FeatureBadge label="🎮 FREE PLAY" />}
                          {sub.familyFriendly === 1 && <FeatureBadge label="👨‍👩‍👧 FAMILY" />}
                          {sub.tournaments === 1 && <FeatureBadge label="🏆 TOURNAMENTS" />}
                        </div>

                        {sub.status === 'pending' && (
                          <ReviewSection
                            notes={reviewNotes[sub.id] || ''}
                            onNotesChange={(v) => setReviewNotes(prev => ({ ...prev, [sub.id]: v }))}
                            onApprove={() => handleReview(sub.id, 'approved')}
                            onReject={() => handleReview(sub.id, 'rejected')}
                            isPending={reviewMutation.isPending}
                          />
                        )}

                        {sub.status !== 'pending' && sub.reviewedAt && (
                          <div className="mt-4 pt-4 border-t border-[var(--burnt-sienna)]/50">
                            <p className="font-body text-xs text-[var(--cream)]/40">
                              Reviewed on {new Date(sub.reviewedAt).toLocaleDateString()}
                              {sub.adminNotes && ` — Notes: ${sub.adminNotes}`}
                            </p>
                          </div>
                        )}
                      </motion.div>
                    )}
                  </motion.div>
                );
              })}
            </div>
          )}
        </>}

        {/* ═══════════════════ EVENT SUBMISSIONS TAB ═══════════════════ */}
        {activeTab === 'events' && <>
          {eventCounts && (
            <div className="pixel-border p-4 bg-[var(--bg-secondary)] mb-6">
              <div className="flex flex-wrap gap-6 justify-center font-terminal text-lg">
                <span className="text-[var(--highlight-gold)]">▓ TOTAL: {eventCounts.total}</span>
                <span className="text-[var(--signal-orange)]">▓ PENDING: {eventCounts.pending}</span>
                <span className="text-[var(--success-green)]">▓ APPROVED: {eventCounts.approved}</span>
                <span className="text-[var(--danger-red)]">▓ REJECTED: {eventCounts.rejected}</span>
              </div>
            </div>
          )}

          <FilterTabs value={eventStatusFilter} onChange={setEventStatusFilter} pendingCount={eventCounts?.pending} />

          {eventsLoading ? (
            <LoadingState text="LOADING EVENT SUBMISSIONS..." />
          ) : !eventSubmissions || eventSubmissions.length === 0 ? (
            <EmptyState text={`No ${eventStatusFilter === 'all' ? '' : eventStatusFilter} event submissions found.`} />
          ) : (
            <div className="space-y-4">
              {eventSubmissions.map((evt) => {
                const isExpanded = expandedEventId === evt.id;
                return (
                  <motion.div
                    key={evt.id}
                    className={`pixel-border p-4 bg-[var(--bg-secondary)] ${statusBorderColor(evt.status)}`}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                  >
                    <div
                      className="flex items-start justify-between gap-4 cursor-pointer"
                      onClick={() => setExpandedEventId(isExpanded ? null : evt.id)}
                    >
                      <div className="flex-1">
                        <div className="flex items-center gap-3 flex-wrap">
                          <h3 className="font-arcade text-[10px] text-[var(--signal-orange)]">{evt.eventTitle}</h3>
                          <StatusBadge status={evt.status} />
                          <span className="font-terminal text-xs text-[var(--cream)]/40">{evt.eventType}</span>
                        </div>
                        <p className="font-terminal text-base text-[var(--cream)]/60 mt-1">
                          at {evt.venueName} — {new Date(evt.startTime).toLocaleDateString()}
                        </p>
                        <p className="font-body text-xs text-[var(--cream)]/40 mt-1">
                          Submitted {new Date(evt.createdAt).toLocaleDateString()} by {evt.submitterEmail}
                        </p>
                      </div>
                      <span className="font-terminal text-lg text-[var(--cream)]/40">{isExpanded ? '▲' : '▼'}</span>
                    </div>

                    {isExpanded && (
                      <motion.div className="mt-4 pt-4 border-t border-[var(--burnt-sienna)]/50"
                        initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                          <DetailRow label="EVENT TYPE" value={evt.eventType} />
                          <DetailRow label="DATE & TIME" value={new Date(evt.startTime).toLocaleString()} />
                          <DetailRow label="VENUE" value={evt.venueName} />
                          <DetailRow label="VENUE ADDRESS" value={evt.venueAddress} />
                          <DetailRow label="RECURRING" value={evt.recurring} />
                          <DetailRow label="SUBMITTER" value={`${evt.submitterName || ''} (${evt.submitterEmail})`} />
                        </div>
                        {evt.description && <DetailRow label="DESCRIPTION" value={evt.description} />}
                        
                        {/* Event page URL — key verification field */}
                        <div className="mb-3 mt-2">
                          <span className="font-terminal text-xs text-[var(--cream)]/40 block">OFFICIAL EVENT PAGE</span>
                          <a
                            href={evt.eventPageUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-body text-sm text-[var(--signal-orange)] hover:text-[var(--highlight-gold)] underline break-all"
                          >
                            {evt.eventPageUrl} ↗
                          </a>
                        </div>

                        {evt.status === 'pending' && (
                          <div className="mt-4 pt-4 border-t border-[var(--burnt-sienna)]/50">
                            {/* Venue selector for event approval */}
                            <div className="mb-4">
                              <label className="font-terminal text-base text-[var(--cream)]/60 block mb-2">
                                ASSIGN TO VENUE * (required for approval)
                              </label>
                              <select
                                value={eventVenueIds[evt.id] || ''}
                                onChange={(e) => setEventVenueIds(prev => ({ ...prev, [evt.id]: e.target.value }))}
                                className="w-full font-body text-sm p-2 bg-[var(--bg-primary)] text-[var(--cream)] border-2 border-[var(--burnt-sienna)] focus:border-[var(--signal-orange)] outline-none"
                              >
                                <option value="">Select a venue...</option>
                                {allVenues?.map((v: any) => (
                                  <option key={v.id} value={v.id}>{v.name} — {v.city}</option>
                                ))}
                              </select>
                            </div>

                            <ReviewSection
                              notes={eventReviewNotes[evt.id] || ''}
                              onNotesChange={(v) => setEventReviewNotes(prev => ({ ...prev, [evt.id]: v }))}
                              onApprove={() => handleEventReview(evt.id, 'approved')}
                              onReject={() => handleEventReview(evt.id, 'rejected')}
                              isPending={eventReviewMutation.isPending}
                            />
                          </div>
                        )}

                        {evt.status !== 'pending' && evt.reviewedAt && (
                          <div className="mt-4 pt-4 border-t border-[var(--burnt-sienna)]/50">
                            <p className="font-body text-xs text-[var(--cream)]/40">
                              Reviewed on {new Date(evt.reviewedAt).toLocaleDateString()}
                              {evt.adminNotes && ` — Notes: ${evt.adminNotes}`}
                            </p>
                          </div>
                        )}
                      </motion.div>
                    )}
                  </motion.div>
                );
              })}
            </div>
          )}
        </>}

        {/* ═══════════════════ PENDING EMAILS TAB ═══════════════════ */}
        {activeTab === 'emails' && (
          <div>
            {emailsLoading ? (
              <LoadingState text="LOADING EMAILS..." />
            ) : !pendingEmailsList || pendingEmailsList.length === 0 ? (
              <EmptyState text="No pending emails yet. Approve a submission with a submitter email to generate one." />
            ) : (
              <div className="space-y-4">
                {pendingEmailsList.map((email) => (
                  <motion.div
                    key={email.id}
                    className={`pixel-border p-4 bg-[var(--bg-secondary)] ${
                      email.sent === 0 ? 'border-[var(--signal-orange)]' : 'border-[var(--success-green)]/50'
                    }`}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                  >
                    <div className="flex items-start justify-between gap-4 mb-3">
                      <div>
                        <div className="flex items-center gap-3 flex-wrap">
                          <span className={`font-terminal text-xs px-2 py-0.5 border ${
                            email.sent === 0
                              ? 'border-[var(--signal-orange)] text-[var(--signal-orange)]'
                              : 'border-[var(--success-green)] text-[var(--success-green)]'
                          }`}>
                            {email.sent === 0 ? 'UNSENT' : 'SENT'}
                          </span>
                          <span className="font-body text-xs text-[var(--cream)]/40">
                            {new Date(email.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        <p className="font-terminal text-base text-[var(--cream)] mt-1">
                          To: {email.recipientEmail}
                        </p>
                      </div>
                    </div>

                    <div className="mb-3">
                      <span className="font-terminal text-xs text-[var(--cream)]/40 block">SUBJECT</span>
                      <p className="font-body text-sm text-[var(--highlight-gold)]">{email.subject}</p>
                    </div>

                    <div className="mb-4">
                      <span className="font-terminal text-xs text-[var(--cream)]/40 block mb-1">BODY</span>
                      <div className="bg-[var(--bg-primary)] border border-[var(--burnt-sienna)] p-3 font-body text-sm text-[var(--cream)] whitespace-pre-wrap max-h-48 overflow-y-auto">
                        {email.body}
                      </div>
                    </div>

                    <div className="flex gap-3 flex-wrap">
                      <button
                        onClick={() => {
                          const mailto = `mailto:${email.recipientEmail}?subject=${encodeURIComponent(email.subject)}&body=${encodeURIComponent(email.body)}`;
                          window.open(mailto, '_blank');
                        }}
                        className="font-terminal text-base text-[var(--bg-primary)] bg-[var(--signal-orange)] px-4 py-1.5 border-2 border-[var(--signal-orange)] hover:opacity-80 transition-opacity"
                      >
                        OPEN IN EMAIL CLIENT
                      </button>
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(`To: ${email.recipientEmail}\nSubject: ${email.subject}\n\n${email.body}`);
                          toast.success('Email copied to clipboard!');
                        }}
                        className="font-terminal text-base text-[var(--cream)] bg-transparent px-4 py-1.5 border-2 border-[var(--cream)]/40 hover:border-[var(--cream)] transition-colors"
                      >
                        COPY TO CLIPBOARD
                      </button>
                      {email.sent === 0 && (
                        <button
                          onClick={() => markSentMutation.mutate({ id: email.id })}
                          disabled={markSentMutation.isPending}
                          className="font-terminal text-base text-[var(--success-green)] bg-transparent px-4 py-1.5 border-2 border-[var(--success-green)] hover:bg-[var(--success-green)] hover:text-[var(--bg-primary)] transition-all disabled:opacity-50"
                        >
                          MARK AS SENT
                        </button>
                      )}
                      {email.sent === 1 && email.sentAt && (
                        <span className="font-body text-xs text-[var(--cream)]/40 self-center">
                          Marked sent on {new Date(email.sentAt).toLocaleDateString()}
                        </span>
                      )}
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

/* ═══════════════════ Shared Components ═══════════════════ */

function TabButton({ active, onClick, badge, children }: {
  active: boolean; onClick: () => void; badge?: number; children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={`font-terminal text-lg px-5 py-2 border-2 transition-all relative ${
        active
          ? 'border-[var(--highlight-gold)] bg-[var(--highlight-gold)] text-[var(--bg-primary)]'
          : 'border-[var(--burnt-sienna)] text-[var(--cream)] hover:border-[var(--highlight-gold)]'
      }`}
    >
      {children}
      {badge && badge > 0 ? (
        <span className="absolute -top-2 -right-2 bg-[var(--danger-red)] text-[var(--cream)] font-terminal text-xs w-5 h-5 flex items-center justify-center">
          {badge}
        </span>
      ) : null}
    </button>
  );
}

function FilterTabs({ value, onChange, pendingCount }: {
  value: StatusFilter; onChange: (v: StatusFilter) => void; pendingCount?: number;
}) {
  return (
    <div className="flex flex-wrap gap-2 mb-6">
      {(['all', 'pending', 'approved', 'rejected'] as StatusFilter[]).map(status => (
        <button
          key={status}
          onClick={() => onChange(status)}
          className={`font-terminal text-lg px-4 py-1.5 border-2 transition-all ${
            value === status
              ? 'border-[var(--signal-orange)] bg-[var(--signal-orange)] text-[var(--bg-primary)]'
              : 'border-[var(--burnt-sienna)] text-[var(--cream)] hover:border-[var(--signal-orange)]'
          }`}
        >
          {status.toUpperCase()}
          {status === 'pending' && pendingCount ? ` (${pendingCount})` : ''}
        </button>
      ))}
    </div>
  );
}

function ReviewSection({ notes, onNotesChange, onApprove, onReject, isPending }: {
  notes: string; onNotesChange: (v: string) => void;
  onApprove: () => void; onReject: () => void; isPending: boolean;
}) {
  return (
    <div className="mt-4 pt-4 border-t border-[var(--burnt-sienna)]/50">
      <label className="font-terminal text-base text-[var(--cream)]/60 block mb-2">
        ADMIN NOTES (optional)
      </label>
      <textarea
        value={notes}
        onChange={(e) => onNotesChange(e.target.value)}
        className="w-full font-body text-sm p-2 bg-[var(--bg-primary)] text-[var(--cream)] border-2 border-[var(--burnt-sienna)] focus:border-[var(--signal-orange)] outline-none h-16 resize-none mb-3"
        placeholder="Reason for approval/rejection..."
      />
      <div className="flex gap-3">
        <button
          onClick={onApprove}
          disabled={isPending}
          className="font-terminal text-lg text-[var(--bg-primary)] bg-[var(--success-green)] px-5 py-2 border-2 border-[var(--success-green)] hover:opacity-80 transition-opacity disabled:opacity-50"
        >
          ✓ APPROVE
        </button>
        <button
          onClick={onReject}
          disabled={isPending}
          className="font-terminal text-lg text-[var(--cream)] bg-[var(--danger-red)] px-5 py-2 border-2 border-[var(--danger-red)] hover:opacity-80 transition-opacity disabled:opacity-50"
        >
          ✕ REJECT
        </button>
      </div>
    </div>
  );
}

function LoadingState({ text }: { text: string }) {
  return (
    <div className="text-center py-12">
      <p className="font-terminal text-2xl text-[var(--signal-orange)] animate-pulse">{text}</p>
    </div>
  );
}

function EmptyState({ text }: { text: string }) {
  return (
    <div className="text-center py-12">
      <p className="font-terminal text-2xl text-[var(--cream)]/60">{text}</p>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const colors: Record<string, string> = {
    pending: 'border-[var(--signal-orange)] text-[var(--signal-orange)]',
    approved: 'border-[var(--success-green)] text-[var(--success-green)]',
    rejected: 'border-[var(--danger-red)] text-[var(--danger-red)]',
  };
  return (
    <span className={`font-terminal text-xs px-2 py-0.5 border ${colors[status] || ''}`}>
      {status.toUpperCase()}
    </span>
  );
}

function statusBorderColor(status: string) {
  if (status === 'pending') return 'border-[var(--signal-orange)]';
  if (status === 'approved') return 'border-[var(--success-green)]';
  return 'border-[var(--danger-red)]';
}

function DetailRow({ label, value, isLink }: { label: string; value: string | null | undefined; isLink?: boolean }) {
  if (!value) return null;
  return (
    <div className="mb-2">
      <span className="font-terminal text-xs text-[var(--cream)]/40 block">{label}</span>
      {isLink ? (
        <a href={value} target="_blank" rel="noopener noreferrer"
          className="font-body text-sm text-[var(--signal-orange)] hover:text-[var(--highlight-gold)] underline break-all">
          {value} ↗
        </a>
      ) : (
        <span className="font-body text-sm text-[var(--cream)]">{value}</span>
      )}
    </div>
  );
}

function FeatureBadge({ label }: { label: string }) {
  return (
    <span className="font-terminal text-xs px-2 py-0.5 border border-[var(--burnt-sienna)] text-[var(--cream)]/60">
      {label}
    </span>
  );
}
