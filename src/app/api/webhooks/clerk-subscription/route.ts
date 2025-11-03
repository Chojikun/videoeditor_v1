import { NextRequest } from "next/server";
import { headers } from "next/headers";
import { Webhook } from "svix";
import dbConnect from "@/db/mongoose";
import { Credit } from "@/db/credit-schema";

/**
 * Clerk Webhook Handler for Subscription Changes
 * 
 * Listens for Clerk user events and updates credits accordingly:
 * - user.updated: When subscription plan changes
 * - user.created: When new user signs up
 * 
 * This ensures credits are automatically synchronized with Clerk subscriptions
 */

type PlanType = 'free_user_plan' | 'basic_plan' | 'growth_plan' | 'pro_plan';

type ClerkWebhookEvent = {
  type: string;
  data: {
    id: string;
    email_addresses: Array<{ email_address: string; id: string }>;
    public_metadata?: {
      plan?: string;
    };
  };
};

export async function POST(request: NextRequest) {
  try {
    // Verify webhook signature
    const WEBHOOK_SECRET = process.env.CLERK_WEBHOOK_SECRET;
    
    if (!WEBHOOK_SECRET) {
      console.error("CLERK_WEBHOOK_SECRET not configured");
      return Response.json(
        { error: "Webhook not configured" },
        { status: 500 }
      );
    }

    // Get headers
    const headerPayload = await headers();
    const svix_id = headerPayload.get("svix-id");
    const svix_timestamp = headerPayload.get("svix-timestamp");
    const svix_signature = headerPayload.get("svix-signature");

    if (!svix_id || !svix_timestamp || !svix_signature) {
      console.error("Missing svix headers");
      return Response.json(
        { error: "Missing webhook headers" },
        { status: 400 }
      );
    }

    // Get raw body
    const payload = await request.json();
    const body = JSON.stringify(payload);

    // Verify webhook signature
    const wh = new Webhook(WEBHOOK_SECRET);
    let event: ClerkWebhookEvent;

    try {
      event = wh.verify(body, {
        "svix-id": svix_id,
        "svix-timestamp": svix_timestamp,
        "svix-signature": svix_signature,
      }) as ClerkWebhookEvent;
    } catch (err) {
      console.error("Webhook verification failed:", err);
      return Response.json(
        { error: "Webhook verification failed" },
        { status: 400 }
      );
    }

    console.log("📩 Received Clerk webhook:", event.type);

    await dbConnect();

    // Handle different event types
    switch (event.type) {
      case "user.created": {
        // New user signed up - initialize credits
        const primaryEmail = event.data.email_addresses.find(
          email => email.id === event.data.id
        )?.email_address;

        if (!primaryEmail) {
          console.error("No primary email found for new user");
          break;
        }

        const planType = event.data.public_metadata?.plan || 'free_user_plan';
        
        // Validate plan type
        if (!['free_user_plan', 'basic_plan', 'growth_plan', 'pro_plan'].includes(planType)) {
          console.error(`Invalid plan type: ${planType}`);
          break;
        }

        // Initialize user credits
        await Credit.initializeUserCredits(
          primaryEmail,
          event.data.id,
          planType as PlanType
        );

        console.log(`✅ Initialized credits for new user: ${primaryEmail} with plan: ${planType}`);
        break;
      }

      case "user.updated": {
        // User updated (possibly subscription change)
        const primaryEmail = event.data.email_addresses[0]?.email_address;

        if (!primaryEmail) {
          console.error("No email found for user update");
          break;
        }

        const newPlanType = event.data.public_metadata?.plan || 'free_user_plan';
        
        // Validate plan type
        if (!['free_user_plan', 'basic_plan', 'growth_plan', 'pro_plan'].includes(newPlanType)) {
          console.error(`Invalid plan type: ${newPlanType}`);
          break;
        }

        // Get user's credit record
        let credits = await Credit.findOne({ userEmail: primaryEmail });

        if (!credits) {
          // Create if doesn't exist
          credits = await Credit.initializeUserCredits(
            primaryEmail,
            event.data.id,
            newPlanType as PlanType
          );
          console.log(`✅ Created credits for updated user: ${primaryEmail} with plan: ${newPlanType}`);
        } else {
          // Update existing credits
          const oldPlanType = credits.planType;
          
          if (oldPlanType !== newPlanType) {
            await credits.updatePlanCredits(newPlanType as PlanType);
            console.log(`✅ Updated credits for user: ${primaryEmail} from ${oldPlanType} to ${newPlanType}`);
          }
        }

        break;
      }

      default:
        console.log(`Unhandled event type: ${event.type}`);
    }

    return Response.json({ success: true });

  } catch (error) {
    console.error("❌ Webhook processing failed:", error);
    return Response.json(
      { 
        error: "Webhook processing failed",
        message: error instanceof Error ? error.message : "Unknown error"
      },
      { status: 500 }
    );
  }
}

