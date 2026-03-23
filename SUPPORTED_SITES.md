# MergCart - Supported Sites Guide

## All 10 Supported E-Commerce Platforms

### 1. **Amazon** ✅
- **URL Pattern**: amazon.com/*/dp/
- **Domains**: amazon.com, amazon.ca
- **Supported**: Since v1.0
- **Parser**: `src/content/amazon.ts`

### 2. **AliExpress** ✅
- **URL Pattern**: aliexpress.com/*/\d+.html
- **Domains**: aliexpress.com
- **Supported**: Since v1.0
- **Parser**: `src/content/aliexpress.ts`

### 3. **eBay** ✅ (NEW)
- **URL Pattern**: ebay.com/itm/\d+
- **Domains**: ebay.com, www.ebay.com
- **Supported**: Since v2.0
- **Parser**: `src/content/ebay.ts`
- **Extracts**: Title, Price, Image, Item URL

### 4. **Etsy** ✅ (NEW)
- **URL Pattern**: etsy.com/listing/\d+
- **Domains**: etsy.com, www.etsy.com
- **Supported**: Since v2.0
- **Parser**: `src/content/etsy.ts`
- **Extracts**: Title, Price, Image, Product URL

### 5. **Walmart** ✅ (NEW)
- **URL Pattern**: walmart.com/ip/ or walmart.com/*/\d+
- **Domains**: walmart.com, www.walmart.com
- **Supported**: Since v2.0
- **Parser**: `src/content/walmart.ts`
- **Extracts**: Title, Price, Image, Product URL

### 6. **Target** ✅ (NEW)
- **URL Pattern**: target.com/p/*/\d+
- **Domains**: target.com, www.target.com
- **Supported**: Since v2.0
- **Parser**: `src/content/target.ts`
- **Extracts**: Title, Price, Image, Product URL

### 7. **Best Buy** ✅ (NEW)
- **URL Pattern**: bestbuy.com/site/*/\d+.p
- **Domains**: bestbuy.com, www.bestbuy.com
- **Supported**: Since v2.0
- **Parser**: `src/content/bestbuy.ts`
- **Extracts**: Title, Price, Image, Product URL

### 8. **Home Depot** ✅ (NEW)
- **URL Pattern**: homedepot.com/p/\d+
- **Domains**: homedepot.com, www.homedepot.com
- **Supported**: Since v2.0
- **Parser**: `src/content/homedepot.ts`
- **Extracts**: Title, Price, Image, Product URL

### 9. **ASOS** ✅ (NEW)
- **URL Pattern**: asos.com/*/prd/\d+
- **Domains**: asos.com, www.asos.com
- **Supported**: Since v2.0
- **Parser**: `src/content/asos.ts`
- **Extracts**: Title, Price (supports £/$/€), Image, Product URL

