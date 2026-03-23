# MergCart v2 - Quick Reference Guide

## Architecture at a Glance

```
┌─────────────────────────────────────────────────────────┐
│                  Chrome Extension                        │
├─────────────────────────────────────────────────────────┤
│                                                          │
│  ┌──────────────────┐                                   │
│  │  Content Script  │  (content/index.ts)               │
│  │   (Runs on page) │                                   │
│  └────────┬─────────┘                                   │
│           │                                              │
│           ├──→ ┌──────────────────────────────────┐    │
│           │    │  Parser Registry (parser.ts)     │    │
│           │    │                                  │    │
│           │    │  - getParser(url)                │    │
│           │    │  - parseProduct(doc, url)        │    │
│           └────→ - 5 Merchant Parsers             │    │
│                │                                  │    │
│                │  amazon.ts                       │    │
│                │  ikea.ts                         │    │
│                │  walmart.ts                      │    │
│                │  costco.ts                       │    │
│                │  etsy.ts                         │    │
│                └──────────────────────────────────┘    │
│                          │                              │
│           ┌──────────────┴──────────────┐               │
│           ↓                             ↓               │
│     ┌──────────────┐          ┌──────────────────┐    │
│     │  Utilities   │          │  Data Extraction │    │
│     ├──────────────┤          ├──────────────────┤    │
│     │ json-ld.ts   │          │ extraction.ts    │    │
│     │ pricing.ts   │          │ (reusable utils) │    │
│     │ retry.ts     │          │                  │    │
│     └──────────────┘          │ - queryText()    │    │
│                               │ - queryImage()   │    │
│                               │ - makeAbsoluteUrl│    │
│                               └──────────────────┘    │
│                                      │                 │
│           ┌──────────────────────────┴────────┐        │
│           ↓                                   ↓        │
│   ┌──────────────────┐              ┌──────────────┐  │
│   │   Background     │              │   Storage    │  │
│   │   Service Worker │              │   API        │  │
│   └──────────────────┘              └──────────────┘  │
│                                                        │
└─────────────────────────────────────────────────────────┘
          ↓
   ┌────────────────────┐
   │   React Popup      │
   │  (popup/index.tsx) │
   │                    │
   │ - Display cart     │
   │ - Manage items     │
   │ - Group by merchant│
   └────────────────────┘
```

---

## File Quick Reference

### Core Type System

**`src/lib/types.ts`** - All interfaces
```typescript
ParsedProduct              // Product extracted from page
├─ title: string
├─ price: number
├─ currency: string        // "USD", "EUR", etc.
├─ imageUrl: string
├─ productUrl: string
├─ merchant: string        // "Amazon", "IKEA", etc.
└─ sourceDomain?: string   // "amazon.com", etc.

CartItem                   // Item in cart (from types)
├─ id: string
├─ product: ParsedProduct
├─ quantity: number
└─ addedAt: number

MerchantGroup              // Items grouped by merchant
├─ merchant: string
└─ items: CartItem[]
```

### Parser Interface

**`src/lib/parser.ts`** - Merchant routing
```typescript
ProductParser interface:
├─ merchant: "Amazon" | "IKEA" | "Walmart" | "Costco" | "Etsy"
├─ domain: string
├─ canParse(url): boolean         // Does this parser handle URL?
└─ parseProduct(doc, url): ParsedProduct | null

Functions:
├─ getParser(url)                 // Returns correct parser for URL
├─ parseProduct(doc, url)         // Route to correct parser
├─ getSupportedMerchants()        // Return list of 5 merchants
└─ isSupportedMerchant(url)       // Check if URL supported
```

### Data Extraction

**`src/lib/extraction.ts`** - Reusable DOM utilities
```typescript
queryText(selectors[], doc)           // → string | null
queryAttr(selectors[], attr, doc)     // → string | null
queryImage(selectors[], doc)          // → string | null
makeAbsoluteUrl(url, doc)             // → string
normalizeText(text)                   // → string (cleaned)
getJsonLdScripts(doc)                 // → script elements
isPlaceholderImage(url)               // → boolean
```

