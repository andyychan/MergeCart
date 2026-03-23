# Manual Testing Guide - Run Tests Yourself

## 📋 Prerequisites

1. ✅ Build the extension: `npm run build`
2. ✅ Load unpacked extension in Chrome at `chrome://extensions/`
3. ✅ Have product pages open for each merchant
4. ✅ Have DevTools open (F12)

---

## 🧪 How to Run the Tests

### Step 1: Load the Test Script
1. Navigate to a product page on any merchant (e.g., amazon.com/dp/...)
2. Open DevTools: Press **F12**
3. Go to **Console** tab
4. Copy entire contents of `/test-parsers.js`
5. Paste into console and press Enter

### Step 2: See Test Results
The script will auto-detect which merchant site you're on and run appropriate tests.

You'll see output like:
```
🧪 Starting MergCart Parser Tests...

📍 Detected: Amazon

[Amazon] JSON-LD: ✅ PASS { title: "...", price: 29.99, image: "...", currency: "USD" }
[Amazon] DOM Selectors: ✅ PASS { title: "...", price: "29.99", image: "..." }
[Amazon] OpenGraph: ✅ PASS { title: "...", price: "29.99", image: "..." }

📊 Summary: 3/3 tests passed
```

### Step 3: Repeat for Each Merchant
Test on product pages from:
- [ ] Amazon (amazon.com/dp/...)
- [ ] IKEA (ikea.com/.../products/...)
- [ ] Walmart (walmart.com/ip/...)
- [ ] Costco (costco.com/product/...)
- [ ] Etsy (etsy.com/listing/...)

---

## 🔍 What Each Test Checks

### Amazon Tests
1. **JSON-LD** - Looks for structured product data in page scripts
2. **DOM Selectors** - Finds product title, price, image via CSS selectors
3. **OpenGraph** - Reads from meta tags (og:title, og:price, etc.)

### IKEA Tests
1. **JSON-LD** - Structured product data
2. **data-testid Selectors** - IKEA-specific attribute selectors

### Walmart Tests
1. **JSON-LD** - Structured product data
2. **data-testid Selectors** - Walmart-specific attribute selectors

### Costco Tests
1. **JSON-LD** - Checks for "Call for Price" items (should be rejected)

### Etsy Tests
1. **JSON-LD** - Primary extraction strategy
2. **data-testid Selectors** - Etsy-specific attributes

---

## ✅ What to Look For

### ✅ SUCCESS Indicators
- Each test shows: `✅ PASS`
- Data fields are populated: title, price, image, currency
- Summary shows: `3/3 tests passed` (or similar)

### ❌ FAILURE Indicators
- Test shows: `❌ FAIL`
- Fields are null/undefined
- No results in summary

### 🔧 What to Do if Tests Fail

**If JSON-LD fails:**
1. Open DevTools → Elements tab
2. Press Ctrl+F (Cmd+F on Mac)
3. Search for: `application/ld+json`
4. If found: JSON-LD exists, try other strategies
5. If not found: Site doesn't use JSON-LD, rely on selectors

**If DOM selectors fail:**
1. Right-click product title → "Inspect"
2. Note the CSS class/id used
3. Check against parser file (e.g., `src/content/amazon.ts`)
4. May need to update selectors if site redesigned

**If OpenGraph fails:**
1. View page source (Ctrl+U)
2. Search for: `og:title`, `og:price`, `og:image`
3. If found: OG meta tags exist
4. If not: Site doesn't use OG tags

---

## 🎯 Manual Test Cases

### Test Case 1: Basic Detection
**For each merchant:**
1. Navigate to a product page
2. Run test script
3. ✅ Verify: All 3 strategies show results
4. ✅ Verify: At least 1 strategy returns title + price + image

### Test Case 2: Fallback Strategy
**For Amazon (as example):**
1. Open DevTools → Elements
2. Find the `<h1>` tag with product title
3. In console, hide it temporarily: `document.querySelector('h1').style.display = 'none'`
4. Re-run test script
5. ✅ Verify: Still finds title via OpenGraph or other selectors

### Test Case 3: Multiple Products
1. Open 2-3 different product pages from same merchant
2. Run test script on each
3. ✅ Verify: All pages return correct data for their products

### Test Case 4: Edge Cases

**Amazon - Variant Page:**
- Navigate to product with variants (colors, sizes)
- Select different variant
- Re-run test
- ✅ Verify: Correct variant price shown

**IKEA - Slow Network:**
- Open DevTools → Network
- Set throttle to "Slow 3G"
- Refresh page
- Run test script **immediately** (before JS finishes)
- ✅ Verify: Eventually returns data (retry logic)

**Walmart - Price Range:**
- Find item with price range in title
- Run test
- ✅ Verify: Lowest price captured

**Costco - Call for Price:**
- Find item with "Call for Price"
- Run test
- ✅ Verify: Returns null or indicates no price

**Etsy - Currency:**
- Check product price
- Run test
- ✅ Verify: Currency correctly detected (usually USD)

---

