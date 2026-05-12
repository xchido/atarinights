import { describe, expect, it, vi, beforeEach } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

// Mock the database functions
vi.mock("./db", async (importOriginal) => {
  const original = await importOriginal<typeof import("./db")>();

  const mockVenues = [
    {
      id: 1,
      slug: "eightytwo",
      name: "EightyTwo",
      region: "Los Angeles",
      city: "Los Angeles",
      state: "CA",
      address: "707 E 4th Pl, Los Angeles, CA 90013",
      lat: "34.0445",
      lng: "-118.2375",
      phone: "(213) 626-8200",
      website: "https://eightytwo.la",
      agePolicy: "21+",
      venueType: "Barcade",
      hours: "Mon-Thu 5pm-2am",
      foodOnsite: 0,
      pinballFocus: 0,
      freePlay: 1,
      freePlayNotes: "Free play with $5 cover",
      highlights: "Craft cocktails and classic games",
      games: JSON.stringify(["Pac-Man", "Galaga", "Street Fighter II"]),
      active: 1,
      featured: 1,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: 2,
      slug: "button-mash",
      name: "Button Mash",
      region: "Los Angeles",
      city: "Los Angeles",
      state: "CA",
      address: "1391 Sunset Blvd, Los Angeles, CA 90026",
      lat: "34.0775",
      lng: "-118.2595",
      phone: "(213) 250-9903",
      website: "https://buttonmashla.com",
      agePolicy: "All Ages",
      venueType: "Barcade",
      hours: "Mon-Sun 11:30am-12am",
      foodOnsite: 1,
      pinballFocus: 0,
      freePlay: 0,
      freePlayNotes: null,
      highlights: "Asian fusion food and retro games",
      games: JSON.stringify(["Donkey Kong", "NBA Jam"]),
      active: 1,
      featured: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ];

  const mockEvents = [
    {
      id: 1,
      venueId: 1,
      title: "Pac-Man Championship",
      description: "Weekly Pac-Man high score competition",
      eventType: "Tournament",
      startTime: new Date("2026-05-01T19:00:00"),
      endTime: new Date("2026-05-01T22:00:00"),
      recurring: "Every Thursday",
      venueName: "EightyTwo",
      venueSlug: "eightytwo",
    },
  ];

  const mockReviews = [
    {
      id: 1,
      venueId: 1,
      userId: null,
      authorName: "Player1",
      rating: 5,
      comment: "Amazing arcade!",
      createdAt: new Date(),
    },
  ];

  return {
    ...original,
    listVenues: vi.fn(async (filters?: any) => {
      let result = [...mockVenues];
      if (filters?.region) result = result.filter((v) => v.region === filters.region);
      if (filters?.foodOnly) result = result.filter((v) => v.foodOnsite === 1);
      if (filters?.pinballOnly) result = result.filter((v) => v.pinballFocus === 1);
      if (filters?.freePlayOnly) result = result.filter((v) => v.freePlay === 1);
      if (filters?.search) {
        const s = filters.search.toLowerCase();
        result = result.filter(
          (v) => v.name.toLowerCase().includes(s) || v.city.toLowerCase().includes(s)
        );
      }
      return result;
    }),
    getVenueBySlug: vi.fn(async (slug: string) => {
      return mockVenues.find((v) => v.slug === slug) ?? null;
    }),
    getFeaturedVenues: vi.fn(async () => {
      return mockVenues.filter((v) => v.featured === 1);
    }),
    getVenueCount: vi.fn(async () => mockVenues.length),
    getRegions: vi.fn(async () => ["Los Angeles"]),
    listEvents: vi.fn(async (venueId?: number) => {
      if (venueId) return mockEvents.filter((e) => e.venueId === venueId);
      return mockEvents;
    }),
    listReviews: vi.fn(async (venueId: number) => {
      return mockReviews.filter((r) => r.venueId === venueId);
    }),
    createReview: vi.fn(async (data: any) => ({
      id: 99,
      ...data,
      createdAt: new Date(),
    })),
    getVenueAverageRating: vi.fn(async (venueId: number) => ({
      avg: 5,
      count: 1,
    })),
    getDashboardStats: vi.fn(async () => ({
      arcadeCount: 2,
      eventCount: 1,
      regionCount: 1,
      typeBreakdown: { pinball: 0, freePlay: 1, barcade: 2, family: 0, food: 1 },
      upcomingEvents: [],
      syncTime: new Date().toISOString(),
    })),
    getRecentSubmissions: vi.fn(async (limit?: number) => [
      {
        id: 1,
        venueName: "Test Retro Arcade",
        address: "123 Pixel St, Los Angeles, CA 90001",
        venueType: "Barcade",
        status: "approved",
        createdAt: new Date("2026-04-20T12:00:00Z"),
        reviewedAt: new Date("2026-04-21T10:00:00Z"),
      },
      {
        id: 2,
        venueName: "Neon Quarters",
        address: "456 Joystick Ave, San Diego, CA 92101",
        venueType: "Arcade",
        status: "pending",
        createdAt: new Date("2026-04-22T15:30:00Z"),
        reviewedAt: null,
      },
    ]),
    getSubmissionCounts: vi.fn(async () => ({
      pending: 1,
      approved: 1,
      rejected: 0,
      total: 2,
    })),
  };
});

function createPublicContext(): TrpcContext {
  return {
    user: null,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: () => {},
    } as TrpcContext["res"],
  };
}

