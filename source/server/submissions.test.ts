import { describe, expect, it, vi, beforeEach } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

const mockSubmission = {
  id: 1,
  venueName: "Test Arcade",
  address: "123 Main St, Los Angeles, CA",
  phone: "555-1234",
  website: "https://testarcade.com",
  agePolicy: "All Ages",
  venueType: "Arcade",
  hours: "10am-10pm",
  notableGames: "Pac-Man, Galaga",
  highlights: "Classic games galore",
  foodOnsite: 1,
  pinballFocus: 0,
  freePlay: 1,
  familyFriendly: 1,
  tournaments: 0,
  submitterEmail: "submitter@example.com",
  submittedByUserId: null,
  status: "pending" as const,
  adminNotes: null,
  reviewedByUserId: null,
  reviewedAt: null,
  createdAt: new Date(),
  updatedAt: new Date(),
};

const mockApprovedSubmission = {
  ...mockSubmission,
  status: "approved" as const,
  reviewedByUserId: 1,
  reviewedAt: new Date(),
};

const mockVenue = {
  id: 42,
  slug: "test-arcade",
  name: "Test Arcade",
  region: "Los Angeles",
  city: "Los Angeles",
  state: "CA",
  address: "123 Main St, Los Angeles, CA",
  lat: "34.052235",
  lng: "-118.243683",
  phone: "555-1234",
  website: "https://testarcade.com",
  agePolicy: "All Ages" as const,
  venueType: "Arcade",
  hours: "10am-10pm",
  foodOnsite: 1,
  pinballFocus: 0,
  freePlay: 1,
  freePlayNotes: null,
  highlights: "Classic games galore",
  games: ["Pac-Man", "Galaga"],
  active: 1,
  featured: 0,
  createdAt: new Date(),
  updatedAt: new Date(),
};

const mockPendingEmail = {
  id: 1,
  submissionId: 1,
  venueId: 42,
  recipientEmail: "submitter@example.com",
  subject: 'Your arcade "Test Arcade" is now live on AtariNights!',
  body: "Hi there! Your arcade has been approved...",
  sent: 0,
  sentAt: null,
  createdAt: new Date(),
};

// Mock the database functions
vi.mock("./db", () => ({
  createVenueSubmission: vi.fn().mockResolvedValue({
    id: 1,
    venueName: "Test Arcade",
    address: "123 Main St",
    status: "pending",
    createdAt: new Date(),
    updatedAt: new Date(),
  }),
  listVenueSubmissions: vi.fn().mockResolvedValue([
    {
      id: 1,
      venueName: "Test Arcade",
      address: "123 Main St",
      status: "pending",
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: 2,
      venueName: "Pixel Palace",
      address: "456 Oak Ave",
      status: "approved",
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ]),
  getVenueSubmissionById: vi.fn(),
  updateSubmissionStatus: vi.fn(),
  getSubmissionCounts: vi.fn().mockResolvedValue({
    pending: 3,
    approved: 10,
    rejected: 2,
    total: 15,
  }),
  createVenueFromSubmission: vi.fn(),
  parseAddressComponents: vi.fn().mockReturnValue({
    city: "Los Angeles",
    state: "CA",
    region: "Los Angeles",
  }),
  createPendingEmail: vi.fn(),
  listPendingEmails: vi.fn().mockResolvedValue([]),
  markEmailSent: vi.fn().mockResolvedValue(true),
  getPendingEmailById: vi.fn(),
  // Re-export the user functions that routers.ts might need
  upsertUser: vi.fn(),
  getUserByOpenId: vi.fn(),
  getDb: vi.fn(),
}));

// Mock the notification function
vi.mock("./_core/notification", () => ({
  notifyOwner: vi.fn().mockResolvedValue(true),
}));

// Mock the map/geocoding function
vi.mock("./_core/map", () => ({
  makeRequest: vi.fn().mockResolvedValue({
    status: "OK",
    results: [
      {
        geometry: { location: { lat: 34.052235, lng: -118.243683 } },
        address_components: [
          { long_name: "Los Angeles", short_name: "Los Angeles", types: ["locality"] },
          { long_name: "California", short_name: "CA", types: ["administrative_area_level_1"] },
          { long_name: "Los Angeles County", short_name: "Los Angeles County", types: ["administrative_area_level_2"] },
        ],
        formatted_address: "123 Main St, Los Angeles, CA",
      },
    ],
  }),
}));

// Mock the LLM function
vi.mock("./_core/llm", () => ({
  invokeLLM: vi.fn().mockResolvedValue({
    choices: [
      {
        message: {
          content: JSON.stringify({
            subject: 'Your arcade "Test Arcade" is now live on AtariNights!',
            body: "Hi there! Your arcade has been approved and is now live on AtariNights.com!",
          }),
        },
      },
    ],
  }),
}));

function createPublicContext(): TrpcContext {
  return {
    user: null,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: vi.fn(),
    } as unknown as TrpcContext["res"],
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
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: vi.fn(),
    } as unknown as TrpcContext["res"],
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
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: vi.fn(),
    } as unknown as TrpcContext["res"],
  };
}

