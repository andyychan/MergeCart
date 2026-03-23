# MergCart - Architecture Deep Dive

## System Overview

MergCart is a Chrome extension following Manifest V3 architecture with clear separation between:

1. **Content Script** - Injects into e-commerce pages to extract product data
2. **Background Script** - Service worker managing state and storage
3. **Popup Script** - React UI for user interaction
4. **Shared Libraries** - Type definitions, utilities, messaging layer

```
┌─────────────────────────────────────────────────────────────────┐
│                      Chrome Browser                              │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐           │
│  │ Amazon Page  │  │ AliExpress   │  │ Other Pages  │           │
│  │ HTML/DOM     │  │ HTML/DOM     │  │ (ignored)    │           │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘           │
│         │                  │                  │                   │
│         └──────┬───────────┴──────────────────┘                  │
│                │                                                   │
│         ┌──────▼────────────┐                                    │
│         │  Content Script   │                                    │
│         │  (injected)       │                                    │
│         │  ├─ amazon.ts     │  ◄─ Parsers extract DOM           │
│         │  ├─ aliexpress.ts │                                    │
│         │  └─ index.ts      │  ◄─ Receives messages             │
│         └──────┬────────────┘                                    │
│                │ Messages                                        │
│         ┌──────▼────────────────────────┐                        │
│         │   Background Script            │                       │
│         │   (Service Worker)             │                       │
│         │  ├─ Message Handlers          │                       │
│         │  ├─ Storage Operations        │                       │
│         │  ├─ Badge Updates             │                       │
│         │  └─ background.ts             │                       │
│         └──────┬────────────────────────┘                        │
│                │ Storage Calls                                   │
│         ┌──────▼────────────────────────┐                        │
│         │   Chrome Storage API           │                       │
│         │   (chrome.storage.local)       │                       │
│         │   └─ mergcart_cart (JSON)     │                       │
│         └───────────────────────────────┘                        │
│                                                                   │
│         ┌───────────────────────────────┐                        │
│         │  Popup UI (React)              │                       │
│         │  ├─ App.tsx                   │                       │
│         │  ├─ CartItemCard.tsx          │                       │
│         │  ├─ CartSummary.tsx           │                       │
│         │  ├─ MerchantGroup.tsx         │                       │
│         │  └─ popup.css                 │                       │
│         └─────────────────────────────┬─┘                        │
│                                       │ Messages                 │
│                 ┌─────────────────────┘                          │
│                                                                   │
└─────────────────────────────────────────────────────────────────┘
```

## Component Architecture

### 1. Content Script Layer

**Files**: `src/content/index.ts`, `src/content/amazon.ts`, `src/content/aliexpress.ts`

**Responsibilities**:
- Inject into matching e-commerce pages
- Listen for messages from popup
- Use appropriate parser to extract product data
- Return product info back to popup

**Lifecycle**:
1. Browser loads page matching manifest patterns
2. Chrome injects content script
3. Content script waits for messages
4. Popup sends `GET_PRODUCT_DATA` message
5. Content script calls parser, returns result
6. Content script unloads when page navigates away

**Security Model**:
- Content script has access to DOM but not other pages
- Cannot access localStorage/sessionStorage (requires explicit permission)
- Messages only received from extension (verified by browser)

### 2. Parser Abstraction

**File**: `src/lib/parser.ts` + `src/content/amazon.ts`, `src/content/aliexpress.ts`

**Pattern**: Registry-based polymorphism

```typescript
interface Parser {
  canParse(url: string): boolean      // URL pattern matching
  parseProduct(): ParsedProduct | null // DOM extraction
}

// Each site implements this interface
export const amazonParser: Parser = { ... }
export const aliexpressParser: Parser = { ... }

// Registry keeps all parsers
const parserRegistry: Parser[] = [amazonParser, aliexpressParser]

// getParser() uses first matching parser
export function getParser(url: string): Parser | null {
  for (const parser of parserRegistry) {
    if (parser.canParse(url)) {
      return parser  // Return first match
    }
  }
  return null
}
```

**Why this design?**
- Easy to add new merchants (just add to registry)
- Clear interface contract
- No cross-site logic mixing
- Testable in isolation
- Extensible without modifying core

### 3. Background Script (Service Worker)

**File**: `src/background.ts`

**Responsibilities**:
- Handle all cart operations
- Manage persistent storage
- Update extension badge
- Process messages from popup

