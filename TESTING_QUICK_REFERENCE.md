# Quick Testing Reference Card

## 🚀 Quick Start (5 Minutes)

```bash
# 1. Build the extension
npm run build

# 2. Load in Chrome
# • Open chrome://extensions/
# • Enable "Developer mode" (top right)
# • Click "Load unpacked"
# • Select the extension directory

# 3. Copy test script (from test-parsers.js)
# • Open DevTools (F12) on any product page
# • Go to Console tab
# • Paste test script and press Enter
# • See results!
```

---

## ✅ Quick Test Matrix

| Merchant | Test URL | JSON-LD | Selectors | OpenGraph | Expected Result |
|----------|----------|---------|-----------|-----------|-----------------|
| Amazon | amazon.com/dp/[ASIN] | ✅ | ✅ | ✅ | Title, Price, Image |
| IKEA | ikea.com/.../products/... | ✅ | ✅ | ✅ | Title, Price, Image |
| Walmart | walmart.com/ip/... | ✅ | ✅ | ✅ | Title, Price, Image |
| Costco | costco.com/product/... | ✅ | ⚠️ | ✅ | Title, Price (or null) |
| Etsy | etsy.com/listing/... | ✅ | ✅ | ✅ | Title, Price, Image |

---

## 🧪 Console Test Commands

### Detect Site Type
```javascript
window.location.hostname
// "www.amazon.com" → Amazon
// "www.ikea.com" → IKEA
// etc.
```

### Test JSON-LD Exists
```javascript
const scripts = document.querySelectorAll('script[type="application/ld+json"]');
console.log(scripts.length > 0 ? "✅ Found" : "❌ Not found");
```

### Parse JSON-LD Data
```javascript
const scripts = document.querySelectorAll('script[type="application/ld+json"]');
scripts.forEach((s, i) => console.log(i, JSON.parse(s.textContent)));
```

### Find DOM Selectors
```javascript
// Amazon example
document.querySelector('h1 span#productTitle')?.textContent
document.querySelector('.a-price-whole')?.textContent
document.querySelector('meta[property="og:title"]')?.content
```

### Check All Meta Tags
```javascript
const metas = document.querySelectorAll('meta');
Array.from(metas).forEach(m => {
  if (m.getAttribute('property')?.includes('og:')) {
    console.log(m.getAttribute('property'), m.getAttribute('content'));
  }
});
```

### Test Price Parsing
```javascript
// Simulate price parsing
const prices = [
  "$19.99",
  "€19,99",
  "$15.99 - $25.99",
  "kr 399",
  "$99.99/month"
];
prices.forEach(p => console.log(`Parse "${p}"`));
```

---

## 📋 Expected Test Output

### ✅ SUCCESS
```
🧪 Starting MergCart Parser Tests...

📍 Detected: Amazon

[Amazon] JSON-LD: ✅ PASS { 
  title: "Sample Product Title", 
  price: 29.99, 
  image: "https://...", 
  currency: "USD" 
}
[Amazon] DOM Selectors: ✅ PASS { 
  title: "Sample Product Title", 
  price: "29.99", 
  image: "https://..." 
}
[Amazon] OpenGraph: ✅ PASS { 
  title: "Sample Product Title", 
  price: "29.99", 
  image: "https://..." 
}

📊 Summary: 3/3 tests passed
```

### ❌ FAILURE
```
[Amazon] JSON-LD: ❌ FAIL null
[Amazon] DOM Selectors: ❌ FAIL { title: null, price: null }
[Amazon] OpenGraph: ❌ FAIL { title: null, price: null }

📊 Summary: 0/3 tests passed
```

---

## 🔍 Troubleshooting Quick Fixes

| Problem | Quick Fix |
|---------|-----------|
| No JSON-LD found | Check if site uses structured data (most e-commerce do) |
| DOM selectors fail | Site may have redesigned, update selectors in parser file |
| OpenGraph missing | Less common, but fallback to DOM selectors |
| Price shows as null | May be lazy-loaded, wait for JS or use retry logic |
| Currency not detected | Check if currency symbol is supported in pricing.ts |
| "Call for Price" item | Expected to fail on Costco - this is correct behavior |

