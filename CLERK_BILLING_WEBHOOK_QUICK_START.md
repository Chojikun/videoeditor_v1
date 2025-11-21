# 🚀 Clerk Billing Webhook Quick Start

Panduan cepat untuk mengimplementasikan webhook Clerk Billing dengan sinkronisasi otomatis subscription dan credit management.

## ✅ Setup Checklist

### 1. Database Schema ✅

- [x] MongoDB schema untuk user subscriptions
- [x] Credit tracking dan monthly usage
- [x] Subscription status management

### 2. Service Layer ✅

- [x] Subscription service dengan Clerk metadata sync
- [x] Credit management functions
- [x] API endpoints untuk subscription operations

### 3. Webhook Implementation ✅

- [x] Clerk webhook handler dengan svix verification
- [x] Support untuk user lifecycle events
- [x] Support untuk billing subscription events
- [x] Support untuk subscription item events
- [x] Automatic plan mapping dan credit allocation

### 4. Environment Setup ⏳

- [ ] Add `CLERK_WEBHOOK_SECRET` to environment variables
- [ ] Configure webhook endpoint in Clerk Dashboard
- [ ] Test webhook integration

## 🔧 Quick Setup

### Step 1: Environment Variables

Add to your `.env.local`:

```bash
CLERK_WEBHOOK_SECRET=whsec_your_secret_here
```

### Step 2: Clerk Dashboard Configuration

1. Go to [Clerk Dashboard](https://dashboard.clerk.com) → Webhooks
2. Add endpoint: `https://yourdomain.com/api/webhooks/clerk`
3. Select events:
   - ✅ user.created, user.updated, user.deleted
   - ✅ subscription._, subscriptionItem._
4. Copy webhook secret to environment variable

### Step 3: Test Integration

```bash
# Start development server
npm run dev

# Use ngrok for local testing (optional)
ngrok http 3000
```

## 📝 File Structure

```
src/
├── app/api/webhooks/clerk/route.ts      # Webhook handler
├── lib/services/subscription-service.ts  # Subscription management
├── lib/actions/credit-actions.ts        # Credit management
├── db/user-subscription-schema.ts       # MongoDB schema
└── db/connect.ts                        # Database connection
```

## 🎯 Subscription Plans & Credits

| Plan   | Credits/Month | Price  | Features          |
| ------ | ------------- | ------ | ----------------- |
| Free   | 20            | $0     | Basic features    |
| Basic  | 400           | $9.99  | Enhanced features |
| Growth | 800           | $19.99 | Advanced features |
| Pro    | 1000          | $29.99 | All features      |

## 🔄 Webhook Event Flow

### Plan Upgrade Example

```
User upgrades to Basic Plan in Clerk Dashboard
↓
subscriptionItem.active webhook triggered
↓
Webhook handler extracts plan info
↓
Maps Clerk plan to 'basic_plan'
↓
Updates MongoDB subscription
↓
Allocates 400 credits for the month
↓
Logs subscription change
```

## 🧪 Testing

### Manual Webhook Test

```bash
curl -X POST http://localhost:3000/api/webhooks/clerk \
  -H "Content-Type: application/json" \
  -H "svix-id: test" \
  -H "svix-timestamp: $(date +%s)" \
  -H "svix-signature: test" \
  -d '{
    "type": "subscriptionItem.active",
    "data": {
      "subscription": {"payer": {"id": "user_123"}},
      "plan": {"id": "basic", "name": "Basic Plan"}
    }
  }'
```

### Check User Subscription

```bash
curl http://localhost:3000/api/subscription/status?userId=user_123
```

## 📊 API Endpoints

| Endpoint                   | Method | Description         |
| -------------------------- | ------ | ------------------- |
| `/api/webhooks/clerk`      | POST   | Webhook handler     |
| `/api/subscription/update` | POST   | Update subscription |
| `/api/credits/use`         | POST   | Use credits         |
| `/api/credits/status`      | GET    | Check credit status |
| `/api/credits/bonus`       | POST   | Add bonus credits   |

## 🔍 Monitoring

### Console Logs

- 📬 Webhook events received
- 🎯 Plan activations
- ✅ Successful updates
- ❌ Errors and warnings
- 📝 Subscription change audit logs

### Health Checks

```bash
# Check webhook endpoint
curl -I https://yourdomain.com/api/webhooks/clerk

# Check subscription service
curl https://yourdomain.com/api/subscription/status?userId=test
```

## 🛠️ Troubleshooting

### Common Issues

**Webhook signature verification failed:**

- ✅ Check `CLERK_WEBHOOK_SECRET` environment variable
- ✅ Verify webhook secret in Clerk Dashboard
- ✅ Ensure headers are forwarded correctly

**Subscription not updating:**

- ✅ Check MongoDB connection
- ✅ Verify user exists in database
- ✅ Check webhook event logs

**Credits not allocated:**

- ✅ Verify plan mapping in `mapClerkPlanToSubscriptionPlan()`
- ✅ Check subscription service logs
- ✅ Test manual credit allocation

## 📚 Documentation

- `CLERK_BILLING_WEBHOOK_IMPLEMENTATION.md` - Detailed implementation guide
- `SUBSCRIPTION_CREDIT_SYSTEM.md` - Complete system documentation
- `CLERK_WEBHOOK_ENV_SETUP.md` - Environment setup guide

## 🚀 Next Steps

1. **Production Deployment**

   - Deploy to Vercel/production environment
   - Configure production webhook endpoint
   - Monitor webhook success rate

2. **Enhanced Features**

   - Payment attempt tracking
   - Free trial management
   - Subscription analytics dashboard
   - Email notifications for billing events

3. **Testing & QA**
   - End-to-end testing with real Clerk billing
   - Load testing webhook endpoint
   - Backup & recovery procedures

## 💡 Pro Tips

- Use Clerk test environment for development
- Monitor webhook logs in production
- Set up alerts for failed webhook processing
- Regular credit usage analytics
- Automated testing for subscription flows

---

✅ **Implementation Complete!** Your Clerk Billing webhook integration is ready to handle automatic subscription synchronization and credit management.
