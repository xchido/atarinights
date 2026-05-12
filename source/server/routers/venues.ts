import { z } from "zod";
import { publicProcedure, router } from "../_core/trpc";
import {
  listVenues,
  getVenueBySlug,
  getFeaturedVenues,
  getVenueCount,
  getRegions,
  listEvents,
  listLatestVenues,
  listUpcomingEvents,
  listReviews,
  createReview,
  getVenueAverageRating,
  getDashboardStats,
  getRecentSubmissions,
  getSubmissionCounts,
} from "../db";
import { TRPCError } from "@trpc/server";

export const venuesRouter = router({
  /** List all active venues with optional filters */
  list: publicProcedure
    .input(
      z.object({
        region: z.string().optional(),
        agePolicy: z.string().optional(),
        foodOnly: z.boolean().optional(),
        pinballOnly: z.boolean().optional(),
        freePlayOnly: z.boolean().optional(),
        search: z.string().optional(),
      }).optional()
    )
    .query(async ({ input }) => {
      return listVenues(input ?? undefined);
    }),

  /** Get a single venue by slug */
  getBySlug: publicProcedure
    .input(z.object({ slug: z.string() }))
    .query(async ({ input }) => {
      const venue = await getVenueBySlug(input.slug);
      if (!venue) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Venue not found" });
      }
      return venue;
    }),

  /** Get featured venues */
  featured: publicProcedure.query(async () => {
    return getFeaturedVenues();
  }),

  /** Get the latest N newly added venues */
  latest: publicProcedure
    .input(z.object({ limit: z.number().min(1).max(20).optional() }).optional())
    .query(async ({ input }) => {
      return listLatestVenues(input?.limit ?? 6);
    }),

  /** Get the next N upcoming events (future only, nearest first) */
  upcomingEvents: publicProcedure
    .input(z.object({ limit: z.number().min(1).max(50).optional() }).optional())
    .query(async ({ input }) => {
      return listUpcomingEvents(input?.limit ?? 10);
    }),

  /** Get total venue count */
  count: publicProcedure.query(async () => {
    return getVenueCount();
  }),

  /** Get all distinct regions */
  regions: publicProcedure.query(async () => {
    return getRegions();
  }),

  /** Get events for a venue (or all events if no venueId) */
  events: publicProcedure
    .input(z.object({ venueId: z.number().optional() }).optional())
    .query(async ({ input }) => {
      return listEvents(input?.venueId);
    }),

  /** Get reviews for a venue */
  reviews: publicProcedure
    .input(z.object({ venueId: z.number() }))
    .query(async ({ input }) => {
      return listReviews(input.venueId);
    }),

  /** Submit a review for a venue */
  submitReview: publicProcedure
    .input(
      z.object({
        venueId: z.number(),
        authorName: z.string().min(1).max(128),
        rating: z.number().min(1).max(5),
        comment: z.string().max(2000).optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const review = await createReview({
        venueId: input.venueId,
        authorName: input.authorName,
        rating: input.rating,
        comment: input.comment ?? null,
        userId: ctx.user?.id ?? null,
      });
      if (!review) {
        throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Failed to create review" });
      }
      return review;
    }),

  /** Get average rating for a venue */
  averageRating: publicProcedure
    .input(z.object({ venueId: z.number() }))
    .query(async ({ input }) => {
      return getVenueAverageRating(input.venueId);
    }),

  /** Dashboard stats — aggregated counts and events for the dashboard page */
  dashboardStats: publicProcedure.query(async () => {
    const stats = await getDashboardStats();
    if (!stats) {
      throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Failed to fetch dashboard stats" });
    }
    return stats;
  }),

  /** Recent submissions for the dashboard feed */
  recentSubmissions: publicProcedure.query(async () => {
    const [submissions, counts] = await Promise.all([
      getRecentSubmissions(10),
      getSubmissionCounts(),
    ]);
    return { submissions, counts };
  }),
});
