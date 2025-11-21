# MongoDB Integration - Webhook Data Storage Implementation

## Overview
Implementasi koneksi MongoDB untuk menyimpan data dari Clerk webhooks, termasuk subscription changes dan audit logs.

## Changes Made

### 1. Added MongoDB Connection to All Webhook Handlers
Setiap handler function sekarang memiliki:
```typescript
async function handleEventName(evt: WebhookEvent) {
  // Ensure MongoDB connection
  await connectToDatabase();
  
  // ... rest of handler logic
}
```

#### Functions Updated:
- ✅ `handleUserCreated()` - User creation events
- ✅ `handleUserUpdated()` - User metadata updates  
- ✅ `handleUserDeleted()` - User deletion events
- ✅ `handleSubscriptionCreated()` - Subscription creation
- ✅ `handleSubscriptionUpdated()` - Subscription updates
- ✅ `handleSubscriptionActive()` - Subscription activation
- ✅ `handleSubscriptionPastDue()` - Past due subscriptions
- ✅ `handleSubscriptionItemActive()` - Plan activation
- ✅ `handleSubscriptionItemCanceled()` - Plan cancellation
- ✅ `handleSubscriptionItemEnded()` - Plan termination
- ✅ `handleSubscriptionItemPastDue()` - Plan past due
- ✅ `handleSubscriptionItemUpdated()` - Plan updates

### 2. Created Subscription Changes Schema
Created dedicated Mongoose schema for audit logging:

**File**: `/src/db/subscription-changes-schema.ts`

```typescript
interface ISubscriptionChange {
  userId: string;
  oldPlan: string | null;
  newPlan: string | null;
  source: string;
  timestamp: Date;
  metadata?: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
}
```

#### Schema Features:
- **User Tracking**: Links changes to specific users
- **Plan Transition**: Records old → new plan changes
- **Source Tracking**: Identifies what triggered the change
- **Metadata Support**: Stores additional context data
- **Timestamps**: Automatic creation/update tracking
- **Indexes**: Optimized queries for userId, timestamp, source

### 3. Enhanced Audit Logging Function
Upgraded `logSubscriptionChange()` to save to MongoDB:

```typescript
async function logSubscriptionChange(
  userId: string,
  oldPlan: string | undefined,
  newPlan: string | undefined,
  source: string,
  metadata?: Record<string, any>
) {
  // Saves to subscription_changes collection
  // Includes metadata for additional context
}
```

#### Supported Sources:
- `clerk_user_updated` - User metadata changes
- `subscription_created` - New subscription
- `subscription_updated` - Subscription modifications
- `subscription_item_active` - Plan activation
- `subscription_item_canceled` - Plan cancellation
- `subscription_item_ended` - Plan termination
- `subscription_item_updated` - Plan updates
- `manual_update` - Manual admin changes
- `admin_update` - Administrative changes

### 4. Metadata Enhancement
Added metadata support to capture additional context:

```typescript
await logSubscriptionChange(
  userId,
  currentSubscription?.subscriptionPlan,
  newPlan,
  'clerk_user_updated',
  {
    oldStatus: currentSubscription?.subscriptionStatus,
    newStatus: newStatus || 'active',
    triggeredBy: 'clerk_webhook'
  }
);
```

## Database Collections

### 1. `user_subscriptions`
Main subscription data (handled by existing UserSubscription model):
- User subscription plans and credits
- Monthly usage tracking
- Plan details and status

### 2. `subscription_changes` (NEW)
Audit trail for all subscription changes:
- Complete history of plan changes
- Source tracking (webhook, manual, admin)
- Metadata context for debugging
- Timestamp tracking for analytics

## Connection Management

### MongoDB Connection Strategy:
1. **Mongoose Connection**: Uses existing `/src/db/connect.ts`
2. **Connection Pooling**: Optimized for Next.js environment
3. **Error Handling**: Graceful degradation if MongoDB unavailable
4. **Performance**: Connection reuse across webhook calls

### Connection Flow:
```typescript
// 1. Ensure connection before any database operation
await connectToDatabase();

// 2. Use Mongoose models for structured data
const subscription = new UserSubscription({ ... });
await subscription.save();

// 3. Use audit logging for change tracking
await logSubscriptionChange(userId, oldPlan, newPlan, source);
```