describe("submissions.submit", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("allows public users to submit a venue", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.submissions.submit({
      venueName: "Test Arcade",
      address: "123 Main St, Los Angeles, CA",
      venueType: "Barcade",
      agePolicy: "21+",
      website: "https://testarcade.com",
      submitterEmail: "test@example.com",
      foodOnsite: true,
      pinballFocus: false,
      freePlay: false,
      familyFriendly: false,
      tournaments: false,
    });

    expect(result).toHaveProperty("success", true);
    expect(result).toHaveProperty("id");
  });

  it("allows authenticated users to submit a venue", async () => {
    const ctx = createUserContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.submissions.submit({
      venueName: "Pixel Palace",
      address: "456 Oak Ave, San Francisco, CA",
      website: "https://pixelpalace.com",
      submitterEmail: "user@example.com",
      foodOnsite: false,
      pinballFocus: true,
      freePlay: true,
      familyFriendly: true,
      tournaments: false,
    });

    expect(result).toHaveProperty("success", true);
  });

  it("rejects submissions without a venue name", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.submissions.submit({
        venueName: "",
        address: "123 Main St",
        website: "https://test.com",
        submitterEmail: "test@test.com",
        foodOnsite: false,
        pinballFocus: false,
        freePlay: false,
        familyFriendly: false,
        tournaments: false,
      })
    ).rejects.toThrow();
  });

  it("rejects submissions without an address", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.submissions.submit({
        venueName: "Test Arcade",
        address: "",
        website: "https://test.com",
        submitterEmail: "test@test.com",
        foodOnsite: false,
        pinballFocus: false,
        freePlay: false,
        familyFriendly: false,
        tournaments: false,
      })
    ).rejects.toThrow();
  });

  it("rejects submissions without a website", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.submissions.submit({
        venueName: "Test Arcade",
        address: "123 Main St",
        website: "",
        submitterEmail: "test@test.com",
        foodOnsite: false,
        pinballFocus: false,
        freePlay: false,
        familyFriendly: false,
        tournaments: false,
      })
    ).rejects.toThrow();
  });

  it("rejects submissions without a submitter email", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.submissions.submit({
        venueName: "Test Arcade",
        address: "123 Main St",
        website: "https://test.com",
        submitterEmail: "",
        foodOnsite: false,
        pinballFocus: false,
        freePlay: false,
        familyFriendly: false,
        tournaments: false,
      })
    ).rejects.toThrow();
  });
});

