/**
 * MongoDB Schema Definitions for Scheduled Uploads
 * 
 * This file defines the structure for storing scheduled video uploads
 * to social media platforms.
 */

export interface ScheduledUpload {
  _id?: string;
  userId: string; // Clerk user ID
  videoId: string; // MongoDB video ID
  videoTitle: string;
  videoUrl: string;
  listTitle: string;
  
  // Scheduling information
  scheduledDate: Date;
  scheduledTime: string; // Format: "HH:MM" in 24-hour format
  scheduledDateTime: Date; // Combined date and time for easy querying
  
  // Platform-specific settings
  platforms: {
    platform: "tiktok" | "youtube" | "instagram";
    enabled: boolean;
    caption?: string;
    tags?: string[];
    visibility?: "public" | "private" | "unlisted";
  }[];
  
  // Status tracking
  status: "pending" | "processing" | "completed" | "failed" | "cancelled";
  uploadedPlatforms: string[]; // List of platforms successfully uploaded to
  failedPlatforms: string[]; // List of platforms that failed
  
  // Upload results
  uploadResults?: {
    platform: string;
    success: boolean;
    postId?: string;
    postUrl?: string;
    error?: string;
    uploadedAt?: Date;
  }[];
  
  // Metadata
  createdAt: Date;
  updatedAt: Date;
  processedAt?: Date;
  
  // Error tracking
  lastError?: {
    message: string;
    code: string;
    timestamp: Date;
  };
  retryCount?: number;
  maxRetries?: number;
}

export interface UploadLog {
  _id?: string;
  scheduledUploadId: string;
  userId: string;
  videoId: string;
  platform: "tiktok" | "youtube" | "instagram";
  status: "started" | "completed" | "failed";
  postId?: string;
  postUrl?: string;
  error?: string;
  timestamp: Date;
}

// MongoDB Collection Names
export const SCHEDULED_COLLECTIONS = {
  SCHEDULED_UPLOADS: "scheduled_uploads",
  UPLOAD_LOGS: "upload_logs",
} as const;

// MongoDB Indexes to create
export const SCHEDULED_INDEXES = {
  SCHEDULED_UPLOADS: [
    { key: { userId: 1, scheduledDateTime: 1 } },
    { key: { userId: 1, status: 1 } },
    { key: { videoId: 1 } },
    { key: { scheduledDateTime: 1, status: 1 } }, // For scheduler queries
    { key: { status: 1, scheduledDateTime: 1 } }, // For processing pending uploads
    { key: { createdAt: -1 } },
  ],
  UPLOAD_LOGS: [
    { key: { scheduledUploadId: 1, timestamp: -1 } },
    { key: { userId: 1, timestamp: -1 } },
    { key: { platform: 1, timestamp: -1 } },
  ],
} as const;

