# Credit System - Setup Instructions

## 📋 Environment Variables Setup

Add these to your `.env.local` file:

```env
# MongoDB (REQUIRED)
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/database?retryWrites=true&w=majority

# Clerk Authentication (REQUIRED)
CLERK_SECRET_KEY=sk_test_xxxxx
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_xxxxx
CLERK_WEBHOOK_SECRET=whsec_xxxxx

# OpenAI API (REQUIRED for AI generation)
OPENAI_API_KEY=sk-xxxxx

# Cron Job Security (REQUIRED for monthly reset)
CRON_SECRET=your-secure-random-string-here

# Application URL (REQUIRED for webhooks)
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Stripe (OPTIONAL - for credit purchases)
STRIPE_SECRET_KEY=sk_test_xxxxx
STRIPE_PUBLISHABLE_KEY=pk_test_xxxxx
STRIPE_WEBHOOK_SECRET=whsec_xxxxx

# fal.ai API (OPTIONAL - if using fal.ai features)
FAL_KEY=xxxxx

# GCP Storage (OPTIONAL - if using GCP for uploads)
GCP_PROJECT_ID=your-project-id
GCP_BUCKET_NAME=your-bucket-name
GCP_CLIENT_EMAIL=your-service-account@project.iam.gserviceaccount.com
GCP_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
```

## 🔧 Clerk Configuration

### 1. Configure Clerk Webhook

