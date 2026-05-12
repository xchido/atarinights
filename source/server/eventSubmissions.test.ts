import { describe, expect, it, vi, beforeEach } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

const mockEventSubmission = {
  id: 1,
  eventTitle: "Street Fighter II Tournament",
  description: "Weekly SF2 tournament with prizes",
  eventType: "Tournament" as const,
  venueName: "EightyTwo",
  venueAddress: "707 E 4th Pl, Los Angeles, CA",
  startTime: new Date("2026-05-01T19:00:00Z"),
  recurring: "Every Friday",
  eventPageUrl: "https://eightytwo.la/events/sf2-tournament",
  submitterEmail: "organizer@eightytwo.la",
  submitterName: "John Doe",
  status: "pending" as const,
  adminNotes: null,
  reviewedByUserId: null,
  reviewedAt: null,
  createdAt: new Date(),
  updatedAt: new Date(),
};

const mockEvent = {
  id: 10,
  venueId: 42,
  title: "Street Fighter II Tournament",
  description: "Weekly SF2 tournament with prizes",
  eventType: "Tournament",
  startTime: new Date("2026-05-01T19:00:00Z"),
  recurring: "Every Friday",
  createdAt: new Date(),
  updatedAt: new Date(),
};

const mockPendingEmail = {
  id: 5,
  submissionId: 1,
  venueId: 42,
  recipientEmail: "organizer@eightytwo.la",
  subject: 'Your event "Street Fighter II Tournament" is now live!',
  body: "Hi there! Your event has been approved...",
  sent: 0,
  sentAt: null,
  createdAt: new Date(),
};

// Mock the database functions
vi.mock("./db", () => ({
  createEventSubmission: vi.fn().mockResolvedValue({
    id: 1,
    eventTitle: "Street Fighter II Tournament",
    status: "pending",
    createdAt: new Date(),
    updatedAt: new Date(),
  }),
  listEventSubmissions: vi.fn().mockResolvedValue([
    {
      id: 1,
      eventTitle: "Street Fighter II Tournament",
      status: "pending",
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ]),
  getEventSubmissionById: vi.fn(),
  updateEventSubmissionStatus: vi.fn().mockResolvedValue(true),
  getEventSubmissionCounts: vi.fn().mockResolvedValue({
    pending: 2,
    approved: 5,
    rejected: 1,
    total: 8,
  }),
  createEventFromSubmission: vi.fn(),
  createPendingEmail: vi.fn(),
  // Re-export other db functions needed by the router
  createVenueSubmission: vi.fn(),
  listVenueSubmissions: vi.fn().mockResolvedValue([]),
  getVenueSubmissionById: vi.fn(),
  updateSubmissionStatus: vi.fn(),
  getSubmissionCounts: vi.fn().mockResolvedValue({ pending: 0, approved: 0, rejected: 0, total: 0 }),
  createVenueFromSubmission: vi.fn(),
  parseAddressComponents: vi.fn(),
  listPendingEmails: vi.fn().mockResolvedValue([]),
  markEmailSent: vi.fn(),
  getPendingEmailById: vi.fn(),
  listVenues: vi.fn().mockResolvedValue([]),
  getVenueBySlug: vi.fn(),
  getFeaturedVenues: vi.fn().mockResolvedValue([]),
  getVenueCount: vi.fn().mockResolvedValue(0),
  getRegions: vi.fn().mockResolvedValue([]),
  listEvents: vi.fn().mockResolvedValue([]),
  listReviews: vi.fn().mockResolvedValue([]),
  createReview: vi.fn(),
  getVenueAverageRating: vi.fn(),
  getDashboardStats: vi.fn().mockResolvedValue({}),
  getRecentSubmissions: vi.fn().mockResolvedValue([]),
  upsertUser: vi.fn(),
  getUserByOpenId: vi.fn(),
  getDb: vi.fn(),
}));

vi.mock("./_core/notification", () => ({
  notifyOwner: vi.fn().mockResolvedValue(true),
}));

vi.mock("./_core/llm", () => ({
  invokeLLM: vi.fn().mockResolvedValue({
    choices: [
      {
        message: {
          content: JSON.stringify({
            subject: 'Your event "Street Fighter II Tournament" is now live!',
            body: "Hi there! Your event has been approved and is now listed on AtariNights.com!",
          }),
        },
      },
    ],
  }),
}));

vi.mock("./_core/map", () => ({
  makeRequest: vi.fn().mockResolvedValue({ status: "OK", results: [] }),
}));

function createPublicContext(): TrpcContext {
  return {
    user: null,
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: { clearCookie: vi.fn() } as unknown as TrpcContext["res"],
  };
}

function createAdminContext(): TrpcContext {
  const user: AuthenticatedUser = {
    id: 1,
    openId: "admin-user",
    email: "admin@atarinights.com",
    name: "Admin",
    loginMethod: "manus",
    role: "admin",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };
  return {
    user,
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: { clearCookie: vi.fn() } as unknown as TrpcContext["res"],
  };
}

function createUserContext(): TrpcContext {
  const user: AuthenticatedUser = {
    id: 2,
    openId: "regular-user",
    email: "user@example.com",
    name: "Regular User",
    loginMethod: "manus",
    role: "user",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };
  return {
    user,
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: { clearCookie: vi.fn() } as unknown as TrpcContext["res"],
  };
}

describe("eventSubmissions.submit", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("allows public users to submit an event with required fields", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.eventSubmissions.submit({
      eventTitle: "Street Fighter II Tournament",
      eventType: "Tournament",
      venueName: "EightyTwo",
      startTime: new Date("2026-05-01T19:00:00Z"),
      eventPageUrl: "https://eightytwo.la/events/sf2-tournament",
      submitterEmail: "organizer@eightytwo.la",
    });

    expect(result).toHaveProperty("success", true);
    expect(result).toHaveProperty("id");
  });

  it("rejects submissions without an event page URL", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.eventSubmissions.submit({
        eventTitle: "Street Fighter II Tournament",
        eventType: "Tournament",
        venueName: "EightyTwo",
        startTime: new Date("2026-05-01T19:00:00Z"),
        eventPageUrl: "", // empty — should fail
        submitterEmail: "organizer@eightytwo.la",
      })
    ).rejects.toThrow();
  });

  it("rejects submissions without a submitter email", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.eventSubmissions.submit({
        eventTitle: "Street Fighter II Tournament",
        eventType: "Tournament",
        venueName: "EightyTwo",
        startTime: new Date("2026-05-01T19:00:00Z"),
        eventPageUrl: "https://eightytwo.la/events/sf2",
        submitterEmail: "", // empty — should fail
      })
    ).rejects.toThrow();
  });

  it("rejects submissions with an invalid email", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.eventSubmissions.submit({
        eventTitle: "Street Fighter II Tournament",
        eventType: "Tournament",
        venueName: "EightyTwo",
        startTime: new Date("2026-05-01T19:00:00Z"),
        eventPageUrl: "https://eightytwo.la/events/sf2",
        submitterEmail: "not-an-email",
      })
    ).rejects.toThrow();
  });

  it("rejects submissions without an event title", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.eventSubmissions.submit({
        eventTitle: "",
        eventType: "Tournament",
        venueName: "EightyTwo",
        startTime: new Date("2026-05-01T19:00:00Z"),
        eventPageUrl: "https://eightytwo.la/events/sf2",
        submitterEmail: "organizer@eightytwo.la",
      })
    ).rejects.toThrow();
  });
});

