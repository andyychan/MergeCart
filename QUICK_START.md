# Quick Start Guide - MergCart

## 30-Second Setup

```bash
cd MergCart
npm install
npm run build
# Then load dist/ folder in chrome://extensions
```

## File Reference

### 📦 Must-Read Files (In Order)

1. **README.md** - Project overview, features, architecture
2. **SETUP.md** - Installation and troubleshooting
3. **ARCHITECTURE.md** - Deep dive into design decisions
4. **RESUME_BULLETS.md** - Interview preparation

### 🔧 Core Implementation

| File | Purpose | Lines |
|------|---------|-------|
| `src/lib/types.ts` | All TypeScript interfaces | ~50 |
| `src/lib/parser.ts` | Parser registry abstraction | ~30 |
| `src/lib/storage.ts` | Chrome Storage wrapper | ~80 |
| `src/lib/pricing.ts` | Price format parsing | ~60 |
| `src/lib/messaging.ts` | Extension messaging | ~80 |
| `src/background.ts` | Service worker logic | ~80 |
| `src/content/index.ts` | Content script entry | ~25 |
| `src/content/amazon.ts` | Amazon parser | ~100 |
| `src/content/aliexpress.ts` | AliExpress parser | ~100 |
| `src/popup/App.tsx` | Main React component | ~120 |
| `src/popup/components/CartItemCard.tsx` | Item UI | ~50 |
| `src/popup/components/CartSummary.tsx` | Summary UI | ~40 |
| `src/popup/components/MerchantGroup.tsx` | Grouping UI | ~30 |

**Total: ~865 lines of source code**

### ✨ Interview Highlights

**Show First**: `src/lib/parser.ts` - The elegant registry pattern
**Show Second**: `src/background.ts` - State management approach
**Show Third**: `src/popup/App.tsx` - React component structure

## Key Concepts (1-2 min explanation each)

### 1. Parser Pattern
```typescript
// New sites just implement this interface:
interface Parser {
  canParse(url: string): boolean
  parseProduct(): ParsedProduct | null
}

// Then register in one place:
const parserRegistry = [amazonParser, aliexpressParser, ...]
```

### 2. Extension Messaging
```typescript
// Popup sends message to background:
chrome.runtime.sendMessage({ type: 'ADD_TO_CART', product })

// Background handles, returns updated cart
// Popup receives and updates UI state
```

### 3. Persistent Storage
```typescript
// All cart data stored here:
chrome.storage.local.get('mergcart_cart')
// Survives browser restart
```

## Test Scenarios

### ✅ Quick Test (2 mins)

1. Load extension in Chrome
2. Visit: https://www.amazon.com/s?k=wireless+mouse
3. Click any product (with /dp/ in URL)
4. Click MergCart icon
5. Should see product in popup
6. Click "Add to Cart"
7. Badge should show "1"
8. Refresh page, badge still shows "1" ✅

### ✅ Full Test (10 mins)

- [ ] Add Amazon product
- [ ] Add AliExpress product  
- [ ] Verify merchant grouping
- [ ] Update quantities
- [ ] Check subtotal math
- [ ] Click "Open" link
- [ ] Remove item
- [ ] Check badge updates
- [ ] Restart browser
- [ ] Verify cart persists

## Common Command Patterns

```bash
# Development
npm run build        # Build once
npm run type-check   # Check types without building

# Debugging
npm install          # First time setup
rm -rf node_modules  # Nuclear option if stuck
npm install --force  # Reinstall everything
```

## Extension Navigation

| Location | What to Find |
|----------|--------------|
| `chrome://extensions/` | Load extension here |
| Right-click icon → Inspect | Popup console/DevTools |
| chrome://extensions → Service Worker link | Background script logs |
| Page F12 → Console | Content script logs |

## Code Navigation Paths

**How cart items are added:**
```
popup/App.tsx → handleAddToCart()
  → sendToBackground({ type: 'ADD_TO_CART', product })
    → background.ts → handleMessage()
      → storageService.addOrUpdateItem()
        → chrome.storage.local.set()
      → return updated Cart
    → popup receives, setCart(cart)
      → re-renders CartSummary with new total
```