**Lifecycle**:
- Starts when extension loads
- Runs in background indefinitely
- Can be temporarily suspended by browser (memory management)
- Starts on any user action (e.g., message from popup)

**Message Handlers**:

```typescript
ADD_TO_CART {
  1. Receive product from popup
  2. Check if duplicate using productUrl
  3. If exists: increment quantity
  4. If new: create CartItem with unique ID
  5. Save to storage
  6. Return updated cart
}

GET_CART {
  1. Retrieve from storage.local
  2. Return Cart object
}

REMOVE_FROM_CART {
  1. Find item by ID
  2. Remove from array
  3. Save to storage
  4. Return updated cart
}

UPDATE_QUANTITY {
  1. Find item by ID
  2. Set new quantity (min 1)
  3. Save to storage
  4. Return updated cart
}

CLEAR_CART {
  1. Empty items array
  2. Save empty cart
}
```

**Storage Management**:

```typescript
chrome.storage.local.get([STORAGE_KEY])
  // Retrieves cart as JSON
  // Persists across browser sessions
  // Isolated per user profile
```

**Badge Updates**:

```typescript
function updateBadgeCount(count: number) {
  if (count > 0) {
    chrome.action.setBadgeText({ text: count.toString() })
    chrome.action.setBadgeBackgroundColor({ color: '#FF9500' })
  } else {
    chrome.action.setBadgeText({ text: '' })
  }
}
```

### 4. Popup UI (React)

**Files**: `src/popup/App.tsx`, `src/popup/main.tsx`, `src/popup/components/`

**React Component Tree**:

```
App (root)
├── Current Page Section
│   ├── Product Image
│   ├── Product Info (title, merchant, price)
│   ├── Add to Cart Button
│   └── Status Message
├── Cart Section
│   └── MerchantGroup (one per merchant)
│       └── CartItemCard[] (one per item)
│           ├── Item Image
│           ├── Item Info
│           ├── Quantity Controls
│           ├── Open Link
│           └── Remove Button
└── CartSummary (sticky footer)
    ├── Total Items
    ├── Merchant Count
    └── Subtotal
```

**State Management**:

```typescript
const [cart, setCart] = useState<Cart | null>(null)
const [currentProduct, setCurrentProduct] = useState<ParsedProduct | null>(null)
const [pageSupported, setPageSupported] = useState<boolean>(false)
const [message, setMessage] = useState<string>('')
const [loading, setLoading] = useState(true)

// On mount:
// 1. Load cart from background
// 2. Check current page for product
// 3. Set loading = false

// On add to cart:
// 1. Send product to background
// 2. Wait for updated cart
// 3. Update cart state (re-renders)
// 4. Show success message
```

**User Actions**:

| Action | Handler | Message Type |
|--------|---------|--------------|
| Click "Add to Cart" | `handleAddToCart()` | ADD_TO_CART |
| Click "Open" | Direct link (href) | - |
| Click "−" button | `handleUpdateQuantity()` | UPDATE_QUANTITY |
| Click "+" button | `handleUpdateQuantity()` | UPDATE_QUANTITY |
| Click "✕" button | `handleRemoveItem()` | REMOVE_FROM_CART |
| Click "Clear" | `handleClearCart()` | CLEAR_CART |

### 5. Storage Layer

**File**: `src/lib/storage.ts`

**API**:

```typescript
interface StorageService {
  getCart(): Promise<Cart>
  saveCart(cart: Cart): Promise<void>
  addOrUpdateItem(item: CartItem): Promise<Cart>
  removeItem(itemId: string): Promise<Cart>
  updateItemQuantity(itemId: string, quantity: number): Promise<Cart>
  clearCart(): Promise<void>
  getCartCount(): Promise<number>
}
```

**Duplicate Prevention**:

```typescript
// When adding item, check if it exists:
const existingIndex = cart.items.findIndex(
  cartItem => cartItem.productUrl === item.productUrl
)

if (existingIndex >= 0) {
  // Update quantity
  cart.items[existingIndex].quantity += item.quantity
} else {
  // Add new item
  cart.items.push(item)
}
```

**Persistence Strategy**:

```typescript
// Stored as JSON in chrome.storage.local
{
  "mergcart_cart": {
    "items": [
      {
        "id": "1234567890-abc123",
        "title": "Product Title",
        "price": 19.99,
        "currency": "USD",
        "imageUrl": "https://...",
        "productUrl": "https://amazon.com/dp/ASIN",
        "merchant": "Amazon",
        "sourceDomain": "amazon.com",
        "quantity": 2,
        "addedAt": 1234567890000
      }
    ],
    "lastUpdated": 1234567890000
  }
}
```

