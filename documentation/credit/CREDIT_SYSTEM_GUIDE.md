# Credit System Implementation Guide

## Overview

This project uses a comprehensive credit system built on MongoDB/Mongoose to manage AI generation credits based on Clerk subscription plans. Credits are used for AI operations like video generation, image generation, and storytelling.

## Credit Allocation by Plan

| Plan | Monthly Credits | Cost |
|------|----------------|------|
| **Free** | 20 credits | $0/month |
| **Basic** | 400 credits | $40/month |
| **Growth** | 800 credits | $90/month |
| **Pro** | 1000 credits | $120/month |

### Credit Usage Costs

- **Text-to-Video**: 10 credits per video (8 seconds)
- **Image-to-Video**: 8 credits per video
- **Image Generation**: 2 credits per image
- **AI Storytelling**: 5 credits per story

## Architecture

### Database Schema

**Location**: `src/db/credit-schema.ts`

```typescript
interface ICredit {
  userEmail: string;
  userId: string;
  credits: number;              // Current available credits
  planCredits: number;          // Monthly plan allocation
  planType: string;             // Subscription plan
  purchasedCredits: number;     // Additional purchased credits
  creditsUsed: number;          // Used in current period
  totalCreditsUsed: number;     // Lifetime usage
  lastResetDate: Date;
  nextResetDate: Date;
  totalPurchaseAmount: number;
  // ... timestamps
}
```

### Key Features

✅ **Automatic Initialization**: Credits initialized on first user sign-in
✅ **Monthly Reset**: Plan credits reset automatically every 30 days
✅ **Never-Expiring Purchased Credits**: Purchased credits carry over
✅ **Plan Upgrades**: Immediate credit allocation on upgrade
✅ **Usage Tracking**: Detailed statistics and history
✅ **Transaction Safety**: MongoDB sessions for atomic operations

## Implementation Files

### Core Files

1. **Schema**: `src/db/credit-schema.ts`
   - Mongoose model definition
   - Credit allocation logic
   - Instance methods for credit operations
   - Static methods for batch operations

2. **Server Actions**: `src/lib/actions/credits.ts`
   - `initializeUserCredits()` - Setup for new users
   - `getUserCredits()` - Fetch current balance
   - `deductCredits()` - Use credits for operations
   - `purchaseAdditionalCredits()` - Add purchased credits
   - `updateUserPlanCredits()` - Handle plan changes
   - `checkCreditSufficiency()` - Validate before operations
   - `getCreditUsageStats()` - Detailed analytics

3. **Scheduler**: `src/lib/utils/credit-reset-scheduler.ts`
   - Monthly reset logic
   - Cron job utilities

4. **Webhooks**: `src/app/api/webhooks/clerk/route.ts`
   - Handles Clerk subscription events
   - Auto-updates credits on plan changes

5. **Cron API**: `src/app/api/cron/reset-credits/route.ts`
   - API endpoint for scheduled resets
   - Protected with `CRON_SECRET`

### UI Components

6. **Credit Display**: `src/components/credits/credit-display.tsx`
   - Shows current balance
   - Usage progress bar
   - Plan information
   - Next reset date

7. **Purchase Dialog**: `src/components/credits/purchase-credits-dialog.tsx`
   - Credit package selection
   - Purchase flow UI
   - Integration point for payment processor

## Usage Guide

### 1. Initialize Credits on User Sign-In

```typescript
// In your sign-in flow or user dashboard
import { initializeUserCredits } from "@/lib/actions/credits"

export default async function DashboardPage() {
  // Initialize credits if not exists
  await initializeUserCredits();
  
  // ... rest of page
}
```

### 2. Check Credits Before Operation

```typescript
import { checkCreditSufficiency } from "@/lib/actions/credits"

export async function generateVideo(prompt: string) {
  const COST = 10; // Video generation costs 10 credits
  
  // Check if user has enough credits
  const check = await checkCreditSufficiency(COST);
  
  if (!check.data.hasEnough) {
    return {
      success: false,
      error: `Insufficient credits. Need ${check.data.shortfall} more.`,
    };
  }
  
  // Proceed with video generation...
}
```

