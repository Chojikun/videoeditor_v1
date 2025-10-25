"use server";

import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/navigation";
import { connectToDatabase } from "@/lib/mongodb";
import { ObjectId } from "mongodb";
import {
  generateOAuthState,
  getTikTokAuthUrl,
  getYouTubeAuthUrl,
  getInstagramAuthUrl,
  exchangeTikTokCode,
  exchangeYouTubeCode,
  exchangeInstagramCode,
  refreshTikTokToken,
  refreshYouTubeToken,
  refreshInstagramToken,
  calculateExpiresAt,
  parseScope,
  PLATFORM_SCOPES,
} from "@/lib/utils/oauth-utils";
import {
  saveSocialMediaAccountSchema,
  disconnectAccountSchema,
  manualTikTokCredentialsSchema,
  manualYouTubeCredentialsSchema,
  manualInstagramCredentialsSchema,
  validateCredentialsSchema,
  type Platform,
  type ManualTikTokCredentials,
  type ManualYouTubeCredentials,
  type ManualInstagramCredentials,
} from "@/lib/validations/social-media-auth";
import { COLLECTIONS } from "@/db/social-media-schema";
import type { SocialMediaAccount } from "@/db/social-media-schema";

/**
 * Generate OAuth authorization URL for a platform
 */
export async function getAuthorizationUrl(platform: Platform) {
  const { userId } = await auth();

  if (!userId) {
    throw new Error("Unauthorized");
  }

  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const redirectUri = `${baseUrl}/api/auth/callback/${platform}`;
  const state = generateOAuthState();

  let authUrl: string;

  switch (platform) {
    case "tiktok":
      authUrl = getTikTokAuthUrl({
        clientKey: process.env.TIKTOK_CLIENT_KEY!,
        redirectUri,
        state,
        scope: PLATFORM_SCOPES.tiktok,
      });
      break;

    case "youtube":
      authUrl = getYouTubeAuthUrl({
        clientId: process.env.YOUTUBE_CLIENT_ID!,
        redirectUri,
        state,
        scope: PLATFORM_SCOPES.youtube,
      });
      break;

    case "instagram":
      authUrl = getInstagramAuthUrl({
        appId: process.env.INSTAGRAM_APP_ID!,
        redirectUri,
        state,
        scope: PLATFORM_SCOPES.instagram,
      });
      break;

    default:
      throw new Error(`Unsupported platform: ${platform}`);
  }

  // Store state in session/cookies for verification
  // In production, you'd store this in Redis or a session store
  // For now, we'll include it in the URL and verify on callback

  return {
    success: true,
    data: {
      authUrl,
      state,
    },
  };
}

interface TokenData {
  access_token: string;
  refresh_token?: string;
  token_type?: string;
  expires_in: number;
  scope?: string;
  open_id?: string;
}

interface AdditionalData {
  tiktokOpenId?: string;
  tiktokDisplayName?: string;
  youtubeChannelId?: string;
  youtubeChannelName?: string;
  instagramBusinessAccountId?: string;
  facebookPageId?: string;
}

/**
 * Handle OAuth callback and save credentials
 */