**`src/lib/json-ld.ts`** - Structured data extraction
```typescript
extractProductFromStructuredData(doc) // Tries all strategies

Internal strategies (in priority order):
├─ extractProductFromJsonLD(doc)      // Try JSON-LD (best)
├─ extractProductFromOpenGraph(doc)   // Try OpenGraph
├─ extractProductFromMicrodata(doc)   // Try Microdata
└─ Returns merged best result
```

**`src/lib/pricing.ts`** - Price parsing
```typescript
parsePriceString(raw: string) 
  → { price: number | null; currency: string }

Handles:
├─ "$19.99" → { price: 19.99, currency: "USD" }
├─ "€19,99" → { price: 19.99, currency: "EUR" }
├─ "$15-$20" → { price: 15, currency: "USD" }
├─ "kr 399" → { price: 399, currency: "SEK" }
└─ "$99.99/month" → { price: 99.99, currency: "USD" }

Helper functions:
├─ extractCurrency(text)              // Detect currency
├─ isValidPrice(price)                // Validate range
└─ formatPrice(price, currency)       // Format for display
```

**`src/lib/retry.ts`** - Async retry logic
```typescript
extractWithRetry(fn, options)         // Retry function N times
waitForElement(selector, options)     // Wait for DOM element
waitForCondition(condition, options)  // Wait for condition true
```

---

## Each Merchant Parser Pattern

All 5 merchants follow this pattern:

```typescript
// 1. Imports
import type { ProductParser } from '../lib/parser';
import { extractProductFromStructuredData } from '../lib/json-ld';
import { queryText, queryImage } from '../lib/extraction';
import { parsePriceString } from '../lib/pricing';

// 2. Parser implementation
export const merchantParser: ProductParser = {
  merchant: "Merchant Name",
  domain: "merchant.com",

  // 3. URL pattern matching
  canParse(url: string): boolean {
    return /merchant\.com\/products\//.test(url);
  },

  // 4. Main extraction logic
  parseProduct(doc: Document, url: string): ParsedProduct | null {
    try {
      // 5. Strategy 1: JSON-LD (primary)
      let product = extractProductFromStructuredData(doc);
      if (product?.title && product?.price !== undefined) {
        return normalizeMerchantProduct(product, url);
      }

      // 6. Strategy 2: Custom selectors
      const title = queryText(
        ['primary-selector', 'backup-1', 'backup-2', 'backup-3'],
        doc
      );
      const priceText = queryText(
        ['.price', '[data-price]', '.product-price'],
        doc
      );
      const imageUrl = queryImage(
        ['img.product', 'img[data-product]', 'img:first-of-type'],
        doc
      );

      // 7. Validation
      if (!title || !priceText) return null;

      // 8. Price parsing
      const { price, currency } = parsePriceString(priceText);
      if (price === null) return null;

      // 9. Return normalized result
      return {
        title,
        price,
        currency: currency || 'USD',
        imageUrl: imageUrl || '',
        productUrl: url,
        merchant: 'Merchant Name',
        sourceDomain: new URL(url).hostname,
      };
    } catch (error) {
      console.error('[Merchant Parser] Error:', error);
      return null;
    }
  },
};

// 10. Normalize helper (merchant-specific logic)
function normalizeMerchantProduct(
  product: Partial<ParsedProduct>,
  url: string
): ParsedProduct | null {
  // Custom merchant-specific normalization
  if (!product.title) return null;
  
  const { price, currency } = parsePriceString(
    product.price?.toString() || ''
  );
  if (price === null) return null;

  return {
    title: product.title || '',
    price,
    currency: currency || 'USD',
    imageUrl: product.imageUrl || '',
    productUrl: url,
    merchant: 'Merchant Name',
    sourceDomain: new URL(url).hostname,
  };
}
```

---

## Extraction Strategy Priority

For each product field, extraction tries in this order:

```
TITLE:
  1. JSON-LD: data.name
  2. OpenGraph: og:title meta tag
  3. Custom selector: h1, [class*="title"], etc.
  4. Fall back: null (product rejected)

PRICE:
  1. JSON-LD: data.offers[0].price
  2. OpenGraph: og:price:amount meta tag
  3. Custom selector: .price, [data-price], etc.
  4. Fall back: null (product rejected)

IMAGE:
  1. JSON-LD: data.image (or images[0])
  2. OpenGraph: og:image meta tag
  3. Custom selector: img.product, [data-product-image], etc.
  4. Fallback: empty string (product still accepted)
```

---

## Content Script Flow

**`src/content/index.ts`** - Main entry point

```typescript
// 1. Load page content
document.addEventListener('DOMContentLoaded', () => {
  // 2. Get current parser
  const parser = getParser(window.location.href);
  if (!parser) return;  // Not a supported merchant

  // 3. Parse product from page
  const product = parser.parseProduct(document, window.location.href);
  if (!product) return;  // Parsing failed

  // 4. Send to background script (for storage)
  chrome.runtime.sendMessage({
    type: 'PRODUCT_FOUND',
    data: product,
  });

  // 5. Make "Add to Cart" button visible/clickable
  showAddToCartButton(product);
});
```

---

## Message Passing Flow

```
Content Script                    Background Service Worker
     │                                      │
     ├──→ {"type": "PRODUCT_FOUND"} ──→   │
     │    {"data": ParsedProduct}          │
     │                                      ├→ Add to storage
     │                           ┌──────────┤
     │                           │ ACK
     │    {"success": true}  ←──┘
     │
     (Popup opens)
     │
     ├──→ {"type": "GET_CART"}  ──→       │
     │                                      ├→ Query storage
     │    {"items": CartItem[]}  ←──────────┤
     │    {"merchants": string[]}
     │
     (User clicks "Remove")
     │
     ├──→ {"type": "REMOVE_ITEM"} ──→    │
     │    {"itemId": "123"}                 ├→ Update storage
     │    {"success": true}  ←─────────────
     │
```

---

## Storage Structure

**Chrome Storage API** (`chrome.storage.local`)

```json
{
  "cartData": {
    "items": [
      {
        "id": "amazon-B0CL4N8ZCH",
        "product": {
          "title": "Product Name",
          "price": 29.99,
          "currency": "USD",
          "imageUrl": "https://...",
          "productUrl": "https://amazon.com/dp/B0CL4N8ZCH",
          "merchant": "Amazon",
          "sourceDomain": "amazon.com"
        },
        "quantity": 2,
        "addedAt": 1699564800000
      },
      {
        "id": "etsy-987654321",
        "product": {
          "title": "Handmade Item",
          "price": 45.00,
          "currency": "USD",
          "imageUrl": "https://...",
          "productUrl": "https://etsy.com/listing/987654321",
          "merchant": "Etsy",
          "sourceDomain": "etsy.com"
        },
        "quantity": 1,
        "addedAt": 1699564900000
      }
    ]
  }
}
```

---

## Manifest Configuration

**`manifest.json`** - Extension configuration

```json
{
  "manifest_version": 3,
  "name": "MergCart",
  "version": "2.0.0",
  
  "permissions": ["storage"],
  
  "host_permissions": [
    "https://www.amazon.com/*",
    "https://www.amazon.ca/*",
    "https://www.ikea.com/*",
    "https://www.ikea.se/*",
    "https://www.ikea.de/*",
    "https://www.ikea.fr/*",
    "https://www.ikea.co.uk/*",
    "https://www.walmart.com/*",
    "https://www.costco.com/*",
    "https://www.etsy.com/*"
  ],
  
  "content_scripts": [
    {
      "matches": [
        "https://www.amazon.com/dp/*",
        "https://www.amazon.ca/dp/*",
        "https://www.ikea.com/*/*/p/*",
        "https://www.ikea.se/*",
        "https://www.ikea.de/*",
        "https://www.ikea.fr/*",
        "https://www.ikea.co.uk/*",
        "https://www.walmart.com/ip/*",
        "https://www.costco.com/product/*",
        "https://www.etsy.com/listing/*"
      ],
      "js": ["content/index.js"],
      "run_at": "document_end"
    }
  ],
  
  "background": {
    "service_worker": "background.js"
  },
  
  "action": {
    "title": "MergCart",
    "default_popup": "popup/index.html"
  }
}
```