### 3. Deduct Credits After Operation

```typescript
import { deductCredits } from "@/lib/actions/credits"

export async function generateVideo(prompt: string) {
  // ... generate video ...
  
  // Deduct credits after successful generation
  const deduction = await deductCredits({
    amount: 10,
    operation: "text-to-video-generation",
  });
  
  if (!deduction.success) {
    // Handle insufficient credits
    return { success: false, error: deduction.error };
  }
  
  return { success: true, videoUrl };
}
```

### 4. Display Credit Balance

```tsx
// In your dashboard or header
import { CreditDisplay } from "@/components/credits/credit-display"

export function Dashboard() {
  return (
    <div>
      <CreditDisplay />
      {/* Rest of dashboard */}
    </div>
  );
}
```

### 5. Purchase Additional Credits

```tsx
// In your credits management page
import { PurchaseCreditsDialog } from "@/components/credits/purchase-credits-dialog"

export function CreditsPage() {
  const [showPurchase, setShowPurchase] = useState(false);
  
  return (
    <div>
      <Button onClick={() => setShowPurchase(true)}>
        Buy More Credits
      </Button>
      
      <PurchaseCreditsDialog 
        open={showPurchase}
        onOpenChange={setShowPurchase}
      />
    </div>
  );
}
```

## Clerk Integration

### Setup Webhook

1. Go to Clerk Dashboard → Webhooks
2. Add endpoint: `https://your-domain.com/api/webhooks/clerk`
3. Select events:
   - `user.created`
   - `user.updated`
4. Add webhook secret to `.env.local`:

```env
CLERK_WEBHOOK_SECRET=whsec_xxxxxxxxxxxxx
```

### Update User Metadata

When user subscribes or changes plan:

```typescript
await clerkClient.users.updateUserMetadata(userId, {
  publicMetadata: {
    plan: "basic_plan", // or growth_plan, pro_plan
  },
});
```

The webhook will automatically update credits based on the new plan.

## Monthly Credit Reset

### Setup Cron Job

Add to `vercel.json`:

```json
{
  "crons": [
    {
      "path": "/api/cron/reset-credits",
      "schedule": "0 2 * * *"
    }
  ]
}
```

Or use external cron service:
- URL: `https://your-domain.com/api/cron/reset-credits`
- Method: `POST`
- Header: `Authorization: Bearer YOUR_CRON_SECRET`
- Schedule: `0 2 * * *` (Daily at 2 AM UTC)

### Environment Variable

```env
CRON_SECRET=your_secure_random_string
```

## Payment Integration

### Stripe Integration (Recommended)

```typescript
// src/lib/actions/credits.ts (extend)
import Stripe from "stripe";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

export async function createCreditPurchaseSession(credits: number, price: number) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const session = await stripe.checkout.sessions.create({
    payment_method_types: ['card'],
    line_items: [
      {
        price_data: {
          currency: 'usd',
          product_data: {
            name: `${credits} AI Credits`,
            description: 'Never expires',
          },
          unit_amount: price * 100, // Stripe uses cents
        },
        quantity: 1,
      },
    ],
    mode: 'payment',
    success_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard/credits?success=true`,
    cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard/credits?canceled=true`,
    metadata: {
      userId,
      credits: credits.toString(),
    },
  });

  return { sessionId: session.id, url: session.url };
}
```

### Stripe Webhook Handler

```typescript
// src/app/api/webhooks/stripe/route.ts
import { purchaseAdditionalCredits } from "@/lib/actions/credits";

export async function POST(req: Request) {
  const body = await req.text();
  const signature = req.headers.get("stripe-signature")!;

  const event = stripe.webhooks.constructEvent(
    body,
    signature,
    process.env.STRIPE_WEBHOOK_SECRET!
  );

  if (event.type === "checkout.session.completed") {
    const session = event.data.object;
    
    await purchaseAdditionalCredits({
      credits: parseInt(session.metadata.credits),
      amount: session.amount_total / 100,
      paymentIntentId: session.payment_intent as string,
    });
  }

  return new Response(null, { status: 200 });
}
```

## Environment Variables

Required environment variables:

