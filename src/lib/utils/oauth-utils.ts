/**
 * OAuth Utilities for Social Media Platforms
 * Handles URL generation, state management, and token validation
 */

import crypto from "crypto";

// Generate secure random state for OAuth
export function generateOAuthState(): string {
  return crypto.randomBytes(32).toString("hex");
}

// Verify OAuth state to prevent CSRF attacks
export function verifyOAuthState(state: string, storedState: string): boolean {
  return crypto.timingSafeEqual(
    Buffer.from(state),
    Buffer.from(storedState)
  );
}

// Calculate token expiration date
export function calculateExpiresAt(expiresIn: number): Date {
  return new Date(Date.now() + expiresIn * 1000);
}

// Check if token is expired (with 5-minute buffer)
export function isTokenExpired(expiresAt: Date): boolean {
  const bufferMs = 5 * 60 * 1000; // 5 minutes
  return Date.now() >= (expiresAt.getTime() - bufferMs);
}

// Parse scope string to array
export function parseScope(scopeString: string): string[] {
  return scopeString.split(/[\s,]+/).filter(Boolean);
}

// TikTok OAuth URLs
export function getTikTokAuthUrl(params: {
  clientKey: string;
  redirectUri: string;
  state: string;
  scope: string[];
}): string {
  const baseUrl = "https://www.tiktok.com/v2/auth/authorize/";
  const queryParams = new URLSearchParams({
    client_key: params.clientKey,
    redirect_uri: params.redirectUri,
    state: params.state,
    scope: params.scope.join(","),
    response_type: "code",
  });
  
  return `${baseUrl}?${queryParams.toString()}`;
}

// YouTube (Google) OAuth URLs
export function getYouTubeAuthUrl(params: {
  clientId: string;
  redirectUri: string;
  state: string;
  scope: string[];
}): string {
  const baseUrl = "https://accounts.google.com/o/oauth2/v2/auth";
  const queryParams = new URLSearchParams({
    client_id: params.clientId,
    redirect_uri: params.redirectUri,
    state: params.state,
    scope: params.scope.join(" "),
    response_type: "code",
    access_type: "offline", // Get refresh token
    prompt: "consent", // Force consent screen to get refresh token
  });
  
  return `${baseUrl}?${queryParams.toString()}`;
}

// Instagram (Facebook) OAuth URLs
export function getInstagramAuthUrl(params: {
  appId: string;
  redirectUri: string;
  state: string;
  scope: string[];
}): string {
  const baseUrl = "https://www.facebook.com/v18.0/dialog/oauth";
  const queryParams = new URLSearchParams({
    client_id: params.appId,
    redirect_uri: params.redirectUri,
    state: params.state,
    scope: params.scope.join(","),
    response_type: "code",
  });
  
  return `${baseUrl}?${queryParams.toString()}`;
}

// Exchange TikTok authorization code for tokens
export async function exchangeTikTokCode(params: {
  clientKey: string;
  clientSecret: string;
  code: string;
  redirectUri: string;
}) {
  const response = await fetch("https://open.tiktokapis.com/v2/oauth/token/", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      client_key: params.clientKey,
      client_secret: params.clientSecret,
      code: params.code,
      grant_type: "authorization_code",
      redirect_uri: params.redirectUri,
    }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(`TikTok token exchange failed: ${error.error_description || error.error}`);
  }

  return await response.json();
}

// Exchange YouTube authorization code for tokens
export async function exchangeYouTubeCode(params: {
  clientId: string;
  clientSecret: string;
  code: string;
  redirectUri: string;
}) {
  const response = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      client_id: params.clientId,
      client_secret: params.clientSecret,
      code: params.code,
      grant_type: "authorization_code",
      redirect_uri: params.redirectUri,
    }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(`YouTube token exchange failed: ${error.error_description || error.error}`);
  }

  return await response.json();
}

// Exchange Instagram authorization code for tokens
export async function exchangeInstagramCode(params: {
  appId: string;
  appSecret: string;
  code: string;
  redirectUri: string;
}) {
  const url = new URL("https://graph.facebook.com/v18.0/oauth/access_token");
  url.searchParams.append("client_id", params.appId);
  url.searchParams.append("client_secret", params.appSecret);
  url.searchParams.append("code", params.code);
  url.searchParams.append("redirect_uri", params.redirectUri);

  const tokenResponse = await fetch(url.toString());

  if (!tokenResponse.ok) {
    const error = await tokenResponse.json();
    throw new Error(`Instagram token exchange failed: ${error.error?.message || error.error}`);
  }

  const tokenData = await tokenResponse.json();

  // Exchange for long-lived token
  const longLivedUrl = new URL("https://graph.facebook.com/v18.0/oauth/access_token");
  longLivedUrl.searchParams.append("grant_type", "fb_exchange_token");
  longLivedUrl.searchParams.append("client_id", params.appId);
  longLivedUrl.searchParams.append("client_secret", params.appSecret);
  longLivedUrl.searchParams.append("fb_exchange_token", tokenData.access_token);

  const longLivedResponse = await fetch(longLivedUrl.toString());
  
  if (!longLivedResponse.ok) {
    // Return short-lived token if exchange fails
    return tokenData;
  }

  return await longLivedResponse.json();
}

// Refresh TikTok access token
export async function refreshTikTokToken(params: {
  clientKey: string;
  clientSecret: string;
  refreshToken: string;
}) {
  const response = await fetch("https://open.tiktokapis.com/v2/oauth/token/", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      client_key: params.clientKey,
      client_secret: params.clientSecret,
      refresh_token: params.refreshToken,
      grant_type: "refresh_token",
    }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(`TikTok token refresh failed: ${error.error_description || error.error}`);
  }

  return await response.json();
}

// Refresh YouTube access token
export async function refreshYouTubeToken(params: {
  clientId: string;
  clientSecret: string;
  refreshToken: string;
}) {
  const response = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      client_id: params.clientId,
      client_secret: params.clientSecret,
      refresh_token: params.refreshToken,
      grant_type: "refresh_token",
    }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(`YouTube token refresh failed: ${error.error_description || error.error}`);
  }

  return await response.json();
}

// Refresh Instagram long-lived token
export async function refreshInstagramToken(params: {
  accessToken: string;
}) {
  const url = new URL("https://graph.facebook.com/v18.0/oauth/access_token");
  url.searchParams.append("grant_type", "fb_exchange_token");
  url.searchParams.append("client_id", process.env.INSTAGRAM_APP_ID!);
  url.searchParams.append("client_secret", process.env.INSTAGRAM_APP_SECRET!);
  url.searchParams.append("fb_exchange_token", params.accessToken);

  const response = await fetch(url.toString());

  if (!response.ok) {
    const error = await response.json();
    throw new Error(`Instagram token refresh failed: ${error.error?.message || error.error}`);
  }

  return await response.json();
}

// Get platform-specific scopes
export const PLATFORM_SCOPES = {
  tiktok: [
    "user.info.basic",
    "video.upload",
    "video.publish",
  ],
  youtube: [
    "https://www.googleapis.com/auth/youtube.upload",
    "https://www.googleapis.com/auth/youtube.readonly",
    "https://www.googleapis.com/auth/youtube",
  ],
  instagram: [
    "instagram_basic",
    "instagram_content_publish",
    "pages_read_engagement",
    "pages_show_list",
  ],
} as const;

