import { decimal, int, json, mysqlEnum, mysqlTable, text, timestamp, varchar } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Venue submissions table — stores user-submitted arcade venues for admin review.
 */
export const venueSubmissions = mysqlTable("venueSubmissions", {
  id: int("id").autoincrement().primaryKey(),
  venueName: varchar("venueName", { length: 255 }).notNull(),
  address: text("address").notNull(),
  phone: varchar("phone", { length: 32 }),
  website: varchar("website", { length: 512 }),
  agePolicy: varchar("agePolicy", { length: 32 }),
  venueType: varchar("venueType", { length: 64 }),
  hours: text("hours"),
  notableGames: text("notableGames"),
  highlights: text("highlights"),
  foodOnsite: int("foodOnsite").default(0).notNull(),
  pinballFocus: int("pinballFocus").default(0).notNull(),
  freePlay: int("freePlay").default(0).notNull(),
  familyFriendly: int("familyFriendly").default(0).notNull(),
  tournaments: int("tournaments").default(0).notNull(),
  submitterEmail: varchar("submitterEmail", { length: 320 }),
  submittedByUserId: int("submittedByUserId"),
  status: mysqlEnum("status", ["pending", "approved", "rejected"]).default("pending").notNull(),
  adminNotes: text("adminNotes"),
  reviewedByUserId: int("reviewedByUserId"),
  reviewedAt: timestamp("reviewedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type VenueSubmission = typeof venueSubmissions.$inferSelect;
export type InsertVenueSubmission = typeof venueSubmissions.$inferInsert;

/**
 * Venues table — the core directory of retro arcade venues.
 */
export const venues = mysqlTable("venues", {
  id: int("id").autoincrement().primaryKey(),
  /** URL-friendly slug, unique per venue */
  slug: varchar("slug", { length: 255 }).notNull().unique(),
  name: varchar("name", { length: 255 }).notNull(),
  region: varchar("region", { length: 64 }).notNull(),
  city: varchar("city", { length: 128 }).notNull(),
  state: varchar("state", { length: 8 }).notNull().default("CA"),
  address: text("address").notNull(),
  lat: decimal("lat", { precision: 10, scale: 6 }).notNull(),
  lng: decimal("lng", { precision: 10, scale: 6 }).notNull(),
  phone: varchar("phone", { length: 32 }).default(""),
  website: varchar("website", { length: 512 }).default(""),
  agePolicy: mysqlEnum("agePolicy", ["All Ages", "21+", "Mixed"]).notNull(),
  venueType: varchar("venueType", { length: 64 }).notNull(),
  hours: text("hours"),
  foodOnsite: int("foodOnsite").default(0).notNull(),
  pinballFocus: int("pinballFocus").default(0).notNull(),
  freePlay: int("freePlay").default(0).notNull(),
  freePlayNotes: text("freePlayNotes"),
  highlights: text("highlights"),
  /** JSON array of game names */
  games: json("games").$type<string[]>(),
  active: int("active").default(1).notNull(),
  featured: int("featured").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Venue = typeof venues.$inferSelect;
export type InsertVenue = typeof venues.$inferInsert;

/**
 * Events table — venue events (tournaments, free play nights, special events).
 */
export const events = mysqlTable("events", {
  id: int("id").autoincrement().primaryKey(),
  venueId: int("venueId").notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  eventType: mysqlEnum("eventType", ["Tournament", "Free Play Night", "Special Event"]).notNull(),
  startTime: timestamp("startTime").notNull(),
  recurring: varchar("recurring", { length: 32 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Event = typeof events.$inferSelect;
export type InsertEvent = typeof events.$inferInsert;

/**
 * Reviews table — user reviews for venues.
 */
export const reviews = mysqlTable("reviews", {
  id: int("id").autoincrement().primaryKey(),
  venueId: int("venueId").notNull(),
  userId: int("userId"),
  authorName: varchar("authorName", { length: 128 }).notNull(),
  rating: int("rating").notNull(),
  comment: text("comment"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Review = typeof reviews.$inferSelect;
export type InsertReview = typeof reviews.$inferInsert;

/**
 * Pending emails table — stores LLM-composed emails for admin to copy/send.
 */
export const pendingEmails = mysqlTable("pendingEmails", {
  id: int("id").autoincrement().primaryKey(),
  /** The submission this email relates to */
  submissionId: int("submissionId").notNull(),
  /** The venue created from the submission (null if rejected) */
  venueId: int("venueId"),
  /** Recipient email address */
  recipientEmail: varchar("recipientEmail", { length: 320 }).notNull(),
  /** Email subject line */
  subject: varchar("subject", { length: 512 }).notNull(),
  /** Email body (plain text or markdown) */
  body: text("body").notNull(),
  /** Whether the admin has marked this as sent */
  sent: int("sent").default(0).notNull(),
  sentAt: timestamp("sentAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type PendingEmail = typeof pendingEmails.$inferSelect;
export type InsertPendingEmail = typeof pendingEmails.$inferInsert;

/**
 * Event submissions table — stores user-submitted events for admin review.
 */
export const eventSubmissions = mysqlTable("eventSubmissions", {
  id: int("id").autoincrement().primaryKey(),
  /** Event title */
  eventTitle: varchar("eventTitle", { length: 255 }).notNull(),
  /** Event description */
  description: text("description"),
  /** Type of event */
  eventType: mysqlEnum("eventType", ["Tournament", "Free Play Night", "Special Event"]).notNull(),
  /** Venue name where the event takes place */
  venueName: varchar("venueName", { length: 255 }).notNull(),
  /** Venue address */
  venueAddress: text("venueAddress"),
  /** Event start date/time */
  startTime: timestamp("startTime").notNull(),
  /** Recurring schedule (e.g. "Every Tuesday") */
  recurring: varchar("recurring", { length: 64 }),
  /** REQUIRED: Official event page URL for verification */
  eventPageUrl: varchar("eventPageUrl", { length: 512 }).notNull(),
  /** REQUIRED: Submitter email */
  submitterEmail: varchar("submitterEmail", { length: 320 }).notNull(),
  /** Submitter name */
  submitterName: varchar("submitterName", { length: 128 }),
  /** Review status */
  status: mysqlEnum("status", ["pending", "approved", "rejected"]).default("pending").notNull(),
  adminNotes: text("adminNotes"),
  reviewedByUserId: int("reviewedByUserId"),
  reviewedAt: timestamp("reviewedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type EventSubmission = typeof eventSubmissions.$inferSelect;
export type InsertEventSubmission = typeof eventSubmissions.$inferInsert;

/**
 * OG Images table — caches auto-generated social media preview images.
 * Uses deterministic slug-based lookup so images persist across server restarts.
 */
export const ogImages = mysqlTable("ogImages", {
  id: int("id").autoincrement().primaryKey(),
  /** The entity type (e.g., 'blog', 'venue', 'event') */
  entityType: varchar("entityType", { length: 32 }).notNull(),
  /** The entity slug (unique per type) */
  entitySlug: varchar("entitySlug", { length: 255 }).notNull(),
  /** The S3 storage key for the generated image */
  storageKey: varchar("storageKey", { length: 512 }).notNull(),
  /** The /manus-storage/ URL for the image */
  imageUrl: varchar("imageUrl", { length: 512 }).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type OgImage = typeof ogImages.$inferSelect;
export type InsertOgImage = typeof ogImages.$inferInsert;
