# Subscription API - Quick Reference

Fast reference for subscription management functions.

## Server Actions

### Update Subscription

```typescript
import { updateSubscription } from "@/lib/actions/subscription-actions";

// Upgrade to a plan
await updateSubscription({ plan: "basic_plan" });
await updateSubscription({ plan: "growth_plan" });
await updateSubscription({ plan: "pro_plan" });

// Downgrade to free
await updateSubscription({ plan: "free_user_plan" });
```

### Get Current Subscription

```typescript
import { getCurrentSubscription } from "@/lib/actions/subscription-actions";

const result = await getCurrentSubscription();
// Returns: { plan, status, updatedAt, userId }
```

### Get Full Details (Server-Only)

```typescript
import { getFullSubscriptionDetails } from "@/lib/actions/subscription-actions";

const result = await getFullSubscriptionDetails();
// Includes private metadata: startDate, billingCycle, etc.
```

### Quick Downgrade

```typescript
import { downgradeToFree } from "@/lib/actions/subscription-actions";

await downgradeToFree();
```

### Check Upgrade Eligibility

```typescript
import { canUpgradeToPlan } from "@/lib/actions/subscription-actions";

const canUpgrade = await canUpgradeToPlan("pro_plan");
```

## Plan IDs

```typescript
import { PLANS } from "@/lib/billing-constants";

PLANS.FREE    // "free_user_plan"
PLANS.BASIC   // "basic_plan"
PLANS.GROWTH  // "growth_plan"
PLANS.PRO     // "pro_plan"
```

## Clerk Metadata Structure

```typescript
// Public (client-accessible)
user.publicMetadata.subscriptionPlan       // Plan ID
user.publicMetadata.subscriptionStatus     // "active" | "inactive" | etc.
user.publicMetadata.subscriptionUpdatedAt  // ISO timestamp

// Private (server-only)
user.privateMetadata.subscription.plan            // Plan ID
user.privateMetadata.subscription.status          // Status
user.privateMetadata.subscription.startDate       // ISO timestamp
user.privateMetadata.subscription.lastUpdated     // ISO timestamp
user.privateMetadata.subscription.billingCycle    // "monthly" | "yearly"
```

## TypeScript Types

```typescript
import type {
  PublicSubscriptionMetadata,
  PrivateSubscriptionDetails,
  BasicSubscriptionInfo,
  SubscriptionInfo,
  SubscriptionUpdateResult,
  SubscriptionStatus,
  BillingCycle,
} from "@/types/subscription";

import type { Plan } from "@/lib/billing-constants";
```

## Client-Side Usage

```typescript
"use client"
import { useUser } from "@clerk/nextjs";
import { PLANS } from "@/lib/billing-constants";

export function MyComponent() {
  const { user } = useUser();
  const plan = user?.publicMetadata?.subscriptionPlan as string;
  
  const isPaidUser = plan !== PLANS.FREE;
  const isProUser = plan === PLANS.PRO;
  
  return <div>{isPaidUser ? "Premium" : "Free"}</div>;
}
```

## Server Component Usage

```typescript
import { auth, clerkClient } from "@clerk/nextjs/server";
import { PLANS } from "@/lib/billing-constants";

export default async function Page() {
  const { userId } = await auth();
  if (!userId) return null;
  
  const client = await clerkClient();
  const user = await client.users.getUser(userId);
  const plan = user.publicMetadata?.subscriptionPlan as string;
  
  if (plan === PLANS.PRO) {
    return <ProFeatures />;
  }
  
  return <BasicFeatures />;
}
```

## Form Integration (Client Component)

```typescript
"use client"
import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import { updateSubscription } from "@/lib/actions/subscription-actions";
import { PLANS } from "@/lib/billing-constants";

export function UpgradeButton() {
  const [isPending, startTransition] = useTransition();
  
  const handleUpgrade = () => {
    startTransition(async () => {
      const result = await updateSubscription({ plan: PLANS.BASIC });
      if (result.success) {
        console.log("Upgraded successfully!");
      }
    });
  };
  
  return (
    <Button onClick={handleUpgrade} disabled={isPending}>
      {isPending ? "Upgrading..." : "Upgrade to Basic"}
    </Button>
  );
}
```

## Error Handling

```typescript
const result = await updateSubscription({ plan: "basic_plan" });

if (result.success) {
  console.log("Plan:", result.data.plan);
  console.log("Updated:", result.data.updatedAt);
} else {
  console.error("Error:", result.error);
  // Display error to user
}
```

## Path Revalidation

After subscription update, these paths are automatically revalidated:
- `/dashboard`
- `/pricing`
- `/`

Add more paths if needed:
```typescript
import { revalidatePath } from "next/cache";

revalidatePath("/settings");
revalidatePath("/profile");
```

## Validation Schema

```typescript
import { updateSubscriptionSchema } from "@/lib/validations";

// Valid plans only
const input = { plan: "basic_plan" }; // ✅
const input = { plan: "invalid_plan" }; // ❌ Zod validation error

// Use type
import type { UpdateSubscriptionInput } from "@/lib/validations";
const input: UpdateSubscriptionInput = { plan: "basic_plan" };
```

