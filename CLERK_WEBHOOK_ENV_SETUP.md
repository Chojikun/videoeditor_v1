# Environment Variables for Clerk Billing Webhooks

## Required Environment Variables

# Clerk Webhook Secret (get from Clerk Dashboard → Webhooks)

CLERK_WEBHOOK_SECRET=whsec_your_webhook_secret_here

# MongoDB Connection (already configured)

MONGODB_URI=mongodb://localhost:27017/videoeditor

# Clerk Keys (already configured)

NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_live_or_test_key
CLERK_SECRET_KEY=sk_live_or_test_key

## Development vs Production

### Development (.env.local)

```
CLERK_WEBHOOK_SECRET=whsec_development_secret
MONGODB_URI=mongodb://localhost:27017/videoeditor_dev
```

### Production (.env.production)

```
CLERK_WEBHOOK_SECRET=whsec_production_secret
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/videoeditor
```

## Getting Webhook Secret from Clerk

1. Login to Clerk Dashboard
2. Go to Configure → Webhooks
3. Click "Add Endpoint"
4. Enter your endpoint URL: `https://yourdomain.com/api/webhooks/clerk`
5. Select events to monitor:
   - user.created
   - user.updated
   - user.deleted
   - subscription.created
   - subscription.updated
   - subscription.active
   - subscription.pastDue
   - subscriptionItem.active
   - subscriptionItem.canceled
   - subscriptionItem.ended
   - subscriptionItem.pastDue
   - subscriptionItem.updated
6. Copy the signing secret (starts with `whsec_`)
7. Add to your environment variables as `CLERK_WEBHOOK_SECRET`

## Vercel Deployment

Add environment variables in Vercel Dashboard:

- Project Settings → Environment Variables
- Add `CLERK_WEBHOOK_SECRET` with production value
- Redeploy after adding variables

## Testing Webhook Locally

Use ngrok to expose local development server:

```bash
# Install ngrok
npm install -g ngrok

# Start your Next.js app
npm run dev

# In another terminal, expose port 3000
ngrok http 3000

# Use the ngrok URL in Clerk webhook configuration
# Example: https://abc123.ngrok.io/api/webhooks/clerk
```
