/* Dashboard Page — AtariNights Live Stats Dashboard
   Design: Faithful recreation of the Claude-built retro CRT dashboard,
   now powered by live database data via tRPC with 1-hour auto-refresh */

import { useState, useEffect, useRef, useCallback } from 'react';
import { Link } from 'wouter';
import { trpc } from '@/lib/trpc';

const REFRESH_INTERVAL_MS = 3600000; // 1 hour

function pad(n: number) { return String(n).padStart(2, '0'); }

function formatSyncTime(iso: string) {
  const d = new Date(iso);
  const mon = d.toLocaleString('en-US', { month: 'short' }).toUpperCase();
  return `${mon} ${pad(d.getDate())} ${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

function formatEventDate(iso: string) {
  const d = new Date(iso);
  const mon = d.toLocaleString('en-US', { month: 'short' }).toUpperCase();
  return `${mon} ${pad(d.getDate())}`;
}

function eventTypeColor(type: string) {
  switch (type?.toLowerCase()) {
    case 'tournament': return '#ff6600';
    case 'special': return '#00ccff';
    case 'free_play': return '#00ff88';
    default: return '#ffcc00';
  }
}

function eventTypeLabel(type: string) {
  switch (type?.toLowerCase()) {
    case 'tournament': return 'TOURNAMENT';
    case 'special': return 'SPECIAL';
    case 'free_play': return 'FREE PLAY';
    default: return type?.toUpperCase() ?? 'EVENT';
  }
}

function statusColor(status: string) {
  switch (status) {
    case 'approved': return '#00ff88';
    case 'rejected': return '#ff3300';
    case 'pending': return '#ffcc00';
    default: return '#666';
  }
}

function formatSubmissionDate(d: Date | string) {
  const date = typeof d === 'string' ? new Date(d) : d;
  const mon = date.toLocaleString('en-US', { month: 'short' }).toUpperCase();
  return `${mon} ${pad(date.getDate())}`;
}

function RecentSubmissionsFeed() {
  const { data, isLoading } = trpc.venues.recentSubmissions.useQuery(undefined, {
    refetchInterval: REFRESH_INTERVAL_MS,
    refetchOnWindowFocus: false,
  });

  const submissions = data?.submissions ?? [];
  const counts = data?.counts ?? { pending: 0, approved: 0, rejected: 0, total: 0 };

  return (
    <div style={{
      width: '100%', maxWidth: '700px', border: '2px solid #333',
      background: '#0d0d0d', padding: '16px', marginBottom: '16px',
    }}>
      <div style={{ fontSize: '11px', letterSpacing: '3px', color: '#ff6600', borderBottom: '1px solid #333', paddingBottom: '8px', marginBottom: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span>▶ RECENT SUBMISSIONS — FEED</span>
        <div style={{ display: 'flex', gap: '8px' }}>
          <span style={{ fontSize: '8px', color: '#ffcc00', border: '1px solid #ffcc00', padding: '2px 6px' }}>
            PENDING: {counts.pending}
          </span>
          <span style={{ fontSize: '8px', color: '#00ff88', border: '1px solid #00ff88', padding: '2px 6px' }}>
            APPROVED: {counts.approved}
          </span>
          <span style={{ fontSize: '8px', color: '#ff3300', border: '1px solid #ff3300', padding: '2px 6px' }}>
            REJECTED: {counts.rejected}
          </span>
        </div>
      </div>

      {isLoading && (
        <div style={{ color: '#444', fontSize: '10px', textAlign: 'center', padding: '12px 0', letterSpacing: '2px' }}>
          LOADING SUBMISSIONS...
        </div>
      )}

      {!isLoading && submissions.length === 0 && (
        <div style={{ color: '#444', fontSize: '10px', textAlign: 'center', padding: '12px 0', letterSpacing: '2px' }}>
          NO SUBMISSIONS YET — BE THE FIRST! 🕹️
        </div>
      )}

      {submissions.map((sub, i) => (
        <div key={sub.id} style={{
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          padding: '8px 0', borderBottom: i < submissions.length - 1 ? '1px solid #1a1a1a' : 'none',
          fontSize: '10px', letterSpacing: '1px',
        }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ color: '#ffcc00', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {sub.venueName}
            </div>
            <div style={{ color: '#666', fontSize: '9px', marginTop: '2px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {sub.address}
            </div>
            {sub.venueType && (
              <div style={{ color: '#555', fontSize: '8px', marginTop: '2px', letterSpacing: '1px' }}>
                {sub.venueType.toUpperCase()}
              </div>
            )}
          </div>
          <div style={{ textAlign: 'right', marginLeft: '12px', flexShrink: 0 }}>
            <div style={{
              fontSize: '8px', padding: '2px 6px',
              border: `1px solid ${statusColor(sub.status)}`,
              color: statusColor(sub.status),
              letterSpacing: '1px', display: 'inline-block',
              textShadow: `0 0 6px ${statusColor(sub.status)}44`,
            }}>
              {sub.status.toUpperCase()}
            </div>
            <div style={{ color: '#666', fontSize: '9px', marginTop: '4px' }}>
              {formatSubmissionDate(sub.createdAt)}
            </div>
            {sub.reviewedAt && (
              <div style={{ color: '#444', fontSize: '8px', marginTop: '2px' }}>
                REVIEWED: {formatSubmissionDate(sub.reviewedAt)}
              </div>
            )}
          </div>
        </div>
      ))}

      <div style={{ marginTop: '12px', textAlign: 'center' }}>
        <span style={{
          fontSize: '8px', color: '#666', letterSpacing: '2px',
        }}>
          TOTAL SUBMISSIONS: {counts.total}
        </span>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const [fetchCount, setFetchCount] = useState(1);
  const [fetchStatus, setFetchStatus] = useState<'NOMINAL' | 'FETCHING...' | 'COMM ERR'>('FETCHING...');
  const [lastSync, setLastSync] = useState('--');
  const [nextRefreshTime, setNextRefreshTime] = useState(Date.now() + REFRESH_INTERVAL_MS);
  const [nextRefreshStr, setNextRefreshStr] = useState(() => {
    const t = new Date(Date.now() + REFRESH_INTERVAL_MS);
    return `${pad(t.getHours())}:${pad(t.getMinutes())}:${pad(t.getSeconds())}`;
  });
  const [progressPct, setProgressPct] = useState(0);
  const progressStartRef = useRef(Date.now());
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const utils = trpc.useUtils();

  const { data, isLoading, isError, refetch } = trpc.venues.dashboardStats.useQuery(undefined, {
    refetchInterval: REFRESH_INTERVAL_MS,
    refetchOnWindowFocus: false,
  });

  // Update status based on query state
  useEffect(() => {
    if (isLoading) {
      setFetchStatus('FETCHING...');
    } else if (isError) {
      setFetchStatus('COMM ERR');
    } else if (data) {
      setFetchStatus('NOMINAL');
      setLastSync(formatSyncTime(data.syncTime));
      const nextTime = Date.now() + REFRESH_INTERVAL_MS;
      setNextRefreshTime(nextTime);
      progressStartRef.current = Date.now();
    }
  }, [data, isLoading, isError]);

  // Progress bar + next refresh countdown
  useEffect(() => {
    const update = () => {
      const elapsed = Date.now() - progressStartRef.current;
      const pct = Math.min(100, (elapsed / REFRESH_INTERVAL_MS) * 100);
      setProgressPct(pct);
      const remaining = Math.max(0, nextRefreshTime - Date.now());
      const mins = Math.floor(remaining / 60000);
      const secs = Math.floor((remaining % 60000) / 1000);
      setNextRefreshStr(`${pad(mins)}m ${pad(secs)}s`);
    };
    update(); // run immediately
    if (intervalRef.current) clearInterval(intervalRef.current);
    intervalRef.current = setInterval(update, 1000);
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [nextRefreshTime]);

  const handleManualRefresh = useCallback(async () => {
    setFetchStatus('FETCHING...');
    setFetchCount(c => c + 1);
    await utils.venues.dashboardStats.invalidate();
    refetch();
    progressStartRef.current = Date.now();
    setNextRefreshTime(Date.now() + REFRESH_INTERVAL_MS);
  }, [refetch, utils]);

  // Set page title
  useEffect(() => {
    document.title = 'AtariNights Dashboard — Live Arcade Stats';
  }, []);

  const arcadeCount = data?.arcadeCount ?? '--';
  const eventCount = data?.eventCount ?? '--';
  const regionCount = data?.regionCount ?? '--';

  return (
    <div style={{
      background: '#0a0a0a',
      minHeight: '100vh',
      fontFamily: "'Courier New', monospace",
      color: '#ffcc00',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      padding: '20px',
    }}>
      {/* CRT Scanline Overlay */}
      <div style={{
        position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
        background: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.15) 2px, rgba(0,0,0,0.15) 4px)',
        pointerEvents: 'none', zIndex: 999,
      }} />

      {/* Logo */}
      <div style={{ fontSize: '52px', color: '#ff6600', textShadow: '0 0 20px #ff3300', letterSpacing: '6px' }}>
        🕹️
      </div>

      {/* Title */}
      <div style={{
        fontSize: 'clamp(18px, 4vw, 32px)', color: '#ff6600',
        textShadow: '0 0 10px #ff6600, 0 0 20px #ff3300',
        letterSpacing: '4px', textAlign: 'center', textTransform: 'uppercase',
      }}>
        ATARI NIGHTS
      </div>
      <div style={{
        fontSize: '11px', color: '#ff9900', letterSpacing: '2px',
        textAlign: 'center', marginBottom: '24px', marginTop: '4px',
      }}>
        ▓ CALIFORNIA RETRO ARCADE DIRECTORY — DASHBOARD ▓
      </div>

      {/* Ticker */}
      <div style={{
        width: '100%', maxWidth: '700px', overflow: 'hidden',
        background: '#000', border: '1px solid #ff6600', padding: '6px 0', marginBottom: '20px',
      }}>
        <div style={{
          whiteSpace: 'nowrap', fontSize: '10px', color: '#ff6600',
          letterSpacing: '3px', padding: '0 10px', display: 'inline-block',
          animation: 'dashTicker 30s linear infinite',
        }}>
          ★ ATARINIGHTS.COM ★ WHERE EVERY NIGHT IS GAME NIGHT ★ CALIFORNIA ★ EXPANDING NATIONWIDE SOON ★ INSERT COIN TO CONTINUE ★ ATARINIGHTS.COM ★ WHERE EVERY NIGHT IS GAME NIGHT ★
        </div>
      </div>

      {/* Top Counter Cards */}
      <div style={{ display: 'flex', gap: '24px', flexWrap: 'wrap', justifyContent: 'center', marginBottom: '24px' }}>
        <div style={{
          border: '2px solid #ffcc00', boxShadow: '0 0 12px rgba(255,204,0,0.4), inset 0 0 12px rgba(0,0,0,0.5)',
          background: '#0d0d0d', padding: '20px 28px', textAlign: 'center', width: '200px',
        }}>
          <div style={{ fontSize: '10px', letterSpacing: '3px', color: '#aaa', marginBottom: '8px', textTransform: 'uppercase' }}>▓ ARCADES ▓</div>
          <div id="arcade-count" style={{ fontSize: '56px', fontWeight: 'bold', lineHeight: 1, letterSpacing: '2px', color: '#ff6600', textShadow: '0 0 20px #ff6600' }}>
            {arcadeCount}
          </div>
          <div style={{ fontSize: '9px', color: '#888', marginTop: '6px', letterSpacing: '1px' }}>VENUES TRACKED</div>
          <div style={{ fontSize: '9px', color: '#888', letterSpacing: '1px' }}>{regionCount} REGIONS · CALIFORNIA</div>
        </div>
        <div style={{
          border: '2px solid #ffcc00', boxShadow: '0 0 12px rgba(255,204,0,0.4), inset 0 0 12px rgba(0,0,0,0.5)',
          background: '#0d0d0d', padding: '20px 28px', textAlign: 'center', width: '200px',
        }}>
          <div style={{ fontSize: '10px', letterSpacing: '3px', color: '#aaa', marginBottom: '8px', textTransform: 'uppercase' }}>▓ EVENTS ▓</div>
          <div id="event-count" style={{ fontSize: '56px', fontWeight: 'bold', lineHeight: 1, letterSpacing: '2px', color: '#00ccff', textShadow: '0 0 20px #00ccff' }}>
            {eventCount}
          </div>
          <div style={{ fontSize: '9px', color: '#888', marginTop: '6px', letterSpacing: '1px' }}>UPCOMING EVENTS</div>
          <div style={{ fontSize: '9px', color: '#888', letterSpacing: '1px' }}>TOURNAMENTS · SPECIALS · FREE PLAY</div>
        </div>
      </div>

      {/* Arcade Type Breakdown */}
      <div style={{
        width: '100%', maxWidth: '700px', border: '2px solid #333',
        background: '#0d0d0d', padding: '16px', marginBottom: '16px',
      }}>
        <div style={{ fontSize: '11px', letterSpacing: '3px', color: '#ff6600', borderBottom: '1px solid #333', paddingBottom: '8px', marginBottom: '12px' }}>
          ▶ ARCADE TYPES — BREAKDOWN
        </div>
        <div style={{ display: 'flex', gap: '8px', justifyContent: 'center', flexWrap: 'wrap' }}>
          {[
            { label: '🎯 PINBALL', value: data?.pinball ?? '--', color: '#ffcc00' },
            { label: '🎮 FREE PLAY', value: data?.freePlay ?? '--', color: '#00ff88' },
            { label: '🍺 BARCADE', value: data?.barcade ?? '--', color: '#ff6600' },
            { label: '👨‍👩‍👧 FAMILY', value: data?.family ?? '--', color: '#00ccff' },
            { label: '🍔 FOOD & BAR', value: data?.food ?? '--', color: '#ff99cc' },
          ].map((item) => (
            <div key={item.label} style={{
              border: `2px solid ${item.color}`, boxShadow: `0 0 8px ${item.color}44`,
              background: '#0d0d0d', padding: '6px 12px', textAlign: 'center',
              display: 'inline-flex', flexDirection: 'column', alignItems: 'center',
            }}>
              <div style={{ fontSize: '8px', letterSpacing: '1px', color: '#aaa', whiteSpace: 'nowrap', height: '18px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {item.label}
              </div>
              <div style={{ fontSize: '22px', fontWeight: 'bold', lineHeight: 1, marginTop: '4px', color: item.color, textShadow: `0 0 10px ${item.color}` }}>
                {item.value}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Events */}
      <div style={{
        width: '100%', maxWidth: '700px', border: '2px solid #333',
        background: '#0d0d0d', padding: '16px', marginBottom: '16px',
      }}>
        <div style={{ fontSize: '11px', letterSpacing: '3px', color: '#ff6600', borderBottom: '1px solid #333', paddingBottom: '8px', marginBottom: '12px' }}>
          ▶ UPCOMING EVENTS — LIVE FEED
        </div>
        {(data?.events ?? []).map((evt, i) => (
          <div key={evt.id} style={{
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            padding: '6px 0', borderBottom: i < (data?.events?.length ?? 0) - 1 ? '1px solid #1a1a1a' : 'none',
            fontSize: '10px', letterSpacing: '1px',
          }}>
            <div>
              <div style={{ color: '#ffcc00', maxWidth: '260px' }}>{evt.title}</div>
              <div style={{ color: '#666', fontSize: '9px', marginTop: '2px' }}>{evt.venueName}</div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{
                fontSize: '8px', padding: '2px 6px', border: `1px solid ${eventTypeColor(evt.eventType)}`,
                color: eventTypeColor(evt.eventType), letterSpacing: '1px', display: 'inline-block',
              }}>
                {eventTypeLabel(evt.eventType)}
              </div>
              <div style={{ color: '#666', fontSize: '9px', marginTop: '4px' }}>
                {formatEventDate(evt.startTime as unknown as string)}
              </div>
            </div>
          </div>
        ))}
        {(!data?.events || data.events.length === 0) && (
          <div style={{ color: '#444', fontSize: '10px', textAlign: 'center', padding: '12px 0', letterSpacing: '2px' }}>
            NO EVENTS LOADED
          </div>
        )}
      </div>

      {/* Recent Submissions Feed */}
      <RecentSubmissionsFeed />

      {/* Status Bar */}
      <div style={{
        border: '1px solid #333', background: '#111', padding: '10px 20px',
        fontSize: '10px', letterSpacing: '2px', color: '#666',
        width: '100%', maxWidth: '700px', textAlign: 'center', marginBottom: '16px',
      }}>
        <div>
          LAST SYNC: <span id="last-sync">{lastSync}</span> · FETCH #<span id="fetch-count">{fetchCount}</span> · STATUS:{' '}
          <span id="fetch-status" style={{
            color: fetchStatus === 'NOMINAL' ? '#00ff88' : fetchStatus === 'COMM ERR' ? '#ff3300' : '#ffcc00',
          }}>
            {fetchStatus}
          </span>
        </div>
        <div style={{ height: '4px', background: '#1a1a1a', border: '1px solid #333', overflow: 'hidden', margin: '8px 0 4px' }}>
          <div style={{
            height: '100%', width: `${progressPct}%`,
            background: progressPct > 90 ? '#ff3300' : '#ff6600',
            boxShadow: `0 0 6px ${progressPct > 90 ? '#ff3300' : '#ff6600'}`,
            transition: 'width 5s linear',
          }} />
        </div>
        <div style={{ fontSize: '9px', color: '#444' }}>
          NEXT AUTO-REFRESH: {nextRefreshStr} · 1HR INTERVAL
        </div>
      </div>

      {/* Manual Refresh Button */}
      <button
        onClick={handleManualRefresh}
        disabled={isLoading}
        style={{
          background: '#000', border: '2px solid #ff6600', color: '#ff6600',
          fontFamily: "'Courier New', monospace", fontSize: '11px', letterSpacing: '2px',
          padding: '8px 20px', cursor: isLoading ? 'default' : 'pointer',
          textTransform: 'uppercase', boxShadow: '0 0 8px rgba(255,102,0,0.4)',
          opacity: isLoading ? 0.5 : 1, marginBottom: '24px',
        }}
      >
        {isLoading ? '▶ FETCHING DATA...' : '▶ MANUAL REFRESH'}
      </button>

      {/* Bottom Links */}
      <div style={{
        display: 'flex', gap: '16px', flexWrap: 'wrap', justifyContent: 'center',
        marginBottom: '20px',
      }}>
        <Link href="/">
          <span style={{
            border: '2px solid #ffcc00', background: '#0d0d0d', color: '#ffcc00',
            fontFamily: "'Courier New', monospace", fontSize: '10px', letterSpacing: '2px',
            padding: '8px 16px', cursor: 'pointer', textTransform: 'uppercase',
            textDecoration: 'none', display: 'inline-block',
            boxShadow: '0 0 8px rgba(255,204,0,0.3)',
          }}>
            🏠 ATARINIGHTS.COM
          </span>
        </Link>
        <Link href="/submit">
          <span style={{
            border: '2px solid #00ff88', background: '#0d0d0d', color: '#00ff88',
            fontFamily: "'Courier New', monospace", fontSize: '10px', letterSpacing: '2px',
            padding: '8px 16px', cursor: 'pointer', textTransform: 'uppercase',
            textDecoration: 'none', display: 'inline-block',
            boxShadow: '0 0 8px rgba(0,255,136,0.3)',
          }}>
            🕹️ ADD YOUR ARCADE
          </span>
        </Link>
        <Link href="/events">
          <span style={{
            border: '2px solid #00ccff', background: '#0d0d0d', color: '#00ccff',
            fontFamily: "'Courier New', monospace", fontSize: '10px', letterSpacing: '2px',
            padding: '8px 16px', cursor: 'pointer', textTransform: 'uppercase',
            textDecoration: 'none', display: 'inline-block',
            boxShadow: '0 0 8px rgba(0,204,255,0.3)',
          }}>
            📅 ADD AN EVENT
          </span>
        </Link>
      </div>

      {/* Footer */}
      <footer style={{ marginTop: '20px', fontSize: '9px', color: '#333', letterSpacing: '2px', textAlign: 'center' }}>
        © ATARI NIGHTS 2026 · NOT AFFILIATED WITH ATARI INC · DATA FROM ATARINIGHTS.COM
      </footer>

      {/* Ticker animation keyframes */}
      <style>{`
        @keyframes dashTicker {
          from { transform: translateX(100%); }
          to { transform: translateX(-100%); }
        }
      `}</style>
    </div>
  );
}
