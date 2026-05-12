import { eq, desc, sql, and, like, or, asc } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, venueSubmissions, InsertVenueSubmission, VenueSubmission, venues, Venue, InsertVenue, events, Event, InsertEvent, reviews, Review, InsertReview, pendingEmails, PendingEmail, InsertPendingEmail, eventSubmissions, EventSubmission, InsertEventSubmission } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// ── Venue Submission queries ──

export async function createVenueSubmission(data: InsertVenueSubmission): Promise<VenueSubmission | null> {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot create submission: database not available");
    return null;
  }

  const [result] = await db.insert(venueSubmissions).values(data).$returningId();
  if (!result) return null;

  const [row] = await db.select().from(venueSubmissions).where(eq(venueSubmissions.id, result.id)).limit(1);
  return row ?? null;
}

export async function listVenueSubmissions(status?: "pending" | "approved" | "rejected"): Promise<VenueSubmission[]> {
  const db = await getDb();
  if (!db) return [];

  if (status) {
    return db.select().from(venueSubmissions).where(eq(venueSubmissions.status, status)).orderBy(desc(venueSubmissions.createdAt));
  }
  return db.select().from(venueSubmissions).orderBy(desc(venueSubmissions.createdAt));
}

export async function getVenueSubmissionById(id: number): Promise<VenueSubmission | null> {
  const db = await getDb();
  if (!db) return null;

  const [row] = await db.select().from(venueSubmissions).where(eq(venueSubmissions.id, id)).limit(1);
  return row ?? null;
}

export async function updateSubmissionStatus(
  id: number,
  status: "approved" | "rejected",
  reviewedByUserId: number,
  adminNotes?: string
): Promise<VenueSubmission | null> {
  const db = await getDb();
  if (!db) return null;

  await db.update(venueSubmissions)
    .set({
      status,
      reviewedByUserId,
      reviewedAt: new Date(),
      adminNotes: adminNotes ?? null,
    })
    .where(eq(venueSubmissions.id, id));

  return getVenueSubmissionById(id);
}

// ── Venue queries ──

export async function listVenues(filters?: {
  region?: string;
  agePolicy?: string;
  foodOnly?: boolean;
  pinballOnly?: boolean;
  freePlayOnly?: boolean;
  search?: string;
}): Promise<Venue[]> {
  const db = await getDb();
  if (!db) return [];

  const conditions = [eq(venues.active, 1)];

  if (filters?.region && filters.region !== 'All') {
    conditions.push(eq(venues.region, filters.region));
  }
  if (filters?.agePolicy) {
    conditions.push(eq(venues.agePolicy, filters.agePolicy as 'All Ages' | '21+' | 'Mixed'));
  }
  if (filters?.foodOnly) {
    conditions.push(eq(venues.foodOnsite, 1));
  }
  if (filters?.pinballOnly) {
    conditions.push(eq(venues.pinballFocus, 1));
  }
  if (filters?.freePlayOnly) {
    conditions.push(eq(venues.freePlay, 1));
  }
  if (filters?.search) {
    const term = `%${filters.search}%`;
    conditions.push(
      or(
        like(venues.name, term),
        like(venues.city, term),
        like(venues.highlights, term),
        like(venues.region, term)
      )!
    );
  }

  return db.select().from(venues).where(and(...conditions)).orderBy(asc(venues.name));
}

export async function getSitemapVenues(): Promise<{ slug: string; updatedAt: Date | null }[]> {
  const db = await getDb();
  if (!db) return [];

  return db.select({ slug: venues.slug, updatedAt: venues.updatedAt }).from(venues).where(eq(venues.active, 1)).orderBy(venues.name);
}

export async function getVenueBySlug(slug: string): Promise<Venue | null> {
  const db = await getDb();
  if (!db) return null;

  const [row] = await db.select().from(venues).where(eq(venues.slug, slug)).limit(1);
  return row ?? null;
}

export async function getVenueById(id: number): Promise<Venue | null> {
  const db = await getDb();
  if (!db) return null;

  const [row] = await db.select().from(venues).where(eq(venues.id, id)).limit(1);
  return row ?? null;
}

export async function getFeaturedVenues(): Promise<Venue[]> {
  const db = await getDb();
  if (!db) return [];

  return db.select().from(venues).where(and(eq(venues.featured, 1), eq(venues.active, 1)));
}

export async function getVenueCount(): Promise<number> {
  const db = await getDb();
  if (!db) return 0;

  const [row] = await db.select({ count: sql<number>`count(*)` }).from(venues).where(eq(venues.active, 1));
  return Number(row?.count ?? 0);
}

export async function getRegions(): Promise<string[]> {
  const db = await getDb();
  if (!db) return [];

  const rows = await db.selectDistinct({ region: venues.region }).from(venues).where(eq(venues.active, 1)).orderBy(asc(venues.region));
  return rows.map(r => r.region);
}

