# MergCart - Complete Setup Guide

## Prerequisites

Before you begin, ensure you have:

- **Node.js 16 or higher** ([download](https://nodejs.org/))
- **npm 7 or higher** (comes with Node.js)
- **Google Chrome** (latest version)
- **Git** (optional, for version control)
- A code editor (VS Code recommended)

Verify installation:
```bash
node --version  # Should be 16+
npm --version   # Should be 7+
```

## Quick Start (5 minutes)

### 1. Clone/Download the Project

```bash
cd /path/to/workspace
git clone <repo> MergCart
cd MergCart
```

Or manually download and extract the files.

### 2. Install Dependencies

```bash
npm install
```

This installs:
- React & React-DOM for the popup UI
- TypeScript compiler
- Webpack for bundling
- Type definitions for Chrome Extensions API

### 3. Build the Extension

```bash
npm run build
```

This generates the `dist/` folder containing:
- `manifest.json` - Extension configuration
- `popup.html` - Popup interface
- `popup.js` - Compiled React app
- `background.js` - Service worker
- `content/index.js` - Content script
- `icons/` - Extension icons

### 4. Load in Chrome

1. Open Chrome and navigate to: **chrome://extensions/**
2. Enable **"Developer mode"** (toggle in top-right corner)
3. Click **"Load unpacked"**
4. Select the **`dist`** folder from the project
5. The MergCart extension should appear in your extensions list

### 5. Test It Out

1. Visit an Amazon product page: https://www.amazon.com/s?k=laptop
2. Click a product (one with `/dp/` in URL)
3. Click the **MergCart** icon in the toolbar
4. You should see the product details with an "Add to Cart" button
5. Click "Add to Cart"
6. The popup should show the item in your cart
7. The badge on the extension icon should show "1"

## Development Workflow

### Watch Mode Development

For continuous development with automatic rebuilding:

```bash
npm run build
```

Then:
1. Make code changes in `src/`
2. Wait for Webpack to recompile
3. Go back to **chrome://extensions**
4. Click the refresh icon on the MergCart card
5. The extension reloads with your changes

### Type Checking

Check for TypeScript errors without building:

```bash
npm run type-check
```

### Project Structure Reminder

```
src/
├── background.ts              # Service worker (main logic)
├── content/
│   ├── index.ts              # Content script entry
│   ├── amazon.ts             # Amazon DOM parser
│   └── aliexpress.ts         # AliExpress DOM parser
├── lib/
│   ├── types.ts              # All TypeScript interfaces
│   ├── storage.ts            # Chrome Storage wrapper
│   ├── parser.ts             # Parser registry
│   ├── pricing.ts            # Price parsing utilities
│   └── messaging.ts          # Message handlers
├── popup/
│   ├── main.tsx              # React entry point
│   ├── App.tsx               # Main component
│   └── components/           # React components
└── styles/
    └── popup.css             # All popup styles
```

## Troubleshooting

### Problem: Extension doesn't load

**Solution**: Check the console for errors:
1. Right-click on the extension icon → "Inspect"
2. Check the "Errors" tab
3. Common issues:
   - Missing `dist/` folder → Run `npm run build`
   - Syntax errors → Check TypeScript compiler output
   - Missing manifest.json → Rebuild with webpack

### Problem: Product not detected on page

**Possible causes**:
1. The page isn't a product page (need `/dp/` for Amazon)
2. Amazon/AliExpress changed their page structure
3. Content script didn't load

**Solution**:
1. Check page URL matches parser pattern
2. Open browser DevTools on the product page (F12)
3. Check if content script loaded: `console.log` in `src/content/index.ts` should appear in page console
4. Try a different product page

### Problem: "Cannot find module 'chrome'"

**This is expected** during development. TypeScript knows about the chrome API through `@types/chrome` types installed in node_modules. The error won't affect the actual extension.

### Problem: Popup is blank/white

**Solution**:
1. Check the React app loaded: Open popup DevTools:
   - Right-click extension icon
   - Click "Inspect popup"
   - Check Console for errors
2. Verify `src/popup/main.tsx` syntax
3. Clear cache: Remove extension and reload

### Problem: Items not saving to storage

**Debug steps**:
1. Open extension popup
2. Right-click → "Inspect"
3. Open Storage tab in DevTools
4. Check `chrome.storage.local` for `mergcart_cart` key
5. If empty, check `src/background.ts` for errors

## Common Commands

```bash
# Build for production (optimized, minified)
npm run build

# Check for TypeScript errors
npm run type-check

# List dependencies
npm list

# Update packages (be careful!)
npm update
```

## File-by-File Explanation

### Core Extension Files

**`manifest.json`**
- Declares extension permissions, scripts, and icon
- Specifies host patterns for content scripts
- Manifest V3 format (Chrome 88+)

**`src/background.ts`**
- Runs in background, never shown to user
- Handles all ADD_TO_CART, REMOVE_FROM_CART operations
- Manages Chrome Storage persistence
- Updates extension badge with item count

**`src/content/index.ts`**
- Injected into Amazon/AliExpress pages
- Receives messages from popup
- Calls appropriate parser to extract product data
- Returns product info back to popup

### Parsers (Site-Specific Logic)

**`src/content/amazon.ts`**
- Detects Amazon product pages via URL pattern
- Extracts: title, price, image, product URL
- Handles multiple CSS selectors for robustness

**`src/content/aliexpress.ts`**
- Detects AliExpress product pages
- Extracts: title, price (handles multiple formats), image
- Determines currency from page text

### Utilities

**`src/lib/types.ts`**
- All TypeScript interfaces in one place
- CartItem, Cart, ParsedProduct, Parser, etc.

**`src/lib/storage.ts`**
- Async wrapper around chrome.storage.local
- Methods: getCart, addOrUpdateItem, removeItem, updateQuantity, clearCart
- Uses productUrl as unique identifier for duplicates

**`src/lib/parser.ts`**
- Registry pattern for parsers
- `getParser(url)` returns correct parser or null
- `extractProductData(url)` shortcut function

**`src/lib/pricing.ts`**
- `parsePrice(str)` converts "$19.99" → 19.99
- Handles: US format, European format, thousands separator
- `extractCurrency(str)` determines USD/EUR/GBP from symbol

**`src/lib/messaging.ts`**
- `getProductDataFromContent()` - popup → content script
- `sendToBackground(msg)` - popup → background
- Message handlers for registration in each script

### React Components

**`src/popup/main.tsx`**
- React entry point, creates root

**`src/popup/App.tsx`**
- Main component managing all state
- Loads cart from background
- Checks current page for product
- Handles add/remove/quantity operations

**`src/popup/components/CartItemCard.tsx`**
- Shows single item with image, title, merchant, price
- Quantity +/- buttons
- Open link and remove button

**`src/popup/components/CartSummary.tsx`**
- Sticky footer showing totals
- Item count, merchant count, subtotal

**`src/popup/components/MerchantGroup.tsx`**
- Groups items by merchant
- Shows merchant name as header

**`src/styles/popup.css`**
- All styling for the 500x700px popup
- Clean, mobile-friendly design
- Hover effects, animations, scrollbar styling

## Testing Checklist

Before considering the extension ready:

- [ ] Extension loads without errors in chrome://extensions
- [ ] Badge shows "0" initially
- [ ] Navigate to Amazon product page → product loads in popup
- [ ] Click "Add to Cart" → badge changes to "1"
- [ ] Cart shows item with correct title, price, image
- [ ] Click quantity + → quantity increases, subtotal updates
- [ ] Click quantity - → quantity decreases
- [ ] Click "Open" → product page opens in new tab
- [ ] Click ✕ button → item removed from cart
- [ ] Navigate to different product → new product shown in popup
- [ ] Add second product → cart shows 2 items from different merchants
- [ ] Merchant grouping works (items grouped by Amazon/AliExpress)
- [ ] Refresh extension → cart still shows items (persistence works)
- [ ] AliExpress product page → product loads and adds to cart
- [ ] Click "Clear" button → confirmation prompt appears
- [ ] After clearing → cart empty, badge shows nothing

## Performance Tips

1. **Minimize content script**: Keep DOM queries efficient
2. **Cache selectors**: Don't query same element twice
3. **Batch storage operations**: Use single `saveCart()` call
4. **Lazy-load images**: Let browser handle thumbnail caching

## Next Steps

After setup:

1. **Read the README.md** for complete architecture overview
2. **Study src/lib/parser.ts** to understand parser pattern
3. **Add a new merchant** by following the guide in README.md
4. **Customize styling** in src/styles/popup.css
5. **Deploy to Chrome Web Store** (when ready for production)

## Chrome Web Store Deployment

When you want to publish:

1. Create publisher account on Chrome Web Store
2. Prepare screenshots and description
3. Upload `dist/` as .zip file
4. Pay $5 developer registration fee
5. Submit for review (usually approved in 24 hours)

## Additional Resources

- [Chrome Extension Documentation](https://developer.chrome.com/docs/extensions/)
- [Manifest V3 Migration Guide](https://developer.chrome.com/docs/extensions/mv3/)
- [React Documentation](https://react.dev/)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Chrome Storage API](https://developer.chrome.com/docs/extensions/reference/storage/)

## Support & Debugging

**Check these files first when debugging**:

1. `manifest.json` - For permission/registration issues
2. `src/background.ts` - For storage/cart logic issues
3. `src/content/index.ts` - For page detection issues
4. `src/lib/parser.ts` - For product extraction issues
5. `src/popup/App.tsx` - For UI/display issues

**Enable verbose logging**:

Add to any file:
```typescript
console.log('[MergCart]', 'message', data);
```

View in:
- Page console (F12) for content script logs
- Popup DevTools (right-click → Inspect) for popup logs
- Service Worker DevTools (chrome://extensions → Service Worker link) for background logs

Good luck! 🚀