export async function handleOAuthCallback(
  platform: Platform,
  code: string,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  state: string // State parameter reserved for future CSRF verification
) {
  const { userId } = await auth();

  if (!userId) {
    throw new Error("Unauthorized");
  }

  try {
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    const redirectUri = `${baseUrl}/api/auth/callback/${platform}`;

    let tokenData: TokenData;
    let platformUserId: string;
    let platformUsername: string | undefined;
    const additionalData: AdditionalData = {};

    switch (platform) {
      case "tiktok": {
        tokenData = await exchangeTikTokCode({
          clientKey: process.env.TIKTOK_CLIENT_KEY!,
          clientSecret: process.env.TIKTOK_CLIENT_SECRET!,
          code,
          redirectUri,
        });

        platformUserId = tokenData.open_id;
        
        // Fetch user info
        const userInfoResponse = await fetch(
          "https://open.tiktokapis.com/v2/user/info/?fields=open_id,display_name",
          {
            headers: {
              Authorization: `Bearer ${tokenData.access_token}`,
            },
          }
        );
        
        if (userInfoResponse.ok) {
          const userInfo = await userInfoResponse.json();
          platformUsername = userInfo.data?.user?.display_name;
          additionalData.tiktokOpenId = tokenData.open_id;
          additionalData.tiktokDisplayName = platformUsername;
        }
        break;
      }

      case "youtube": {
        tokenData = await exchangeYouTubeCode({
          clientId: process.env.YOUTUBE_CLIENT_ID!,
          clientSecret: process.env.YOUTUBE_CLIENT_SECRET!,
          code,
          redirectUri,
        });

        // Fetch YouTube channel info
        const channelResponse = await fetch(
          "https://www.googleapis.com/youtube/v3/channels?part=snippet&mine=true",
          {
            headers: {
              Authorization: `Bearer ${tokenData.access_token}`,
            },
          }
        );

        if (channelResponse.ok) {
          const channelData = await channelResponse.json();
          const channel = channelData.items?.[0];
          
          if (channel) {
            platformUserId = channel.id;
            platformUsername = channel.snippet.title;
            additionalData.youtubeChannelId = channel.id;
            additionalData.youtubeChannelName = channel.snippet.title;
          } else {
            throw new Error("No YouTube channel found for this account");
          }
        } else {
          throw new Error("Failed to fetch YouTube channel information");
        }
        break;
      }

      case "instagram": {
        tokenData = await exchangeInstagramCode({
          appId: process.env.INSTAGRAM_APP_ID!,
          appSecret: process.env.INSTAGRAM_APP_SECRET!,
          code,
          redirectUri,
        });

        // Get Facebook pages
        const pagesResponse = await fetch(
          `https://graph.facebook.com/v18.0/me/accounts?access_token=${tokenData.access_token}`
        );

        if (!pagesResponse.ok) {
          throw new Error("Failed to fetch Facebook pages");
        }

        const pagesData = await pagesResponse.json();
        const page = pagesData.data?.[0];

        if (!page) {
          throw new Error("No Facebook page found. Please connect a Facebook page with an Instagram Business Account.");
        }

        // Get Instagram business account
        const igAccountResponse = await fetch(
          `https://graph.facebook.com/v18.0/${page.id}?fields=instagram_business_account&access_token=${tokenData.access_token}`
        );

        if (!igAccountResponse.ok) {
          throw new Error("Failed to fetch Instagram business account");
        }

        const igAccountData = await igAccountResponse.json();
        const igAccountId = igAccountData.instagram_business_account?.id;

        if (!igAccountId) {
          throw new Error("No Instagram Business Account connected to this Facebook page");
        }

        // Get Instagram account info
        const igInfoResponse = await fetch(
          `https://graph.facebook.com/v18.0/${igAccountId}?fields=id,username&access_token=${tokenData.access_token}`
        );

        if (igInfoResponse.ok) {
          const igInfo = await igInfoResponse.json();
          platformUserId = igInfo.id;
          platformUsername = igInfo.username;
          additionalData.instagramBusinessAccountId = igInfo.id;
          additionalData.facebookPageId = page.id;
        } else {
          throw new Error("Failed to fetch Instagram account information");
        }
        break;
      }

      default:
        throw new Error(`Unsupported platform: ${platform}`);
    }

    // Save to database
    const saveResult = await saveSocialMediaAccount({
      platform,
      accessToken: tokenData.access_token,
      refreshToken: tokenData.refresh_token,
      tokenType: tokenData.token_type || "Bearer",
      expiresIn: tokenData.expires_in,
      scope: parseScope(tokenData.scope || ""),
      platformUserId,
      platformUsername,
      ...additionalData,
    });

    return saveResult;
  } catch (error) {
    console.error(`OAuth callback failed for ${platform}:`, error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to complete authentication",
    };
  }
}

/**
 * Save or update social media account credentials
 */
