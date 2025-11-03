# Clerk Subscription Structure

This document describes how subscription data is stored in Clerk's user metadata when users upgrade their plans.

## Overview

When a user upgrades their subscription plan, the system updates **both** `publicMetadata` and `privateMetadata` in the user's Clerk profile using the Clerk API.

## Data Structure

### Public Metadata (Client-Accessible)

Stored in: `user.publicMetadata`

```typescript
{
  "subscriptionPlan": "basic_plan",           // Plan ID: free_user_plan | basic_plan | growth_plan | pro_plan
  "subscriptionStatus": "active",              // Status: active | inactive | canceled | expired | trial
  "subscriptionUpdatedAt": "2025-11-02T22:57:01.864Z"  // ISO 8601 timestamp
}
```

**Purpose:** Used for client-side UI decisions, feature gating in components, and display logic.

**Accessibility:** ✅ Accessible from both client and server components

### Private Metadata (Server-Only)

Stored in: `user.privateMetadata.subscription`

```typescript
{
  "subscription": {
    "plan": "basic_plan",                     // Plan ID (duplicate for verification)
    "status": "active",                        // Subscription status
    "startDate": "2025-11-02T22:57:01.864Z",  // When this plan started
    "lastUpdated": "2025-11-02T22:57:01.864Z", // Last update timestamp
    "billingCycle": "monthly"                  // Billing frequency: monthly | yearly
  }
}
```

**Purpose:** Server-side verification, billing operations, sensitive subscription details.

**Accessibility:** 🔒 Only accessible from server-side code (Server Components, Server Actions, API Routes)

## Complete Example in Clerk Dashboard

When you view a user in Clerk Dashboard after they upgrade to Basic plan, you'll see:

### User Metadata View

```json
{
  "publicMetadata": {
    "subscriptionPlan": "basic_plan",
    "subscriptionStatus": "active",
    "subscriptionUpdatedAt": "2025-11-02T22:57:01.864Z"
  },
  "privateMetadata": {
    "subscription": {
      "plan": "basic_plan",
      "status": "active",
      "startDate": "2025-11-02T22:57:01.864Z",
      "lastUpdated": "2025-11-02T22:57:01.864Z",
      "billingCycle": "monthly"
    }
  }
}
```

## Subscription Plans

The system supports four subscription plans:

| Plan ID | Display Name | Monthly Price | AI Credits | Key Features |
|---------|--------------|---------------|------------|--------------|
| `free_user_plan` | Free | $0 | 20 | Trial AI features only |
| `basic_plan` | Basic | $40 | 400 | AI image-to-video enabled |
| `growth_plan` | Growth | $90 | 800 | Upload videos & images |
| `pro_plan` | Pro | $120 | 1000 | Social media uploader + scheduler |

## API Implementation

### Update Subscription

**Server Action:** `updateSubscription(input)`

**File:** `src/lib/actions/subscription-actions.ts`

**Usage:**
```typescript
import { updateSubscription } from "@/lib/actions/subscription-actions";

// Upgrade user to Basic plan
const result = await updateSubscription({ plan: "basic_plan" });

if (result.success) {
  console.log("Upgraded to:", result.data.plan);
  console.log("Updated at:", result.data.updatedAt);
}
```

**What it does:**
1. ✅ Authenticates the user via Clerk
2. ✅ Validates the plan ID with Zod schema
3. ✅ Updates `publicMetadata` with plan, status, and timestamp
4. ✅ Updates `privateMetadata.subscription` with full details
5. ✅ Revalidates Next.js paths (`/dashboard`, `/pricing`, `/`)
6. ✅ Returns typed success/error response

### Get Current Subscription

**Server Action:** `getCurrentSubscription()`

**Usage:**
```typescript
import { getCurrentSubscription } from "@/lib/actions/subscription-actions";

const result = await getCurrentSubscription();

if (result.success) {
  console.log("Current plan:", result.data.plan);
  console.log("Status:", result.data.status);
  console.log("Last updated:", result.data.updatedAt);
}
```

