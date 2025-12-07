# Credit Upgrade Calculation - Examples & Tests

## ✅ New Upgrade Logic

When a user upgrades their plan, they receive the **FULL** new plan's credits **ADDED** to their existing balance.

### Formula
```
New Total Credits = Current Credits + New Plan Credits
```

## 📊 Upgrade Scenarios

### Scenario 1: Free → Basic (Full Credits Remaining)

**Before Upgrade**:
- Plan: Free (20 credits/month)
- Current Credits: 20
- Purchased Credits: 0

**After Upgrade to Basic**:
- Plan: Basic (400 credits/month)
- Current Credits: **20 + 400 = 420** ✅
- Purchased Credits: 0

**Calculation**:
```
20 (existing) + 400 (basic plan) = 420 total credits
```

---

### Scenario 2: Free → Basic (Partial Credits Used)

**Before Upgrade**:
- Plan: Free (20 credits/month)
- Current Credits: 5 (used 15 credits)
- Purchased Credits: 0

**After Upgrade to Basic**:
- Plan: Basic (400 credits/month)
- Current Credits: **5 + 400 = 405** ✅
- Purchased Credits: 0

**Calculation**:
```
5 (remaining) + 400 (basic plan) = 405 total credits
```

---

### Scenario 3: Free → Growth

**Before Upgrade**:
- Plan: Free (20 credits/month)
- Current Credits: 20
- Purchased Credits: 0

**After Upgrade to Growth**:
- Plan: Growth (800 credits/month)
- Current Credits: **20 + 800 = 820** ✅
- Purchased Credits: 0

**Calculation**:
```
20 (existing) + 800 (growth plan) = 820 total credits
```

---

### Scenario 4: Free → Pro

**Before Upgrade**:
- Plan: Free (20 credits/month)
- Current Credits: 20
- Purchased Credits: 0

**After Upgrade to Pro**:
- Plan: Pro (1000 credits/month)
- Current Credits: **20 + 1000 = 1020** ✅
- Purchased Credits: 0

**Calculation**:
```
20 (existing) + 1000 (pro plan) = 1020 total credits
```

---

### Scenario 5: Basic → Growth

**Before Upgrade**:
- Plan: Basic (400 credits/month)
- Current Credits: 250 (used 150 credits)
- Purchased Credits: 0

**After Upgrade to Growth**:
- Plan: Growth (800 credits/month)
- Current Credits: **250 + 800 = 1050** ✅
- Purchased Credits: 0

**Calculation**:
```
250 (remaining) + 800 (growth plan) = 1050 total credits
```

---

### Scenario 6: Basic → Pro

**Before Upgrade**:
- Plan: Basic (400 credits/month)
- Current Credits: 400
- Purchased Credits: 0

**After Upgrade to Pro**:
- Plan: Pro (1000 credits/month)
- Current Credits: **400 + 1000 = 1400** ✅
- Purchased Credits: 0

**Calculation**:
```
400 (existing) + 1000 (pro plan) = 1400 total credits
```

---

### Scenario 7: Growth → Pro

**Before Upgrade**:
- Plan: Growth (800 credits/month)
- Current Credits: 600
- Purchased Credits: 0

**After Upgrade to Pro**:
- Plan: Pro (1000 credits/month)
- Current Credits: **600 + 1000 = 1600** ✅
- Purchased Credits: 0

**Calculation**:
```
600 (remaining) + 1000 (pro plan) = 1600 total credits
```

---

## 🔄 Downgrade Scenarios

When downgrading, existing credits are **PRESERVED** until the next monthly reset.

### Scenario 8: Pro → Basic (Downgrade)

**Before Downgrade**:
- Plan: Pro (1000 credits/month)
- Current Credits: 800
- Purchased Credits: 0

**After Downgrade to Basic**:
- Plan: Basic (400 credits/month)
- Current Credits: **800** (unchanged) ✅
- Purchased Credits: 0

**Behavior**:
- Credits NOT removed immediately
- User keeps their 800 credits
- Next monthly reset will give 400 credits (new plan amount)

---

## 💎 Scenarios with Purchased Credits

### Scenario 9: Free → Basic (With Purchased Credits)

**Before Upgrade**:
- Plan: Free (20 credits/month)
- Current Credits: 70
  - Plan Credits: 20
  - Purchased Credits: 50
- Purchased Credits: 50

**After Upgrade to Basic**:
- Plan: Basic (400 credits/month)
- Current Credits: **70 + 400 = 470** ✅
  - Plan Credits: 400
  - Purchased Credits: 50 (never expires)
- Purchased Credits: 50

**Calculation**:
```
70 (existing: 20 plan + 50 purchased) + 400 (basic plan) = 470 total credits
```

---

### Scenario 10: Basic → Growth (With Purchased Credits)

**Before Upgrade**:
- Plan: Basic (400 credits/month)
- Current Credits: 550
  - Plan Credits: 400
  - Purchased Credits: 150
- Purchased Credits: 150

**After Upgrade to Growth**:
- Plan: Growth (800 credits/month)
- Current Credits: **550 + 800 = 1350** ✅
  - Plan Credits: 800
  - Purchased Credits: 150 (never expires)
- Purchased Credits: 150