export async function saveSocialMediaAccount(input: Record<string, unknown>) {
  const { userId } = await auth();

  if (!userId) {
    throw new Error("Unauthorized");
  }

  try {
    const validatedInput = saveSocialMediaAccountSchema.parse(input);
    const { db } = await connectToDatabase();

    const expiresAt = calculateExpiresAt(validatedInput.expiresIn);

    const accountData: Partial<SocialMediaAccount> = {
      userId,
      platform: validatedInput.platform,
      accessToken: validatedInput.accessToken,
      refreshToken: validatedInput.refreshToken,
      tokenType: validatedInput.tokenType,
      expiresAt,
      scope: validatedInput.scope,
      platformUserId: validatedInput.platformUserId,
      platformUsername: validatedInput.platformUsername,
      isActive: true,
      lastRefreshed: new Date(),
      updatedAt: new Date(),
    };

    // Add platform-specific fields
    if (validatedInput.platform === "instagram") {
      accountData.instagramBusinessAccountId = validatedInput.instagramBusinessAccountId;
      accountData.facebookPageId = validatedInput.facebookPageId;
    } else if (validatedInput.platform === "tiktok") {
      accountData.tiktokOpenId = validatedInput.tiktokOpenId;
      accountData.tiktokDisplayName = validatedInput.tiktokDisplayName;
    } else if (validatedInput.platform === "youtube") {
      accountData.youtubeChannelId = validatedInput.youtubeChannelId;
      accountData.youtubeChannelName = validatedInput.youtubeChannelName;
    }

    // Upsert: update if exists, insert if not
    const result = await db.collection(COLLECTIONS.SOCIAL_MEDIA_ACCOUNTS).findOneAndUpdate(
      { userId, platform: validatedInput.platform },
      {
        $set: accountData,
        $setOnInsert: { createdAt: new Date() },
      },
      { upsert: true, returnDocument: "after" }
    );

    revalidatePath("/dashboard/social-media");

    return {
      success: true,
      data: {
        id: result?._id?.toString(),
        platform: validatedInput.platform,
        platformUsername: validatedInput.platformUsername,
      },
    };
  } catch (error) {
    console.error("Failed to save social media account:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to save account",
    };
  }
}

/**
 * Get all connected social media accounts for user
 */
export async function getSocialMediaAccounts() {
  const { userId } = await auth();

  if (!userId) {
    throw new Error("Unauthorized");
  }

  try {
    const { db } = await connectToDatabase();

    const accounts = await db
      .collection<SocialMediaAccount>(COLLECTIONS.SOCIAL_MEDIA_ACCOUNTS)
      .find({ userId })
      .sort({ createdAt: -1 })
      .toArray();

    // Don't send sensitive tokens to client
    const sanitizedAccounts = accounts.map((account) => ({
      id: account._id?.toString(),
      platform: account.platform,
      platformUsername: account.platformUsername,
      platformUserId: account.platformUserId,
      isActive: account.isActive,
      expiresAt: account.expiresAt,
      lastRefreshed: account.lastRefreshed,
      createdAt: account.createdAt,
      lastError: account.lastError,
      // Platform-specific info
      instagramBusinessAccountId: account.instagramBusinessAccountId,
      tiktokDisplayName: account.tiktokDisplayName,
      youtubeChannelName: account.youtubeChannelName,
    }));

    return {
      success: true,
      data: sanitizedAccounts,
    };
  } catch (error) {
    console.error("Failed to fetch social media accounts:", error);
    return {
      success: false,
      error: "Failed to fetch accounts",
    };
  }
}

/**
 * Refresh access token for an account
 */