describe("eventSubmissions.list (admin only)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("allows admin to list event submissions", async () => {
    const ctx = createAdminContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.eventSubmissions.list();
    expect(Array.isArray(result)).toBe(true);
  });

  it("blocks non-admin users from listing event submissions", async () => {
    const ctx = createUserContext();
    const caller = appRouter.createCaller(ctx);

    await expect(caller.eventSubmissions.list()).rejects.toThrow();
  });

  it("blocks unauthenticated users from listing event submissions", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    await expect(caller.eventSubmissions.list()).rejects.toThrow();
  });
});

describe("eventSubmissions.review — approval pipeline", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("approves an event submission, creates an event, and composes an email", async () => {
    const { getEventSubmissionById, createEventFromSubmission, createPendingEmail } = await import("./db");
    (getEventSubmissionById as ReturnType<typeof vi.fn>).mockResolvedValue(mockEventSubmission);
    (createEventFromSubmission as ReturnType<typeof vi.fn>).mockResolvedValue(mockEvent);
    (createPendingEmail as ReturnType<typeof vi.fn>).mockResolvedValue(mockPendingEmail);

    const ctx = createAdminContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.eventSubmissions.review({
      id: 1,
      status: "approved",
      venueId: 42,
    });

    expect(result.success).toBe(true);
    expect(result.eventCreated).toBe(true);
    expect(result.emailComposed).toBe(true);

    expect(createEventFromSubmission).toHaveBeenCalledWith(mockEventSubmission, 42);
    expect(createPendingEmail).toHaveBeenCalledWith(
      expect.objectContaining({
        submissionId: 1,
        venueId: 42,
        recipientEmail: "organizer@eightytwo.la",
        subject: expect.any(String),
        body: expect.any(String),
      })
    );
  });

  it("rejects an event submission without creating an event or email", async () => {
    const { getEventSubmissionById, createEventFromSubmission, createPendingEmail } = await import("./db");
    (getEventSubmissionById as ReturnType<typeof vi.fn>).mockResolvedValue(mockEventSubmission);

    const ctx = createAdminContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.eventSubmissions.review({
      id: 1,
      status: "rejected",
      adminNotes: "Event page is not valid",
    });

    expect(result.success).toBe(true);
    expect(result.eventCreated).toBe(false);
    expect(result.emailComposed).toBe(false);
    expect(createEventFromSubmission).not.toHaveBeenCalled();
    expect(createPendingEmail).not.toHaveBeenCalled();
  });

  it("blocks non-admin users from reviewing event submissions", async () => {
    const ctx = createUserContext();
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.eventSubmissions.review({ id: 1, status: "approved", venueId: 42 })
    ).rejects.toThrow();
  });

  it("returns NOT_FOUND for non-existent event submission", async () => {
    const { getEventSubmissionById } = await import("./db");
    (getEventSubmissionById as ReturnType<typeof vi.fn>).mockResolvedValue(null);

    const ctx = createAdminContext();
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.eventSubmissions.review({ id: 999, status: "approved", venueId: 42 })
    ).rejects.toThrow("Event submission not found");
  });
});

describe("eventSubmissions.counts (admin only)", () => {
  it("returns event submission counts for admin", async () => {
    const ctx = createAdminContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.eventSubmissions.counts();

    expect(result).toHaveProperty("pending");
    expect(result).toHaveProperty("approved");
    expect(result).toHaveProperty("rejected");
    expect(result).toHaveProperty("total");
    expect(result.total).toBe(8);
  });

  it("blocks non-admin users from viewing event counts", async () => {
    const ctx = createUserContext();
    const caller = appRouter.createCaller(ctx);

    await expect(caller.eventSubmissions.counts()).rejects.toThrow();
  });
});