1. Go to [Clerk Dashboard](https://dashboard.clerk.com)
2. Navigate to **Webhooks** in the sidebar
3. Click **Add Endpoint**
4. Set endpoint URL: `https://your-domain.com/api/webhooks/clerk-subscription`
5. Subscribe to these events:
   - `user.created`
   - `user.updated`
6. Copy the **Signing Secret** and add it to `.env.local` as `CLERK_WEBHOOK_SECRET`

### 2. Set User Plan Metadata

For each user, set their plan in Clerk's public metadata:

**In Clerk Dashboard:**
1. Go to Users
2. Select a user
3. Click "Metadata" tab
4. Add to **Public Metadata**:
```json
{
  "plan": "free_user_plan"
}
```

**Available Plans:**
- `free_user_plan` - 20 credits/month
- `basic_plan` - 400 credits/month
- `growth_plan` - 800 credits/month
- `pro_plan` - 1000 credits/month

### 3. Update Metadata via API (Optional)

```tsx
// When user subscribes to a plan
await clerkClient.users.updateUser(userId, {
  publicMetadata: {
    plan: 'basic_plan'
  }
})
```

## ⏰ Cron Job Setup (Vercel)

### 1. Add Cron Configuration

Create or update `vercel.json` in project root:

```json
{
  "crons": [
    {
      "path": "/api/cron/reset-credits",
      "schedule": "0 0 * * *"
    }
  ]
}
```

This runs daily at midnight UTC.

### 2. Generate CRON_SECRET

```bash
# Generate a secure random string
openssl rand -base64 32
```

Add the output to `.env.local` as `CRON_SECRET`.

### 3. Deploy to Vercel

```bash
vercel --prod
```

The cron job will automatically start running on Vercel.

### 4. Test Cron Job

```bash
# Test locally (requires CRON_SECRET)
curl -X GET http://localhost:3000/api/cron/reset-credits \
  -H "Authorization: Bearer YOUR_CRON_SECRET"
```

## 💳 Stripe Setup (Optional - for Credit Purchases)

### 1. Create Products in Stripe Dashboard

Create these products/prices:

| Product | Credits | Price |
|---------|---------|-------|
| Credit Pack 100 | 100 credits | $9.99 |
| Credit Pack 500 | 500 credits | $39.99 |
| Credit Pack 1000 | 1000 credits | $69.99 |
| Credit Pack 2000 | 2000 credits | $119.99 |

### 2. Update Price IDs

In `src/lib/constants/credit-costs.ts`, update the `priceId` fields:

```typescript
export const CREDIT_PURCHASE_PACKAGES = [
  {
    id: 'credits_100',
    credits: 100,
    price: 9.99,
    priceId: 'price_xxxxx', // ← Your Stripe Price ID
    popular: false,
  },
  // ... other packages
]
```

### 3. Create Checkout Endpoint

```tsx
// src/app/api/checkout/create-session/route.ts
import { NextRequest } from "next/server"
import Stripe from "stripe"
import { auth } from "@clerk/nextjs/server"

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)

export async function POST(request: NextRequest) {
  const { userId } = await auth()
  if (!userId) {
    return Response.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { priceId, credits } = await request.json()

  const session = await stripe.checkout.sessions.create({
    payment_method_types: ['card'],
    line_items: [
      {
        price: priceId,
        quantity: 1,
      },
    ],
    mode: 'payment',
    success_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard?purchase=success`,
    cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard?purchase=cancelled`,
    metadata: {
      userId,
      credits,
    },
  })

  return Response.json({ url: session.url })
}
```

### 4. Handle Stripe Webhook

```tsx
// src/app/api/webhooks/stripe/route.ts
import { NextRequest } from "next/server"
import Stripe from "stripe"
import { purchaseAdditionalCredits } from "@/lib/actions/credits"

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)

export async function POST(request: NextRequest) {
  const body = await request.text()
  const signature = request.headers.get('stripe-signature')!

  let event: Stripe.Event

  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    )
  } catch (err) {
    return Response.json({ error: 'Webhook signature verification failed' }, { status: 400 })
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object as Stripe.Checkout.Session
    
    // Add credits to user
    await purchaseAdditionalCredits({
      credits: parseInt(session.metadata?.credits || '0'),
      amount: (session.amount_total || 0) / 100, // Convert cents to dollars
      paymentIntentId: session.payment_intent as string,
    })
  }

  return Response.json({ received: true })
}
```

### 5. Update Purchase Dialog

```tsx
// In src/components/credits/purchase-credits-dialog.tsx
async function handlePurchase(packageId: string, priceId: string) {
  setLoading(true)
  
  try {
    const response = await fetch('/api/checkout/create-session', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        priceId,
        credits: pkg.credits 
      }),
    })
    
    const { url } = await response.json()
    window.location.href = url // Redirect to Stripe Checkout
    
  } catch (error) {
    console.error("Purchase failed:", error)
  } finally {
    setLoading(false)
  }
}
```

## 🗄️ MongoDB Collections

The system uses two collections:

### `credits`
```javascript
{
  _id: ObjectId("..."),
  userEmail: "user@example.com",
  userId: "user_xxxxx",
  credits: 100,
  planCredits: 400,
  purchasedCredits: 50,
  planType: "basic_plan",
  creditsUsed: 300,
  totalCreditsUsed: 5000,
  lastResetDate: ISODate("2025-01-01T00:00:00Z"),
  nextResetDate: ISODate("2025-02-01T00:00:00Z"),
  totalPurchaseAmount: 49.95,
  createdAt: ISODate("2024-12-01T00:00:00Z"),
  updatedAt: ISODate("2025-01-15T12:30:00Z")
}
```

### `spending_operations`
```javascript
{
  _id: ObjectId("..."),
  userId: "user_xxxxx",
  userEmail: "user@example.com",
  operationType: "text-to-video",
  operationPath: "/generate",
  creditsSpent: 10,
  creditsBeforeOperation: 110,
  creditsAfterOperation: 100,
  status: "success",
  resourceId: "video_123",
  resourceUrl: "https://storage.googleapis.com/...",
  resourceType: "video",
  planType: "basic_plan",
  startedAt: ISODate("2025-01-15T12:30:00Z"),
  completedAt: ISODate("2025-01-15T12:30:45Z"),
  duration: 45000,
  createdAt: ISODate("2025-01-15T12:30:45Z"),
  updatedAt: ISODate("2025-01-15T12:30:45Z")
}
```

## 🧪 Testing

### 1. Test Credit Initialization

```tsx
// Create test user in Clerk with free plan
// Check MongoDB:
db.credits.findOne({ userEmail: "test@example.com" })
// Should have 20 credits
```

### 2. Test Credit Deduction

```tsx
// Use storytelling page to generate a story
// Check MongoDB before and after:
db.credits.findOne({ userEmail: "test@example.com" })
// Credits should decrease by 2

db.spending_operations.find({ userEmail: "test@example.com" }).sort({ createdAt: -1 }).limit(1)
// Should show successful operation
```

### 3. Test Insufficient Credits

```tsx
// Manually set user credits to 1 in MongoDB:
db.credits.updateOne(
  { userEmail: "test@example.com" },
  { $set: { credits: 1 } }
)

// Try to generate (costs 2 credits)
// Should show insufficient credits alert
```

### 4. Test Monthly Reset

```tsx
// Manually trigger reset:
// Call /api/cron/reset-credits with CRON_SECRET

// Or use server action:
import { resetMonthlyCredits } from "@/lib/actions/credits"
await resetMonthlyCredits()

// Check credits restored to plan amount
```

### 5. Test Plan Upgrade

```tsx
// Update user plan in Clerk to "basic_plan"
// Check MongoDB:
db.credits.findOne({ userEmail: "test@example.com" })
// Credits should be 400 (or current + difference)
```

## 📊 Monitoring

### Check Credit System Health

```javascript
// Total users with credits
db.credits.countDocuments()

// Users by plan type
db.credits.aggregate([
  { $group: { 
    _id: "$planType", 
    count: { $sum: 1 },
    totalCredits: { $sum: "$credits" }
  }}
])

// Recent operations
db.spending_operations.find()
  .sort({ createdAt: -1 })
  .limit(10)

// Failed operations
db.spending_operations.find({ status: "failed" })
  .sort({ createdAt: -1 })

// Total credits spent today
db.spending_operations.aggregate([
  {
    $match: {
      createdAt: { $gte: new Date(new Date().setHours(0,0,0,0)) },
      status: "success"
    }
  },
  {
    $group: {
      _id: "$operationType",
      totalCredits: { $sum: "$creditsSpent" },
      count: { $sum: 1 }
    }
  }
])
```

## 🚨 Troubleshooting

### Credits not initializing
```bash
# Check Clerk webhook logs
# Verify CLERK_WEBHOOK_SECRET matches
# Test webhook manually
```

### Cron job not running
```bash
# Check Vercel dashboard → Cron Jobs
# Verify CRON_SECRET is set
# Check function logs for errors
```

### Credits deducting incorrectly
```bash
# Check spending_operations for operation status
# Verify completeCreditOperation is called on success
# Check for duplicate operations
```

### Webhook failing
```bash
# Check webhook signature verification
# Verify endpoint URL is correct
# Check function logs for errors
```

## ✅ Deployment Checklist

Before deploying to production:

- [ ] All environment variables set
- [ ] MongoDB connection working
- [ ] Clerk webhook configured and tested
- [ ] Cron job configured in vercel.json
- [ ] CRON_SECRET generated and set
- [ ] Stripe products created (if using purchases)
- [ ] Stripe webhook configured (if using purchases)
- [ ] Test user can sign up and get credits
- [ ] Test generation deducts credits correctly
- [ ] Test insufficient credits handling
- [ ] Test monthly reset (manual test)
- [ ] Monitor logs for errors

## 📚 Next Steps

1. **Integrate remaining pages**: Use `CREDIT_INTEGRATION_QUICK_START.md`
2. **Set up production monitoring**: Sentry, Datadog, or Vercel Analytics
3. **Create admin dashboard**: View all users, credits, operations
4. **Add analytics**: Track credit usage patterns
5. **Implement refunds**: If needed for customer support

## 🆘 Support

- Full documentation: `CREDIT_SYSTEM_IMPLEMENTATION_GUIDE.md`
- Quick integration: `CREDIT_INTEGRATION_QUICK_START.md`
- Complete summary: `CREDIT_SYSTEM_COMPLETE.md`
- Example integration: `src/components/simple-story-form.tsx`

