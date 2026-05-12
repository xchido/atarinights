import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { router, publicProcedure, adminProcedure } from "../_core/trpc";
import {
  createEventSubmission,
  listEventSubmissions,
  getEventSubmissionById,
  updateEventSubmissionStatus,
  getEventSubmissionCounts,
  createEventFromSubmission,
  createPendingEmail,
} from "../db";
import { notifyOwner } from "../_core/notification";
import { invokeLLM } from "../_core/llm";

const submitEventSchema = z.object({
  eventTitle: z.string().min(1, "Event title is required").max(255),
  description: z.string().optional(),
  eventType: z.enum(["Tournament", "Free Play Night", "Special Event"]),
  venueName: z.string().min(1, "Venue name is required").max(255),
  venueAddress: z.string().optional(),
  startTime: z.date(),
  recurring: z.string().max(64).optional(),
  eventPageUrl: z.string().min(1, "Official event page URL is required for verification").max(512),
  submitterEmail: z.string().email("A valid email is required").max(320),
  submitterName: z.string().max(128).optional(),
});

/** Compose an approval email for an event submission using LLM */
async function composeEventApprovalEmail(
  eventTitle: string,
  venueName: string,
): Promise<{ subject: string; body: string }> {
  try {
    const response = await invokeLLM({
      messages: [
        {
          role: "system",
          content:
            "You are a friendly community manager for AtariNights, a retro arcade directory. Write a short, warm approval email for an event submission. Keep it under 150 words. Use a fun retro gaming tone. Include the event name and venue. Sign off as 'The AtariNights Team'. Do NOT use markdown formatting — write plain text only.",
        },
        {
          role: "user",
          content: `Write an approval email for the event "${eventTitle}" at "${venueName}". The event has been approved and is now listed on AtariNights.com.`,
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

    const content = response.choices?.[0]?.message?.content;
    if (content && typeof content === 'string') {
      return JSON.parse(content);
    }
  } catch (err) {
    console.error("[EventApproval] LLM email composition failed:", err);
  }

  // Fallback template
  return {
    subject: `Your Event "${eventTitle}" is Now LIVE on AtariNights.com!`,
    body: `Hey there!\n\nGreat news — your event "${eventTitle}" at ${venueName} has been approved and is now listed on AtariNights.com!\n\nThanks for helping grow the retro arcade community.\n\n— The AtariNights Team`,
  };
}

export const eventSubmissionsRouter = router({
  /** Public: submit an event */
  submit: publicProcedure.input(submitEventSchema).mutation(async ({ input }) => {
    const submission = await createEventSubmission({
      eventTitle: input.eventTitle,
      description: input.description || null,
      eventType: input.eventType,
      venueName: input.venueName,
      venueAddress: input.venueAddress || null,
      startTime: input.startTime,
      recurring: input.recurring || null,
      eventPageUrl: input.eventPageUrl,
      submitterEmail: input.submitterEmail,
      submitterName: input.submitterName || null,
    });

    if (!submission) {
      throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Failed to create event submission" });
    }

    // Notify owner
    let notificationSent = false;
    try {
      notificationSent = await notifyOwner({
        title: `New Event Submission: ${input.eventTitle}`,
        content: [
          `A new event has been submitted for review:`,
          `Event: ${input.eventTitle}`,
          `Venue: ${input.venueName}`,
          `Type: ${input.eventType}`,
          `Event Page: ${input.eventPageUrl}`,
          `Submitter: ${input.submitterEmail}`,
          `Review it in the admin panel.`,
        ].join("\n"),
      });
    } catch (err) {
      console.error("[EventSubmission] Failed to notify owner:", err);
    }

    return { success: true, id: submission.id, notificationSent };
  }),

  /** Admin: list all event submissions */
  list: adminProcedure
    .input(z.object({ status: z.string().optional() }).optional())
    .query(async ({ input }) => {
      return listEventSubmissions(input?.status);
    }),

  /** Admin: get a single event submission */
  getById: adminProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      const submission = await getEventSubmissionById(input.id);
      if (!submission) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Event submission not found" });
      }
      return submission;
    }),

  /** Admin: review (approve/reject) an event submission */
  review: adminProcedure
    .input(
      z.object({
        id: z.number(),
        status: z.enum(["approved", "rejected"]),
        adminNotes: z.string().optional(),
        venueId: z.number().optional(), // required if approving — which venue to attach the event to
      })
    )
    .mutation(async ({ input, ctx }) => {
      const existing = await getEventSubmissionById(input.id);
      if (!existing) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Event submission not found" });
      }

      await updateEventSubmissionStatus(
        input.id,
        input.status,
        input.adminNotes || null,
        ctx.user.id
      );

      let eventCreated = false;
      let emailComposed = false;

      if (input.status === "approved") {
        // Create the event in the events table
        if (input.venueId) {
          try {
            const event = await createEventFromSubmission(existing, input.venueId);
            if (event) {
              eventCreated = true;
              console.log(`[EventApproval] Event created: ${existing.eventTitle} (id: ${event.id})`);
            }
          } catch (err) {
            console.error("[EventApproval] Failed to create event:", err);
          }
        }

        // Compose approval email
        if (existing.submitterEmail) {
          try {
            const email = await composeEventApprovalEmail(
              existing.eventTitle,
              existing.venueName
            );

            await createPendingEmail({
              submissionId: existing.id,
              venueId: input.venueId || null,
              recipientEmail: existing.submitterEmail,
              subject: email.subject,
              body: email.body,
            });

            emailComposed = true;
            console.log(`[EventApproval] Email composed for ${existing.submitterEmail}`);
          } catch (err) {
            console.error("[EventApproval] Failed to compose email:", err);
          }
        }

        // Notify owner
        try {
          await notifyOwner({
            title: `Event Approved: ${existing.eventTitle}`,
            content: [
              `"${existing.eventTitle}" at ${existing.venueName} has been approved!`,
              eventCreated ? `Event is now live on the Events page.` : `Note: No venue ID was provided, so the event was not added to the events listing.`,
              emailComposed ? `An approval email has been composed for ${existing.submitterEmail}.` : '',
            ].filter(Boolean).join("\n"),
          });
        } catch (err) {
          console.error("[EventApproval] Failed to notify owner:", err);
        }
      }

      return {
        success: true,
        eventCreated,
        emailComposed,
      };
    }),

  /** Admin: get event submission counts */
  counts: adminProcedure.query(async () => {
    return getEventSubmissionCounts();
  }),
});