export async function refreshAccountToken(accountId: string) {
  const { userId } = await auth();

  if (!userId) {
    throw new Error("Unauthorized");
  }

  try {
    const { db } = await connectToDatabase();

    const account = await db
      .collection<SocialMediaAccount>(COLLECTIONS.SOCIAL_MEDIA_ACCOUNTS)
      .findOne({
        _id: new ObjectId(accountId),
        userId,
      });

    if (!account) {
      return { success: false, error: "Account not found" };
    }

    if (!account.refreshToken) {
      return { success: false, error: "No refresh token available" };
    }

    let tokenData: TokenData;

    switch (account.platform) {
      case "tiktok":
        tokenData = await refreshTikTokToken({
          clientKey: process.env.TIKTOK_CLIENT_KEY!,
          clientSecret: process.env.TIKTOK_CLIENT_SECRET!,
          refreshToken: account.refreshToken,
        });
        break;

      case "youtube":
        tokenData = await refreshYouTubeToken({
          clientId: process.env.YOUTUBE_CLIENT_ID!,
          clientSecret: process.env.YOUTUBE_CLIENT_SECRET!,
          refreshToken: account.refreshToken,
        });
        break;

      case "instagram":
        tokenData = await refreshInstagramToken({
          accessToken: account.accessToken,
        });
        break;

      default:
        return { success: false, error: "Unsupported platform" };
    }

    const newExpiresAt = calculateExpiresAt(tokenData.expires_in);

    // Update account with new tokens
    await db.collection(COLLECTIONS.SOCIAL_MEDIA_ACCOUNTS).updateOne(
      { _id: new ObjectId(accountId) },
      {
        $set: {
          accessToken: tokenData.access_token,
          refreshToken: tokenData.refresh_token || account.refreshToken,
          expiresAt: newExpiresAt,
          lastRefreshed: new Date(),
          updatedAt: new Date(),
          lastError: undefined,
        },
      }
    );

    // Log refresh
    await db.collection(COLLECTIONS.TOKEN_REFRESH_LOGS).insertOne({
      accountId,
      userId,
      platform: account.platform,
      success: true,
      oldExpiresAt: account.expiresAt,
      newExpiresAt,
      timestamp: new Date(),
    });

    revalidatePath("/dashboard/social-media");

    return {
      success: true,
      data: {
        expiresAt: newExpiresAt,
      },
    };
  } catch (error) {
    console.error("Failed to refresh token:", error);

    // Log failed refresh
    const { db } = await connectToDatabase();
    await db.collection(COLLECTIONS.TOKEN_REFRESH_LOGS).insertOne({
      accountId,
      userId: userId!,
      platform: "unknown",
      success: false,
      oldExpiresAt: new Date(),
      error: error instanceof Error ? error.message : "Unknown error",
      timestamp: new Date(),
    });

    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to refresh token",
    };
  }
}

/**
 * Disconnect social media account
 */
export async function disconnectSocialMediaAccount(input: Record<string, unknown>) {
  const { userId } = await auth();

  if (!userId) {
    throw new Error("Unauthorized");
  }

  try {
    const validatedInput = disconnectAccountSchema.parse(input);
    const { db } = await connectToDatabase();

    const result = await db
      .collection(COLLECTIONS.SOCIAL_MEDIA_ACCOUNTS)
      .deleteOne({
        _id: new ObjectId(validatedInput.accountId),
        userId,
        platform: validatedInput.platform,
      });

    if (result.deletedCount === 0) {
      return { success: false, error: "Account not found" };
    }

    revalidatePath("/dashboard/social-media");

    return {
      success: true,
      message: "Account disconnected successfully",
    };
  } catch (error) {
    console.error("Failed to disconnect account:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to disconnect account",
    };
  }
}

/**
 * Check and refresh expired tokens (can be run as a cron job)
 */
export async function refreshExpiredTokens() {
  const { userId } = await auth();

  if (!userId) {
    throw new Error("Unauthorized");
  }

  try {
    const { db } = await connectToDatabase();

    const expiredAccounts = await db
      .collection<SocialMediaAccount>(COLLECTIONS.SOCIAL_MEDIA_ACCOUNTS)
      .find({
        userId,
        isActive: true,
        expiresAt: { $lt: new Date() },
      })
      .toArray();

    const results = await Promise.allSettled(
      expiredAccounts.map((account) =>
        refreshAccountToken(account._id!.toString())
      )
    );

    const successCount = results.filter((r) => r.status === "fulfilled").length;

    return {
      success: true,
      data: {
        total: expiredAccounts.length,
        refreshed: successCount,
        failed: expiredAccounts.length - successCount,
      },
    };
  } catch (error) {
    console.error("Failed to refresh expired tokens:", error);
    return {
      success: false,
      error: "Failed to refresh tokens",
    };
  }
}

/**
 * Save TikTok credentials manually
 */
