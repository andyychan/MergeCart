# MergCart Refactor: Diagnosis & Architecture

## DIAGNOSIS: Why Amazon-Only Code Fails on Other Merchants

### 1. **Brittle DOM Selector Problem**
**Current Issue:**
```typescript
// amazon.ts uses hardcoded selectors:
'h1 span#productTitle'      // Amazon-specific ID
'.vi-VR-cvipPrice'          // eBay selector
'[data-automation="price"]' // Walmart selector
```

**Why It Fails:**
- Each merchant has completely different HTML structure
- Selectors change with page redesigns (happens every 6-12 months)
- Using only 2-3 selectors means one markup change breaks everything
- No fallback when primary selector fails

**Example - Product Title:**
- Amazon: `<h1><span id="productTitle">Title</span></h1>`
- IKEA: `<h1 data-testid="product-title">Title</h1>`
- Walmart: `<h1 class="product-heading">Title</h1>`
- Costco: `<div class="product-title">Title</div>`
- Etsy: `<h1 class="wt-text-heading-01">Title</h1>`

### 2. **No Fallback Extraction Strategies**
**Current Issue:**
The current code only tries direct DOM queries. If the page structure changes or renders late, parsing fails silently.

**Missing Fallbacks:**
1. **JSON-LD structured data** - Most merchants include product schema
2. **OpenGraph meta tags** - `og:title`, `og:image`, `og:price`
3. **Microdata attributes** - `itemtype="https://schema.org/Product"`
4. **Late-rendered content** - Some sites load price/title via JavaScript
5. **Text normalization** - Handling "$19.99 USD" vs "19,99 €" vs "₹1,500"

**Real-world example:**
```html
<!-- Fallback 1: JSON-LD (always present on modern sites) -->
<script type="application/ld+json">
{
  "@type": "Product",
  "name": "Product Title",
  "price": "19.99",
  "priceCurrency": "USD",
  "image": "https://..."
}
</script>

<!-- Fallback 2: OpenGraph (fallback if JSON-LD missing) -->
<meta property="og:title" content="Product Title">
<meta property="og:price:amount" content="19.99">
<meta property="og:image" content="https://...">
```

### 3. **Merchant-Specific Logic Mixed with Generic Code**
**Current Issue:**
Each parser has unique methods like `extractASIN()`, `extractItemNumber()` that don't generalize.

```typescript
// Bad: Too specific
export const amazonParser: Parser = {
  extractASIN(): string | null {
    const match = window.location.pathname.match(/\/dp\/([A-Z0-9]{10})/);
    return match ? match[1] : null;
  }
};

// Good: Generic utility
export function extractProductIdFromUrl(url: string, pattern: RegExp): string | null {
  const match = url.match(pattern);
  return match ? match[1] : null;
}
```

### 4. **Incorrect Timing Assumptions**
**Current Issue:**
Content script assumes all data is available by `document_end`, but:
- Single Page Apps (SPAs) like Etsy render product data after page load
- Images lazy-load
- Prices update via JavaScript

**Current manifest:**
```json
{
  "run_at": "document_end"  // Too early for SPAs!
}
```

### 5. **No Unified Price/Currency Handling**
**Current Issue:**
Different merchants format prices differently:
- Amazon: "$19.99"
- IKEA: "kr 399" or "€19,99" (European sites)
- Walmart: "$18.87 - $22.50" (price ranges)
- Costco: "$99.99/month" or "$12.34" (unit pricing)
- Etsy: "$5.00 USD" or "£3.50 GBP"

Current `parsePrice()` is too simplistic and doesn't handle ranges, units, or European formats well.

### 6. **Missing Merchant Detection**
**Current Issue:**
If URL parsing fails, the extension doesn't tell the user which site was detected.

**Missing feedback:**
- "Detected: Walmart, but product page structure is unrecognized"
- "Detected: Custom Shopify store (not supported)"
- "Detected: Price tag, but title unavailable"

### 7. **No Resilience Against Page Variations**
**Current Issue:**
- Product pages on same site can have different layouts
- Mobile vs desktop site might have different selectors
- Variant/option selection pages vs product detail pages
- Promotional pages vs regular product pages

No strategy to handle these variations.

---

## REFACTOR PLAN: Robust 5-Merchant Architecture

### Architecture Overview

