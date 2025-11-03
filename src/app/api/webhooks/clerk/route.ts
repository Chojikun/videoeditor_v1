import { headers } from 'next/headers';
import { Webhook } from 'svix';
import { WebhookEvent } from '@clerk/nextjs/server';
import dbConnect from '@/db/mongoose';
import { Credit } from '@/db/credit-schema';

/**
 * Clerk Webhook Handler
 * 
 * Handles subscription changes from Clerk:
 * - user.created: Initialize credits for new users
 * - subscriptionPlan.updated: Update credits when plan changes
 * 
 * Set this webhook URL in Clerk Dashboard:
 * https://your-domain.com/api/webhooks/clerk
 */

export async function POST(req: Request) {
  // Get the headers
  const headerPayload = headers();
  const svix_id = headerPayload.get("svix-id");
  const svix_timestamp = headerPayload.get("svix-timestamp");
  const svix_signature = headerPayload.get("svix-signature");

  // If there are no headers, error out
  if (!svix_id || !svix_timestamp || !svix_signature) {
    return new Response('Error occured -- no svix headers', {
      status: 400
    });
  }

  // Get the body
  const payload = await req.json();
  const body = JSON.stringify(payload);

  // Create a new Svix instance with your secret.
  const wh = new Webhook(process.env.CLERK_WEBHOOK_SECRET || '');

  let evt: WebhookEvent;

  // Verify the payload with the headers
  try {
    evt = wh.verify(body, {
      "svix-id": svix_id,
      "svix-timestamp": svix_timestamp,
      "svix-signature": svix_signature,
    }) as WebhookEvent;
  } catch (err) {
    console.error('Error verifying webhook:', err);
    return new Response('Error occured', {
      status: 400
    });
  }

  // Handle the webhook
  const eventType = evt.type;
  
  await dbConnect();

  // User created event - Initialize credits
  if (eventType === 'user.created') {
    const { id, email_addresses, public_metadata } = evt.data;
    
    if (email_addresses && email_addresses.length > 0) {
      const primaryEmail = email_addresses[0].email_address;
      const planType = (public_metadata?.plan as string) || 'free_user_plan';
      
      // Validate plan type
      const validPlans = ['free_user_plan', 'basic_plan', 'growth_plan', 'pro_plan'];
      const safePlanType = validPlans.includes(planType) 
        ? planType 
        : 'free_user_plan';

      try {
        await Credit.initializeUserCredits(
          primaryEmail,
          id,
          safePlanType as any
        );
        
        console.log(`✅ Initialized credits for new user: ${primaryEmail} (${safePlanType})`);
      } catch (error) {
        console.error(`❌ Failed to initialize credits for ${primaryEmail}:`, error);
      }
    }
  }

  // User updated event - Handle plan changes
  if (eventType === 'user.updated') {
    const { id, email_addresses, public_metadata } = evt.data;
    
    if (email_addresses && email_addresses.length > 0) {
      const primaryEmail = email_addresses[0].email_address;
      const newPlanType = (public_metadata?.plan as string) || 'free_user_plan';
      
      // Validate plan type
      const validPlans = ['free_user_plan', 'basic_plan', 'growth_plan', 'pro_plan'];
      const safePlanType = validPlans.includes(newPlanType) 
        ? newPlanType 
        : 'free_user_plan';

      try {
        const credits = await Credit.findOne({ userEmail: primaryEmail });
        
        if (credits) {
          // Update existing credits
          await credits.updatePlanCredits(safePlanType as any);
          console.log(`✅ Updated plan credits for ${primaryEmail}: ${safePlanType}`);
        } else {
          // Initialize if not exists
          await Credit.initializeUserCredits(primaryEmail, id, safePlanType as any);
          console.log(`✅ Initialized credits for ${primaryEmail}: ${safePlanType}`);
        }
      } catch (error) {
        console.error(`❌ Failed to update credits for ${primaryEmail}:`, error);
      }
    }
  }

  return new Response('', { status: 200 });
}