describe("submissions.list (admin only)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("allows admin to list all submissions", async () => {
    const ctx = createAdminContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.submissions.list();

    expect(Array.isArray(result)).toBe(true);
    expect(result.length).toBeGreaterThan(0);
  });

  it("blocks non-admin users from listing submissions", async () => {
    const ctx = createUserContext();
    const caller = appRouter.createCaller(ctx);

    await expect(caller.submissions.list()).rejects.toThrow();
  });

  it("blocks unauthenticated users from listing submissions", async () => {
    const ctx = createPublicContext();
    const caller = appRouter.createCaller(ctx);

    await expect(caller.submissions.list()).rejects.toThrow();
  });
});

describe("submissions.review — approval pipeline", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("approves a submission, creates a venue, and composes an email", async () => {
    const { getVenueSubmissionById, updateSubmissionStatus, createVenueFromSubmission, createPendingEmail } = await import("./db");
    (getVenueSubmissionById as ReturnType<typeof vi.fn>).mockResolvedValue(mockSubmission);
    (updateSubmissionStatus as ReturnType<typeof vi.fn>).mockResolvedValue(mockApprovedSubmission);
    (createVenueFromSubmission as ReturnType<typeof vi.fn>).mockResolvedValue(mockVenue);
    (createPendingEmail as ReturnType<typeof vi.fn>).mockResolvedValue(mockPendingEmail);

    const ctx = createAdminContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.submissions.review({
      id: 1,
      status: "approved",
      adminNotes: "Great venue, approved!",
    });

    expect(result.success).toBe(true);
    expect(result.venueCreated).toBe(true);
    expect(result.venueSlug).toBe("test-arcade");
    expect(result.emailComposed).toBe(true);

    // Verify venue was created
    expect(createVenueFromSubmission).toHaveBeenCalledOnce();
    expect(createVenueFromSubmission).toHaveBeenCalledWith(
      mockSubmission,
      expect.objectContaining({
        lat: expect.any(String),
        lng: expect.any(String),
        city: expect.any(String),
        state: expect.any(String),
        region: expect.any(String),
      })
    );

    // Verify pending email was created
    expect(createPendingEmail).toHaveBeenCalledOnce();
    expect(createPendingEmail).toHaveBeenCalledWith(
      expect.objectContaining({
        submissionId: 1,
        venueId: 42,
        recipientEmail: "submitter@example.com",
        subject: expect.any(String),
        body: expect.any(String),
      })
    );
  });

  it("approves a submission without email when no submitter email provided", async () => {
    const submissionNoEmail = { ...mockSubmission, submitterEmail: null };
    const { getVenueSubmissionById, updateSubmissionStatus, createVenueFromSubmission, createPendingEmail } = await import("./db");
    (getVenueSubmissionById as ReturnType<typeof vi.fn>).mockResolvedValue(submissionNoEmail);
    (updateSubmissionStatus as ReturnType<typeof vi.fn>).mockResolvedValue({ ...mockApprovedSubmission, submitterEmail: null });
    (createVenueFromSubmission as ReturnType<typeof vi.fn>).mockResolvedValue(mockVenue);

    const ctx = createAdminContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.submissions.review({
      id: 1,
      status: "approved",
    });

    expect(result.success).toBe(true);
    expect(result.venueCreated).toBe(true);
    expect(result.emailComposed).toBe(false);
    expect(createPendingEmail).not.toHaveBeenCalled();
  });

  it("rejects a submission without creating a venue or email", async () => {
    const { getVenueSubmissionById, updateSubmissionStatus, createVenueFromSubmission, createPendingEmail } = await import("./db");
    (getVenueSubmissionById as ReturnType<typeof vi.fn>).mockResolvedValue(mockSubmission);
    (updateSubmissionStatus as ReturnType<typeof vi.fn>).mockResolvedValue({
      ...mockSubmission,
      status: "rejected",
      reviewedByUserId: 1,
      reviewedAt: new Date(),
    });

    const ctx = createAdminContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.submissions.review({
      id: 1,
      status: "rejected",
      adminNotes: "Duplicate venue",
    });

    expect(result.success).toBe(true);
    expect(result.venueCreated).toBe(false);
    expect(result.venueSlug).toBeNull();
    expect(result.emailComposed).toBe(false);
    expect(createVenueFromSubmission).not.toHaveBeenCalled();
    expect(createPendingEmail).not.toHaveBeenCalled();
  });

  it("still succeeds if venue creation fails (graceful degradation)", async () => {
    const { getVenueSubmissionById, updateSubmissionStatus, createVenueFromSubmission } = await import("./db");
    (getVenueSubmissionById as ReturnType<typeof vi.fn>).mockResolvedValue(mockSubmission);
    (updateSubmissionStatus as ReturnType<typeof vi.fn>).mockResolvedValue(mockApprovedSubmission);
    (createVenueFromSubmission as ReturnType<typeof vi.fn>).mockRejectedValue(new Error("DB error"));

    const ctx = createAdminContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.submissions.review({
      id: 1,
      status: "approved",
    });

    // Submission status update succeeded, but venue creation failed
    expect(result.success).toBe(true);
    expect(result.venueCreated).toBe(false);
    expect(result.venueSlug).toBeNull();
  });

  it("blocks non-admin users from reviewing submissions", async () => {
    const ctx = createUserContext();
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.submissions.review({ id: 1, status: "approved" })
    ).rejects.toThrow();
  });

  it("returns NOT_FOUND for non-existent submission", async () => {
    const { getVenueSubmissionById } = await import("./db");
    (getVenueSubmissionById as ReturnType<typeof vi.fn>).mockResolvedValue(null);

    const ctx = createAdminContext();
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.submissions.review({ id: 999, status: "approved" })
    ).rejects.toThrow("Submission not found");
  });
});

