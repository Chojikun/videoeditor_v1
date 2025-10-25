import { NextRequest, NextResponse } from "next/server";
import { handleOAuthCallback } from "@/lib/actions/social-media-auth";
import { type Platform } from "@/lib/validations/social-media-auth";

/**
 * OAuth Callback Handler for all platforms (TikTok, YouTube, Instagram)
 * 
 * Route: /api/auth/callback/[platform]
 * 
 * Handles OAuth authorization code and exchanges it for access tokens
 */
export async function GET(
  request: NextRequest,
  { params }: { params: { platform: string } }
) {
  const searchParams = request.nextUrl.searchParams;
  const code = searchParams.get("code");
  const state = searchParams.get("state");
  const error = searchParams.get("error");
  const errorDescription = searchParams.get("error_description");

  // Handle OAuth errors
  if (error) {
    console.error(`OAuth error for ${params.platform}:`, error, errorDescription);
    return NextResponse.redirect(
      new URL(
        `/dashboard/social-media?error=${encodeURIComponent(errorDescription || error)}`,
        request.url
      )
    );
  }

  // Validate required parameters
  if (!code || !state) {
    return NextResponse.redirect(
      new URL(
        "/dashboard/social-media?error=Missing required parameters",
        request.url
      )
    );
  }

  // Validate platform
  const platform = params.platform as Platform;
  if (!["tiktok", "youtube", "instagram"].includes(platform)) {
    return NextResponse.redirect(
      new URL(
        `/dashboard/social-media?error=Invalid platform: ${platform}`,
        request.url
      )
    );
  }

  try {
    // Handle OAuth callback
    const result = await handleOAuthCallback(platform, code, state);

    if (!result.success) {
      return NextResponse.redirect(
        new URL(
          `/dashboard/social-media?error=${encodeURIComponent(result.error || "Authentication failed")}`,
          request.url
        )
      );
    }

    // Success - redirect to social media page
    return NextResponse.redirect(
      new URL(
        `/dashboard/social-media?success=true&platform=${platform}`,
        request.url
      )
    );
  } catch (error) {
    console.error(`Callback handler error for ${platform}:`, error);
    return NextResponse.redirect(
      new URL(
        `/dashboard/social-media?error=${encodeURIComponent(
          error instanceof Error ? error.message : "Authentication failed"
        )}`,
        request.url
      )
    );
  }
}