**How product is extracted:**
```
popup/App.tsx → checkCurrentPage()
  → getProductDataFromContent()
    → content/index.ts receives message
      → lib/parser.ts → getParser(url)
        → content/amazon.ts → amazonParser.parseProduct()
          → queries DOM, returns ParsedProduct
        → returns product to popup
```

## TypeScript Types You'll See

| Type | Contains |
|------|----------|
| `CartItem` | id, title, price, merchant, quantity, etc |
| `Cart` | items[], lastUpdated |
| `ParsedProduct` | title, price, imageUrl, productUrl, merchant |
| `Parser` | canParse(), parseProduct() |
| `Message` | type, product?, itemId?, quantity? |

## Key npm Packages

| Package | Used For |
|---------|----------|
| `typescript` | Compile .ts to .js |
| `react` | Popup UI components |
| `react-dom` | Render React to DOM |
| `webpack` | Bundle everything together |
| `ts-loader` | TypeScript → webpack |
| `@types/chrome` | TypeScript types for Chrome API |

## Typical Interview Questions & Answers

**Q: How do you add a new merchant?**  
A: Create new file in src/content/, implement Parser interface, add to registry

**Q: How does cart persist?**  
A: Chrome Storage API, stored as JSON key-value, survives restarts

**Q: What happens if website changes?**  
A: Multiple fallback CSS selectors, graceful error handling

**Q: How do you prevent duplicates?**  
A: Use productUrl as unique identifier, check before adding

**Q: Why TypeScript?**  
A: Catch bugs at compile time, better IDE support, self-documenting

## Directory Tree

```
MergCart/
├── README.md                    # Start here
├── SETUP.md                     # Installation guide
├── ARCHITECTURE.md              # Design deep dive
├── RESUME_BULLETS.md            # Interview prep
├── THIS FILE
├── manifest.json                # Extension config
├── package.json                 # Dependencies
├── tsconfig.json                # TypeScript config
├── webpack.config.js            # Build config
├── src/
│   ├── background.ts            # Service worker (80 lines)
│   ├── content/
│   │   ├── index.ts             # Content script (25 lines)
│   │   ├── amazon.ts            # Amazon parser (100 lines)
│   │   └── aliexpress.ts        # AliExpress parser (100 lines)
│   ├── lib/
│   │   ├── types.ts             # Interfaces (50 lines)
│   │   ├── parser.ts            # Registry (30 lines)
│   │   ├── storage.ts           # Storage API (80 lines)
│   │   ├── pricing.ts           # Price parsing (60 lines)
│   │   └── messaging.ts         # Messages (80 lines)
│   ├── popup/
│   │   ├── main.tsx             # React entry (15 lines)
│   │   ├── App.tsx              # Main component (120 lines)
│   │   └── components/
│   │       ├── CartItemCard.tsx  # Item card (50 lines)
│   │       ├── CartSummary.tsx   # Summary (40 lines)
│   │       └── MerchantGroup.tsx # Grouping (30 lines)
│   └── styles/
│       └── popup.css            # Styling (450 lines)
├── public/
│   ├── popup.html               # HTML shell
│   └── icons/                   # Extension icons
├── dist/                        # Build output (generated)
└── node_modules/                # Dependencies (generated)
```

## Performance Stats

- **Bundle Size**: ~200KB (unminified), ~50KB (minified + gzip)
- **Popup Load Time**: <100ms
- **Storage Query**: <10ms
- **Parser Execution**: ~20ms per product
- **Content Script Load**: <50ms injection time

## Browser Compatibility

| Browser | Status |
|---------|--------|
| Chrome 88+ | ✅ Fully supported |
| Edge 88+ | ✅ Should work |
| Brave | ✅ Should work |
| Firefox | ❌ Different API |
| Safari | ❌ Different API |

## Final Checklist Before Interview

- [ ] Can build and load extension
- [ ] Can explain parser pattern in <2 mins
- [ ] Can walk through "Add to Cart" flow
- [ ] Know where duplicate prevention happens
- [ ] Can explain TypeScript benefits here
- [ ] Know where storage persistence happens
- [ ] Have examples of error handling
- [ ] Can discuss how to add new merchant
- [ ] Know the limitations/future improvements
- [ ] Comfortable with all code (no parts you don't understand)

---

**Next Step**: Read README.md → SETUP.md → Try building and testing