### Get Full Subscription Details

**Server Action:** `getFullSubscriptionDetails()`

**Usage (Server-Side Only):**
```typescript
import { getFullSubscriptionDetails } from "@/lib/actions/subscription-actions";

const result = await getFullSubscriptionDetails();

if (result.success) {
  console.log("Plan:", result.data.plan);
  console.log("Private details:", result.data.subscription);
  // Includes: startDate, lastUpdated, billingCycle
}
```

## Feature Gating

### Client-Side Feature Check

```typescript
"use client"
import { useUser } from "@clerk/nextjs";

export function FeatureComponent() {
  const { user } = useUser();
  const plan = user?.publicMetadata?.subscriptionPlan as string;
  
  if (plan === "basic_plan" || plan === "growth_plan" || plan === "pro_plan") {
    return <PaidFeature />;
  }
  
  return <UpgradePrompt />;
}
```

### Server-Side Feature Check

```typescript
import { auth, clerkClient } from "@clerk/nextjs/server";

export default async function ServerPage() {
  const { userId } = await auth();
  if (!userId) return null;
  
  const client = await clerkClient();
  const user = await client.users.getUser(userId);
  const plan = user.publicMetadata?.subscriptionPlan as string;
  
  if (plan === "pro_plan") {
    return <ProFeatures />;
  }
  
  return <BasicFeatures />;
}
```

## Security Considerations

### ✅ Best Practices

1. **Always verify subscription server-side** for critical operations
2. **Use privateMetadata** for sensitive billing information
3. **Use publicMetadata** only for UI display decisions
4. **Validate plan IDs** with Zod schema before updates
5. **Log all subscription changes** for audit trail

### ❌ Never Do This

```typescript
// ❌ BAD: Don't trust client-side plan checks for critical operations
"use client"
export function DeleteUserData() {
  const { user } = useUser();
  if (user?.publicMetadata?.subscriptionPlan === "pro_plan") {
    // ❌ This can be manipulated on client-side!
    return <DeleteButton />;
  }
}

// ✅ GOOD: Always verify server-side for critical operations
"use server"
export async function deleteUserData() {
  const { userId } = await auth();
  const client = await clerkClient();
  const user = await client.users.getUser(userId);
  
  if (user.publicMetadata?.subscriptionPlan === "pro_plan") {
    // ✅ Server-side verification is secure
    await performDeletion();
  }
}
```

## TypeScript Types

All subscription types are defined in `src/types/subscription.ts`:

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
```

## Testing Subscription Updates

1. **Start dev server:** `npm run dev`
2. **Navigate to:** `http://localhost:3000/pricing`
3. **Click:** "Upgrade to Basic" (or any plan)
4. **Check Clerk Dashboard:**
   - Go to Users → Select your user
   - View "Metadata" section
   - Verify both `publicMetadata` and `privateMetadata` are updated

## Migration Notes

If you need to migrate existing users who only have `publicMetadata.subscriptionPlan`:

```typescript
// Migration script (run once)
export async function migrateExistingUsers() {
  const client = await clerkClient();
  const users = await client.users.getUserList();
  
  for (const user of users.data) {
    const existingPlan = user.publicMetadata?.subscriptionPlan as string;
    
    if (existingPlan && !user.privateMetadata?.subscription) {
      await client.users.updateUser(user.id, {
        privateMetadata: {
          subscription: {
            plan: existingPlan,
            status: "active",
            startDate: user.createdAt.toString(),
            lastUpdated: new Date().toISOString(),
            billingCycle: "monthly",
          },
        },
      });
    }
  }
}
```

## Summary

✅ **Public Metadata:** Client-accessible plan info for UI decisions  
✅ **Private Metadata:** Server-only sensitive subscription details  
✅ **Type-Safe:** Full TypeScript typing throughout  
✅ **Secure:** Server-side authentication and validation  
✅ **Auditable:** Timestamps and logging for all changes  
✅ **Extensible:** Easy to add new subscription fields as needed

