import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { router, publicProcedure, adminProcedure } from "../_core/trpc";
import {
  createVenueSubmission,
  listVenueSubmissions,
  getVenueSubmissionById,
  updateSubmissionStatus,
  getSubmissionCounts,
  createVenueFromSubmission,
  parseAddressComponents,
  createPendingEmail,
  listPendingEmails,
  markEmailSent,
  getPendingEmailById,
} from "../db";
import { notifyOwner } from "../_core/notification";
import { makeRequest, type GeocodingResult } from "../_core/map";
import { invokeLLM } from "../_core/llm";

const submitVenueSchema = z.object({
  venueName: z.string().min(1, "Venue name is required").max(255),
  address: z.string().min(1, "Address is required"),
  phone: z.string().max(32).optional(),
  website: z.string().min(1, "Website is required for verification").max(512),
  agePolicy: z.string().max(32).optional(),
  venueType: z.string().max(64).optional(),
  hours: z.string().optional(),
  notableGames: z.string().optional(),
  highlights: z.string().optional(),
  submitterEmail: z.string().email("A valid email is required").max(320),
  foodOnsite: z.boolean().default(false),
  pinballFocus: z.boolean().default(false),
  freePlay: z.boolean().default(false),
  familyFriendly: z.boolean().default(false),
  tournaments: z.boolean().default(false),
});

/** Geocode an address to get lat/lng and parsed city/state/region */
async function geocodeAddress(address: string) {
  try {
    const result = await makeRequest<GeocodingResult>(
      "/maps/api/geocode/json",
      { address }
    );

    if (result.status === "OK" && result.results.length > 0) {
      const geo = result.results[0];
      const { city, state, region } = parseAddressComponents(geo.address_components);
      return {
        lat: String(geo.geometry.location.lat),
        lng: String(geo.geometry.location.lng),
        city,
        state,
        region,
      };
    }
  } catch (err) {
    console.error("[Geocoding] Failed to geocode address:", err);
  }

  // Fallback: return zeros and parse city from address string
  const parts = address.split(",").map(s => s.trim());
  return {
    lat: "0.000000",
    lng: "0.000000",
    city: parts[1] || "Unknown",
    state: "CA",
    region: parts[1] || "Unknown",
  };
}

/** Use LLM to compose a personalized approval email */
async function composeApprovalEmail(venueName: string, address: string, venueSlug: string): Promise<{ subject: string; body: string }> {
  try {
    const result = await invokeLLM({
      messages: [
        {
          role: "system",
          content: `You are writing a friendly, professional email on behalf of AtariNights.com — a retro arcade directory. Write in a warm, enthusiastic tone that matches the retro gaming spirit. Keep it concise (under 200 words for the body). Do NOT use markdown formatting in the email body — write it as plain text suitable for email.`,
        },
        {
          role: "user",
          content: `Compose an email notifying a submitter that their arcade venue "${venueName}" at "${address}" has been approved and is now live on AtariNights.com. The venue page URL is https://atarinights.com/venue/${venueSlug}. Thank them for contributing to the directory and invite them to share the listing. Return a JSON object with "subject" and "body" fields.`,
        },
      ],
      response_format: {
        type: "json_schema",
        json_schema: {
          name: "approval_email",
          strict: true,
          schema: {
            type: "object",
            properties: {
              subject: { type: "string", description: "Email subject line" },
              body: { type: "string", description: "Email body in plain text" },
            },
            required: ["subject", "body"],
            additionalProperties: false,
          },
        },
      },
    });

    const content = result.choices[0]?.message?.content;
    if (typeof content === "string") {
      const parsed = JSON.parse(content);
      return { subject: parsed.subject, body: parsed.body };
    }
  } catch (err) {
    console.error("[LLM] Failed to compose approval email:", err);
  }

  // Fallback template
  return {
    subject: `Your arcade "${venueName}" is now live on AtariNights!`,
    body: `Hi there!\n\nGreat news — your submission for "${venueName}" at ${address} has been approved and is now live on AtariNights.com!\n\nYou can view your venue's page at: https://atarinights.com/venue/${venueSlug}\n\nThank you for helping us build the ultimate retro arcade directory. Feel free to share your listing with friends and fellow gamers!\n\nGame on,\nThe AtariNights Team`,
  };
}

