/**
 * MongoDB Schema Definitions for Scheduled Uploads
 * 
 * This file defines the structure for storing scheduled video uploads
 * to social media platforms.
 */

export interface ScheduledUpload {
  _id?: string;
  userId: string; // Clerk user ID
  videoId: string; // MongoDB ObjectId as string
  videoTitle: string;
  videoUrl: string;
  thumbnailUrl?: string;
  
  // Scheduling information
  scheduledDate: Date;
  timezone: string; // User's timezone (e.g., "America/New_York")
  
  // Platform-specific settings
  platforms: {
    tiktok?: {
      enabled: boolean;
      caption?: string;
      privacy?: "public" | "friends" | "private";
    };
    youtube?: {
      enabled: boolean;
      title?: string;
      description?: string;
      privacy?: "public" | "unlisted" | "private";
      category?: string;
    };
    instagram?: {
      enabled: boolean;
      caption?: string;
    };
  };
  
  // Status tracking
  status: "scheduled" | "processing" | "completed" | "failed" | "cancelled";
  
  // Upload results
  uploadResults?: {
    tiktok?: {
      success: boolean;
      uploadId?: string;
      url?: string;
      error?: string;
      uploadedAt?: Date;
    };
    youtube?: {
      success: boolean;
      videoId?: string;
      url?: string;
      error?: string;
      uploadedAt?: Date;
    };
    instagram?: {
      success: boolean;
      mediaId?: string;
      url?: string;
      error?: string;
      uploadedAt?: Date;
    };
  };
  
  // Metadata
  createdAt: Date;
  updatedAt: Date;
  lastProcessedAt?: Date;
  
  // Error tracking
  error?: {
    message: string;
    code: string;
    timestamp: Date;
  };
}

export interface ScheduledUploadLog {
  _id?: string;
  scheduledUploadId: string;
  userId: string;
  action: "created" | "updated" | "cancelled" | "processing" | "completed" | "failed";
  platform?: "tiktok" | "youtube" | "instagram";
  message: string;
  metadata?: Record<string, unknown>;
  timestamp: Date;
}

// MongoDB Collection Names
export const SCHEDULED_COLLECTIONS = {
  SCHEDULED_UPLOADS: "scheduled_uploads",
  SCHEDULED_UPLOAD_LOGS: "scheduled_upload_logs",
} as const;

// MongoDB Indexes to create
export const SCHEDULED_INDEXES = {
  SCHEDULED_UPLOADS: [
    { key: { userId: 1, scheduledDate: 1 } },
    { key: { userId: 1, status: 1 } },
    { key: { scheduledDate: 1, status: 1 } },
    { key: { videoId: 1 } },
    { key: { status: 1 } },
    { key: { createdAt: -1 } },
  ],
  SCHEDULED_UPLOAD_LOGS: [
    { key: { scheduledUploadId: 1, timestamp: -1 } },
    { key: { userId: 1, timestamp: -1 } },
    { key: { platform: 1, timestamp: -1 } },
  ],
} as const;

