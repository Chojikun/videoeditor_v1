# Subscription & Credit Management System

This document explains the comprehensive subscription and credit management system implemented for the video editor application.

## 📁 Files Created

### Database Schema

- `src/db/user-subscription-schema.ts` - MongoDB schema for user subscriptions and credits
- `src/db/connect.ts` - Database connection utility

### Services & Actions

- `src/lib/services/subscription-service.ts` - Subscription management service
- `src/lib/actions/credit-actions.ts` - Credit management functions

### API Routes

- `src/app/api/subscription/update/route.ts` - Update subscription plan
- `src/app/api/credits/use/route.ts` - Use/check credits
- `src/app/api/credits/bonus/route.ts` - Add bonus credits
- `src/app/api/credits/usage/route.ts` - Get usage statistics

## 🚀 Features

### Subscription Management

- ✅ Create/update user subscriptions
- ✅ Sync with Clerk metadata
- ✅ Plan upgrading/downgrading
- ✅ Credit allocation per plan
- ✅ Monthly credit resets

### Credit System

- ✅ Credit usage tracking
- ✅ Monthly usage statistics
- ✅ Feature usage tracking
- ✅ Bonus credit system
- ✅ Automatic credit validation

### Database Features

- ✅ MongoDB integration with Mongoose
- ✅ Automatic credit calculation
- ✅ Monthly usage tracking
- ✅ Subscription status management
- ✅ Bulk operations for credit resets

## 💳 Credit Allocation

| Plan   | Credits/Month | Features                 |
| ------ | ------------- | ------------------------ |
| Free   | 20            | Trial AI features        |
| Basic  | 400           | AI image-to-video        |
| Growth | 800           | Upload videos & images   |
| Pro    | 1000          | Social media integration |

## 🔧 Usage Examples

### Server Actions (Recommended)

```typescript
import { updateUserSubscriptionPlan } from "@/lib/services/subscription-service";
import { useCredits, getUserCreditStatus } from "@/lib/actions/credit-actions";

// Update subscription
const result = await updateUserSubscriptionPlan("basic_plan");

// Use credits for a feature
const creditResult = await useCredits(10, "ai_video_gen");

// Check credit status
const status = await getUserCreditStatus();
```

### API Routes

```javascript
// Update subscription
const response = await fetch("/api/subscription/update", {
	method: "POST",
	headers: { "Content-Type": "application/json" },
	body: JSON.stringify({ plan: "basic_plan" }),
});

// Use credits
const useResult = await fetch("/api/credits/use", {
	method: "POST",
	headers: { "Content-Type": "application/json" },
	body: JSON.stringify({ credits: 10, feature: "ai_video_gen" }),
});

// Get credit status
const statusResult = await fetch("/api/credits/use");

// Get usage statistics
const usageResult = await fetch("/api/credits/usage?months=6");
```

### Client Components

```typescript
"use client";
import { useUser } from "@clerk/nextjs";

export function CreditDisplay() {
	const { user } = useUser();
	const [credits, setCredits] = useState(null);

	useEffect(() => {
		async function fetchCredits() {
			const response = await fetch("/api/credits/use");
			const data = await response.json();
			setCredits(data.data);
		}

		if (user) fetchCredits();
	}, [user]);

	return (
		<div>
			{credits && (
				<p>
					{credits.remainingCredits}/{credits.totalCredits} credits remaining
				</p>
			)}
		</div>
	);
}
```

## 🧪 Testing

### 1. Test Database Connection

```bash
npm run dev
# Visit http://localhost:3000/debug to check MongoDB connection
```

### 2. Test Subscription Update

```javascript
// Test in browser console or API client
await fetch("/api/subscription/update", {
	method: "POST",
	headers: { "Content-Type": "application/json" },
	body: JSON.stringify({ plan: "basic_plan" }),
});
```

### 3. Test Credit Operations

```javascript
// Use credits
await fetch("/api/credits/use", {
	method: "POST",
	headers: { "Content-Type": "application/json" },
	body: JSON.stringify({ credits: 5, feature: "ai_video_gen" }),
});

// Check remaining credits
const status = await fetch("/api/credits/use");
console.log(await status.json());
```

### 4. Test Bonus Credits (Admin)

```javascript
// Add bonus credits
await fetch("/api/credits/bonus", {
	method: "POST",
	headers: { "Content-Type": "application/json" },
	body: JSON.stringify({
		credits: 100,
		reason: "Welcome bonus",
	}),
});
```

## 🔄 Credit Reset System

### Automatic Monthly Resets

Credits automatically reset on the 1st of each month. The system includes:

- `resetUserCredits()` - Reset individual user
- `bulkResetExpiredCredits()` - Reset all expired users
- Scheduled task support for cron jobs

### Manual Reset (Admin)

```typescript
import { resetUserCredits } from "@/lib/services/subscription-service";

// Reset specific user
await resetUserCredits("user_123");
```

## 📊 Database Schema

### UserSubscription Collection

```typescript
{
	userId: string; // Clerk user ID
	subscriptionPlan: string; // Plan ID
	subscriptionStatus: string; // active/inactive/cancelled
	totalCredits: number; // Monthly allocation
	usedCredits: number; // Credits used this period
	remainingCredits: number; // Credits left
	creditResetDate: Date; // Next reset date
	monthlyUsage: Array<{
		// Usage tracking
		month: string;
		creditsUsed: number;
		featuresUsed: string[];
	}>;
}
```

## 🔐 Security Considerations

1. **Authentication**: All routes require Clerk authentication
2. **Authorization**: Admin features need role-based access control
3. **Validation**: Input validation on all API routes
4. **Rate Limiting**: Consider adding rate limits for API routes
5. **Audit Logs**: Consider logging all subscription/credit changes

## 🚧 Future Enhancements

1. **Stripe Integration**: Add real payment processing
2. **Usage Analytics**: Detailed feature usage analytics
3. **Credit Rollover**: Option to carry credits to next month
4. **Promotional Credits**: Time-limited bonus credits
5. **Usage Alerts**: Notifications when credits are low
6. **Admin Dashboard**: UI for managing user subscriptions

## ⚠️ Important Notes

1. **Environment Variables**: Ensure `MONGODB_KEY` is set
2. **Mongoose Connection**: Database connection is cached for performance
3. **Error Handling**: All functions include comprehensive error handling
4. **Type Safety**: Full TypeScript support with proper types
5. **Backward Compatibility**: Works with existing Clerk metadata system

## 🆘 Troubleshooting

### Database Connection Issues

```bash
# Check environment variable
echo $MONGODB_KEY

# Test connection
npm run dev
# Visit /debug page
```

### Credit Sync Issues

```typescript
// Manually sync user
import { createOrUpdateUserSubscription } from "@/lib/services/subscription-service";
await createOrUpdateUserSubscription(userId, "basic_plan");
```

### MongoDB Queries

```javascript
// In MongoDB Compass or shell
db.user_subscriptions.find({ userId: "user_123" });
db.user_subscriptions.updateOne(
	{ userId: "user_123" },
	{ $inc: { remainingCredits: 100 } }
);
```

---

This system provides a complete subscription and credit management solution that scales with your application needs. All functions are production-ready with proper error handling and TypeScript support.