/** Get the latest N venues ordered by creation date (newest first) */
export async function listLatestVenues(limit = 6): Promise<Venue[]> {
  const db = await getDb();
  if (!db) return [];

  return db.select().from(venues).where(eq(venues.active, 1)).orderBy(desc(venues.createdAt)).limit(limit);
}

/** Get the next N upcoming events (nearest date first, only future events) */
export async function listUpcomingEvents(limit = 10): Promise<(Event & { venueName?: string; venueSlug?: string })[]> {
  const db = await getDb();
  if (!db) return [];

  const now = new Date();
  const rows = await db
    .select({
      id: events.id,
      venueId: events.venueId,
      title: events.title,
      description: events.description,
      eventType: events.eventType,
      startTime: events.startTime,
      recurring: events.recurring,
      createdAt: events.createdAt,
      updatedAt: events.updatedAt,
      venueName: venues.name,
      venueSlug: venues.slug,
    })
    .from(events)
    .innerJoin(venues, eq(events.venueId, venues.id))
    .where(sql`${events.startTime} >= ${now}`)
    .orderBy(asc(events.startTime))
    .limit(limit);

  return rows;
}

// ── Event queries ──

export async function listEvents(venueId?: number): Promise<(Event & { venueName?: string; venueSlug?: string })[]> {
  const db = await getDb();
  if (!db) return [];

  if (venueId) {
    const rows = await db.select().from(events).where(eq(events.venueId, venueId)).orderBy(asc(events.startTime));
    return rows;
  }

  // Join with venues to get venue name and slug
  const rows = await db
    .select({
      id: events.id,
      venueId: events.venueId,
      title: events.title,
      description: events.description,
      eventType: events.eventType,
      startTime: events.startTime,
      recurring: events.recurring,
      createdAt: events.createdAt,
      updatedAt: events.updatedAt,
      venueName: venues.name,
      venueSlug: venues.slug,
    })
    .from(events)
    .innerJoin(venues, eq(events.venueId, venues.id))
    .orderBy(asc(events.startTime));

  return rows;
}

// ── Review queries ──

export async function listReviews(venueId: number): Promise<Review[]> {
  const db = await getDb();
  if (!db) return [];

  return db.select().from(reviews).where(eq(reviews.venueId, venueId)).orderBy(desc(reviews.createdAt));
}

export async function createReview(data: InsertReview): Promise<Review | null> {
  const db = await getDb();
  if (!db) return null;

  const [result] = await db.insert(reviews).values(data).$returningId();
  if (!result) return null;

  const [row] = await db.select().from(reviews).where(eq(reviews.id, result.id)).limit(1);
  return row ?? null;
}

export async function getVenueAverageRating(venueId: number): Promise<{ avg: number; count: number }> {
  const db = await getDb();
  if (!db) return { avg: 0, count: 0 };

  const [row] = await db
    .select({
      avg: sql<number>`COALESCE(AVG(rating), 0)`,
      count: sql<number>`COUNT(*)`,
    })
    .from(reviews)
    .where(eq(reviews.venueId, venueId));

  return { avg: Number(row?.avg ?? 0), count: Number(row?.count ?? 0) };
}

// ── Dashboard stats ──

export async function getDashboardStats() {
  const db = await getDb();
  if (!db) return null;

  // Venue count
  const [venueRow] = await db.select({ count: sql<number>`count(*)` }).from(venues).where(eq(venues.active, 1));
  const arcadeCount = Number(venueRow?.count ?? 0);

  // Event count
  const [eventRow] = await db.select({ count: sql<number>`count(*)` }).from(events);
  const eventCount = Number(eventRow?.count ?? 0);

  // Region count
  const regionRows = await db.selectDistinct({ region: venues.region }).from(venues).where(eq(venues.active, 1));
  const regionCount = regionRows.length;

  // Type breakdowns
  const [pinballRow] = await db.select({ count: sql<number>`count(*)` }).from(venues).where(and(eq(venues.active, 1), eq(venues.pinballFocus, 1)));
  const [freePlayRow] = await db.select({ count: sql<number>`count(*)` }).from(venues).where(and(eq(venues.active, 1), eq(venues.freePlay, 1)));
  const [barcadeRow] = await db.select({ count: sql<number>`count(*)` }).from(venues).where(and(eq(venues.active, 1), eq(venues.agePolicy, '21+')));
  const [familyRow] = await db.select({ count: sql<number>`count(*)` }).from(venues).where(and(eq(venues.active, 1), or(eq(venues.agePolicy, 'All Ages'), eq(venues.agePolicy, 'Mixed'))!));
  const [foodRow] = await db.select({ count: sql<number>`count(*)` }).from(venues).where(and(eq(venues.active, 1), eq(venues.foodOnsite, 1)));

  // Recent events with venue info
  const recentEvents = await db
    .select({
      id: events.id,
      title: events.title,
      eventType: events.eventType,
      startTime: events.startTime,
      venueName: venues.name,
    })
    .from(events)
    .innerJoin(venues, eq(events.venueId, venues.id))
    .orderBy(asc(events.startTime))
    .limit(8);

  return {
    arcadeCount,
    eventCount,
    regionCount,
    pinball: Number(pinballRow?.count ?? 0),
    freePlay: Number(freePlayRow?.count ?? 0),
    barcade: Number(barcadeRow?.count ?? 0),
    family: Number(familyRow?.count ?? 0),
    food: Number(foodRow?.count ?? 0),
    events: recentEvents,
    syncTime: new Date().toISOString(),
  };
}