function createAuthContext(): TrpcContext {
  return {
    user: {
      id: 1,
      openId: "test-user",
      email: "test@example.com",
      name: "Test User",
      loginMethod: "manus",
      role: "user",
      createdAt: new Date(),
      updatedAt: new Date(),
      lastSignedIn: new Date(),
    },
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: () => {},
    } as TrpcContext["res"],
  };
}

describe("venues.list", () => {
  it("returns all venues when no filters are applied", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    const result = await caller.venues.list();
    expect(result).toHaveLength(2);
    expect(result[0].name).toBe("EightyTwo");
  });

  it("filters venues by search term", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    const result = await caller.venues.list({ search: "button" });
    expect(result).toHaveLength(1);
    expect(result[0].slug).toBe("button-mash");
  });

  it("filters venues by free play", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    const result = await caller.venues.list({ freePlayOnly: true });
    expect(result).toHaveLength(1);
    expect(result[0].slug).toBe("eightytwo");
  });

  it("filters venues by food on-site", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    const result = await caller.venues.list({ foodOnly: true });
    expect(result).toHaveLength(1);
    expect(result[0].slug).toBe("button-mash");
  });
});

describe("venues.getBySlug", () => {
  it("returns a venue by slug", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    const result = await caller.venues.getBySlug({ slug: "eightytwo" });
    expect(result.name).toBe("EightyTwo");
    expect(result.slug).toBe("eightytwo");
  });

  it("throws NOT_FOUND for unknown slug", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    await expect(caller.venues.getBySlug({ slug: "nonexistent" })).rejects.toThrow(
      "Venue not found"
    );
  });
});

describe("venues.featured", () => {
  it("returns only featured venues", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    const result = await caller.venues.featured();
    expect(result).toHaveLength(1);
    expect(result[0].featured).toBe(1);
  });
});

describe("venues.count", () => {
  it("returns the total venue count", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    const result = await caller.venues.count();
    expect(result).toBe(2);
  });
});

describe("venues.regions", () => {
  it("returns distinct regions", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    const result = await caller.venues.regions();
    expect(result).toContain("Los Angeles");
  });
});

describe("venues.events", () => {
  it("returns all events when no venueId specified", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    const result = await caller.venues.events();
    expect(result).toHaveLength(1);
    expect(result[0].title).toBe("Pac-Man Championship");
  });

  it("returns events for a specific venue", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    const result = await caller.venues.events({ venueId: 1 });
    expect(result).toHaveLength(1);
    expect(result[0].venueId).toBe(1);
  });
});

describe("venues.reviews", () => {
  it("returns reviews for a venue", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    const result = await caller.venues.reviews({ venueId: 1 });
    expect(result).toHaveLength(1);
    expect(result[0].authorName).toBe("Player1");
  });
});

describe("venues.submitReview", () => {
  it("creates a review for a venue", async () => {
    const caller = appRouter.createCaller(createAuthContext());
    const result = await caller.venues.submitReview({
      venueId: 1,
      authorName: "TestPlayer",
      rating: 4,
      comment: "Great place!",
    });
    expect(result.id).toBe(99);
    expect(result.authorName).toBe("TestPlayer");
    expect(result.rating).toBe(4);
  });

  it("rejects reviews with rating out of range", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    await expect(
      caller.venues.submitReview({
        venueId: 1,
        authorName: "TestPlayer",
        rating: 6,
      })
    ).rejects.toThrow();
  });

  it("rejects reviews with empty author name", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    await expect(
      caller.venues.submitReview({
        venueId: 1,
        authorName: "",
        rating: 4,
      })
    ).rejects.toThrow();
  });
});

describe("venues.averageRating", () => {
  it("returns average rating for a venue", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    const result = await caller.venues.averageRating({ venueId: 1 });
    expect(result.avg).toBe(5);
    expect(result.count).toBe(1);
  });
});

describe("venues.recentSubmissions", () => {
  it("returns submissions and counts as a public endpoint", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    const result = await caller.venues.recentSubmissions();
    expect(result.submissions).toHaveLength(2);
    expect(result.counts.total).toBe(2);
    expect(result.counts.pending).toBe(1);
    expect(result.counts.approved).toBe(1);
  });

  it("returns only safe fields (no email, phone, admin notes)", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    const result = await caller.venues.recentSubmissions();
    const sub = result.submissions[0];
    // Should have these safe fields
    expect(sub).toHaveProperty("id");
    expect(sub).toHaveProperty("venueName");
    expect(sub).toHaveProperty("address");
    expect(sub).toHaveProperty("venueType");
    expect(sub).toHaveProperty("status");
    expect(sub).toHaveProperty("createdAt");
    expect(sub).toHaveProperty("reviewedAt");
    // Should NOT have sensitive fields
    expect(sub).not.toHaveProperty("submitterEmail");
    expect(sub).not.toHaveProperty("phone");
    expect(sub).not.toHaveProperty("website");
    expect(sub).not.toHaveProperty("adminNotes");
    expect(sub).not.toHaveProperty("submittedByUserId");
    expect(sub).not.toHaveProperty("reviewedByUserId");
  });

  it("returns correct submission data", async () => {
    const caller = appRouter.createCaller(createPublicContext());
    const result = await caller.venues.recentSubmissions();
    expect(result.submissions[0].venueName).toBe("Test Retro Arcade");
    expect(result.submissions[0].status).toBe("approved");
    expect(result.submissions[1].venueName).toBe("Neon Quarters");
    expect(result.submissions[1].status).toBe("pending");
  });
});
