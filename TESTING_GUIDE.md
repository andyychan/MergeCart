# MergCart v2 - Complete Testing Guide

## Pre-Testing Checklist

Before testing, ensure:
- [ ] Built extension: `npm run build`
- [ ] Load unpacked extension in Chrome at `chrome://extensions/`
- [ ] All 5 merchant tabs open in Chrome
- [ ] DevTools open for console checking
- [ ] Network throttle set to "Slow 3G" for retry logic testing

---

## Test Scenarios by Merchant

### AMAZON (amazon.com)

**Test Case 1: Basic Product Detection**
1. Navigate to: https://www.amazon.com/dp/B0CL4N8ZCH (any product)
2. Click MergCart extension icon
3. ✅ **Expected**: "Add to Cart" button appears and is clickable
4. ✅ **Product shown**: Title, price, image all populated
5. ✅ **Price format**: Shows as number with USD currency

```
Title should show full product name
Price should be a number like 29.99 or 199.00
Image should be product photo, not placeholder
```

**Test Case 2: Multiple Variants**
1. Add item to cart
2. Navigate to different Amazon product
3. Add to cart
4. Open popup
5. ✅ **Expected**: Both items listed, Amazon merchant heading groups them

**Test Case 3: Price Range Handling** (if available)
1. Find product with price range in title like "$15.99 - $19.99"
2. Add to cart
3. ✅ **Expected**: Lowest price captured (15.99), not range text

**Test Case 4: Variant Page**
1. Navigate to product with variants (colors, sizes)
2. Select different variant
3. Click extension icon
4. ✅ **Expected**: Correct variant price shown

**Test Case 5: Verify Fallback Strategy**
1. Open DevTools (F12)
2. Go to product page
3. In console, run:
   ```javascript
   const { amazonParser } = await import('src/content/amazon.ts');
   amazonParser.parseProduct(document, window.location.href)
   ```
4. ✅ **Expected**: ParsedProduct object with all fields populated

---

### IKEA (ikea.com or regional: ikea.se, ikea.de, etc.)

**Test Case 1: Regional Site Detection**
1. Test each regional domain:
   - [ ] https://www.ikea.com/us/en/p/...
   - [ ] https://www.ikea.se/sv/...
   - [ ] https://www.ikea.de/de/...
   - [ ] https://www.ikea.fr/fr/...
   - [ ] https://www.ikea.co.uk/en/...
2. ✅ **Expected**: Parser activates on all regional variants

**Test Case 2: SPA Rendering Delay**
1. Navigate to IKEA product page
2. Open DevTools, Network tab
3. Set throttling to "Slow 3G" (to simulate slow JavaScript)
4. Refresh page
5. Click extension icon **immediately** (before JS loads)
6. ✅ **Expected**: Extension waits and shows product (not blank)
7. ✅ **Price should populate** after retry logic completes

**Test Case 3: JSON-LD Extraction**
1. Open DevTools (F12), Console tab
2. Navigate to IKEA product
3. Run:
   ```javascript
   const scripts = document.querySelectorAll('script[type="application/ld+json"]');
   scripts.forEach((s, i) => console.log(i, JSON.parse(s.textContent)));
   ```
4. ✅ **Expected**: ProductSchema found in output
5. ✅ **Extension uses this data** if DOM selectors fail

**Test Case 4: Currency Detection**
1. Test regional sites with different currencies:
   - US ($), Sweden (kr), Germany (€), France (€), UK (£)
2. Add items to cart from different regions
3. ✅ **Expected**: Correct currency detected and shown for each item
   - US item: USD
   - Swedish item: SEK
   - German/French item: EUR
   - UK item: GBP

**Test Case 5: Out of Stock**
1. Find out-of-stock IKEA item
2. Click extension
3. ✅ **Expected**: Either shows as unavailable or gracefully returns null

---

### WALMART (walmart.com)

**Test Case 1: Basic Product Detection**
1. Navigate to: https://www.walmart.com/ip/... (any product)
2. Click extension
3. ✅ **Expected**: Product shows with title, price, image

**Test Case 2: Price Range Handling**
1. Find Walmart item with price range in description (e.g., clothing with sizes)
2. Add to cart
3. ✅ **Expected**: Minimum price extracted and shown (not range)
   - Example: "$15.99 - $25.99" → shows 15.99

**Test Case 3: Subscription Pricing**
1. Find Walmart item with subscription option (e.g., groceries with "Save & Subscribe")
2. Click extension (with non-subscription price selected)
3. ✅ **Expected**: Regular price shown, not subscription price
   - Example: "$99.99/month" → should extract 99.99 and handle properly

**Test Case 4: Multiple Selector Fallback**
1. Open DevTools, Styles tab
2. Disable each potential price selector one at a time:
   - data-testid="product-price"
   - .price-group
   - [class*="price"]
3. With each disabled, click extension
4. ✅ **Expected**: Extension still finds price via alternate selector

**Test Case 5: Grocery/Non-Traditional Items**
1. Search for grocery item (varies by store, may show different layout)
2. Click extension
3. ✅ **Expected**: Parses correctly even with unusual layout

---