```
Extension Structure:
├── src/lib/
│   ├── types.ts                 # Shared types (CartItem, ParsedProduct, etc.)
│   ├── extraction.ts            # Reusable DOM extraction utilities
│   ├── pricing.ts               # Robust price parsing
│   ├── json-ld.ts               # JSON-LD structured data extraction
│   ├── parser.ts                # Parser interface + registry
│   └── retry.ts                 # Retry logic for late-rendered content
│
├── src/content/
│   ├── index.ts                 # Content script entry point (handles retry)
│   ├── amazon.ts                # Amazon parser (refactored)
│   ├── ikea.ts                  # IKEA parser (new)
│   ├── walmart.ts               # Walmart parser (refactored)
│   ├── costco.ts                # Costco parser (new)
│   └── etsy.ts                  # Etsy parser (refactored)
│
└── manifest.json                # Updated for 5 sites only
```

### Key Improvements

#### 1. **Extraction Utilities** (extraction.ts)
```typescript
// Generic, reusable DOM querying
queryText(selectors: string[], document: Document): string | null
queryAttr(selectors: string[], attr: string, document: Document): string | null
queryImage(selectors: string[], document: Document): string | null
querySrcset(selectors: string[], document: Document): string | null
```

#### 2. **Structured Data Extraction** (json-ld.ts)
```typescript
extractProductFromJsonLD(document: Document): Partial<ParsedProduct> | null
extractProductFromOpenGraph(document: Document): Partial<ParsedProduct> | null
extractProductFromMicrodata(document: Document): Partial<ParsedProduct> | null
```

#### 3. **Robust Price Parsing** (pricing.ts)
```typescript
parsePriceString(raw: string | null): { price: number | null; currency: string }
// Handles:
// - "$19.99" → { price: 19.99, currency: "USD" }
// - "kr 399" → { price: 399, currency: "SEK" }
// - "€19,99" → { price: 19.99, currency: "EUR" }
// - "$15.99 - $19.99" → { price: 15.99, currency: "USD" } (uses min)
// - "$99.99/month" → { price: 99.99, currency: "USD" }
```

#### 4. **Parser Interface** (parser.ts)
```typescript
interface ProductParser {
  merchant: string;
  domain: string;
  canParse(url: string): boolean;
  parseProduct(doc: Document, url: string): ParsedProduct | null;
}

// Registry pattern for routing
function getParser(url: string): ProductParser | null
function parseProduct(doc: Document, url: string): ParsedProduct | null
```

#### 5. **Retry Logic** (retry.ts)
```typescript
// For SPAs that render late
async function extractWithRetry(
  fn: () => ParsedProduct | null,
  maxRetries: number = 3,
  delayMs: number = 200
): Promise<ParsedProduct | null>
```

#### 6. **Merchant Parsers** (Each with 3+ extraction strategies)
```typescript
// Example structure for each merchant:
export const amazonParser: ProductParser = {
  merchant: "Amazon",
  domain: "amazon.com",
  
  canParse(url: string): boolean {
    return /amazon\.(com|ca)/.test(url) && /\/dp\//.test(url);
  },
  
  parseProduct(doc: Document, url: string): ParsedProduct | null {
    // Try Strategy 1: JSON-LD (most reliable)
    let product = extractProductFromJsonLD(doc);
    if (product?.title && product?.price !== undefined) return product;
    
    // Try Strategy 2: Custom selectors + OpenGraph backup
    product.title ??= queryText([...AMAZON_TITLE_SELECTORS], doc) 
                      ?? queryAttr([...AMAZON_OG_SELECTORS], 'content', doc);
    
    // Try Strategy 3: Microdata
    product.title ??= extractProductFromMicrodata(doc)?.title;
    
    // Return if we got minimum required fields
    if (!product.title || product.price === undefined) return null;
    return normalizeProduct(product, url, "Amazon");
  }
};
```

### Benefits of This Architecture

✅ **Modularity**: Each merchant is independent, can be updated separately
✅ **Resilience**: 3+ fallback strategies per field, not brittle to DOM changes
✅ **Maintainability**: Shared utilities prevent duplicate code
✅ **Extensibility**: Adding a 6th merchant requires ~100 lines, reuses all utilities
✅ **Debuggability**: Clear extraction strategy, can log which fallback worked
✅ **Robustness**: Handles prices, currencies, lazy loading, SPA rendering

---

## Implementation Plan