## Data Flow Examples

### Scenario 1: User Adds Item to Cart

```
User on Amazon product page:
1. User clicks MergCart extension icon
   └─ Popup opens, App.tsx mounts

2. App component calls checkCurrentPage()
   ├─ Calls getProductDataFromContent()
   ├─ Popup sends 'GET_PRODUCT_DATA' message to content script
   │  └─ Content script receives message
   │     ├─ Calls extractProductData(window.location.href)
   │     ├─ Parser.canParse() returns true for Amazon URL
   │     ├─ Parser.parseProduct() queries DOM
   │     │  ├─ extractTitle(): finds #productTitle span
   │     │  ├─ extractPrice(): finds .a-price-whole span
   │     │  ├─ extractImage(): finds img#landingImage src
   │     │  └─ Returns ParsedProduct object
   │     └─ Content script sends response back to popup
   └─ Popup receives product data
      ├─ setCurrentProduct(product)
      ├─ setPageSupported(true)
      └─ Re-renders with "Add to Cart" button

3. User clicks "Add to Cart" button
   ├─ handleAddToCart() called
   ├─ Calls sendToBackground({ type: 'ADD_TO_CART', product })
   │  └─ Background script receives message
   │     ├─ Generates unique item.id
   │     ├─ Calls storageService.addOrUpdateItem(item)
   │     ├─ Checks for duplicate using productUrl
   │     ├─ Since new: appends to cart.items
   │     ├─ Calls storageService.saveCart(updatedCart)
   │     │  └─ JSON stringified, stored in chrome.storage.local
   │     ├─ Returns Cart object to popup
   │     └─ Updates badge: chrome.action.setBadgeText("1")
   └─ Popup receives updated cart
      ├─ setCart(updatedCart)
      ├─ Re-renders with item showing in cart section
      ├─ setMessage("Added to cart!")
      └─ Clears message after 2 seconds

Result: Item visible in cart, badge shows "1"
```

### Scenario 2: Browser Restarts

```
1. Browser closes
   └─ All content scripts unload
   └─ Background script may suspend (but state is in storage)
   └─ Popup closes

2. Browser reopens
   └─ Extension loads

3. User navigates to Amazon page
   ├─ Content script injects

4. User clicks extension icon
   ├─ Popup opens (if first time this session)
   ├─ App.tsx calls loadCart()
   │  └─ Calls sendToBackground({ type: 'GET_CART' })
   │     ├─ Background script wakes up (if suspended)
   │     ├─ Calls storageService.getCart()
   │     │  └─ Retrieves JSON from chrome.storage.local
   │     │     └─ Parses back to Cart object
   │     └─ Returns Cart to popup
   └─ setCart(cart) updates state
      └─ Popup displays all previously saved items

Result: Cart items persist across sessions
```

### Scenario 3: User Updates Quantity

```
1. User sees item with quantity 1 in cart
2. User clicks "+" button (quantity increment)
   ├─ onClick handler: onUpdateQuantity(itemId, 2)
   │  └─ handleUpdateQuantity called
   │     ├─ Calls sendToBackground({
   │     │   type: 'UPDATE_QUANTITY',
   │     │   itemId: 'item-id-123',
   │     │   quantity: 2
   │     │ })
   │     └─ Background script handles UPDATE_QUANTITY
   │        ├─ Finds item in cart by ID
   │        ├─ Sets item.quantity = 2
   │        ├─ Calls storageService.saveCart(updatedCart)
   │        │  └─ Persists to storage
   │        └─ Returns updated Cart
   └─ Popup receives updated cart
      ├─ setCart(updatedCart)
      ├─ Re-renders CartSummary
      │  └─ Subtotal updates: $19.99 × 2 = $39.98
      └─ UI reflects new quantity and total

Result: Item quantity updated, subtotal recalculated
```

## Key Design Decisions

### 1. Registry Pattern for Parsers

**Why?** Allows new merchants without modifying parser selection logic. Each merchant is independent, but registered in one place.

**Alternative**: Individual if/else checks - harder to maintain as list grows.

### 2. Async/Await for Messaging

**Why?** Chrome messaging is inherently async. Promise-based API is cleaner than callbacks.

