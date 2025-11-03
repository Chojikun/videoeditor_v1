/**
 * Credit Reset Scheduler
 * 
 * Utility for scheduled monthly credit resets
 * This should be run as a cron job or scheduled task
 */

import dbConnect from "@/db/mongoose"
import { Credit } from "@/db/credit-schema"

/**
 * Process monthly credit resets for all users
 * Run this daily to check for users whose reset date has passed
 * 
 * @returns Number of users reset
 */
export async function processMonthlyResets(): Promise<{
  success: boolean;
  resetCount: number;
  error?: string;
}> {
  try {
    await dbConnect();
    
    const resetCount = await Credit.processMonthlyResets();
    
    console.log(`✅ Monthly credit reset completed: ${resetCount} users reset`);
    
    return {
      success: true,
      resetCount,
    };
  } catch (error) {
    console.error("❌ Monthly credit reset failed:", error);
    
    return {
      success: false,
      resetCount: 0,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

/**
 * Get users due for credit reset
 * Useful for monitoring and debugging
 */
export async function getUsersDueForReset(): Promise<{
  success: boolean;
  count: number;
  users?: Array<{
    email: string;
    credits: number;
    planType: string;
    nextResetDate: Date;
  }>;
  error?: string;
}> {
  try {
    await dbConnect();
    
    const now = new Date();
    
    const users = await Credit.find({
      nextResetDate: { $lte: now }
    })
    .select('userEmail credits planType nextResetDate')
    .lean();
    
    return {
      success: true,
      count: users.length,
      users: users.map(u => ({
        email: u.userEmail,
        credits: u.credits,
        planType: u.planType,
        nextResetDate: u.nextResetDate,
      })),
    };
  } catch (error) {
    console.error("Failed to get users due for reset:", error);
    
    return {
      success: false,
      count: 0,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

/**
 * Schedule info for cron job setup
 * 
 * Recommended cron expression: 0 2 * * *
 * (Runs daily at 2 AM server time)
 * 
 * For Vercel: Use Vercel Cron Jobs
 * For other platforms: Use native cron or job scheduler
 */
export const CRON_SCHEDULE = {
  expression: '0 2 * * *', // Daily at 2 AM
  description: 'Run daily credit reset check',
  timezone: 'UTC',
};