export const submissionsRouter = router({
  /** Public: anyone can submit a venue */
  submit: publicProcedure
    .input(submitVenueSchema)
    .mutation(async ({ input, ctx }) => {
      const submission = await createVenueSubmission({
        venueName: input.venueName,
        address: input.address,
        phone: input.phone || null,
        website: input.website || null,
        agePolicy: input.agePolicy || null,
        venueType: input.venueType || null,
        hours: input.hours || null,
        notableGames: input.notableGames || null,
        highlights: input.highlights || null,
        submitterEmail: input.submitterEmail || null,
        submittedByUserId: ctx.user?.id ?? null,
        foodOnsite: input.foodOnsite ? 1 : 0,
        pinballFocus: input.pinballFocus ? 1 : 0,
        freePlay: input.freePlay ? 1 : 0,
        familyFriendly: input.familyFriendly ? 1 : 0,
        tournaments: input.tournaments ? 1 : 0,
        status: "pending",
      });

      if (!submission) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to save venue submission. Please try again later.",
        });
      }

      // Notify the site owner about the new submission
      const features = [
        input.foodOnsite && "Food",
        input.pinballFocus && "Pinball",
        input.freePlay && "Free Play",
        input.familyFriendly && "Family Friendly",
        input.tournaments && "Tournaments",
      ].filter(Boolean).join(", ");

      let notificationSent = false;
      try {
        notificationSent = await notifyOwner({
          title: `New Venue Submission: ${input.venueName}`,
          content: [
            `A new arcade venue has been submitted for review on AtariNights.`,
            ``,
            `Venue: ${input.venueName}`,
            `Address: ${input.address}`,
            input.venueType ? `Type: ${input.venueType}` : null,
            input.agePolicy ? `Age Policy: ${input.agePolicy}` : null,
            features ? `Features: ${features}` : null,
            input.submitterEmail ? `Submitter: ${input.submitterEmail}` : null,
            ``,
            `Log in to the admin panel to approve or reject this submission.`,
          ].filter(Boolean).join("\n"),
        });
      } catch (err) {
        // Notification failure should not block the submission itself
        console.error("[Submissions] Failed to notify owner:", err);
      }

      return { success: true, id: submission.id, notificationSent };
    }),

  /** Admin: list all submissions with optional status filter */
  list: adminProcedure
    .input(
      z.object({
        status: z.enum(["pending", "approved", "rejected"]).optional(),
      }).optional()
    )
    .query(async ({ input }) => {
      return listVenueSubmissions(input?.status);
    }),

  /** Admin: get a single submission by ID */
  getById: adminProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      const submission = await getVenueSubmissionById(input.id);
      if (!submission) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Submission not found.",
        });
      }
      return submission;
    }),

  /** Admin: approve or reject a submission — on approval, creates venue + composes email */
  review: adminProcedure
    .input(
      z.object({
        id: z.number(),
        status: z.enum(["approved", "rejected"]),
        adminNotes: z.string().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      // Verify the submission exists first
      const existing = await getVenueSubmissionById(input.id);
      if (!existing) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Submission not found.",
        });
      }

      // Update submission status
      const updated = await updateSubmissionStatus(
        input.id,
        input.status,
        ctx.user.id,
        input.adminNotes
      );

      if (!updated) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to update submission status. Please try again.",
        });
      }

      let venueCreated = false;
      let venueSlug: string | null = null;
      let venueId: number | null = null;
      let emailComposed = false;

      // On approval: create the venue and compose the notification email
      if (input.status === "approved") {
        // Step 1: Geocode the address
        const geocodeData = await geocodeAddress(existing.address);

        // Step 2: Create the venue
        try {
          const venue = await createVenueFromSubmission(existing, geocodeData);
          if (venue) {
            venueCreated = true;
            venueSlug = venue.slug;
            venueId = venue.id;
            console.log(`[Approval] Venue created: ${venue.name} (slug: ${venue.slug}, id: ${venue.id})`);
          }
        } catch (err) {
          console.error("[Approval] Failed to create venue:", err);
        }

        // Step 3: Compose and store approval email if submitter provided email
        if (existing.submitterEmail && venueSlug) {
          try {
            const email = await composeApprovalEmail(
              existing.venueName,
              existing.address,
              venueSlug
            );

            await createPendingEmail({
              submissionId: existing.id,
              venueId,
              recipientEmail: existing.submitterEmail,
              subject: email.subject,
              body: email.body,
            });

            emailComposed = true;
            console.log(`[Approval] Email composed for ${existing.submitterEmail}`);
          } catch (err) {
            console.error("[Approval] Failed to compose email:", err);
          }
        }

        // Notify the owner about the approval
        try {
          await notifyOwner({
            title: `Venue Approved: ${existing.venueName}`,
            content: [
              `"${existing.venueName}" has been approved and is now live on AtariNights!`,
              venueSlug ? `Venue page: https://atarinights.com/venue/${venueSlug}` : '',
              emailComposed ? `An approval email has been composed for ${existing.submitterEmail} — check the Pending Emails section in the admin panel.` : '',
              !existing.submitterEmail ? `No submitter email was provided, so no notification email was composed.` : '',
            ].filter(Boolean).join("\n"),
          });
        } catch (err) {
          console.error("[Approval] Failed to notify owner:", err);
        }
      }

      return {
        success: true,
        submission: updated,
        venueCreated,
        venueSlug,
        emailComposed,
      };
    }),

  /** Admin: get submission counts by status */
  counts: adminProcedure.query(async () => {
    return getSubmissionCounts();
  }),

  /** Admin: list pending emails */
  pendingEmails: adminProcedure
    .input(
      z.object({
        onlyUnsent: z.boolean().default(true),
      }).optional()
    )
    .query(async ({ input }) => {
      return listPendingEmails(input?.onlyUnsent ?? true);
    }),

  /** Admin: get a single pending email by ID */
  pendingEmailById: adminProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      const email = await getPendingEmailById(input.id);
      if (!email) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Pending email not found.",
        });
      }
      return email;
    }),

  /** Admin: mark a pending email as sent */
  markEmailSent: adminProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      const success = await markEmailSent(input.id);
      if (!success) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Failed to mark email as sent.",
        });
      }
      return { success: true };
    }),
});