---

## 💾 Save Test Results

After running tests, save output:

```javascript
// In console, run this to copy results
console.log(JSON.stringify(TestRunner.results, null, 2));
// Then Ctrl+C to copy to clipboard
// Paste into notepad for records
```

---

## 📊 Testing Progress Tracker

```
TESTING CHECKLIST:
- [ ] Amazon: JSON-LD ✅ | Selectors ✅ | OpenGraph ✅
- [ ] IKEA: JSON-LD ✅ | Selectors ✅ | OpenGraph ✅
- [ ] Walmart: JSON-LD ✅ | Selectors ✅ | OpenGraph ✅
- [ ] Costco: JSON-LD ✅ | Rejects "Call for Price" ✅
- [ ] Etsy: JSON-LD ✅ | Selectors ✅ | OpenGraph ✅

EDGE CASES:
- [ ] Amazon: Variant page extraction works
- [ ] IKEA: SPA rendering handled (retry logic)
- [ ] Walmart: Price range parsed correctly
- [ ] Costco: "Call for Price" rejected
- [ ] Etsy: Currency detected correctly

FINAL CHECKS:
- [ ] No console errors
- [ ] All merchants tested
- [ ] At least 1 extraction strategy per merchant works
- [ ] Fallback strategies verified
```

---

## ⏱️ Time Estimates

| Task | Time |
|------|------|
| Build extension | 2 min |
| Load in Chrome | 2 min |
| Test 1 merchant | 5 min |
| Test all 5 merchants | 25 min |
| Test edge cases | 15 min |
| Document results | 10 min |
| **TOTAL** | **~1 hour** |

---

## 🎯 Success Criteria

### Minimum (⚡ 10 min)
- [ ] 1 extraction strategy works per merchant
- [ ] Title and price both populated
- [ ] No critical errors

### Good (⏲️ 30 min)
- [ ] 2+ strategies work per merchant
- [ ] All merchants working
- [ ] Edge cases tested

### Excellent (🏆 1 hour)
- [ ] All 3+ strategies verified
- [ ] All edge cases handled
- [ ] Test report documented
- [ ] Results recorded

---

## 📱 Testing on Mobile

1. Enable remote debugging: chrome://inspect
2. Connect Android device via USB
3. Open Chrome on device
4. Allow USB debugging
5. Run same test script in Chrome DevTools

---

## 🎥 Video Walkthrough (Optional)

To create a video test report:
1. Screen record while running tests
2. Show DevTools console with results
3. Narrate what you're testing and why
4. Keep it 10-15 minutes
5. Upload as portfolio evidence

---

## 💬 Feedback Loop

After testing, ask yourself:

1. **Did tests pass?**
   - YES → Extension is working! ✅
   - NO → Need to fix selectors or investigate

2. **Did all strategies work?**
   - YES → Excellent resilience! 🎉
   - NO → But fallback works? → Still acceptable ✅

3. **Any surprises?**
   - Unexpected selectors?
   - Different data structure?
   - Update parser files and re-test

4. **Ready to ship?**
   - All merchants passing → YES 🚀
   - Some failures but understood → Document and fix
   - Major issues → Review architecture

---

## 🆘 Getting Help

If tests fail:
1. Check [TESTING_GUIDE.md](TESTING_GUIDE.md) for detailed scenarios
2. Review [QUICK_REFERENCE.md](QUICK_REFERENCE.md) for selector info
3. Read parser file (e.g., `src/content/amazon.ts`) for selector pattern
4. Check browser DevTools Elements to find actual selectors
5. Update parsers if needed and rebuild

---

**Start testing now!** 🧪

Copy test script from `test-parsers.js`, paste into console, see results! ✨

