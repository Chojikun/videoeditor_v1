# 🧪 Test Credit Upgrade - Quick Guide

## ✅ The Fix is Complete!

Credits will now update **immediately** when you upgrade your plan.

---

## 🚀 How to Test Right Now

### Step 1: Check Your Current Credits

1. Go to **Dashboard** (`/dashboard`)
2. Look at the **"AI Credits"** widget
3. **Note your current credits** (e.g., 20 credits on Free plan)

**Screenshot Location**: Top right section, violet card with sparkle icon

---

### Step 2: Upgrade Your Plan

1. Click the **"Buy More Credits →"** button in the credit widget
   - OR go to `/pricing`
2. Click **"Upgrade"** on any plan (e.g., Basic plan)
3. The upgrade button will trigger the `updateSubscription` function

---

### Step 3: See Credits Update Immediately

1. **Dashboard automatically refreshes**
2. **Credit widget updates** with new balance
3. **Expected Results**:

| Upgrade From | Upgrade To | Old Credits | New Credits |
|--------------|------------|-------------|-------------|
| Free (20) | Basic (400) | 20 | **420** |
| Free (20) | Growth (800) | 20 | **820** |
| Free (20) | Pro (1000) | 20 | **1020** |
| Basic (400) | Growth (800) | 400 | **1200** |
| Basic (400) | Pro (1000) | 400 | **1400** |
| Growth (800) | Pro (1000) | 800 | **1800** |

---

## 🔍 What to Look For

### ✅ Success Indicators

1. **Dashboard Credits Update**:
   - Credit widget shows new total immediately
   - No need to refresh page

2. **Console Logs** (Check browser DevTools → Console):
   ```
   ✅ Subscription updated successfully
   💎 Updated credits for user@example.com: free_user_plan → basic_plan
   ✨ Plan upgraded from 20 to 400 credits. Added 400 credits to existing balance.
   ```

3. **MongoDB** (Check if you have access):
   ```javascript
   db.credits.findOne({ userEmail: "your@email.com" })
   
   // Should show:
   {
     planType: "basic_plan",
     planCredits: 400,
     credits: 420  // Your old balance + 400
   }
   ```

### ❌ If Credits Don't Update

1. **Check Console Logs**:
   - Look for any error messages
   - Should see `💎 Updated credits for...`

2. **Verify Subscription Updated**:
   - Go to Clerk Dashboard → Users → Your User → Metadata
   - Should see both `subscriptionPlan` AND `plan` fields

3. **Refresh Dashboard**:
   - Sometimes browser needs manual refresh
   - Hard refresh: `Cmd+Shift+R` (Mac) or `Ctrl+Shift+R` (Windows)

---

## 📊 Example Test Scenario

### Test: Free → Basic Upgrade

**Initial State**:
```
Plan: Free User Plan
Credits: 20
```

**Action**: Click "Upgrade to Basic"

**Expected Console Output**:
```
🔄 Updating subscription: { userId, newPlan: 'basic_plan', ... }
✅ Subscription updated successfully
💎 Updated credits for user@example.com: free_user_plan → basic_plan
✨ Plan upgraded from 20 to 400 credits. Added 400 credits to existing balance.
```

**Expected Dashboard**:
```
AI Credits: 420
Plan: 400/month
```

---

## 🐛 Troubleshooting

### Issue: Credits Still Not Updating

**Check 1: MongoDB Connection**
```bash
# Verify MONGODB_URI in .env.local
echo $MONGODB_URI

# Or check in your .env.local file
cat .env.local | grep MONGODB
```

**Check 2: Clerk Configuration**
- Make sure you're signed in with a real Clerk account
- Check Clerk Dashboard for user metadata

**Check 3: Server Logs**
```bash
# If running dev server, check terminal output
npm run dev

# Look for:
# ✅ Subscription updated successfully
# 💎 Updated credits for...
```

### Issue: Page Doesn't Refresh

**Solution**: The code already includes `revalidatePath("/dashboard")`, but if needed:
```typescript
// Manual refresh in browser
window.location.reload();
```

---

## 🎯 What Changed (Technical)

### Before Fix
```typescript
// Clerk metadata only had 'subscriptionPlan'
publicMetadata: {
  subscriptionPlan: "basic_plan",  // ✅
  // ❌ No 'plan' field for webhook
}

// Webhook looked for 'plan' field
const plan = event.data.public_metadata?.plan  // ❌ undefined

// Result: Webhook couldn't update credits
```

### After Fix
```typescript
// Clerk metadata now has BOTH fields
publicMetadata: {
  subscriptionPlan: "basic_plan",  // ✅ For UI
  plan: "basic_plan",              // ✅ For webhook
}

// PLUS: Direct credit update in subscription action
await credits.updatePlanCredits(validatedInput.plan);
// Result: Credits update immediately! ✅
```

---

## 📝 Quick Checklist

Before testing:
- [ ] MongoDB is running and connected
- [ ] User is signed in with Clerk
- [ ] Dashboard is accessible
- [ ] Current credits are visible

During test:
- [ ] Click upgrade button
- [ ] See console logs
- [ ] Dashboard refreshes
- [ ] Credits update immediately

After test:
- [ ] Verify new credit balance
- [ ] Check plan details
- [ ] Try using credits (optional)

---

## 🎉 Expected Behavior

**What You Should See**:

1. **Click upgrade** → Button shows loading state
2. **~2 seconds** → Success message or redirect
3. **Dashboard loads** → Credit widget shows NEW balance
4. **Console logs** → Success messages appear

**Formula**:
```
New Credits = Old Credits + New Plan Credits
```

**Examples**:
- Free (20 remaining) + Basic (400) = **420 credits**
- Basic (250 remaining) + Growth (800) = **1050 credits**
- Growth (600 remaining) + Pro (1000) = **1600 credits**

---

## 💡 Pro Tips

1. **Open DevTools First**:
   - Press `F12` or `Cmd+Option+I` (Mac)
   - Go to Console tab
   - Watch logs as you upgrade

2. **Test Multiple Upgrades**:
   ```
   Free → Basic → Growth → Pro
   
   Expected progression:
   20 → 420 → 1220 → 2220 credits
   ```

3. **Check MongoDB** (if accessible):
   ```bash
   # Connect to MongoDB
   mongo "your_connection_string"
   
   # Check credits
   db.credits.findOne({ userEmail: "your@email.com" })
   ```

---

## 📞 Need Help?

If credits still don't update after testing:

1. **Check all console logs** (browser + server)
2. **Verify MongoDB connection**
3. **Check Clerk user metadata**
4. **Try hard refresh** (`Cmd+Shift+R`)
5. **Check terminal** for error messages

---

## ✅ Success Criteria

Test passes if:
- ✅ Credits update immediately after upgrade
- ✅ Console shows success logs
- ✅ Dashboard displays new credit balance
- ✅ MongoDB record updated
- ✅ Can use new credits for AI operations

---

## 🚀 Ready to Test!

1. Open Dashboard
2. Note current credits
3. Click upgrade
4. Watch credits increase immediately!

**Expected Result**: Credits = Old Balance + New Plan Credits ✅

Go test it now! 🎉

