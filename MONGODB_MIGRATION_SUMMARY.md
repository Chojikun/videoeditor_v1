# MongoDB Migration & Credit System Summary

## Changes Completed

### 1. Project Rules Updated (.cursorrules)

✅ **Replaced Drizzle ORM with MongoDB/Mongoose** throughout the entire `.cursorrules` file

**Updated Sections:**
- Database Interactions (lines 411-807)
- Authentication & Security examples
- Data Flow & Validation examples
- Server Components patterns
- Server Actions patterns
- API Routes patterns

**Key Changes:**
- `db.select().from(table)` → `Model.find()`
- `db.insert().values()` → `Model.create()` or `Model.insertMany()`
- `db.update().set()` → `Model.findByIdAndUpdate()`
- `db.delete()` → `Model.findByIdAndDelete()`
- SQL joins → MongoDB aggregation pipelines
- PostgreSQL IDs (`number`) → MongoDB IDs (`string/_id`)

### 2. Credit System Implementation

Created a complete credit management system for MongoDB:

#### Core Files Created:

1. **`src/db/credit-schema.ts`** (255 lines)
   - Complete Mongoose schema for credits
   - Instance methods: `deductCredits()`, `addPurchasedCredits()`, `resetMonthlyCredits()`, `updatePlanCredits()`
   - Static methods: `initializeUserCredits()`, `processMonthlyResets()`
   - Automatic timestamps and indexes
   - Validation and constraints

2. **`src/lib/actions/credits.ts`** (426 lines)
   - `initializeUserCredits()` - Initialize credits for new users
   - `getUserCredits()` - Get current balance
   - `deductCredits()` - Use credits for operations
   - `purchaseAdditionalCredits()` - Add purchased credits
   - `updateUserPlanCredits()` - Handle subscription changes
   - `checkCreditSufficiency()` - Validate before operations
   - `getCreditUsageStats()` - Detailed analytics
   - `resetMonthlyCredits()` - Manual reset (admin/testing)

3. **`src/lib/utils/credit-reset-scheduler.ts`** (69 lines)
   - `processMonthlyResets()` - Batch reset processing
   - `getUsersDueForReset()` - Monitoring utility
   - Cron schedule configuration

4. **`src/app/api/webhooks/clerk/route.ts`** (96 lines)
   - Handles `user.created` events
   - Handles `user.updated` events
   - Automatic credit initialization
   - Plan change detection and credit updates

5. **`src/app/api/cron/reset-credits/route.ts`** (60 lines)
   - Secure cron endpoint
   - Daily reset processing
   - Authorization with `CRON_SECRET`

6. **`src/components/credits/credit-display.tsx`** (157 lines)
   - Real-time credit balance display
   - Usage progress bar
   - Plan badge
   - Next reset date
   - Low credit warning
   - Purchase CTA

7. **`src/components/credits/purchase-credits-dialog.tsx`** (198 lines)
   - Credit package selection
   - Pricing display
   - Bonus credit highlighting
   - Payment integration point
   - Package comparison

8. **`CREDIT_SYSTEM_GUIDE.md`** (Comprehensive documentation)
   - Architecture overview
   - Usage examples
   - Integration guides
   - Clerk setup
   - Cron setup
   - Stripe integration guide
   - Troubleshooting

### 3. Updated Exports

**`src/db/schema.ts`**:
```typescript
// Added export for Credit model
export { Credit, type ICredit, creditsTable } from "./credit-schema";
```

## Credit System Features

### Plan-Based Allocation

| Plan | Credits | Price | Reset |
|------|---------|-------|-------|
| Free | 20 | $0/mo | Monthly |
| Basic | 400 | $40/mo | Monthly |
| Growth | 800 | $90/mo | Monthly |
| Pro | 1000 | $120/mo | Monthly |

### Key Features

✅ **Automatic Initialization**: Credits set up on first user sign-in
✅ **Monthly Auto-Reset**: Plan credits reset every 30 days
✅ **Purchased Credits**: Never expire, carry over indefinitely
✅ **Plan Upgrades**: Immediate credit allocation on upgrade
✅ **Usage Tracking**: Detailed statistics per user
✅ **Transaction Safety**: MongoDB sessions for atomic operations
✅ **Clerk Integration**: Webhook-based subscription sync
✅ **Cron Jobs**: Automated monthly resets
✅ **UI Components**: Ready-to-use React components
✅ **Payment Ready**: Integration points for Stripe

## Database Schema

```typescript
interface ICredit {
  userEmail: string;            // Clerk user email (indexed)
  userId?: string;              // Clerk user ID (sparse index)
  credits: number;              // Current available balance
  planCredits: number;          // Monthly plan allocation
  planType: 'free_user_plan' | 'basic_plan' | 'growth_plan' | 'pro_plan';
  purchasedCredits: number;     // One-time purchases (never reset)
  creditsUsed: number;          // Used in current period
  totalCreditsUsed: number;     // Lifetime usage
  lastResetDate: Date;          // Last monthly reset
  nextResetDate: Date;          // Next scheduled reset
  totalPurchaseAmount: number;  // Total $ spent
  lastPurchaseDate?: Date;      // Most recent purchase
  lastPurchaseAmount?: number;  // Last purchase amount
  createdAt: Date;              // Auto-managed
  updatedAt: Date;              // Auto-managed
}
```

### Indexes