### COSTCO (costco.com)

**Test Case 1: Regular Priced Items**
1. Navigate to: https://www.costco.com/product/... (any regular item)
2. Click extension
3. ✅ **Expected**: Title, price, image all populated

**Test Case 2: "Call for Price" Rejection**
1. Navigate to Costco item showing "Call for Price"
   (Usually larger items like furniture or special order items)
2. Click extension
3. ✅ **Expected**: Extension returns null, doesn't add to cart
4. ✅ **No error shown**, just graceful rejection

**Test Case 3: Unit Pricing**
1. Find bulk/unit-priced item (e.g., "$X.XX per lb")
2. Click extension
3. ✅ **Expected**: Base price extracted, not per-unit price
   - Example: "$19.99 per lb" → extracts 19.99

**Test Case 4: Bulk Items**
1. Add bulk item (requires quantity selection)
2. Check extension data
3. ✅ **Expected**: Base unit price shown, not quantity affected

**Test Case 5: Member Pricing**
1. If logged in as Costco member, find member-exclusive price
2. Click extension
3. ✅ **Expected**: Member price reflected in cart

---

### ETSY (etsy.com)

**Test Case 1: Basic Listing Detection**
1. Navigate to: https://www.etsy.com/listing/... (any listing)
2. Click extension
3. ✅ **Expected**: Product shows with title, price, image

**Test Case 2: SPA Rendering - Retry Logic**
1. Navigate to Etsy listing
2. Open DevTools, Network tab
3. Set throttling to "Slow 3G"
4. Refresh page
5. Click extension icon **before page fully loads**
6. Wait for retry logic to complete
7. ✅ **Expected**: Eventually shows product (not blank during loading)
8. ✅ **Price and title** populate after retry completes

**Test Case 3: Currency Localization**
1. Change Etsy location/language settings or visit from different regions
2. Check different Etsy listings
3. ✅ **Expected**: Currency detected correctly
   - US listings: USD
   - EU listings: EUR
   - UK listings: GBP
   - etc.

**Test Case 4: JSON-LD Primary Strategy**
1. Navigate to Etsy listing
2. Open DevTools console
3. Run:
   ```javascript
   const ld = document.querySelector('script[type="application/ld+json"]');
   const data = JSON.parse(ld.textContent);
   console.log(data.offers[0].price, data.offers[0].priceCurrency);
   ```
4. ✅ **Expected**: Extension uses this data (most reliable for Etsy)