## 📊 Creating Test Report

Copy & modify this template:

```markdown
## Test Report - [Date]

### Environment
- Chrome Version: [X.XX]
- Extension: MergCart v2
- Test Date: [Date]

### Amazon
- [ ] JSON-LD: ✅ / ❌ 
  - Data: Title: [✓/✗], Price: [✓/✗], Image: [✓/✗]
- [ ] DOM Selectors: ✅ / ❌
  - Data: Title: [✓/✗], Price: [✓/✗], Image: [✓/✗]
- [ ] OpenGraph: ✅ / ❌
  - Data: Title: [✓/✗], Price: [✓/✗], Image: [✓/✗]

### IKEA
- [ ] JSON-LD: ✅ / ❌
  - Data: Title: [✓/✗], Price: [✓/✗]
- [ ] data-testid Selectors: ✅ / ❌
  - Data: Title: [✓/✗], Price: [✓/✗]

### Walmart
- [ ] JSON-LD: ✅ / ❌
  - Data: Title: [✓/✗], Price: [✓/✗]
- [ ] data-testid Selectors: ✅ / ❌
  - Data: Title: [✓/✗], Price: [✓/✗]

### Costco
- [ ] JSON-LD: ✅ / ❌
  - Data: Title: [✓/✗], Price: [✓/✗]
  - Rejects "Call for Price": [✓/✗]

### Etsy
- [ ] JSON-LD: ✅ / ❌
  - Data: Title: [✓/✗], Price: [✓/✗]
- [ ] data-testid Selectors: ✅ / ❌
  - Data: Title: [✓/✗], Price: [✓/✗]

### Overall Summary
- Tests Passed: X/X
- Issues Found: [List any]
- Recommendations: [List any improvements]
```

---

## 🐛 Debugging Failed Tests

### If a test returns null:

1. **Check if element exists:**
   ```javascript
   // For Amazon example
   document.querySelector('h1 span#productTitle')  // Should not be null
   document.querySelector('[data-testid="product-title"]')  // Try alt selector
   ```

2. **Check page structure:**
   - Open Elements tab (F12)
   - Search for expected selectors
   - Verify they match parser code

3. **Check JSON-LD:**
   ```javascript
   const scripts = document.querySelectorAll('script[type="application/ld+json"]');
   console.log(scripts.length);  // Should be > 0
   scripts[0]?.textContent  // Should show JSON data
   ```

4. **Check OpenGraph:**
   ```javascript
   document.querySelector('meta[property="og:title"]')?.content
   document.querySelector('meta[property="og:price:amount"]')?.content
   document.querySelector('meta[property="og:image"]')?.content
   ```

---

## 🎯 Success Criteria

### Minimum Success
✅ At least 1 extraction strategy works per merchant  
✅ Title, price, image all populated  
✅ No JavaScript errors in console  

### Good Success
✅ At least 2 extraction strategies work  
✅ All fields populated via primary strategy  
✅ Fallback strategies available if primary fails  

### Excellent Success
✅ All 3+ strategies work  
✅ All fields populated from multiple sources  
✅ Handles edge cases (price ranges, currencies, etc.)  
✅ No errors or warnings in console  

---

## 📝 Reporting Issues

If a test fails, collect:
1. Which merchant?
2. Which extraction strategy failed?
3. What was expected vs actual?
4. Screenshot of DevTools showing actual HTML
5. URL of tested product

Example:
```
Issue: Amazon JSON-LD test failed
Expected: { title: "...", price: 29.99, ... }
Actual: null
URL: https://www.amazon.com/dp/B0CL4N8ZCH
Root Cause: Script type="application/ld+json" not found on page
Solution: Use DOM selector fallback instead
```

---

## ✅ Checklist Before Declaring Success

- [ ] Built extension with `npm run build`
- [ ] Loaded unpacked extension in Chrome
- [ ] Ran test script on 5 different merchants
- [ ] Recorded results for each merchant
- [ ] Verified at least 1 extraction strategy works per merchant
- [ ] Tested fallback strategies (disabled primary, verified backup)
- [ ] Tested edge cases (price ranges, currencies, etc.)
- [ ] No critical errors in console
- [ ] All tests passing (or documented failures)
- [ ] Created test report

---

## 🚀 Next Steps After Testing

1. If tests pass: Extension is working! 🎉
   - Try adding items to cart via popup
   - Verify storage works (items persist after reload)
   - Test on multiple merchants simultaneously

2. If tests fail:
   - Identify which selectors need updating
   - Check if site HTML structure changed
   - Update parsers in `src/content/`
   - Rebuild and re-test

3. If adding 6th merchant:
   - Use same testing approach
   - Create corresponding test function
   - Add to test script
   - Run before merging

---

## 💡 Tips for Success

- Test during different times of day (sites sometimes A/B test layouts)
- Test on both desktop and mobile versions
- Test in Incognito mode (avoid login/cache issues)
- Use different products (not just featured items)
- Check browser console for any errors
- Keep test results for regression testing later

Good luck! 🧪

