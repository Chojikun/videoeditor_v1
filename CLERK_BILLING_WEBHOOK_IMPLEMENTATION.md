# Clerk Billing Webhook Implementation

## Overview

Implementasi webhook Clerk Billing untuk sinkronisasi otomatis subscription dan billing events antara Clerk dashboard dan MongoDB database. Webhook ini menghandle berbagai event lifecycle subscription dan secara otomatis mengupdate user subscription status dan credit allocation.

## Webhook Events Supported

### User Lifecycle Events

- `user.created` - User baru dibuat, inisialisasi subscription gratis
- `user.updated` - User data diupdate, sinkronisasi metadata subscription
- `user.deleted` - User dihapus, set subscription status ke cancelled

### Billing Subscription Events

- `subscription.created` - Top-level subscription dibuat untuk user/organization
- `subscription.updated` - Subscription properties berubah (bukan status)
- `subscription.active` - Subscription menjadi active
- `subscription.pastDue` - Subscription memiliki item yang past due

### Subscription Item Events

- `subscriptionItem.active` - Plan subscription menjadi active (setelah payment sukses)
- `subscriptionItem.canceled` - Plan subscription dibatalkan
- `subscriptionItem.ended` - Plan subscription berakhir
- `subscriptionItem.pastDue` - Plan subscription past due karena payment gagal
- `subscriptionItem.updated` - Plan subscription diupdate (renewal, period change)

## File Structure

```
src/app/api/webhooks/clerk/route.ts
├── POST handler untuk verifikasi webhook
├── Event routing berdasarkan eventType
├── User lifecycle handlers
├── Billing subscription handlers
├── Subscription item handlers
├── Helper functions (plan mapping, logging)
└── Error handling dan audit logging
```

## Key Features

### 1. Webhook Verification

- Menggunakan Svix library untuk verifikasi webhook signature
- Validasi headers: `svix-id`, `svix-timestamp`, `svix-signature`
- Secure webhook endpoint dengan environment variable `CLERK_WEBHOOK_SECRET`

### 2. Plan Mapping

Otomatis mapping dari Clerk plan ID/name ke subscription plan enum:

- `free_user_plan` - 20 credits/month
- `basic_plan` - 400 credits/month
- `growth_plan` - 800 credits/month
- `pro_plan` - 1000 credits/month

### 3. Automatic Credit Allocation

- Setiap perubahan plan otomatis mengupdate credit allocation
- Monthly credit reset untuk semua active subscriptions
- Credit usage tracking per user

### 4. Event Handling Flow

#### Subscription Item Active (Payment Success)

```
subscriptionItem.active event received
↓
Extract user ID, plan ID, plan name
↓
Map Clerk plan to subscription plan enum
↓
Update user subscription in MongoDB
↓
Allocate credits based on new plan
↓
Log subscription change
```

#### Subscription Item Canceled

```
subscriptionItem.canceled event received
↓
Extract user ID
↓
Update subscription status to 'cancelled'
↓
Keep current credits until end of billing period
↓
Log cancellation
```

#### Subscription Item Ended

```
subscriptionItem.ended event received
↓
Extract user ID
↓
Revert user to free plan
↓
Reset credits to free plan allocation (20)
↓
Log plan downgrade
```

## Environment Setup

### Required Environment Variables

```bash
CLERK_WEBHOOK_SECRET=your_webhook_secret_from_clerk_dashboard
MONGODB_URI=your_mongodb_connection_string
```

### Clerk Dashboard Configuration

1. Go to Clerk Dashboard → Webhooks
2. Create new endpoint: `https://yourdomain.com/api/webhooks/clerk`
3. Select events to monitor:
   - User events: `user.created`, `user.updated`, `user.deleted`
   - Billing events: `subscription.*`, `subscriptionItem.*`
4. Copy webhook secret to `CLERK_WEBHOOK_SECRET` environment variable

## API Response Format

### Success Response

```json
{
	"success": true,
	"message": "Webhook subscriptionItem.active processed successfully"
}
```

### Error Response

```json
{
	"success": false,
	"error": "Failed to process webhook"
}
```

## Error Handling

### Webhook Verification Errors

- Missing svix headers → 400 Bad Request
- Invalid signature → 400 Bad Request with error log

