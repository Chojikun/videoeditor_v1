import { NextRequest } from "next/server";
import dbConnect from "@/db/mongoose";
import { Credit } from "@/db/credit-schema";

/**
 * Monthly Credit Reset Cron Job
 * 
 * This endpoint should be called once daily by a cron job (Vercel Cron, GitHub Actions, etc.)
 * It checks for users whose next reset date has passed and refreshes their monthly credits
 * 
 * Security: Verify cron secret to prevent unauthorized access
 */

export async function GET(request: NextRequest) {
  try {
    // Verify cron secret for security
    const authHeader = request.headers.get('authorization');
    const cronSecret = process.env.CRON_SECRET;
    
    if (!cronSecret) {
      console.error("CRON_SECRET not configured");
      return Response.json(
        { error: "Cron job not configured" },
        { status: 500 }
      );
    }
    
    if (authHeader !== `Bearer ${cronSecret}`) {
      console.error("Unauthorized cron job attempt");
      return Response.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    console.log("🔄 Starting monthly credit reset cron job...");

    await dbConnect();

    // Process all users that need credit resets
    const resetCount = await Credit.processMonthlyResets();

    console.log(`✅ Monthly credit reset completed. Users reset: ${resetCount}`);

    return Response.json({
      success: true,
      message: `Successfully reset credits for ${resetCount} users`,
      timestamp: new Date().toISOString(),
      resetCount,
    });

  } catch (error) {
    console.error("❌ Credit reset cron job failed:", error);
    
    return Response.json(
      { 
        error: "Credit reset failed",
        message: error instanceof Error ? error.message : "Unknown error"
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  // Same logic for POST requests (some cron services prefer POST)
  return GET(request);
}
