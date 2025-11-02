import { z } from "zod";

// Platform settings schemas
const tiktokSettingsSchema = z.object({
  enabled: z.boolean(),
  caption: z.string().max(2200, "Caption must be less than 2200 characters").optional(),
  privacy: z.enum(["public", "friends", "private"]).default("public"),
});

const youtubeSettingsSchema = z.object({
  enabled: z.boolean(),
  title: z.string().max(100, "Title must be less than 100 characters").optional(),
  description: z.string().max(5000, "Description must be less than 5000 characters").optional(),
  privacy: z.enum(["public", "unlisted", "private"]).default("public"),
  category: z.string().optional(),
});

const instagramSettingsSchema = z.object({
  enabled: z.boolean(),
  caption: z.string().max(2200, "Caption must be less than 2200 characters").optional(),
});

// Create scheduled upload schema
export const createScheduledUploadSchema = z.object({
  videoId: z.string().min(1, "Video ID is required"),
  videoTitle: z.string().min(1, "Video title is required"),
  videoUrl: z.string().url("Must be a valid video URL"),
  thumbnailUrl: z.string().url().optional(),
  scheduledDate: z.coerce.date().refine(
    (date) => date > new Date(),
    "Scheduled date must be in the future"
  ),
  timezone: z.string().default("UTC"),
  platforms: z.object({
    tiktok: tiktokSettingsSchema.optional(),
    youtube: youtubeSettingsSchema.optional(),
    instagram: instagramSettingsSchema.optional(),
  }).refine(
    (platforms) => {
      // At least one platform must be enabled
      return (
        platforms.tiktok?.enabled ||
        platforms.youtube?.enabled ||
        platforms.instagram?.enabled
      );
    },
    "At least one platform must be enabled"
  ),
});

// Update scheduled upload schema
export const updateScheduledUploadSchema = z.object({
  scheduledUploadId: z.string().min(1, "Scheduled upload ID is required"),
  scheduledDate: z.coerce.date().refine(
    (date) => date > new Date(),
    "Scheduled date must be in the future"
  ).optional(),
  platforms: z.object({
    tiktok: tiktokSettingsSchema.optional(),
    youtube: youtubeSettingsSchema.optional(),
    instagram: instagramSettingsSchema.optional(),
  }).optional(),
  status: z.enum(["scheduled", "cancelled"]).optional(),
});

// Cancel scheduled upload schema
export const cancelScheduledUploadSchema = z.object({
  scheduledUploadId: z.string().min(1, "Scheduled upload ID is required"),
});

// Get scheduled uploads schema (query parameters)
export const getScheduledUploadsSchema = z.object({
  status: z.enum(["scheduled", "processing", "completed", "failed", "cancelled"]).optional(),
  startDate: z.coerce.date().optional(),
  endDate: z.coerce.date().optional(),
  platform: z.enum(["tiktok", "youtube", "instagram"]).optional(),
});

// TypeScript types exported from schemas
export type CreateScheduledUploadInput = z.infer<typeof createScheduledUploadSchema>;
export type UpdateScheduledUploadInput = z.infer<typeof updateScheduledUploadSchema>;
export type CancelScheduledUploadInput = z.infer<typeof cancelScheduledUploadSchema>;
export type GetScheduledUploadsInput = z.infer<typeof getScheduledUploadsSchema>;