### Processing Errors

- Database connection issues → 500 Internal Server Error
- Invalid plan mapping → Warning log, no update
- Missing required data → Warning log, skip processing

### Type Safety

- Defensive type assertions dengan `as unknown as`
- Optional chaining untuk nested properties
- Null checks sebelum processing data

## Audit Logging

Semua subscription changes dicatat dengan format:

```javascript
{
  userId: "user_123",
  oldPlan: "free_user_plan",
  newPlan: "basic_plan",
  source: "subscription_item_active",
  timestamp: "2025-11-21T10:30:00.000Z"
}
```

## Plan Mapping Logic

```javascript
function mapClerkPlanToSubscriptionPlan(planId, planName) {
	const lowerPlanId = planId.toLowerCase();
	const lowerPlanName = planName.toLowerCase();

	if (lowerPlanId.includes("free") || lowerPlanName.includes("free")) {
		return "free_user_plan";
	} else if (lowerPlanId.includes("basic") || lowerPlanName.includes("basic")) {
		return "basic_plan";
	} else if (
		lowerPlanId.includes("growth") ||
		lowerPlanName.includes("growth")
	) {
		return "growth_plan";
	} else if (lowerPlanId.includes("pro") || lowerPlanName.includes("pro")) {
		return "pro_plan";
	}

	return null; // Unknown plan
}
```

## Testing

### Local Testing with ngrok

```bash
# Install ngrok
npm install -g ngrok

# Expose local server
ngrok http 3000

# Use ngrok URL in Clerk webhook configuration
# https://abcd1234.ngrok.io/api/webhooks/clerk
```

### Manual Testing

```bash
# Test webhook endpoint
curl -X POST http://localhost:3000/api/webhooks/clerk \
  -H "Content-Type: application/json" \
  -H "svix-id: test" \
  -H "svix-timestamp: $(date +%s)" \
  -H "svix-signature: test" \
  -d '{"type": "user.created", "data": {"id": "user_test123"}}'
```

## Monitoring & Logs

### Console Logs Format

- 📬 Webhook received: `subscriptionItem.active`
- 🎯 Plan activated: User `user_123`, Plan `Basic Plan`
- ✅ Subscription updated successfully
- ❌ Error processing webhook
- ⚠️ Warning: Unknown plan mapping

### Production Monitoring

- Monitor webhook endpoint uptime
- Track failed webhook processing
- Alert on repeated signature verification failures
- Monitor subscription sync accuracy

## Security Considerations

1. **Webhook Verification**: Always verify svix signature
2. **Environment Variables**: Secure storage of webhook secrets
3. **Rate Limiting**: Consider implementing rate limiting
4. **Error Information**: Don't expose internal errors in API responses
5. **Audit Trail**: Comprehensive logging for subscription changes

## Integration with Subscription Service

Webhook menggunakan existing subscription service functions:

- `createOrUpdateUserSubscription()` - Update/create subscription
- `getUserSubscription()` - Get current subscription
- Credit allocation otomatis berdasarkan plan

## Next Steps

1. **Payment Attempt Events**: Implement `paymentAttempt.*` handlers
2. **Free Trial Events**: Handle `subscriptionItem.freeTrialEnding`
3. **Upcoming Plans**: Handle `subscriptionItem.upcoming` untuk deferred changes
4. **Database Audit Table**: Create subscription_changes collection
5. **Alert System**: Notifications untuk failed payments
6. **Analytics**: Track subscription metrics dan churn rate

## Troubleshooting

### Common Issues

1. **Webhook Not Receiving Events**

   - Check Clerk dashboard webhook configuration
   - Verify endpoint URL is accessible
   - Check firewall/network settings

2. **Signature Verification Failed**

   - Verify `CLERK_WEBHOOK_SECRET` environment variable
   - Check webhook secret in Clerk dashboard
   - Ensure headers are properly forwarded

3. **Plan Mapping Issues**

   - Check plan ID/name in Clerk dashboard
   - Update `mapClerkPlanToSubscriptionPlan()` function
   - Add new plan mappings as needed

4. **Database Update Failures**
   - Check MongoDB connection
   - Verify user exists in database
   - Check subscription service error logs
