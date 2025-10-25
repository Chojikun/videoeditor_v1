/**
 * MongoDB Schema Definitions for Social Media Accounts
 * 
 * This file defines the structure for storing OAuth credentials
 * for TikTok, YouTube, and Instagram integrations.
 */

export interface SocialMediaAccount {
  _id?: string;
  userId: string; // Clerk user ID
  platform: "tiktok" | "youtube" | "instagram";
  
  // OAuth Credentials
  accessToken: string;
  refreshToken?: string;
  tokenType: string;
  expiresAt: Date;
  scope: string[];
  
  // Platform-specific IDs
  platformUserId: string;
  platformUsername?: string;
  
  // Instagram-specific
  instagramBusinessAccountId?: string;
  facebookPageId?: string;
  
  // TikTok-specific
  tiktokOpenId?: string;
  tiktokDisplayName?: string;
  
  // YouTube-specific
  youtubeChannelId?: string;
  youtubeChannelName?: string;
  
  // Metadata
  isActive: boolean;
  lastRefreshed: Date;
  createdAt: Date;
  updatedAt: Date;
  
  // Error tracking
  lastError?: {
    message: string;
    code: string;
    timestamp: Date;
  };
}

export interface TokenRefreshLog {
  _id?: string;
  accountId: string;
  userId: string;
  platform: "tiktok" | "youtube" | "instagram";
  success: boolean;
  oldExpiresAt: Date;
  newExpiresAt?: Date;
  error?: string;
  timestamp: Date;
}

// MongoDB Collection Names
export const COLLECTIONS = {
  SOCIAL_MEDIA_ACCOUNTS: "social_media_accounts",
  TOKEN_REFRESH_LOGS: "token_refresh_logs",
} as const;

// MongoDB Indexes to create
export const INDEXES = {
  SOCIAL_MEDIA_ACCOUNTS: [
    { key: { userId: 1, platform: 1 }, unique: true },
    { key: { userId: 1 } },
    { key: { platform: 1 } },
    { key: { expiresAt: 1 } },
    { key: { isActive: 1 } },
    { key: { platformUserId: 1 } },
  ],
  TOKEN_REFRESH_LOGS: [
    { key: { userId: 1, timestamp: -1 } },
    { key: { accountId: 1, timestamp: -1 } },
    { key: { platform: 1, timestamp: -1 } },
  ],
} as const;

