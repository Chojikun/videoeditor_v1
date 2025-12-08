# Clerk Billing Implementation Checklist

Use this checklist to track your billing implementation progress.

## Phase 1: Clerk Dashboard Setup

### Enable Billing
- [ ] Navigate to [Clerk Dashboard Billing Settings](https://dashboard.clerk.com/~/billing/settings)
- [ ] Enable billing for your application
- [ ] Choose payment gateway:
  - [ ] **Development**: Use Clerk development gateway (for testing)
  - [ ] **Production**: Connect your Stripe account

### Create Plans
- [ ] Navigate to [Plans page](https://dashboard.clerk.com/~/billing/plans)
- [ ] Select "Plans for Users" tab
- [ ] Create Free Plan:
  - [ ] Plan ID: `free_user_plan`
  - [ ] Display Name: `Free`
  - [ ] Price: $0/month
  - [ ] Mark as "Publicly available"
- [ ] Create Basic Plan:
  - [ ] Plan ID: `basic_plan`
  - [ ] Display Name: `Basic`
  - [ ] Set price (e.g., $9.99/month)
  - [ ] Mark as "Publicly available"
- [ ] Create Growth Plan:
  - [ ] Plan ID: `growth_plan`
  - [ ] Display Name: `Growth`
  - [ ] Set price (e.g., $29.99/month)
  - [ ] Mark as "Publicly available"
- [ ] Create Pro Plan:
  - [ ] Plan ID: `pro_plan`
  - [ ] Display Name: `Pro`
  - [ ] Set price (e.g., $79.99/month)
  - [ ] Mark as "Publicly available"

### Create Features

#### Video Limit Feature
- [ ] Create feature:
  - [ ] Feature ID: `3_videos_limit`
  - [ ] Display Name: `3 Videos Limit`
  - [ ] Add to plan: `free_user_plan`
  - [ ] Mark as "Publicly available"

#### Credit Features
- [ ] Create feature:
  - [ ] Feature ID: `400_credits`
  - [ ] Display Name: `400 AI Credits`
  - [ ] Add to plan: `free_user_plan`
  - [ ] Mark as "Publicly available"

- [ ] Create feature:
  - [ ] Feature ID: `600_credits`
  - [ ] Display Name: `600 AI Credits`
  - [ ] Add to plan: `basic_plan`
  - [ ] Mark as "Publicly available"

- [ ] Create feature:
  - [ ] Feature ID: `800_credits`
  - [ ] Display Name: `800 AI Credits`
  - [ ] Add to plan: `growth_plan`
  - [ ] Mark as "Publicly available"

- [ ] Create feature:
  - [ ] Feature ID: `1000_credits`
  - [ ] Display Name: `1000 AI Credits`
  - [ ] Add to plan: `pro_plan`
  - [ ] Mark as "Publicly available"

#### AI Video Generation Feature
- [ ] Create feature:
  - [ ] Feature ID: `ai_video_gen`
  - [ ] Display Name: `AI Video Generation`
  - [ ] Add to plans: `basic_plan`, `growth_plan`, `pro_plan`
  - [ ] Mark as "Publicly available"

#### Editor Features
- [ ] Create feature:
  - [ ] Feature ID: `limited_video_editor`
  - [ ] Display Name: `Limited Video Editor`
  - [ ] Add to plans: `free_user_plan`, `basic_plan`
  - [ ] Mark as "Publicly available"

- [ ] Create feature:
  - [ ] Feature ID: `unlimited_video_editor`
  - [ ] Display Name: `Unlimited Video Editor`
  - [ ] Add to plans: `growth_plan`, `pro_plan`
  - [ ] Mark as "Publicly available"

#### Upload Features
- [ ] Create feature:
  - [ ] Feature ID: `upload_video`
  - [ ] Display Name: `Video Upload`
  - [ ] Add to plans: `basic_plan`, `growth_plan`, `pro_plan`
  - [ ] Mark as "Publicly available"

- [ ] Create feature:
  - [ ] Feature ID: `schedule_upload`
  - [ ] Display Name: `Schedule Upload`
  - [ ] Add to plans: `growth_plan`, `pro_plan`
  - [ ] Mark as "Publicly available"

## Phase 2: Code Implementation

### Core Setup (Already Done ✅)
- [x] Created `.cursor/rules/clerk-billing.mdc` - Comprehensive billing guide
- [x] Created `src/lib/billing-constants.ts` - Type-safe constants
- [x] Created `CLERK_BILLING_QUICK_START.md` - Quick reference guide
- [x] Updated `.cursorrules` - Added billing reference

### Pricing Page
- [ ] Create pricing page component
  - [ ] File: `src/app/pricing/page.tsx`
  - [ ] Import `PricingTable` from `@clerk/nextjs`
  - [ ] Add layout and styling
  - [ ] Add navigation link in header/dashboard

### Reusable Components

#### Upgrade Prompt Component
- [ ] Create `src/components/billing/upgrade-prompt.tsx`
  - [ ] Accept props: title, description, requiredFeature, targetPlan
  - [ ] Use shadcn/ui Card, Alert, Button components
  - [ ] Link to pricing page
  - [ ] Show feature/plan requirements

#### Credit Display Component
- [ ] Create `src/components/billing/credit-display.tsx`
  - [ ] Show current usage vs limit
  - [ ] Progress bar visualization
  - [ ] Warning when credits are low
  - [ ] Upgrade CTA when exhausted

#### Plan Badge Component
- [ ] Create `src/components/billing/plan-badge.tsx`
  - [ ] Display current plan
  - [ ] Use shadcn/ui Badge component
  - [ ] Show in header/dashboard

### Feature Implementation

#### Dashboard Updates
- [ ] Update `src/app/dashboard/page.tsx`
  - [ ] Import billing constants
  - [ ] Check user's plan with `has()`
  - [ ] Show available features based on plan
  - [ ] Display credit usage
  - [ ] Show upgrade prompts for locked features
  - [ ] Add link to pricing page

#### AI Video Generation
- [ ] Update `src/lib/actions/video-generation.ts`
  - [ ] Add feature check: `FEATURES.AI_VIDEO_GEN`
  - [ ] Add credit tier detection
  - [ ] Track credit usage
  - [ ] Enforce credit limits
  - [ ] Return upgrade-required errors

- [ ] Update `src/components/video/ai-generator.tsx` (or similar)
  - [ ] Wrap with `<Protect feature={FEATURES.AI_VIDEO_GEN}>`
  - [ ] Add upgrade prompt fallback
  - [ ] Show credit usage
  - [ ] Display credits remaining after generation

#### Video Upload
- [ ] Update `src/lib/actions/video-upload.ts`
  - [ ] Add feature check: `FEATURES.UPLOAD_VIDEO`
  - [ ] Check for `3_videos_limit` feature
  - [ ] Count user's videos
  - [ ] Block if limit reached
  - [ ] Return upgrade-required errors

- [ ] Update upload UI component
  - [ ] Wrap with `<Protect feature={FEATURES.UPLOAD_VIDEO}>`
  - [ ] Add upgrade prompt fallback
  - [ ] Show video count for free users
  - [ ] Display limit warning

#### Video Editor
- [ ] Update `src/app/editor/page.tsx`
  - [ ] Check editor feature tier
  - [ ] Show basic vs unlimited UI
  - [ ] Lock advanced features behind `unlimited_video_editor`
  - [ ] Add upgrade prompts for Pro features

- [ ] Update editor components
  - [ ] Conditionally render advanced features
  - [ ] Use `<Protect>` for Pro-only tools
  - [ ] Show upgrade prompts inline

#### Video Lists
- [ ] Update `src/lib/actions/video-lists.ts`
  - [ ] Check for `3_videos_limit` on free plan
  - [ ] Enforce list creation limits
  - [ ] Return appropriate errors

#### Schedule Upload
- [ ] Update scheduling feature (if exists)
  - [ ] Add feature check: `FEATURES.SCHEDULE_UPLOAD`
  - [ ] Block feature for non-eligible users
  - [ ] Show upgrade prompt

### Database Updates

#### Credit Tracking Table (Optional)
If you want to track credits in your database:

- [ ] Create migration for credits table
  ```sql
  CREATE TABLE user_credits (
    user_id TEXT PRIMARY KEY,
    credits_used INTEGER DEFAULT 0,
    last_reset_at TIMESTAMP DEFAULT NOW()
  );
  ```

- [ ] Add schema to `src/db/schema.ts`
- [ ] Create actions for credit management:
  - [ ] `getUserCreditsUsed(userId: string)`
  - [ ] `incrementUserCredits(userId: string)`
  - [ ] `resetUserCredits(userId: string)` (for monthly resets)

#### Usage Tracking (Optional)
- [ ] Add usage tracking fields to existing tables
- [ ] Track video generations
- [ ] Track video uploads
- [ ] Track feature usage

### Middleware (Optional)
- [ ] Update `src/middleware.ts`
  - [ ] Add route-level billing checks
  - [ ] Redirect to pricing for premium routes
  - [ ] Protect API endpoints

## Phase 3: Testing

### Unit Testing
- [ ] Test `billing-constants.ts` helper functions
- [ ] Test credit limit calculations
- [ ] Test feature detection logic

### Integration Testing

#### Free Plan Testing
- [ ] Create test account on free plan
- [ ] Verify cannot access AI generation
- [ ] Verify cannot upload videos
- [ ] Verify 3 video list limit works
- [ ] Verify basic editor access
- [ ] Verify upgrade prompts appear
- [ ] Verify 400 credits limit

#### Basic Plan Testing
- [ ] Subscribe to basic plan
- [ ] Verify AI generation access
- [ ] Verify video upload access
- [ ] Verify no video list limit
- [ ] Verify 600 credits limit
- [ ] Verify cannot schedule uploads
- [ ] Verify limited editor features

#### Growth Plan Testing
- [ ] Subscribe to growth plan
- [ ] Verify all basic features work
- [ ] Verify schedule upload access
- [ ] Verify unlimited editor access
- [ ] Verify 800 credits limit

#### Pro Plan Testing
- [ ] Subscribe to pro plan
- [ ] Verify all features accessible
- [ ] Verify 1000 credits limit
- [ ] Verify no limitations

### Server Action Testing
- [ ] Test server actions validate access
- [ ] Test actions return proper errors
- [ ] Verify cannot bypass with direct calls
- [ ] Test upgrade-required responses

### UI Testing
- [ ] Test `<Protect>` components render correctly
- [ ] Test fallbacks display properly
- [ ] Test upgrade prompts link to pricing
- [ ] Test credit displays update correctly
- [ ] Test plan badges show correct plan

## Phase 4: Production Deployment

### Pre-Deployment
- [ ] Review all billing code
- [ ] Verify no test credentials in code
- [ ] Ensure proper error handling
- [ ] Test upgrade flows end-to-end
- [ ] Review pricing page content

### Stripe Setup (Production)
- [ ] Create production Stripe account (separate from development)
- [ ] Connect Stripe to Clerk production instance
- [ ] Set up webhook endpoints
- [ ] Configure payment methods
- [ ] Test payment processing

### Deployment
- [ ] Deploy to production
- [ ] Verify billing works in production
- [ ] Test subscription flows
- [ ] Test payment processing
- [ ] Monitor for errors

### Post-Deployment
- [ ] Monitor Stripe dashboard
- [ ] Track subscription metrics
- [ ] Monitor error logs
- [ ] Gather user feedback
- [ ] Optimize conversion flows

## Phase 5: Monitoring & Optimization

### Analytics
- [ ] Set up conversion tracking
- [ ] Track upgrade button clicks
- [ ] Monitor plan distribution
- [ ] Track feature usage by plan
- [ ] Measure credit consumption

### Optimization
- [ ] A/B test pricing page
- [ ] Optimize upgrade prompts
- [ ] Improve feature messaging
- [ ] Adjust credit allocations if needed
- [ ] Update plan features based on usage

### User Support
- [ ] Create FAQ for billing
- [ ] Document subscription management
- [ ] Create upgrade guides
- [ ] Set up support channels
- [ ] Handle cancellation requests

## Documentation

### User Documentation
- [ ] How to subscribe to a plan
- [ ] How to upgrade/downgrade
- [ ] How to cancel subscription
- [ ] Credit usage explained
- [ ] Feature comparison chart

### Developer Documentation
- [ ] Billing implementation guide (✅ Already created)
- [ ] API documentation for billing checks
- [ ] Credit tracking documentation
- [ ] Troubleshooting guide
- [ ] Update team on new patterns

## Optional Enhancements

### Enhanced Features
- [ ] Add usage analytics dashboard
- [ ] Create admin billing panel
- [ ] Implement credit purchase (top-up)
- [ ] Add team/family plans
- [ ] Create referral program
- [ ] Implement usage alerts

### Advanced Implementation
- [ ] Implement soft limits with grace period
- [ ] Add pro-rated plan changes
- [ ] Create custom billing cycles
- [ ] Implement volume discounts
- [ ] Add annual billing option

## Resources

- **Implementation Guide**: `.cursor/rules/clerk-billing.mdc`
- **Quick Start**: `CLERK_BILLING_QUICK_START.md`
- **Summary**: `BILLING_IMPLEMENTATION_SUMMARY.md`
- **Constants**: `src/lib/billing-constants.ts`
- **Clerk Docs**: https://clerk.com/docs/billing
- **Stripe Docs**: https://stripe.com/docs

## Notes

- Always test in development first using Clerk development gateway
- Never expose Stripe keys in client-side code
- Always validate billing access server-side
- Keep upgrade prompts user-friendly
- Monitor credit usage patterns
- Consider adding notification system for billing events

---

**Progress**: ☐ Not Started | ✅ Complete | 🔄 In Progress

Track your progress by checking off items as you complete them!