// ── Recent submissions for dashboard ──

export async function getRecentSubmissions(limit = 10) {
  const db = await getDb();
  if (!db) return [];

  return db
    .select({
      id: venueSubmissions.id,
      venueName: venueSubmissions.venueName,
      address: venueSubmissions.address,
      venueType: venueSubmissions.venueType,
      status: venueSubmissions.status,
      createdAt: venueSubmissions.createdAt,
      reviewedAt: venueSubmissions.reviewedAt,
    })
    .from(venueSubmissions)
    .orderBy(desc(venueSubmissions.createdAt))
    .limit(limit);
}

// ── Venue creation from submission ──

/** Generate a URL-friendly slug from a venue name, ensuring uniqueness */
export function generateSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .substring(0, 200);
}

export async function ensureUniqueSlug(baseSlug: string): Promise<string> {
  const db = await getDb();
  if (!db) return baseSlug;

  let slug = baseSlug;
  let counter = 1;
  while (true) {
    const [existing] = await db.select({ id: venues.id }).from(venues).where(eq(venues.slug, slug)).limit(1);
    if (!existing) return slug;
    slug = `${baseSlug}-${counter}`;
    counter++;
    if (counter > 100) return `${baseSlug}-${Date.now()}`; // safety valve
  }
}

/** Parse city, state, and region from an address string */
export function parseAddressComponents(
  addressComponents: Array<{ long_name: string; short_name: string; types: string[] }>
): { city: string; state: string; region: string } {
  let city = '';
  let state = 'CA';
  let region = '';

  for (const comp of addressComponents) {
    if (comp.types.includes('locality')) {
      city = comp.long_name;
    }
    if (comp.types.includes('administrative_area_level_1')) {
      state = comp.short_name;
    }
    if (comp.types.includes('administrative_area_level_2')) {
      region = comp.long_name.replace(' County', '');
    }
  }

  // Fallback: use city as region if no county found
  if (!region && city) region = city;

  return { city, state, region };
}

/** Create a venue in the venues table from an approved submission + geocoding data */
export async function createVenueFromSubmission(
  submission: VenueSubmission,
  geocodeData: { lat: string; lng: string; city: string; state: string; region: string }
): Promise<Venue | null> {
  const db = await getDb();
  if (!db) return null;

  const baseSlug = generateSlug(submission.venueName);
  const slug = await ensureUniqueSlug(baseSlug);

  const venueData: InsertVenue = {
    slug,
    name: submission.venueName,
    region: geocodeData.region || 'Unknown',
    city: geocodeData.city || 'Unknown',
    state: geocodeData.state || 'CA',
    address: submission.address,
    lat: geocodeData.lat,
    lng: geocodeData.lng,
    phone: submission.phone || '',
    website: submission.website || '',
    agePolicy: (submission.agePolicy as 'All Ages' | '21+' | 'Mixed') || 'All Ages',
    venueType: submission.venueType || 'Arcade',
    hours: submission.hours || null,
    foodOnsite: submission.foodOnsite,
    pinballFocus: submission.pinballFocus,
    freePlay: submission.freePlay,
    freePlayNotes: null,
    highlights: submission.highlights || null,
    games: submission.notableGames
      ? submission.notableGames.split(',').map(g => g.trim()).filter(Boolean)
      : null,
    active: 1,
    featured: 0,
  };

  const [result] = await db.insert(venues).values(venueData).$returningId();
  if (!result) return null;

  const [row] = await db.select().from(venues).where(eq(venues.id, result.id)).limit(1);
  return row ?? null;
}

// ── Submission queries ──

// ── Pending email queries ──

export async function createPendingEmail(data: InsertPendingEmail): Promise<PendingEmail | null> {
  const db = await getDb();
  if (!db) return null;

  const [result] = await db.insert(pendingEmails).values(data).$returningId();
  if (!result) return null;

  const [row] = await db.select().from(pendingEmails).where(eq(pendingEmails.id, result.id)).limit(1);
  return row ?? null;
}