**Test Case 5: Quantity Available**
1. Find Etsy item with limited quantity
2. Click extension multiple times as quantity decreases
3. ✅ **Expected**: Item still adds to cart (extension doesn't check inventory)

**Test Case 6: Digital vs Physical Items**
1. Add physical item to cart
2. Add digital item (digital download) to cart
3. ✅ **Expected**: Both work, both show in cart
4. ✅ **Digital item** shown with price despite no shipping

---

## Cross-Merchant Tests

### Test Case 1: Mixed Merchant Cart
1. Add 1 item from Amazon
2. Add 1 item from Walmart
3. Add 1 item from Etsy
4. Open popup
5. ✅ **Expected**:
   - [ ] "Amazon" merchant heading with Amazon item
   - [ ] "Walmart" merchant heading with Walmart item
   - [ ] "Etsy" merchant heading with Etsy item
   - [ ] All in same cart, properly grouped

### Test Case 2: Quantity Management
1. Add same item twice from same merchant
2. Open popup
3. ✅ **Expected**: Quantity shows as 2 (or "2x")
4. Increase quantity to 5
5. ✅ **Expected**: Can modify quantity, total updates
6. Remove item
7. ✅ **Expected**: Item removed completely

### Test Case 3: Cart Persistence
1. Add items from all 5 merchants
2. **Close the extension popup**
3. **Restart Chrome** (or at least restart extension)
4. Open popup again
5. ✅ **Expected**: All items still there
6. ✅ **Cart survived reload**

### Test Case 4: Multiple Instances
1. Add items from Amazon
2. Open **New tab** with different Etsy product
3. Click extension in new tab
4. ✅ **Expected**: Shows just Etsy product in new tab
5. Go back to original tab with Amazon
6. ✅ **Expected**: Amazon item still visible in that tab's popup

### Test Case 5: Duplicate Detection
1. Add specific Amazon item to cart
2. Navigate to same product page
3. Click extension again
4. ✅ **Expected**: Either increments quantity or shows item already in cart

---

## Edge Cases & Error Handling

### Test Case 1: Out of Stock Products
1. For each merchant, find an out-of-stock product
2. Click extension
3. ✅ **Expected**: Handles gracefully (returns null, no crash)

### Test Case 2: Non-Product Pages
1. Navigate to Amazon category page (not a product)
2. Click extension
3. ✅ **Expected**: No parsing, button disabled or error message
4. Repeat for other merchants

### Test Case 3: Slow Network
1. Set DevTools Network to "Slow 3G"
2. Navigate to Etsy/IKEA product
3. Click extension immediately
4. ✅ **Expected**: Retry logic kicks in, eventually shows product
5. ✅ **Timeout** after ~2 seconds, not permanent hang

### Test Case 4: Missing Fields
1. Try to find product with missing image, or missing price
2. Click extension
3. ✅ **Expected**: Still adds to cart with empty/default values
4. ✅ **No crash**, graceful degradation

### Test Case 5: Very Long Product Names
1. Find product with extremely long title
2. Click extension
3. ✅ **Expected**: Title displays (may truncate in UI, but doesn't crash)

### Test Case 6: Special Characters in Title
1. Find product with special characters (™, ®, emojis, non-ASCII)
2. Click extension
3. ✅ **Expected**: Characters preserved, not corrupted

---

## Performance Tests

### Test Case 1: Parsing Speed
1. Navigate to product page
2. Open DevTools, Performance tab
3. Click extension and record performance
4. ✅ **Expected**: Parsing completes within 200-300ms
5. ✅ **No jank** in popup loading

### Test Case 2: Multiple Items
1. Add 20 items to cart (various merchants)
2. Open popup
3. ✅ **Expected**: Popup still responsive
4. ✅ **Scrolling smooth**, no lag
5. ✅ **No memory leak** (check DevTools Memory tab)

### Test Case 3: Retry Performance
1. Navigate to Etsy/IKEA with Slow 3G
2. Click extension immediately
3. ✅ **Expected**: Retries happen quickly (~200ms apart)
4. ✅ **Not waiting full timeout** on fast machines

---

## Debugging Checklist

If a test fails, debug with:

**Parser Not Activating:**
- [ ] Check URL pattern in `canParse()` matches the page URL
- [ ] Verify manifest.json includes domain in host_permissions
- [ ] Reload extension in chrome://extensions/

**Product Not Extracting:**
- [ ] Open DevTools Console on product page
- [ ] Check for JavaScript errors
- [ ] Manually test extraction:
  ```javascript
  // For Amazon:
  const { amazonParser } = await import('chrome-extension://EXTENSION_ID/...');
  console.log(amazonParser.parseProduct(document, location.href));
  ```

**Price Not Detected:**
- [ ] Check if `parsePriceString()` recognizes the currency
- [ ] Verify price is visible in page HTML (not in image or iframe)
- [ ] Check for different decimal separators (1.234,56 vs 1,234.56)

**Image Not Loading:**
- [ ] Right-click image, "Copy image address"
- [ ] Verify URL is absolute, not relative
- [ ] Check if it's a placeholder or lazy-load (data-src attribute)

**Cart Not Persisting:**
- [ ] Check DevTools Application tab → Extension → Chrome Storage
- [ ] Verify cartData key exists and has data
- [ ] Clear storage and test fresh cart

---

## Manual Testing Checklist

Use this checklist during development:

### Per Merchant
- [ ] Basic product detection works
- [ ] All required fields populate (title, price, image, URL)
- [ ] Fallback strategies work when primary fails
- [ ] Edge cases handled (price ranges, currency variants)
- [ ] Error handling is graceful

### Cart Operations
- [ ] Add item works
- [ ] Remove item works
- [ ] Modify quantity works
- [ ] Multiple merchants grouped correctly
- [ ] Cart persists after reload
- [ ] Clear cart works

### UI/UX
- [ ] Extension icon shows in toolbar
- [ ] Popup loads quickly (<1 second)
- [ ] All text readable and properly formatted
- [ ] Images display without broken links
- [ ] Mobile layout works (360px width minimum)

### Technical
- [ ] No console errors (F12 DevTools)
- [ ] No memory leaks (DevTools Memory profiler)
- [ ] Message passing working (DevTools Console)
- [ ] Storage working (DevTools Storage)
- [ ] Build completes without errors (`npm run build`)

---

## Test Result Template

Use this template to document test results:

```markdown
## Test Results - [Date]

### Environment
- Chrome Version: [X.XX]
- Extension Load Type: Unpacked
- Testing Machine: [Mac/Windows/Linux]
- Network: [Fast/Slow 3G/Offline]

### Tests Passed ✅
- [ ] Amazon basic detection
- [ ] Walmart price ranges
- [ ] Etsy SPA rendering
- [ ] Mixed cart grouping
- [ ] Cart persistence

### Tests Failed ❌
- [ ] [Merchant]: [Issue] - [Debugging notes]

### Known Issues
- [ ] [Issue] - [Workaround]

### Next Steps
- [ ] [Action item]
```

---

## Running Automated Tests (If Implemented)

If you add Jest/Vitest tests:

```bash
npm test
npm test -- --watch      # Watch mode
npm test -- --coverage   # Coverage report
```

Expected test coverage:
- `extraction.ts`: 90%+
- `pricing.ts`: 85%+
- `json-ld.ts`: 80%+
- Each parser: 80%+

---

## Conclusion

After completing these tests, you'll have:
- ✅ Verified all 5 merchants work reliably
- ✅ Tested cross-merchant functionality
- ✅ Checked error handling and edge cases
- ✅ Confirmed performance meets expectations
- ✅ Validated cart persistence
- ✅ Ensured extension is production-ready

**Estimated Testing Time**: 1-2 hours comprehensive, 30 mins quick smoke test