```javascript
{ userEmail: 1, createdAt: -1 }  // Primary lookup
{ userId: 1 }                     // Sparse for Clerk ID
{ nextResetDate: 1 }              // For cron jobs
```

## Usage Examples

### 1. Initialize on Sign-In

```typescript
// In dashboard page
await initializeUserCredits();
```

### 2. Check Before Operation

```typescript
const check = await checkCreditSufficiency(10);
if (!check.data.hasEnough) {
  return { error: "Insufficient credits" };
}
```

### 3. Deduct After Success

```typescript
const result = await generateVideo(prompt);
if (result.success) {
  await deductCredits({ amount: 10, operation: "video-generation" });
}
```

### 4. Display Balance

```tsx
<CreditDisplay />
```

### 5. Purchase More

```tsx
<PurchaseCreditsDialog open={show} onOpenChange={setShow} />
```

## Environment Variables Required

```env
# MongoDB
MONGODB_URI=mongodb+srv://...

# Clerk
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...
CLERK_WEBHOOK_SECRET=whsec_...

# Cron Security
CRON_SECRET=your_secure_random_string

# Optional: Stripe for purchases
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
```

## Setup Steps

### 1. MongoDB Connection

Create `src/db/mongoose.ts` (already exists in your project based on schema.ts).

### 2. Configure Clerk Webhook

1. Clerk Dashboard → Webhooks
2. Add: `https://your-domain.com/api/webhooks/clerk`
3. Events: `user.created`, `user.updated`
4. Add `CLERK_WEBHOOK_SECRET` to `.env.local`

### 3. Configure Cron Job

**Option A: Vercel Cron** (Recommended)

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

**Option B: External Cron**

Schedule daily POST to:
`https://your-domain.com/api/cron/reset-credits`

Header:
`Authorization: Bearer YOUR_CRON_SECRET`

### 4. Add to Dashboard

```tsx
import { CreditDisplay } from "@/components/credits/credit-display";

export default function Dashboard() {
  return (
    <div>
      <CreditDisplay />
      {/* Rest of dashboard */}
    </div>
  );
}
```

## Testing

```typescript
// Test credit initialization
const init = await initializeUserCredits();
console.log("Initialized:", init);

// Test credit check
const check = await checkCreditSufficiency(10);
console.log("Has enough:", check.data.hasEnough);

// Test deduction
const deduct = await deductCredits({ amount: 5, operation: "test" });
console.log("Remaining:", deduct.data.remainingCredits);

// Test stats
const stats = await getCreditUsageStats();
console.log("Usage:", stats.data.usagePercentage + "%");
```

## API Endpoints

| Endpoint | Method | Purpose | Auth |
|----------|--------|---------|------|
| `/api/webhooks/clerk` | POST | Clerk subscription events | Webhook signature |
| `/api/cron/reset-credits` | GET/POST | Monthly credit reset | CRON_SECRET |

## MongoDB Queries

```javascript
// Find user credits
db.credits.findOne({ userEmail: "user@example.com" })

// Users low on credits
db.credits.find({ credits: { $lt: 10 } })

// Total purchased credits
db.credits.aggregate([
  { $group: { _id: null, total: { $sum: "$purchasedCredits" } } }
])

// Average usage by plan
db.credits.aggregate([
  { $group: { 
    _id: "$planType", 
    avgUsed: { $avg: "$creditsUsed" },
    count: { $sum: 1 }
  }}
])
```

## Migration Checklist

- [x] Update `.cursorrules` with MongoDB/Mongoose patterns
- [x] Create credit schema (`src/db/credit-schema.ts`)
- [x] Create server actions (`src/lib/actions/credits.ts`)
- [x] Create reset scheduler (`src/lib/utils/credit-reset-scheduler.ts`)
- [x] Create Clerk webhook handler (`src/app/api/webhooks/clerk/route.ts`)
- [x] Create cron API route (`src/app/api/cron/reset-credits/route.ts`)
- [x] Create UI components (`src/components/credits/`)
- [x] Update schema exports (`src/db/schema.ts`)
- [x] Create documentation (`CREDIT_SYSTEM_GUIDE.md`)
- [ ] Configure environment variables
- [ ] Setup Clerk webhook
- [ ] Setup cron job (Vercel or external)
- [ ] Test credit initialization
- [ ] Test credit deduction
- [ ] Test monthly reset
- [ ] Integrate payment processor (optional)

## Next Steps

1. **Environment Setup**: Add all required environment variables
2. **Clerk Configuration**: Setup webhook and verify events
3. **Cron Setup**: Configure Vercel Cron or external scheduler
4. **Payment Integration**: Add Stripe for credit purchases (optional)
5. **Testing**: Test full credit lifecycle
6. **Monitoring**: Setup logging and alerts for credit operations
7. **Documentation**: Share with team

## Support

For issues or questions:
1. Check `CREDIT_SYSTEM_GUIDE.md` for detailed documentation
2. Review `.cursorrules` for MongoDB patterns
3. Check application logs for errors
4. Verify environment variables are set correctly
5. Test MongoDB connection

## Summary

✅ **Complete MongoDB/Mongoose Integration**
✅ **Comprehensive Credit System**
✅ **Automatic Initialization & Resets**
✅ **Clerk Subscription Sync**
✅ **Purchase System Ready**
✅ **UI Components Included**
✅ **Full Documentation**

All database operations now use MongoDB/Mongoose following the patterns defined in the updated `.cursorrules` file.

