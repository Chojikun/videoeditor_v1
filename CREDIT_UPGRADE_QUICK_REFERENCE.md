# 🚀 Credit Upgrade - Quick Reference

## ✅ What Changed

**The upgrade logic now ADDS the full new plan credits to your existing balance, not just the difference.**

---

## 📊 Quick Examples

| Scenario | Before Upgrade | After Upgrade | Total Credits |
|----------|---------------|---------------|---------------|
| Free → Basic | 20 credits | Basic (400) | **420** credits |
| Free → Growth | 20 credits | Growth (800) | **820** credits |
| Free → Pro | 20 credits | Pro (1000) | **1020** credits |
| Basic → Growth | 400 credits | Growth (800) | **1200** credits |
| Basic → Pro | 400 credits | Pro (1000) | **1400** credits |
| Growth → Pro | 800 credits | Pro (1000) | **1800** credits |

---

## 🔑 Key Rules

### Upgrades ⬆️
```
New Total = Current Balance + New Plan Credits
```

**Example**: 
- You have 5 credits left from Free plan (used 15)
- You upgrade to Basic (400 credits)
- **You get: 5 + 400 = 405 credits** ✅

### Downgrades ⬇️
```
Credits = Unchanged (preserved until next reset)
```

**Example**:
- You have 800 credits on Pro plan
- You downgrade to Basic (400 credits)
- **You keep: 800 credits** ✅
- Next monthly reset: You'll get 400 credits

### Monthly Reset 🔄
```
New Total = Plan Credits + Purchased Credits
```

**Example**:
- Basic plan: 400 credits/month
- You have 50 plan credits + 100 purchased = 150 total
- After reset: **400 + 100 = 500 credits** ✅
- (Plan refreshes, purchased never expires)

---

## 💎 Purchased Credits

**Purchased credits NEVER expire and are NEVER affected by:**
- ✅ Plan upgrades
- ✅ Plan downgrades  
- ✅ Monthly resets

**Example**:
- Free plan: 20 credits
- Purchase: 100 credits
- Total: 120 credits
- Upgrade to Basic: **120 + 400 = 520 credits** ✅
- (Your 100 purchased credits are preserved)

---

## 🧪 Test It

### Step 1: Check Current Credits
```bash
# In your app, check dashboard
# or via API:
curl http://localhost:3000/api/credits
```

### Step 2: Note Your Balance
```
Example: 20 credits on Free plan
```

### Step 3: Upgrade Plan
```
Via Clerk dashboard or your billing page
```

### Step 4: Check New Credits
```
Should be: Old Balance + New Plan Credits
Example: 20 + 400 = 420 credits ✅
```

---

## 📝 What You'll See

### Upgrade Log (in server console)
```
✨ Plan upgraded from 20 to 400 credits. Added 400 credits to existing balance.
```

### Downgrade Log (in server console)
```
⚠️ Plan downgraded from 1000 to 400 credits. Existing credits preserved until next reset.
```

---

## ✅ Summary

- **Upgrades**: Get the **FULL** new plan credits added to your balance
- **Downgrades**: Keep your existing credits (no immediate loss)
- **Purchased Credits**: Never expire, stack with plan credits
- **Monthly Resets**: Refresh plan credits only

**Result**: Generous credit system that rewards upgrading! 🎉

---

## 📚 More Info

- Full examples: `CREDIT_UPGRADE_CALCULATION_EXAMPLES.md`
- Fix details: `CREDIT_UPGRADE_FIX_SUMMARY.md`
- System guide: `CREDIT_SYSTEM_GUIDE.md`