export async function listPendingEmails(onlyUnsent = false): Promise<PendingEmail[]> {
  const db = await getDb();
  if (!db) return [];

  if (onlyUnsent) {
    return db.select().from(pendingEmails).where(eq(pendingEmails.sent, 0)).orderBy(desc(pendingEmails.createdAt));
  }
  return db.select().from(pendingEmails).orderBy(desc(pendingEmails.createdAt));
}

export async function markEmailSent(id: number): Promise<boolean> {
  const db = await getDb();
  if (!db) return false;

  await db.update(pendingEmails)
    .set({ sent: 1, sentAt: new Date() })
    .where(eq(pendingEmails.id, id));
  return true;
}

export async function getPendingEmailById(id: number): Promise<PendingEmail | null> {
  const db = await getDb();
  if (!db) return null;

  const [row] = await db.select().from(pendingEmails).where(eq(pendingEmails.id, id)).limit(1);
  return row ?? null;
}

// ── Submission count queries ──

// ── Event submission queries ──

export async function createEventSubmission(data: InsertEventSubmission): Promise<EventSubmission | null> {
  const db = await getDb();
  if (!db) return null;

  const [result] = await db.insert(eventSubmissions).values(data).$returningId();
  if (!result) return null;

  const [row] = await db.select().from(eventSubmissions).where(eq(eventSubmissions.id, result.id)).limit(1);
  return row ?? null;
}

export async function listEventSubmissions(status?: string): Promise<EventSubmission[]> {
  const db = await getDb();
  if (!db) return [];

  if (status && status !== 'all') {
    return db.select().from(eventSubmissions)
      .where(eq(eventSubmissions.status, status as 'pending' | 'approved' | 'rejected'))
      .orderBy(desc(eventSubmissions.createdAt));
  }
  return db.select().from(eventSubmissions).orderBy(desc(eventSubmissions.createdAt));
}

export async function getEventSubmissionById(id: number): Promise<EventSubmission | null> {
  const db = await getDb();
  if (!db) return null;

  const [row] = await db.select().from(eventSubmissions).where(eq(eventSubmissions.id, id)).limit(1);
  return row ?? null;
}

export async function updateEventSubmissionStatus(
  id: number,
  status: 'approved' | 'rejected',
  adminNotes: string | null,
  reviewedByUserId: number
): Promise<boolean> {
  const db = await getDb();
  if (!db) return false;

  await db.update(eventSubmissions)
    .set({ status, adminNotes, reviewedByUserId, reviewedAt: new Date() })
    .where(eq(eventSubmissions.id, id));
  return true;
}

export async function getEventSubmissionCounts(): Promise<{ pending: number; approved: number; rejected: number; total: number }> {
  const db = await getDb();
  if (!db) return { pending: 0, approved: 0, rejected: 0, total: 0 };

  const rows = await db
    .select({
      status: eventSubmissions.status,
      count: sql<number>`count(*)`,
    })
    .from(eventSubmissions)
    .groupBy(eventSubmissions.status);

  const counts = { pending: 0, approved: 0, rejected: 0, total: 0 };
  for (const row of rows) {
    if (row.status === 'pending') counts.pending = Number(row.count);
    else if (row.status === 'approved') counts.approved = Number(row.count);
    else if (row.status === 'rejected') counts.rejected = Number(row.count);
  }
  counts.total = counts.pending + counts.approved + counts.rejected;
  return counts;
}

/** Create an event in the events table from an approved event submission */
export async function createEventFromSubmission(
  submission: EventSubmission,
  venueId: number
): Promise<Event | null> {
  const db = await getDb();
  if (!db) return null;

  const eventData: InsertEvent = {
    venueId,
    title: submission.eventTitle,
    description: submission.description || null,
    eventType: submission.eventType,
    startTime: submission.startTime,
    recurring: submission.recurring || null,
  };

  const [result] = await db.insert(events).values(eventData).$returningId();
  if (!result) return null;

  const [row] = await db.select().from(events).where(eq(events.id, result.id)).limit(1);
  return row ?? null;
}

export async function getSubmissionCounts(): Promise<{ pending: number; approved: number; rejected: number; total: number }> {
  const db = await getDb();
  if (!db) return { pending: 0, approved: 0, rejected: 0, total: 0 };

  const rows = await db
    .select({
      status: venueSubmissions.status,
      count: sql<number>`count(*)`,
    })
    .from(venueSubmissions)
    .groupBy(venueSubmissions.status);

  const counts = { pending: 0, approved: 0, rejected: 0, total: 0 };
  for (const row of rows) {
    if (row.status === 'pending') counts.pending = Number(row.count);
    else if (row.status === 'approved') counts.approved = Number(row.count);
    else if (row.status === 'rejected') counts.rejected = Number(row.count);
  }
  counts.total = counts.pending + counts.approved + counts.rejected;
  return counts;
}