export async function saveManualTikTokCredentials(input: ManualTikTokCredentials) {
  const { userId } = await auth();

  if (!userId) {
    throw new Error("Unauthorized");
  }

  try {
    const validatedInput = manualTikTokCredentialsSchema.parse(input);
    const { db } = await connectToDatabase();

    const expiresAt = calculateExpiresAt(validatedInput.expiresIn);

    const accountData: Partial<SocialMediaAccount> = {
      userId,
      platform: "tiktok",
      accessToken: validatedInput.accessToken,
      refreshToken: validatedInput.refreshToken,
      tokenType: "Bearer",
      expiresAt,
      scope: PLATFORM_SCOPES.tiktok,
      platformUserId: validatedInput.openId,
      tiktokOpenId: validatedInput.openId,
      isActive: true,
      lastRefreshed: new Date(),
      updatedAt: new Date(),
    };

    const result = await db.collection(COLLECTIONS.SOCIAL_MEDIA_ACCOUNTS).findOneAndUpdate(
      { userId, platform: "tiktok" },
      {
        $set: accountData,
        $setOnInsert: { createdAt: new Date() },
      },
      { upsert: true, returnDocument: "after" }
    );

    revalidatePath("/dashboard/social-media");

    return {
      success: true,
      data: {
        id: result?._id?.toString(),
        platform: "tiktok",
      },
    };
  } catch (error) {
    console.error("Failed to save TikTok credentials:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to save credentials",
    };
  }
}

/**
 * Save YouTube credentials manually
 */
export async function saveManualYouTubeCredentials(input: ManualYouTubeCredentials) {
  const { userId } = await auth();

  if (!userId) {
    throw new Error("Unauthorized");
  }

  try {
    const validatedInput = manualYouTubeCredentialsSchema.parse(input);
    const { db } = await connectToDatabase();

    const expiresAt = calculateExpiresAt(validatedInput.expiresIn);

    // Fetch YouTube channel info to get channel ID
    const channelResponse = await fetch(
      "https://www.googleapis.com/youtube/v3/channels?part=snippet&mine=true",
      {
        headers: {
          Authorization: `Bearer ${validatedInput.accessToken}`,
        },
      }
    );

    let youtubeChannelId = "";
    let youtubeChannelName = "";

    if (channelResponse.ok) {
      const channelData = await channelResponse.json();
      const channel = channelData.items?.[0];
      
      if (channel) {
        youtubeChannelId = channel.id;
        youtubeChannelName = channel.snippet.title;
      }
    }

    const accountData: Partial<SocialMediaAccount> = {
      userId,
      platform: "youtube",
      accessToken: validatedInput.accessToken,
      refreshToken: validatedInput.refreshToken,
      tokenType: "Bearer",
      expiresAt,
      scope: PLATFORM_SCOPES.youtube,
      platformUserId: youtubeChannelId || "unknown",
      platformUsername: youtubeChannelName,
      youtubeChannelId,
      youtubeChannelName,
      isActive: true,
      lastRefreshed: new Date(),
      updatedAt: new Date(),
    };

    const result = await db.collection(COLLECTIONS.SOCIAL_MEDIA_ACCOUNTS).findOneAndUpdate(
      { userId, platform: "youtube" },
      {
        $set: accountData,
        $setOnInsert: { createdAt: new Date() },
      },
      { upsert: true, returnDocument: "after" }
    );

    revalidatePath("/dashboard/social-media");

    return {
      success: true,
      data: {
        id: result?._id?.toString(),
        platform: "youtube",
        channelName: youtubeChannelName,
      },
    };
  } catch (error) {
    console.error("Failed to save YouTube credentials:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to save credentials",
    };
  }
}

/**
 * Save Instagram credentials manually
 */