**Calculation**:
```
550 (existing: 400 plan + 150 purchased) + 800 (growth plan) = 1350 total credits
```

---

## 📅 Monthly Reset Behavior

### Scenario 11: Monthly Reset (No Upgrade)

**Before Reset**:
- Plan: Basic (400 credits/month)
- Current Credits: 50
- Purchased Credits: 100

**After Monthly Reset**:
- Plan: Basic (400 credits/month)
- Current Credits: **400 + 100 = 500** ✅
  - Plan Credits: 400 (refreshed)
  - Purchased Credits: 100 (never expires)
- Purchased Credits: 100

**Behavior**:
- Plan credits refresh to 400
- Purchased credits persist
- Total = Plan Credits + Purchased Credits

---

## 🧪 Test Cases Summary

| Scenario | From Plan | From Credits | To Plan | Expected Credits | Formula |
|----------|-----------|--------------|---------|------------------|---------|
| 1 | Free (20) | 20 | Basic (400) | 420 | 20 + 400 |
| 2 | Free (20) | 5 | Basic (400) | 405 | 5 + 400 |
| 3 | Free (20) | 20 | Growth (800) | 820 | 20 + 800 |
| 4 | Free (20) | 20 | Pro (1000) | 1020 | 20 + 1000 |
| 5 | Basic (400) | 250 | Growth (800) | 1050 | 250 + 800 |
| 6 | Basic (400) | 400 | Pro (1000) | 1400 | 400 + 1000 |
| 7 | Growth (800) | 600 | Pro (1000) | 1600 | 600 + 1000 |
| 8 (Downgrade) | Pro (1000) | 800 | Basic (400) | 800 | No change |
| 9 (With Purchase) | Free (20) | 70 | Basic (400) | 470 | 70 + 400 |
| 10 (With Purchase) | Basic (400) | 550 | Growth (800) | 1350 | 550 + 800 |

---

## 💡 Key Behaviors

### Upgrades ⬆️
- ✅ **ADD** full new plan credits to existing balance
- ✅ Immediate credit boost
- ✅ Purchased credits are preserved
- ✅ User never loses credits on upgrade

### Downgrades ⬇️
- ✅ Existing credits **PRESERVED**
- ✅ No immediate credit removal
- ✅ New plan credits apply on next monthly reset
- ✅ Purchased credits always preserved

### Monthly Resets 🔄
- ✅ Plan credits refresh to plan amount
- ✅ Purchased credits **NEVER** reset
- ✅ Total = Plan Credits + Purchased Credits

### Purchased Credits 💎
- ✅ **NEVER** expire
- ✅ **NEVER** reset
- ✅ Persist through upgrades/downgrades
- ✅ Stack with plan credits

---

## 🔍 Implementation Details

### Code Location
`src/db/credit-schema.ts` - `updatePlanCredits()` method

### Upgrade Logic
```typescript
if (newPlanCredits > oldPlanCredits) {
  // Upgrade: Add the full new plan credits to current balance
  this.credits += newPlanCredits;
}
```

### Downgrade Logic
```typescript
else if (newPlanCredits < oldPlanCredits) {
  // Downgrade: Keep existing credits but update plan credits for next reset
  // Don't remove credits immediately - let them use what they have
}
```

---

## 🧪 How to Test

### Manual Test in MongoDB

```javascript
// Test Upgrade: Free → Basic
const user = await Credit.findOne({ userEmail: "test@example.com" });

console.log("BEFORE:", {
  plan: user.planType,
  planCredits: user.planCredits,
  currentCredits: user.credits,
});

// Upgrade to Basic
await user.updatePlanCredits('basic_plan');

console.log("AFTER:", {
  plan: user.planType,
  planCredits: user.planCredits,
  currentCredits: user.credits,
});

// Expected:
// BEFORE: { plan: 'free_user_plan', planCredits: 20, currentCredits: 20 }
// AFTER: { plan: 'basic_plan', planCredits: 400, currentCredits: 420 }
```

### Test via Webhook

1. Sign up with Free plan
2. Check credits: should be 20
3. Upgrade to Basic in Clerk dashboard
4. Webhook triggers `updatePlanCredits('basic_plan')`
5. Check credits: should be 20 + 400 = 420 ✅

---

## 📊 Console Logs

The system now logs upgrade/downgrade actions:

### Upgrade Log
```
✨ Plan upgraded from 20 to 400 credits. Added 400 credits to existing balance.
```

### Downgrade Log
```
⚠️ Plan downgraded from 1000 to 400 credits. Existing credits preserved until next reset.
```

---

## ✅ Summary

The new credit calculation ensures:

1. ✅ Upgrades ADD full new plan credits to existing balance
2. ✅ Users get immediate credit boost on upgrade
3. ✅ Downgrades preserve existing credits
4. ✅ Purchased credits never expire or reset
5. ✅ Monthly resets refresh plan credits only
6. ✅ All scenarios properly logged for debugging

**Example**:
- Free (20) with 15 remaining → Upgrade to Basic (400) = **415 credits**
- Free (20) with 20 remaining → Upgrade to Basic (400) = **420 credits**
- Basic (400) with 400 remaining → Upgrade to Pro (1000) = **1400 credits**

This provides excellent value to upgrading users! 🎉