### Phase 1: Shared Utilities
1. ✅ Expand `extraction.ts` with robust DOM querying
2. ✅ Expand `pricing.ts` to handle all price formats
3. ✅ Create `json-ld.ts` for structured data extraction
4. ✅ Create `retry.ts` for late-rendering content

### Phase 2: Parser Infrastructure
5. ✅ Update `parser.ts` with new interface and registry
6. ✅ Update `types.ts` if needed (add merchant/sourceDomain)

### Phase 3: Merchant Parsers (5 sites)
7. ✅ Refactor `amazon.ts` with 3+ strategies
8. ✅ Create `ikea.ts` from scratch
9. ✅ Refactor `walmart.ts` with proper fallbacks
10. ✅ Create `costco.ts` from scratch
11. ✅ Refactor `etsy.ts` with retry logic

### Phase 4: Integration & Polish
12. ✅ Update `manifest.json` for 5 sites only
13. ✅ Update `content/index.ts` to use new parser + retry
14. ✅ Update popup to show parsing diagnostics

---

## Specific Merchant Challenges & Solutions

### Amazon
- ✅ **Issue**: Uses ASINs in URL; JSON-LD often has currency=USD even for non-US
- ✅ **Solution**: Extract actual currency from price display, validate with JSON-LD

### IKEA
- ✅ **Issue**: Heavy SPA, renders price dynamically; region-specific domains (.se, .de, .com, etc.)
- ✅ **Solution**: Use retry logic + JSON-LD fallback + extract currency from page locale

### Walmart
- ✅ **Issue**: Price ranges, subscription pricing ("/month"), multiple price fields
- ✅ **Solution**: Parse ranges, detect units, extract base price; use meta tags

### Costco
- ✅ **Issue**: Requires login to see price on some items; unit pricing common
- ✅ **Solution**: Extract visible price if available; handle "Call for price" gracefully

### Etsy
- ✅ **Issue**: Extreme SPA, loads data via API, currency varies by locale
- ✅ **Solution**: Use retry + JSON-LD which Etsy always includes; detect locale from page

---

## Testing Checklist

Each merchant will be tested for:
- [ ] Title extracted correctly
- [ ] Price extracted and parsed
- [ ] Currency detected
- [ ] Image URL valid (not base64 or placeholder)
- [ ] Fallbacks work if primary selectors change
- [ ] Works on mobile and desktop variants
- [ ] Handles "out of stock" gracefully
- [ ] Handles regional variations (e.g., IKEA.se vs IKEA.com)

---

## How to Add a 6th Merchant Later

1. Create `src/content/newsite.ts`:
   ```typescript
   import { ProductParser } from '../lib/parser';
   import { extractProductFromJsonLD, extractProductFromOpenGraph } from '../lib/json-ld';
   import { queryText, queryAttr } from '../lib/extraction';
   
   export const newsiteParser: ProductParser = {
     merchant: "New Site",
     domain: "newsite.com",
     canParse(url: string) { return /newsite\.com/.test(url); },
     parseProduct(doc: Document, url: string) {
       // Implement 3+ strategies, return ParsedProduct
     }
   };
   ```

2. Register in `src/lib/parser.ts`:
   ```typescript
   import { newsiteParser } from '../content/newsite';
   const parserRegistry = [..., newsiteParser];
   ```

3. Update `manifest.json`:
   ```json
   {
     "host_permissions": [..., "https://newsite.com/*"],
     "content_scripts": [{
       "matches": [..., "https://newsite.com/*"]
     }]
   }
   ```

4. Test on newsite.com products

That's it! The retry logic, extraction utilities, pricing, and storage all work unchanged.

---

## Resume-Worthy Highlights

This refactor demonstrates:
- ✅ **Architecture Design**: Modular parser pattern, separation of concerns
- ✅ **Robustness**: Fallback strategies, error handling, retry logic
- ✅ **Scalability**: Easy to add new merchants without modifying core logic
- ✅ **DOM Mastery**: Working with real-world, unpredictable HTML structures
- ✅ **Browser APIs**: Chrome Storage, Content Scripts, Message Passing, Manifest V3
- ✅ **Frontend Engineering**: React, TypeScript, component composition
- ✅ **Problem Solving**: Diagnosing real issues, building solutions
- ✅ **Code Quality**: Clean abstractions, DRY principle, testability