### 10. **H&M** ✅ (NEW)
- **URL Pattern**: hm.com/*/\d+.html
- **Domains**: hm.com, www.hm.com
- **Supported**: Since v2.0
- **Parser**: `src/content/hmm.ts`
- **Extracts**: Title, Price (supports £/$/€), Image, Product URL

---

## How Sites Are Added

### Architecture
All parsers implement the `Parser` interface:

```typescript
interface Parser {
  canParse(url: string): boolean;
  parseProduct(): ParsedProduct | null;
}
```

### Parser Registry
All parsers are registered in `src/lib/parser.ts`:

```typescript
const parserRegistry: Parser[] = [
  amazonParser,
  aliexpressParser,
  ebayParser,
  etsyParser,
  walmartParser,
  targetParser,
  bestbuyParser,
  homedepotParser,
  asosParser,
  hmParser,
];
```

### Manifest Configuration
The `manifest.json` includes:
- **host_permissions**: 20 domain entries (both www and non-www variants)
- **content_scripts**: Injected on all 20 domain patterns

### How It Works
1. When a user visits a product page on any supported site
2. The content script (`src/content/index.ts`) extracts the URL
3. The parser registry checks each parser with `canParse(url)`
4. The matching parser's `parseProduct()` method is called
5. Product data is extracted from DOM selectors
6. Data is sent to background service worker via messaging
7. Cart is updated and UI is refreshed

---

## Adding a New Site

To add a new site (e.g., DigitalOcean Marketplace), follow these 3 steps:

### Step 1: Create Parser
Create `src/content/newsite.ts`:

```typescript
import type { Parser } from '../lib/parser';
import type { ParsedProduct } from '../lib/types';
import { parsePrice } from '../lib/pricing';

export const newsiteParser: Parser = {
  canParse(url: string): boolean {
    return /newsite\.com\/product\//.test(url);
  },
  
  parseProduct(): ParsedProduct | null {
    try {
      const title = document.querySelector('h1.title')?.textContent?.trim();
      const priceText = document.querySelector('.price')?.textContent?.trim();
      const price = parsePrice(priceText || '');
      const imageUrl = (document.querySelector('img.product') as HTMLImageElement)?.src;
      
      if (!title || price === null) return null;
      
      return {
        title,
        price,
        currency: 'USD',
        imageUrl: imageUrl || '',
        productUrl: window.location.href,
        merchant: 'New Site',
      };
    } catch {
      return null;
    }
  },
} as any;
```

### Step 2: Register Parser
Update `src/lib/parser.ts`:

```typescript
import { newsiteParser } from '../content/newsite';

const parserRegistry: Parser[] = [
  // ... existing parsers
  newsiteParser,
];
```

### Step 3: Update Manifest
Add to `manifest.json`:

```json
{
  "host_permissions": [
    // ... existing permissions
    "https://www.newsite.com/*",
    "https://newsite.com/*"
  ],
  "content_scripts": [
    {
      "matches": [
        // ... existing matches
        "https://www.newsite.com/*",
        "https://newsite.com/*"
      ],
      "js": ["content/index.js"],
      "run_at": "document_end"
    }
  ]
}
```

### Step 4: Build & Test
```bash
npm run build
```

---

## Data Extracted Per Site

All parsers extract and normalize:
- ✅ Product title
- ✅ Price (parsed and converted to number)
- ✅ Currency (defaults to USD)
- ✅ Product image URL
- ✅ Product page URL
- ✅ Merchant name

---

## Version History

- **v1.0**: Amazon, AliExpress (2 sites)
- **v2.0**: Added eBay, Etsy, Walmart, Target, Best Buy, Home Depot, ASOS, H&M (10 sites total)

---

## Files Modified/Created for v2.0

### New Parser Files (8)
- `src/content/ebay.ts`
- `src/content/etsy.ts`
- `src/content/walmart.ts`
- `src/content/target.ts`
- `src/content/bestbuy.ts`
- `src/content/homedepot.ts`
- `src/content/asos.ts`
- `src/content/hmm.ts`

### Updated Files (3)
- `src/lib/parser.ts` - Added 8 new imports and registry entries
- `manifest.json` - Added 20 new host permissions and content script matches
- `README.md` - Updated supported sites list

### No Changes Required (Reused existing)
- `src/content/index.ts` - Generic content script entry point
- `src/background.ts` - Service worker unchanged
- `src/popup/` - React UI unchanged
- `src/lib/storage.ts` - Storage layer unchanged
- `src/lib/messaging.ts` - Messaging protocol unchanged

---

## Total Lines of Code

- **New Parser Code**: ~800 lines (8 parsers × ~100 lines each)
- **Parser Registry**: 10 imports
- **Manifest Updates**: 20 host permissions + 20 content script matches
- **Documentation Updates**: This guide + README updates

Total expansion: +850 lines of production code, +8 new files

---

## Testing Checklist

- [ ] Open Amazon product → Add to cart ✅
- [ ] Open AliExpress product → Add to cart ✅
- [ ] Open eBay product → Add to cart ✅
- [ ] Open Etsy product → Add to cart ✅
- [ ] Open Walmart product → Add to cart ✅
- [ ] Open Target product → Add to cart ✅
- [ ] Open Best Buy product → Add to cart ✅
- [ ] Open Home Depot product → Add to cart ✅
- [ ] Open ASOS product → Add to cart ✅
- [ ] Open H&M product → Add to cart ✅
- [ ] Verify popup shows combined cart with all merchants
- [ ] Verify quantities can be adjusted
- [ ] Verify items can be removed
- [ ] Verify cart persists across sessions
- [ ] Verify extension badge shows correct count

---