```typescript
// Good:
const response = await chrome.tabs.sendMessage(tabId, message)

// Alternative (callbacks):
chrome.tabs.sendMessage(tabId, message, (response) => {
  // handle response
})
```

### 3. React for Popup

**Why?** 
- Component reusability (CartItemCard, MerchantGroup, CartSummary)
- State management simplicity
- Easy to add features (filtering, sorting, etc.)

**Alternative**: Vanilla HTML + JavaScript - more boilerplate, harder to refactor.

### 4. ProductUrl as Unique Identifier

**Why?** Most reliable way to detect duplicates. Same product = same URL.

**Alternatives**:
- ASIN (Amazon only, doesn't work cross-site)
- Hash of title (fragile, prone to slight changes)
- User-selected IDs (requires UI)

### 5. TypeScript Everywhere

**Why?** 
- Type safety prevents bugs at compile time
- Better IDE autocomplete
- Self-documenting code

**Cost**: Slightly longer setup, but worth it for maintenance.

## Performance Considerations

### Content Script Optimization

**Current approach**:
- Minimal DOM queries (try-catch for safety)
- Multiple fallback selectors
- No external dependencies
- Executes only on matched pages

**Impact**: Negligible performance impact on page load

### Storage Optimization

**Current approach**:
- Single JSON object in storage
- Batch operations (not individual items)
- Lazy-load on first access

**Impact**: Fast reads/writes, minimal I/O

### Popup Performance

**Current approach**:
- React component memoization available if needed
- Efficiently grouped items by merchant
- Lazy-load images (browser native)

**Impact**: Smooth interactions even with many items

## Security Model

### Content Security Policy

By default, extensions have strong CSP that prevents:
- Inline scripts
- eval() execution
- External resource loading (requires manifest permission)

**MergCart**: Uses webpack-bundled React, no runtime eval

### Permission Boundaries

- **Content script**: Can read DOM of matched pages only
- **Background script**: Full API access, but isolated from pages
- **Popup**: Runs in extension context, safe from page scripts

**No credentials stored**: Only cart items (product metadata)

### User Privacy

- All data stored locally (chrome.storage.local)
- No external API calls
- No analytics/tracking
- No cross-site data collection

## Extensibility Points

### Adding a New Merchant

1. Create `src/content/newmerchant.ts` with Parser implementation
2. Add to registry in `src/lib/parser.ts`
3. Update `manifest.json` with host permissions and content_scripts
4. Test and rebuild

### Adding Features

| Feature | Files to Modify |
|---------|-----------------|
| Price history | lib/types.ts (add CartItem.priceHistory), lib/storage.ts (persist), popup/App.tsx (display) |
| Item notes | types.ts (add CartItem.notes), all cart operations, CartItemCard component |
| Export cart | lib/storage.ts (new method), App.tsx (new button), components (download handler) |
| Quantity discounts | popup/components/CartSummary.tsx (calculation logic) |
| Wishlist | lib/storage.ts (separate storage key), new popup view |

## Testing Strategy

### Unit Testing (if added):
- `src/lib/pricing.ts` - Test parsePrice() with various formats
- `src/lib/parser.ts` - Mock DOM, test parser registry

### Integration Testing:
- Popup ↔ Background messaging
- Storage persistence across sessions

### Manual Testing:
- Product detection on each supported site
- Add/remove/quantity operations
- Cart persistence on browser restart

## Deployment Checklist

- [ ] Run `npm run type-check` (no errors)
- [ ] Run `npm run build` (successful compilation)
- [ ] Test on all supported sites
- [ ] Test cart persistence
- [ ] Test on fresh Chrome profile
- [ ] Screenshot for Web Store listing
- [ ] Write description and changelog
- [ ] Deploy to Chrome Web Store

## Common Gotchas

1. **Content script doesn't load** → Check manifest.json host_permissions
2. **Price parsing fails** → Add new format to pricing.ts
3. **DOM queries return null** → Update selectors for site redesign
4. **Storage quota hit** → Not likely unless storing 1000+ items
5. **Badge doesn't update** → Ensure background script runs after storage update

## Future Optimization Opportunities

1. Lazy-load parser modules (code splitting)
2. Cache parsed products in memory
3. Implement cart versioning for undo/redo
4. Add SW lifecycle optimizations (early termination)
5. Reduce bundle size with tree-shaking

---

**Last Updated**: March 2026  
**Architecture Version**: 1.0 (Manifest V3)
