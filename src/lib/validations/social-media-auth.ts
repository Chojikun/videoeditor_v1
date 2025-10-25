import { z } from "zod";

/**
 * Validation schemas for social media OAuth flows
 */

// Platform enum
export const platformSchema = z.enum(["tiktok", "youtube", "instagram"]);

// OAuth callback validation
export const oauthCallbackSchema = z.object({
  code: z.string().min(1, "Authorization code is required"),
  state: z.string().min(1, "State parameter is required"),
  error: z.string().optional(),
  error_description: z.string().optional(),
});

// TikTok OAuth
export const tiktokOAuthSchema = z.object({
  clientKey: z.string().min(1, "Client key is required"),
  clientSecret: z.string().min(1, "Client secret is required"),
  code: z.string().min(1, "Authorization code is required"),
  redirectUri: z.string().url("Invalid redirect URI"),
});

export const tiktokTokenResponseSchema = z.object({
  access_token: z.string(),
  refresh_token: z.string(),
  expires_in: z.number(),
  token_type: z.string(),
  scope: z.string(),
  open_id: z.string(),
});

// YouTube OAuth
export const youtubeOAuthSchema = z.object({
  clientId: z.string().min(1, "Client ID is required"),
  clientSecret: z.string().min(1, "Client secret is required"),
  code: z.string().min(1, "Authorization code is required"),
  redirectUri: z.string().url("Invalid redirect URI"),
});

export const youtubeTokenResponseSchema = z.object({
  access_token: z.string(),
  refresh_token: z.string().optional(),
  expires_in: z.number(),
  token_type: z.string(),
  scope: z.string(),
});

// Instagram OAuth (Facebook Graph API)
export const instagramOAuthSchema = z.object({
  appId: z.string().min(1, "App ID is required"),
  appSecret: z.string().min(1, "App secret is required"),
  code: z.string().min(1, "Authorization code is required"),
  redirectUri: z.string().url("Invalid redirect URI"),
});

export const instagramTokenResponseSchema = z.object({
  access_token: z.string(),
  token_type: z.string(),
  expires_in: z.number().optional(),
});

export const instagramLongLivedTokenSchema = z.object({
  access_token: z.string(),
  token_type: z.string(),
  expires_in: z.number(),
});

// Token refresh schemas
export const refreshTokenSchema = z.object({
  accountId: z.string().min(1, "Account ID is required"),
  platform: platformSchema,
});

// Save account schema
export const saveSocialMediaAccountSchema = z.object({
  platform: platformSchema,
  accessToken: z.string().min(1, "Access token is required"),
  refreshToken: z.string().optional(),
  tokenType: z.string().default("Bearer"),
  expiresIn: z.number().positive("Expires in must be positive"),
  scope: z.array(z.string()).default([]),
  platformUserId: z.string().min(1, "Platform user ID is required"),
  platformUsername: z.string().optional(),
  
  // Instagram-specific
  instagramBusinessAccountId: z.string().optional(),
  facebookPageId: z.string().optional(),
  
  // TikTok-specific
  tiktokOpenId: z.string().optional(),
  tiktokDisplayName: z.string().optional(),
  
  // YouTube-specific
  youtubeChannelId: z.string().optional(),
  youtubeChannelName: z.string().optional(),
});

// Disconnect account schema
export const disconnectAccountSchema = z.object({
  accountId: z.string().min(1, "Account ID is required"),
  platform: platformSchema,
});

// Manual credential entry schemas
export const manualTikTokCredentialsSchema = z.object({
  clientKey: z.string().min(1, "Client key is required"),
  clientSecret: z.string().min(1, "Client secret is required"),
  accessToken: z.string().min(1, "Access token is required"),
  refreshToken: z.string().min(1, "Refresh token is required"),
  openId: z.string().min(1, "Open ID is required"),
  expiresIn: z.number().positive("Expires in must be positive").default(86400),
});

export const manualYouTubeCredentialsSchema = z.object({
  clientId: z.string().min(1, "Client ID is required"),
  clientSecret: z.string().min(1, "Client secret is required"),
  accessToken: z.string().min(1, "Access token is required"),
  refreshToken: z.string().min(1, "Refresh token is required"),
  expiresIn: z.number().positive("Expires in must be positive").default(3600),
});

export const manualInstagramCredentialsSchema = z.object({
  appId: z.string().min(1, "App ID is required"),
  appSecret: z.string().min(1, "App secret is required"),
  accessToken: z.string().min(1, "Access token is required"),
  instagramBusinessAccountId: z.string().min(1, "Instagram Business Account ID is required"),
  facebookPageId: z.string().min(1, "Facebook Page ID is required"),
  expiresIn: z.number().positive("Expires in must be positive").default(5184000), // 60 days
});

// Validate credentials schema
export const validateCredentialsSchema = z.object({
  platform: platformSchema,
  accountId: z.string().min(1, "Account ID is required"),
});

// Export TypeScript types
export type Platform = z.infer<typeof platformSchema>;
export type OAuthCallback = z.infer<typeof oauthCallbackSchema>;
export type TikTokOAuthInput = z.infer<typeof tiktokOAuthSchema>;
export type YouTubeOAuthInput = z.infer<typeof youtubeOAuthSchema>;
export type InstagramOAuthInput = z.infer<typeof instagramOAuthSchema>;
export type SaveSocialMediaAccountInput = z.infer<typeof saveSocialMediaAccountSchema>;
export type DisconnectAccountInput = z.infer<typeof disconnectAccountSchema>;
export type ManualTikTokCredentials = z.infer<typeof manualTikTokCredentialsSchema>;
export type ManualYouTubeCredentials = z.infer<typeof manualYouTubeCredentialsSchema>;
export type ManualInstagramCredentials = z.infer<typeof manualInstagramCredentialsSchema>;
export type ValidateCredentials = z.infer<typeof validateCredentialsSchema>;

