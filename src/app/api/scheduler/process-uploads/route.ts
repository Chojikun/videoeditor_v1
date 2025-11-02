import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { SCHEDULED_COLLECTIONS, type ScheduledUpload, type UploadLog } from "@/db/scheduled-uploads-schema";
import { COLLECTIONS, type SocialMediaAccount } from "@/db/social-media-schema";

/**
 * Background scheduler endpoint to process scheduled uploads
 * This should be called by a cron job (e.g., Vercel Cron, external cron service)
 * 
 * Call this endpoint every minute or every 5 minutes to check for pending uploads
 */
export async function POST(request: NextRequest) {
  try {
    // Optional: Add authentication/authorization for cron job
    const authHeader = request.headers.get("authorization");
    const cronSecret = process.env.CRON_SECRET;

    if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const { db } = await connectToDatabase();
    const now = new Date();

    // Find all pending uploads that are due to be processed
    const pendingUploads = await db
      .collection<ScheduledUpload>(SCHEDULED_COLLECTIONS.SCHEDULED_UPLOADS)
      .find({
        status: "pending",
        scheduledDateTime: { $lte: now },
      })
      .toArray();

    console.log(`[Scheduler] Found ${pendingUploads.length} uploads to process`);

    if (pendingUploads.length === 0) {
      return NextResponse.json({
        success: true,
        message: "No uploads to process",
        processedCount: 0,
      });
    }

    const results = await Promise.allSettled(
      pendingUploads.map((upload) => processUpload(upload))
    );

    const successCount = results.filter((r) => r.status === "fulfilled").length;
    const failureCount = results.filter((r) => r.status === "rejected").length;

    console.log(
      `[Scheduler] Processed ${successCount} uploads successfully, ${failureCount} failed`
    );

    return NextResponse.json({
      success: true,
      message: "Upload processing completed",
      processedCount: pendingUploads.length,
      successCount,
      failureCount,
    });
  } catch (error: any) {
    console.error("[Scheduler] Error processing uploads:", error);
    return NextResponse.json(
      {
        error: "Failed to process scheduled uploads",
        message: error.message,
      },
      { status: 500 }
    );
  }
}

/**
 * Process a single scheduled upload
 */