export async function saveManualInstagramCredentials(input: ManualInstagramCredentials) {
  const { userId } = await auth();

  if (!userId) {
    throw new Error("Unauthorized");
  }

  try {
    const validatedInput = manualInstagramCredentialsSchema.parse(input);
    const { db } = await connectToDatabase();

    const expiresAt = calculateExpiresAt(validatedInput.expiresIn);

    // Fetch Instagram account info
    const igInfoResponse = await fetch(
      `https://graph.facebook.com/v18.0/${validatedInput.instagramBusinessAccountId}?fields=id,username&access_token=${validatedInput.accessToken}`
    );

    let platformUsername = "";

    if (igInfoResponse.ok) {
      const igInfo = await igInfoResponse.json();
      platformUsername = igInfo.username || "";
    }

    const accountData: Partial<SocialMediaAccount> = {
      userId,
      platform: "instagram",
      accessToken: validatedInput.accessToken,
      tokenType: "Bearer",
      expiresAt,
      scope: PLATFORM_SCOPES.instagram,
      platformUserId: validatedInput.instagramBusinessAccountId,
      platformUsername,
      instagramBusinessAccountId: validatedInput.instagramBusinessAccountId,
      facebookPageId: validatedInput.facebookPageId,
      isActive: true,
      lastRefreshed: new Date(),
      updatedAt: new Date(),
    };

    const result = await db.collection(COLLECTIONS.SOCIAL_MEDIA_ACCOUNTS).findOneAndUpdate(
      { userId, platform: "instagram" },
      {
        $set: accountData,
        $setOnInsert: { createdAt: new Date() },
      },
      { upsert: true, returnDocument: "after" }
    );

    revalidatePath("/dashboard/social-media");

    return {
      success: true,
      data: {
        id: result?._id?.toString(),
        platform: "instagram",
        username: platformUsername,
      },
    };
  } catch (error) {
    console.error("Failed to save Instagram credentials:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to save credentials",
    };
  }
}

/**
 * Validate OAuth credentials for a platform
 */
export async function validatePlatformConnection(accountId: string, platform: Platform) {
  const { userId } = await auth();

  if (!userId) {
    throw new Error("Unauthorized");
  }

  try {
    validateCredentialsSchema.parse({ platform, accountId });
    const { db } = await connectToDatabase();

    const account = await db
      .collection<SocialMediaAccount>(COLLECTIONS.SOCIAL_MEDIA_ACCOUNTS)
      .findOne({
        _id: new ObjectId(accountId),
        userId,
        platform,
      });

    if (!account) {
      return { success: false, error: "Account not found" };
    }

    let isValid = false;
    let errorMessage = "";

    try {
      switch (platform) {
        case "tiktok": {
          // Validate TikTok connection by fetching user info
          const response = await fetch(
            "https://open.tiktokapis.com/v2/user/info/?fields=open_id,display_name",
            {
              headers: {
                Authorization: `Bearer ${account.accessToken}`,
              },
            }
          );
          isValid = response.ok;
          if (!isValid) {
            const errorData = await response.json();
            errorMessage = errorData.error?.message || "Invalid TikTok credentials";
          }
          break;
        }

        case "youtube": {
          // Validate YouTube connection by fetching channel info
          const response = await fetch(
            "https://www.googleapis.com/youtube/v3/channels?part=snippet&mine=true",
            {
              headers: {
                Authorization: `Bearer ${account.accessToken}`,
              },
            }
          );
          isValid = response.ok;
          if (!isValid) {
            const errorData = await response.json();
            errorMessage = errorData.error?.message || "Invalid YouTube credentials";
          }
          break;
        }

        case "instagram": {
          // Validate Instagram connection by fetching account info
          const response = await fetch(
            `https://graph.facebook.com/v18.0/${account.instagramBusinessAccountId}?fields=id,username&access_token=${account.accessToken}`
          );
          isValid = response.ok;
          if (!isValid) {
            const errorData = await response.json();
            errorMessage = errorData.error?.message || "Invalid Instagram credentials";
          }
          break;
        }

        default:
          return { success: false, error: "Unsupported platform" };
      }

      // Update account status
      await db.collection(COLLECTIONS.SOCIAL_MEDIA_ACCOUNTS).updateOne(
        { _id: new ObjectId(accountId) },
        {
          $set: {
            isActive: isValid,
            updatedAt: new Date(),
            ...(isValid ? { lastError: undefined } : {
              lastError: {
                message: errorMessage,
                code: "VALIDATION_FAILED",
                timestamp: new Date(),
              },
            }),
          },
        }
      );

      revalidatePath("/dashboard/social-media");

      return {
        success: true,
        data: {
          isValid,
          message: isValid
            ? `${platform} connection is valid`
            : `${platform} connection failed: ${errorMessage}`,
        },
      };
    } catch (validationError) {
      return {
        success: false,
        error: validationError instanceof Error ? validationError.message : "Validation failed",
      };
    }
  } catch (error) {
    console.error("Failed to validate connection:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to validate connection",
    };
  }
}