---

## Common Debug Commands

Run these in DevTools Console on any merchant product page:

```javascript
// Test parser detection
const { getParser } = chrome.runtime;
const parser = await import('src/lib/parser.ts');
console.log(parser.getParser(location.href));

// Test product extraction
const { parseProduct } = await import('src/lib/parser.ts');
console.log(parseProduct(document, location.href));

// Test JSON-LD extraction
const { extractProductFromStructuredData } = await import('src/lib/json-ld.ts');
console.log(extractProductFromStructuredData(document));

// Test price parsing
const { parsePriceString } = await import('src/lib/pricing.ts');
console.log(parsePriceString('€19,99'));
console.log(parsePriceString('$15.99 - $25.99'));
console.log(parsePriceString('kr 399'));

// Check storage
chrome.storage.local.get(['cartData'], (result) => {
  console.log('Cart:', result.cartData);
});

// Manually add item to cart
chrome.runtime.sendMessage({
  type: 'PRODUCT_FOUND',
  data: {
    title: 'Test Product',
    price: 29.99,
    currency: 'USD',
    imageUrl: 'https://example.com/image.jpg',
    productUrl: location.href,
    merchant: 'Test Merchant',
    sourceDomain: 'example.com'
  }
});
```

---

## Performance Benchmarks

Expected performance metrics:

| Operation | Time |
|-----------|------|
| Content script load | <50ms |
| Parser detection | <10ms |
| JSON-LD extraction | 50-100ms |
| DOM selector parsing | 50-150ms |
| Price parsing | <10ms |
| Total parse (no retry) | 100-300ms |
| Total parse (with retry) | 100-600ms |
| Popup load | 200-400ms |
| Add to cart message | <20ms |
| Storage write | <50ms |

---

## Build & Deploy

```bash
# Install dependencies
npm install

# Development build (with source maps)
npm run dev

# Production build
npm run build

# Load in Chrome
# 1. Open chrome://extensions/
# 2. Enable "Developer mode" (top right)
# 3. Click "Load unpacked"
# 4. Select the extension root directory

# Test build
npm test

# Check for errors
npm run lint
```

---

## File Sizes

| File | Size | Lines |
|------|------|-------|
| parser.ts | 3.2 KB | 80 |
| extraction.ts | 6.8 KB | 180 |
| json-ld.ts | 8.2 KB | 200 |
| pricing.ts | 5.4 KB | 140 |
| retry.ts | 2.6 KB | 70 |
| amazon.ts | 3.8 KB | 100 |
| ikea.ts | 3.6 KB | 95 |
| walmart.ts | 3.8 KB | 100 |
| costco.ts | 3.5 KB | 95 |
| etsy.ts | 3.7 KB | 100 |
| **Total Production** | **~45 KB** | **~1,200** |
| manifest.json | 1.4 KB | 50 |

---

## Supported Merchants at a Glance

| Merchant | Domain | URL Pattern | Strategy |
|----------|--------|------------|----------|
| **Amazon** | amazon.com, amazon.ca | /dp/[ASIN] | JSON-LD primary |
| **IKEA** | ikea.com, .se, .de, .fr, .co.uk | /products/ | JSON-LD + Retry |
| **Walmart** | walmart.com | /ip/ or /product/ | JSON-LD primary |
| **Costco** | costco.com | /product/ | JSON-LD, rejects "Call for Price" |
| **Etsy** | etsy.com | /listing/ | JSON-LD primary + Retry |

