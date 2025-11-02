# Pricing Quick Reference Card

## Current Pricing Structure (Updated Nov 2, 2025)

### 🆓 Free Plan - $0/month
```
✅ 3 video lists maximum
✅ 20 AI credits/month
✅ Trial AI video generation ⭐
✅ Limited video editor
✅ Community support
❌ Video upload
❌ Schedule upload
❌ Unlimited video editor
```

### ⚡ Basic Plan - $40/month (Popular)
```
✅ Unlimited video lists
✅ 600 AI credits/month
✅ AI video generation (Full)
✅ Video upload
✅ Limited video editor
✅ Email support
❌ Schedule upload
❌ Unlimited video editor
```

### 🚀 Growth Plan - $90/month
```
✅ Unlimited video lists
✅ 800 AI credits/month
✅ AI video generation (Full)
✅ Video upload
✅ Schedule upload ⭐
✅ Unlimited video editor ⭐
✅ Priority email support
✅ Advanced effects & transitions
```

### ⭐ Pro Plan - $120/month (Best Value)
```
✅ Everything in Growth
✅ 1000 AI credits/month
✅ 24/7 priority support ⭐
✅ Priority processing ⭐
✅ Advanced analytics ⭐
✅ Custom branding
✅ API access
```

## Quick Facts

| Metric | Value |
|--------|-------|
| **Free Credits** | 20/month (trial AI gen enabled) |
| **Entry Paid Plan** | $40/month (600 credits) |
| **Best Value Plan** | Pro - $120/month (1000 credits) |
| **Credits Per Dollar (Basic)** | 15 credits |
| **Free → Basic Increase** | 20 → 600 credits (30x more) |

## Feature Gates

### AI Video Generation
- **Free**: Trial enabled (20 credits)
- **Basic+**: Full access

### Video Upload
- **Free**: ❌ Locked
- **Basic+**: ✅ Enabled

### Schedule Upload
- **Free/Basic**: ❌ Locked
- **Growth+**: ✅ Enabled

### Unlimited Video Editor
- **Free/Basic**: ❌ Limited
- **Growth+**: ✅ Unlimited

## Clerk Plan IDs

```typescript
PLANS.FREE    = 'free_user_plan'
PLANS.BASIC   = 'basic_plan'
PLANS.GROWTH  = 'growth_plan'
PLANS.PRO     = 'pro_plan'
```

## Credit Features

```typescript
CREDITS_20    = '20_credits'    // Free
CREDITS_600   = '600_credits'   // Basic
CREDITS_800   = '800_credits'   // Growth
CREDITS_1000  = '1000_credits'  // Pro
```

## Key Features

```typescript
TRIAL_AI_VIDEO_GEN       = 'trial_ai_video_gen'
AI_VIDEO_GEN             = 'ai_video_gen'
UPLOAD_VIDEO             = 'upload_video'
SCHEDULE_UPLOAD          = 'schedule_upload'
LIMITED_VIDEO_EDITOR     = 'limited_video_editor'
UNLIMITED_VIDEO_EDITOR   = 'unlimited_video_editor'
```

## Code Locations

| What | Where |
|------|-------|
| Pricing UI | `src/components/pricing/pricing-table.tsx` |
| Pricing Page | `src/app/pricing/page.tsx` |
| Constants | `src/lib/billing-constants.ts` |
| Documentation | `PRICING_UPDATE_COMPLETE.md` |

## Common Tasks

### Update Free Plan Credits
```typescript
// src/lib/billing-constants.ts
CREDITS_20: '20_credits',

// src/components/pricing/pricing-table.tsx
{ text: "20 AI credits/month", included: true }
```

### Update Plan Price
```typescript
// src/components/pricing/pricing-table.tsx
{
  price: "$40",  // Change here
  priceDetail: "per month"
}
```

### Add New Feature
```typescript
// 1. Add to billing-constants.ts
NEW_FEATURE: 'new_feature'

// 2. Add to pricing-table.tsx features array
{ text: "New Feature", included: true, highlight: true }
```

## FAQ Quick Answers

**Q: How many credits does the free plan have?**  
A: 20 AI credits/month with trial AI video generation enabled

**Q: What's the cheapest paid plan?**  
A: Basic plan at $40/month with 600 credits

**Q: Can free users generate AI videos?**  
A: Yes! Trial AI video generation is enabled (20 credits/month)

**Q: Do credits roll over?**  
A: No, credits reset monthly

**Q: What's the best value?**  
A: Pro plan - $120/month for 1000 credits + all features

---

**Last Updated**: November 2, 2025  
**Version**: 2.0 (Free Plan Update)

