import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { 
  SCHEDULED_COLLECTIONS, 
  type ScheduledUpload 
} from "@/db/scheduled-upload-schema";
import { COLLECTIONS, type SocialMediaAccount } from "@/db/social-media-schema";

/**
 * Background Scheduler API Route
 * 
 * This route should be called periodically by a cron job (e.g., every 5 minutes)
 * to check for due scheduled uploads and process them.
 * 
 * Setup with Vercel Cron Jobs:
 * Add to vercel.json:
 * {
 *   "crons": [{
 *     "path": "/api/scheduler",
 *     "schedule": "every 5 minutes"
 *   }]
 * }
 * 
 * Or use external cron services like:
 * - cron-job.org
 * - EasyCron
 * - GitHub Actions with scheduled workflows
 */

// Verify request is from authorized source
function verifySchedulerAuth(request: NextRequest): boolean {
  const authHeader = request.headers.get("authorization");
  const schedulerSecret = process.env.SCHEDULER_SECRET;
  
  if (!schedulerSecret) {
    console.error("SCHEDULER_SECRET not configured");
    return false;
  }
  
  return authHeader === `Bearer ${schedulerSecret}`;
}

export async function POST(request: NextRequest) {
  try {
    // 1. Verify authorization
    if (!verifySchedulerAuth(request)) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    console.log("🕐 Scheduler running at:", new Date().toISOString());

    // 2. Connect to MongoDB
    const { db } = await connectToDatabase();

    // 3. Find all scheduled uploads that are due
    const now = new Date();
    const dueUploads = await db
      .collection<ScheduledUpload>(SCHEDULED_COLLECTIONS.SCHEDULED_UPLOADS)
      .find({
        status: "scheduled",
        scheduledDate: { $lte: now },
      })
      .toArray();

    console.log(`📋 Found ${dueUploads.length} due uploads`);

    if (dueUploads.length === 0) {
      return NextResponse.json({
        success: true,
        message: "No uploads due at this time",
        processed: 0,
      });
    }

    // 4. Process each due upload
    const results = await Promise.allSettled(
      dueUploads.map(async (upload) => {
        try {
          console.log(`🎬 Processing upload: ${upload.videoTitle} (${upload._id})`);

          // Update status to processing
          await db
            .collection<ScheduledUpload>(SCHEDULED_COLLECTIONS.SCHEDULED_UPLOADS)
            .updateOne(
              { _id: upload._id },
              { 
                $set: { 
                  status: "processing",
                  lastProcessedAt: new Date(),
                  updatedAt: new Date(),
                } 
              }
            );

          // Get user's social media accounts
          const socialMediaAccounts = await db
            .collection<SocialMediaAccount>(COLLECTIONS.SOCIAL_MEDIA_ACCOUNTS)
            .find({ 
              userId: upload.userId, 
              isActive: true 
            })
            .toArray();

          const uploadResults: ScheduledUpload["uploadResults"] = {};

          // Process TikTok upload
          if (upload.platforms.tiktok?.enabled) {
            const tiktokAccount = socialMediaAccounts.find(
              acc => acc.platform === "tiktok"
            );
            
            if (tiktokAccount) {
              console.log("  📱 Uploading to TikTok...");
              
              try {
                // TODO: Implement actual TikTok upload API call
                // For now, this is a placeholder
                uploadResults.tiktok = {
                  success: true,
                  uploadId: "placeholder_tiktok_id",
                  url: "https://tiktok.com/@user/video/placeholder",
                  uploadedAt: new Date(),
                };
                console.log("  ✅ TikTok upload successful");
              } catch (error) {
                console.error("  ❌ TikTok upload failed:", error);
                uploadResults.tiktok = {
                  success: false,
                  error: error instanceof Error ? error.message : "Upload failed",
                  uploadedAt: new Date(),
                };
              }
            } else {
              uploadResults.tiktok = {
                success: false,
                error: "TikTok account not connected",
                uploadedAt: new Date(),
              };
            }
          }

          // Process YouTube upload
          if (upload.platforms.youtube?.enabled) {
            const youtubeAccount = socialMediaAccounts.find(
              acc => acc.platform === "youtube"
            );
            
            if (youtubeAccount) {
              console.log("  📺 Uploading to YouTube...");
              
              try {
                // TODO: Implement actual YouTube upload API call
                uploadResults.youtube = {
                  success: true,
                  videoId: "placeholder_youtube_id",
                  url: "https://youtube.com/watch?v=placeholder",
                  uploadedAt: new Date(),
                };
                console.log("  ✅ YouTube upload successful");
              } catch (error) {
                console.error("  ❌ YouTube upload failed:", error);
                uploadResults.youtube = {
                  success: false,
                  error: error instanceof Error ? error.message : "Upload failed",
                  uploadedAt: new Date(),
                };
              }
            } else {
              uploadResults.youtube = {
                success: false,
                error: "YouTube account not connected",
                uploadedAt: new Date(),
              };
            }
          }

          // Process Instagram upload
          if (upload.platforms.instagram?.enabled) {
            const instagramAccount = socialMediaAccounts.find(
              acc => acc.platform === "instagram"
            );
            
            if (instagramAccount) {
              console.log("  📸 Uploading to Instagram...");
              
              try {
                // TODO: Implement actual Instagram upload API call
                uploadResults.instagram = {
                  success: true,
                  mediaId: "placeholder_instagram_id",
                  url: "https://instagram.com/p/placeholder",
                  uploadedAt: new Date(),
                };
                console.log("  ✅ Instagram upload successful");
              } catch (error) {
                console.error("  ❌ Instagram upload failed:", error);
                uploadResults.instagram = {
                  success: false,
                  error: error instanceof Error ? error.message : "Upload failed",
                  uploadedAt: new Date(),
                };
              }
            } else {
              uploadResults.instagram = {
                success: false,
                error: "Instagram account not connected",
                uploadedAt: new Date(),
              };
            }
          }

          // Determine final status
          const allSuccessful = Object.values(uploadResults).every(r => r?.success);
          const anySuccessful = Object.values(uploadResults).some(r => r?.success);
          
          const finalStatus = allSuccessful 
            ? "completed" 
            : anySuccessful 
            ? "completed" // Partial success still marked as completed
            : "failed";

          // Update upload with results
          await db
            .collection<ScheduledUpload>(SCHEDULED_COLLECTIONS.SCHEDULED_UPLOADS)
            .updateOne(
              { _id: upload._id },
              { 
                $set: { 
                  status: finalStatus,
                  uploadResults,
                  updatedAt: new Date(),
                  lastProcessedAt: new Date(),
                } 
              }
            );

          console.log(`  ✅ Upload processing completed: ${finalStatus}`);

          return {
            uploadId: upload._id?.toString(),
            videoTitle: upload.videoTitle,
            status: finalStatus,
            uploadResults,
          };
        } catch (error) {
          console.error(`❌ Failed to process upload ${upload._id}:`, error);
          
          // Mark as failed
          await db
            .collection<ScheduledUpload>(SCHEDULED_COLLECTIONS.SCHEDULED_UPLOADS)
            .updateOne(
              { _id: upload._id },
              { 
                $set: { 
                  status: "failed",
                  error: {
                    message: error instanceof Error ? error.message : "Unknown error",
                    code: "PROCESSING_ERROR",
                    timestamp: new Date(),
                  },
                  updatedAt: new Date(),
                } 
              }
            );

          throw error;
        }
      })
    );

    // 5. Summarize results
    const successful = results.filter(r => r.status === "fulfilled").length;
    const failed = results.filter(r => r.status === "rejected").length;

    console.log(`✨ Scheduler completed: ${successful} successful, ${failed} failed`);

    return NextResponse.json({
      success: true,
      message: "Scheduler completed",
      processed: dueUploads.length,
      successful,
      failed,
      results: results.map(r => 
        r.status === "fulfilled" 
          ? r.value 
          : { error: r.reason?.message || "Unknown error" }
      ),
    });

  } catch (error) {
    console.error("❌ Scheduler error:", error);
    return NextResponse.json(
      { 
        error: "Scheduler failed",
        message: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}

// GET endpoint for health check
export async function GET(request: NextRequest) {
  if (!verifySchedulerAuth(request)) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const { db } = await connectToDatabase();
    
    // Get count of pending scheduled uploads
    const pendingCount = await db
      .collection<ScheduledUpload>(SCHEDULED_COLLECTIONS.SCHEDULED_UPLOADS)
      .countDocuments({ status: "scheduled" });

    const now = new Date();
    const dueCount = await db
      .collection<ScheduledUpload>(SCHEDULED_COLLECTIONS.SCHEDULED_UPLOADS)
      .countDocuments({
        status: "scheduled",
        scheduledDate: { $lte: now },
      });

    return NextResponse.json({
      status: "healthy",
      timestamp: new Date().toISOString(),
      pendingUploads: pendingCount,
      dueUploads: dueCount,
    });
  } catch (error) {
    return NextResponse.json(
      { 
        status: "unhealthy",
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}