async function processUpload(upload: ScheduledUpload): Promise<void> {
  const { db } = await connectToDatabase();
  const { ObjectId } = await import("mongodb");

  try {
    console.log(`[Scheduler] Processing upload: ${upload._id} - ${upload.videoTitle}`);

    // Update status to processing
    await db
      .collection<ScheduledUpload>(SCHEDULED_COLLECTIONS.SCHEDULED_UPLOADS)
      .updateOne(
        { _id: new ObjectId(upload._id) },
        {
          $set: {
            status: "processing",
            updatedAt: new Date(),
          },
        }
      );

    // Get enabled platforms
    const enabledPlatforms = upload.platforms.filter((p) => p.enabled);

    // Fetch user's social media accounts
    const accounts = await db
      .collection<SocialMediaAccount>(COLLECTIONS.SOCIAL_MEDIA_ACCOUNTS)
      .find({
        userId: upload.userId,
        platform: { $in: enabledPlatforms.map((p) => p.platform) },
        isActive: true,
      })
      .toArray();

    const uploadResults = [];
    const uploadedPlatforms = [];
    const failedPlatforms = [];

    // Process each platform
    for (const platformConfig of enabledPlatforms) {
      const account = accounts.find((acc) => acc.platform === platformConfig.platform);

      if (!account) {
        console.error(`[Scheduler] No account found for ${platformConfig.platform}`);
        failedPlatforms.push(platformConfig.platform);
        uploadResults.push({
          platform: platformConfig.platform,
          success: false,
          error: "Account not connected",
          uploadedAt: new Date(),
        });
        continue;
      }

      try {
        // Upload to platform
        const result = await uploadToPlatform(
          platformConfig.platform,
          account,
          upload,
          platformConfig
        );

        uploadedPlatforms.push(platformConfig.platform);
        uploadResults.push({
          platform: platformConfig.platform,
          success: true,
          postId: result.postId,
          postUrl: result.postUrl,
          uploadedAt: new Date(),
        });

        // Log successful upload
        await db.collection<UploadLog>(SCHEDULED_COLLECTIONS.UPLOAD_LOGS).insertOne({
          scheduledUploadId: upload._id!.toString(),
          userId: upload.userId,
          videoId: upload.videoId,
          platform: platformConfig.platform,
          status: "completed",
          postId: result.postId,
          postUrl: result.postUrl,
          timestamp: new Date(),
        });
      } catch (error: any) {
        console.error(
          `[Scheduler] Failed to upload to ${platformConfig.platform}:`,
          error
        );
        failedPlatforms.push(platformConfig.platform);
        uploadResults.push({
          platform: platformConfig.platform,
          success: false,
          error: error.message,
          uploadedAt: new Date(),
        });

        // Log failed upload
        await db.collection<UploadLog>(SCHEDULED_COLLECTIONS.UPLOAD_LOGS).insertOne({
          scheduledUploadId: upload._id!.toString(),
          userId: upload.userId,
          videoId: upload.videoId,
          platform: platformConfig.platform,
          status: "failed",
          error: error.message,
          timestamp: new Date(),
        });
      }
    }

    // Update upload status based on results
    const finalStatus =
      failedPlatforms.length === 0
        ? "completed"
        : uploadedPlatforms.length > 0
        ? "completed" // Partial success still counts as completed
        : "failed";

    await db
      .collection<ScheduledUpload>(SCHEDULED_COLLECTIONS.SCHEDULED_UPLOADS)
      .updateOne(
        { _id: new ObjectId(upload._id) },
        {
          $set: {
            status: finalStatus,
            uploadedPlatforms,
            failedPlatforms,
            uploadResults,
            processedAt: new Date(),
            updatedAt: new Date(),
          },
        }
      );

    console.log(
      `[Scheduler] Completed upload: ${upload._id} - Status: ${finalStatus}`
    );
  } catch (error: any) {
    console.error(`[Scheduler] Error processing upload ${upload._id}:`, error);

    // Update upload status to failed
    await db
      .collection<ScheduledUpload>(SCHEDULED_COLLECTIONS.SCHEDULED_UPLOADS)
      .updateOne(
        { _id: new ObjectId(upload._id) },
        {
          $set: {
            status: "failed",
            lastError: {
              message: error.message,
              code: error.code || "UNKNOWN",
              timestamp: new Date(),
            },
            updatedAt: new Date(),
          },
          $inc: {
            retryCount: 1,
          },
        }
      );

    throw error;
  }
}

/**
 * Upload video to a specific platform
 * This is a placeholder - you'll need to implement actual platform upload logic
 */
async function uploadToPlatform(
  platform: "tiktok" | "youtube" | "instagram",
  account: SocialMediaAccount,
  upload: ScheduledUpload,
  platformConfig: {
    platform: string;
    enabled: boolean;
    caption?: string;
    tags?: string[];
    visibility?: string;
  }
): Promise<{ postId: string; postUrl: string }> {
  // TODO: Implement actual platform upload logic
  // This is a placeholder that simulates the upload process

  console.log(`[Scheduler] Uploading to ${platform}:`, {
    videoTitle: upload.videoTitle,
    videoUrl: upload.videoUrl,
    caption: platformConfig.caption,
  });

  // For now, return mock data
  // In production, you would:
  // 1. Download the video from upload.videoUrl
  // 2. Use platform-specific APIs to upload
  // 3. Return the actual post ID and URL

  // Example pseudo-code for each platform:
  switch (platform) {
    case "tiktok":
      // return await uploadToTikTok(account, upload, platformConfig);
      break;
    case "youtube":
      // return await uploadToYouTube(account, upload, platformConfig);
      break;
    case "instagram":
      // return await uploadToInstagram(account, upload, platformConfig);
      break;
  }

  // Mock successful upload
  return {
    postId: `mock_${platform}_${Date.now()}`,
    postUrl: `https://${platform}.com/mock/post/${Date.now()}`,
  };
}

/**
 * GET endpoint to manually trigger processing (for testing)
 */
export async function GET(request: NextRequest) {
  // Only allow in development
  if (process.env.NODE_ENV !== "development") {
    return NextResponse.json(
      { error: "This endpoint is only available in development" },
      { status: 403 }
    );
  }

  // Forward to POST handler
  return POST(request);
}