describe("submissions.pendingEmails (admin only)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("lists pending emails for admin", async () => {
    const { listPendingEmails } = await import("./db");
    (listPendingEmails as ReturnType<typeof vi.fn>).mockResolvedValue([mockPendingEmail]);

    const ctx = createAdminContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.submissions.pendingEmails({ onlyUnsent: true });

    expect(Array.isArray(result)).toBe(true);
    expect(result.length).toBe(1);
    expect(result[0]).toHaveProperty("recipientEmail", "submitter@example.com");
    expect(result[0]).toHaveProperty("subject");
    expect(result[0]).toHaveProperty("body");
  });

  it("blocks non-admin users from listing pending emails", async () => {
    const ctx = createUserContext();
    const caller = appRouter.createCaller(ctx);

    await expect(caller.submissions.pendingEmails({ onlyUnsent: true })).rejects.toThrow();
  });
});

describe("submissions.markEmailSent (admin only)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("marks an email as sent", async () => {
    const { markEmailSent } = await import("./db");
    (markEmailSent as ReturnType<typeof vi.fn>).mockResolvedValue(true);

    const ctx = createAdminContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.submissions.markEmailSent({ id: 1 });

    expect(result).toHaveProperty("success", true);
    expect(markEmailSent).toHaveBeenCalledWith(1);
  });

  it("blocks non-admin users from marking emails as sent", async () => {
    const ctx = createUserContext();
    const caller = appRouter.createCaller(ctx);

    await expect(caller.submissions.markEmailSent({ id: 1 })).rejects.toThrow();
  });
});

describe("submissions.counts (admin only)", () => {
  it("returns submission counts for admin", async () => {
    const ctx = createAdminContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.submissions.counts();

    expect(result).toHaveProperty("pending");
    expect(result).toHaveProperty("approved");
    expect(result).toHaveProperty("rejected");
    expect(result).toHaveProperty("total");
    expect(result.total).toBe(15);
  });

  it("blocks non-admin users from viewing counts", async () => {
    const ctx = createUserContext();
    const caller = appRouter.createCaller(ctx);

    await expect(caller.submissions.counts()).rejects.toThrow();
  });
});