```env
# MongoDB
MONGODB_URI=mongodb+srv://...

# Clerk
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...
CLERK_WEBHOOK_SECRET=whsec_...

# Cron
CRON_SECRET=your_secure_random_string

# Stripe (optional, for credit purchases)
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
```

## Database Indexes

The credit schema automatically creates these indexes:

```javascript
{ userEmail: 1, createdAt: -1 }  // User lookup
{ userId: 1 }                     // Sparse index
{ nextResetDate: 1 }              // For reset jobs
```

## Testing

### Manual Credit Operations

```bash
# Initialize credits for test user
curl -X POST https://your-domain.com/api/test/init-credits \
  -H "Authorization: Bearer test_token"

# Trigger manual reset
curl -X POST https://your-domain.com/api/cron/reset-credits \
  -H "Authorization: Bearer $CRON_SECRET"
```

### Test Credit Deduction

```typescript
// In your test file
import { deductCredits, getUserCredits } from "@/lib/actions/credits";

// Get initial balance
const initial = await getUserCredits();
console.log("Initial:", initial.data.credits);

// Deduct credits
await deductCredits({ amount: 10, operation: "test" });

// Check new balance
const updated = await getUserCredits();
console.log("After deduction:", updated.data.credits);
```

## Monitoring

### Credit Usage Analytics

```typescript
import { getCreditUsageStats } from "@/lib/actions/credits";

const stats = await getCreditUsageStats();
console.log({
  available: stats.data.current,
  used: stats.data.used,
  percentage: stats.data.usagePercentage,
  totalSpent: stats.data.totalPurchaseAmount,
});
```

### Database Queries

```javascript
// Check users low on credits
db.credits.find({ credits: { $lt: 10 } })

// Total credits purchased
db.credits.aggregate([
  { $group: { _id: null, total: { $sum: "$purchasedCredits" } } }
])

// Credit usage by plan
db.credits.aggregate([
  { $group: { _id: "$planType", avgUsed: { $avg: "$creditsUsed" } } }
])
```

## Troubleshooting

### Credits Not Initializing

Check:
1. MongoDB connection is working
2. Clerk webhook is configured correctly
3. User has `primaryEmailAddress` in Clerk
4. Plan type is valid in Clerk metadata

### Reset Not Working

Check:
1. Cron job is running (check logs)
2. `CRON_SECRET` is set correctly
3. `nextResetDate` field in database
4. Server timezone configuration

### Purchase Not Reflecting

Check:
1. Stripe webhook is configured
2. Webhook secret is correct
3. Payment was successful in Stripe dashboard
4. Check application logs for errors

## Best Practices

1. **Always check credits before operations**
   ```typescript
   const check = await checkCreditSufficiency(cost);
   if (!check.data.hasEnough) return error;
   ```

2. **Deduct credits after successful operations**
   ```typescript
   // Generate content first
   const result = await generateVideo(...);
   // Only deduct if successful
   if (result.success) await deductCredits(...);
   ```

3. **Show credit balance prominently**
   ```tsx
   <CreditDisplay /> // In header or sidebar
   ```

4. **Warn users before operations**
   ```tsx
   {credits < 10 && <LowCreditWarning />}
   ```

5. **Provide upgrade paths**
   ```tsx
   <UpgradePrompt currentPlan={plan} />
   ```

## Security Considerations

✅ **Server-side validation**: All credit operations use server actions
✅ **User authentication**: Required for all credit operations
✅ **Atomic transactions**: MongoDB sessions for safety
✅ **Webhook verification**: Svix signature validation
✅ **Cron protection**: Secret-based authorization
✅ **Negative credit prevention**: Database constraints

## Summary

The credit system provides:
- ✅ Automatic initialization on user sign-in
- ✅ Monthly automatic resets based on subscription
- ✅ Purchase additional credits that never expire
- ✅ Real-time balance tracking and usage analytics
- ✅ Seamless integration with Clerk subscriptions
- ✅ Transaction safety with MongoDB sessions
- ✅ Comprehensive UI components for display and purchase

All rules updated to use MongoDB/Mongoose instead of Drizzle ORM/PostgreSQL.