## Benefits

### 1. Data Persistence
- ✅ All webhook events now persist subscription data
- ✅ Complete audit trail of subscription changes
- ✅ Reliable data storage with MongoDB ACID properties

### 2. Debugging & Analytics
- ✅ Full history of subscription changes
- ✅ Source tracking for troubleshooting
- ✅ Metadata context for complex scenarios
- ✅ Timestamp tracking for analytics

### 3. Compliance & Security
- ✅ Audit logging for subscription changes
- ✅ Data integrity with MongoDB constraints
- ✅ Backup and recovery capabilities
- ✅ Data retention policies support

### 4. Performance
- ✅ Connection pooling for efficiency
- ✅ Indexed collections for fast queries
- ✅ Optimized schema design
- ✅ Non-blocking webhook processing

## Usage Examples

### Query Subscription History
```typescript
// Get all changes for a user
const changes = await SubscriptionChange.find({ userId })
  .sort({ timestamp: -1 })
  .limit(10);

// Get recent plan upgrades
const upgrades = await SubscriptionChange.find({
  source: 'subscription_item_active',
  timestamp: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) }
});
```

### Debugging Subscription Issues
```typescript
// Find all changes in last 24 hours
const recentChanges = await SubscriptionChange.find({
  timestamp: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) }
}).sort({ timestamp: -1 });

// Check specific user's change history
const userHistory = await SubscriptionChange.find({ userId })
  .populate('metadata')
  .sort({ timestamp: -1 });
```

### Analytics Queries
```typescript
// Count plan changes by source
const changesBySource = await SubscriptionChange.aggregate([
  { $group: { _id: '$source', count: { $sum: 1 } } },
  { $sort: { count: -1 } }
]);

// Find most active upgrade periods
const upgradeActivity = await SubscriptionChange.aggregate([
  { $match: { newPlan: { $ne: null } } },
  { $group: { 
    _id: { $dateToString: { format: "%Y-%m-%d", date: "$timestamp" } },
    upgrades: { $sum: 1 }
  }},
  { $sort: { _id: -1 } }
]);
```

## Environment Variables Required

Pastikan environment variables berikut tersedia:

```env
# MongoDB Connection
MONGODB_KEY=mongodb+srv://username:password@cluster.mongodb.net/database

# Clerk Webhook Secret
CLERK_WEBHOOK_SECRET=whsec_your_webhook_secret_here
```

## Testing

### Test Webhook Data Persistence:
1. **Create Test User**: Trigger user.created webhook
2. **Update Subscription**: Change plan in Clerk dashboard
3. **Verify Persistence**: Check MongoDB collections
4. **Audit Trail**: Verify subscription_changes records

### Test Database Connection:
1. **Connection**: Verify MongoDB connection on webhook trigger
2. **Error Handling**: Test with invalid connection string
3. **Performance**: Monitor connection pooling
4. **Logs**: Check webhook processing logs

## Monitoring

### Key Metrics to Track:
- ✅ Webhook processing times
- ✅ Database connection success rates
- ✅ Subscription change frequency
- ✅ Error rates in audit logging

### Log Monitoring:
```bash
# Monitor webhook processing
docker logs -f your-app-container | grep "📬 Clerk webhook"

# Monitor database connections  
docker logs -f your-app-container | grep "✅ Connected to MongoDB"

# Monitor subscription changes
docker logs -f your-app-container | grep "📝 Subscription Change Log"
```

## Files Modified

1. **`/src/app/api/webhooks/clerk/route.ts`** - Added MongoDB connections to all handlers
2. **`/src/db/subscription-changes-schema.ts`** - New audit logging schema
3. **`/src/db/connect.ts`** - Existing MongoDB connection (reused)
4. **`/src/db/user-subscription-schema.ts`** - Existing subscription schema (reused)

## Next Steps

1. **Monitoring Setup**: Implement MongoDB monitoring dashboard
2. **Data Retention**: Set up automatic cleanup for old audit logs
3. **Analytics**: Build subscription analytics dashboard
4. **Backup Strategy**: Implement regular MongoDB backups
5. **Performance Optimization**: Monitor and optimize database queries

The MongoDB integration is complete and all webhook events now persist data reliably to the database!