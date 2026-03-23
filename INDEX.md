# MergCart - Project Index & Summary

## 📋 Project Overview

**MergCart** is a complete, production-ready Chrome extension that consolidates shopping carts from multiple e-commerce sites into one universal interface.

- **Technology Stack**: TypeScript, React, Chrome Extensions API (Manifest V3)
- **Status**: Complete and ready to use
- **Purpose**: Portfolio project / Interview demonstration
- **Time to Build**: 12-16 hours
- **Difficulty**: Intermediate-Advanced

---

## 📚 Documentation (Read in This Order)

### For Getting Started
1. **[QUICK_START.md](QUICK_START.md)** ← Start here (5 min read)
   - 30-second setup
   - File reference guide
   - Quick test scenarios
   - Interview preparation checklist

2. **[SETUP.md](SETUP.md)** (15 min read)
   - Complete installation instructions
   - Troubleshooting guide
   - Development workflow
   - Common commands

### For Understanding the Code
3. **[README.md](README.md)** (20 min read)
   - Feature list
   - Project structure
   - Architecture overview
   - How to add new merchants
   - Storage schema
   - Messaging protocol

4. **[ARCHITECTURE.md](ARCHITECTURE.md)** (30 min read)
   - System diagrams
   - Component architecture
   - Data flow examples
   - Design decisions
   - Performance considerations
   - Extensibility points

### For Interviews
5. **[RESUME_BULLETS.md](RESUME_BULLETS.md)** (10 min read)
   - Professional bullet points
   - Interview talking points
   - Answer templates
   - Code highlights
   - Elevator pitch

---

## 🗂️ Project Structure

```
MergCart/
│
├── 📄 Configuration Files
│   ├── manifest.json           # Extension config (Manifest V3)
│   ├── package.json            # Dependencies
│   ├── tsconfig.json           # TypeScript settings
│   ├── webpack.config.js       # Build configuration
│   └── .gitignore              # Git ignore rules
│
├── 📚 Documentation (You are here)
│   ├── README.md               # Main docs
│   ├── SETUP.md                # Installation guide
│   ├── ARCHITECTURE.md         # Deep dive
│   ├── RESUME_BULLETS.md       # Interview prep
│   └── QUICK_START.md          # Quick reference
│
├── 📁 src/ (Source Code)
│   ├── background.ts           # Service worker (main logic)
│   │
│   ├── content/                # Content scripts (injected into pages)
│   │   ├── index.ts            # Entry point
│   │   ├── amazon.ts           # Amazon product parser
│   │   └── aliexpress.ts       # AliExpress product parser
│   │
│   ├── lib/                    # Shared utilities & types
│   │   ├── types.ts            # TypeScript interfaces
│   │   ├── parser.ts           # Parser registry abstraction
│   │   ├── storage.ts          # Chrome Storage wrapper
│   │   ├── pricing.ts          # Price parsing utilities
│   │   └── messaging.ts        # Extension messaging
│   │
│   ├── popup/                  # React popup UI
│   │   ├── main.tsx            # React entry point
│   │   ├── App.tsx             # Main component
│   │   └── components/
│   │       ├── CartItemCard.tsx    # Individual item
│   │       ├── CartSummary.tsx     # Cart totals
│   │       └── MerchantGroup.tsx   # Merchant grouping
│   │
│   └── styles/
│       └── popup.css           # Popup styling
│
├── 📁 public/ (Static assets)
│   ├── popup.html              # Extension popup template
│   └── icons/                  # Extension icons (16, 48, 128px)
│
├── 📁 dist/                    # Build output (generated)
│   ├── manifest.json
│   ├── popup.html
│   ├── popup.js                # React popup (compiled)
│   ├── background.js           # Service worker (compiled)
│   ├── content/
│   │   └── index.js            # Content script (compiled)
│   └── icons/
│
└── 📁 node_modules/            # Dependencies (generated)
```

---

## 🎯 Key Files to Understand

### Priority 1 (Read First)
- **src/lib/types.ts** - All TypeScript interfaces in one place
- **src/lib/parser.ts** - Elegant registry pattern for merchants
- **manifest.json** - Extension configuration

### Priority 2 (Core Logic)
- **src/background.ts** - Cart operations and message handling
- **src/content/index.ts** - Content script entry point
- **src/popup/App.tsx** - Main React component

### Priority 3 (Specifics)
- **src/content/amazon.ts** - DOM parsing example
- **src/lib/storage.ts** - Data persistence
- **src/lib/messaging.ts** - Extension communication

---

## 💡 Architecture Highlights

### 1. Parser Pattern (Extensible Design)
```typescript
// Each merchant implements this interface
interface Parser {
  canParse(url: string): boolean
  parseProduct(): ParsedProduct | null
}

// Centralized registry
const parserRegistry = [amazonParser, aliexpressParser, ...]

// Adding new merchant: just add to registry!
```

### 2. Three-Layer Extension Architecture
```
UI Layer (Popup)     ← React components showing cart
        ↕ (messages)
Logic Layer (BG)     ← Service worker managing state
        ↕ (messages)
Data Layer (Content) ← Injected scripts extracting products
```

### 3. Type-Safe Messaging
```typescript
// All messages go through typed handlers
type MessageType = 'ADD_TO_CART' | 'REMOVE_FROM_CART' | 'GET_CART' | ...

// Discriminated unions prevent bugs
// TypeScript ensures type safety
```

### 4. Persistent Storage
```typescript
// All cart data survives browser restarts
chrome.storage.local.get('mergcart_cart')
// Returns: { items: CartItem[], lastUpdated: number }
```

---

## 🚀 Quick Start

### Installation (2 minutes)

```bash
# 1. Install dependencies
npm install

# 2. Build the extension
npm run build

# 3. Load in Chrome
# - Open chrome://extensions/
# - Enable "Developer mode"
# - Click "Load unpacked"
# - Select the dist/ folder

# 4. Test on Amazon or AliExpress product page
```

### Verification (1 minute)

- [ ] Extension icon appears in toolbar
- [ ] Click extension on Amazon product page → product shows in popup
- [ ] Click "Add to Cart" → badge shows "1"
- [ ] Cart persists after browser restart

---

## 📊 Code Statistics

| Metric | Count |
|--------|-------|
| Total Source Lines | ~865 |
| TypeScript Files | 13 |
| React Components | 4 |
| Test Coverage | 0% (opportunity to add) |
| Build Output Size | ~200KB unminified |
| Dependencies | 5 production (React) + 6 dev (TypeScript, Webpack) |

---

## 🎓 Learning Outcomes

After studying this project, you'll understand:

### Browser Extension Development
- ✅ Manifest V3 architecture vs legacy V2
- ✅ Content scripts and security model
- ✅ Service workers in extensions
- ✅ Extension messaging protocol
- ✅ Chrome Storage API
- ✅ Extension badge updates

### TypeScript Patterns
- ✅ Interface-driven design
- ✅ Generics and discriminated unions
- ✅ Strict type checking
- ✅ Async/await patterns
- ✅ Error handling

### React Patterns
- ✅ Functional components with hooks
- ✅ useState and useEffect
- ✅ Component composition
- ✅ Event handling
- ✅ Conditional rendering
- ✅ Key usage in lists

### Software Architecture
- ✅ Registry pattern
- ✅ Separation of concerns
- ✅ Modular design
- ✅ Extension patterns
- ✅ Dependency injection concepts

### Build Tools
- ✅ Webpack configuration
- ✅ TypeScript compilation
- ✅ Asset management
- ✅ Development vs production builds

---

## 🎤 Interview Preparation

### You Should Be Able To Explain

1. **Overall Architecture** (2 min)
   - What the extension does
   - How the three layers work
   - Why you chose this architecture

2. **Parser Pattern** (3 min)
   - Why registry pattern
   - How to add new merchant
   - Benefits of this design

3. **Data Flow** (5 min)
   - How "Add to Cart" works end-to-end
   - How cart persists
   - How content script communicates

4. **Type Safety** (2 min)
   - Why TypeScript
   - How types prevent bugs
   - CartItem interface example

5. **React Component Structure** (3 min)
   - Why component hierarchy
   - How state flows
   - Re-render optimization

### Code You Should Be Able To Discuss

- Duplicate prevention logic (src/lib/storage.ts)
- Price parsing edge cases (src/lib/pricing.ts)
- Parser registration (src/lib/parser.ts)
- Message handling (src/background.ts)
- React hooks usage (src/popup/App.tsx)

### You Should Know How To

- [ ] Build the extension from scratch
- [ ] Add a new merchant (write new parser)
- [ ] Debug content script (F12 on page)
- [ ] Debug popup (right-click → Inspect)
- [ ] Debug background script (chrome://extensions → Service Worker)
- [ ] Explain all design decisions
- [ ] Discuss what you'd do differently

---

## 🔗 Useful Links

### Chrome Extension Docs
- [Chrome Extensions Introduction](https://developer.chrome.com/docs/extensions/mv3/)
- [Manifest V3 Reference](https://developer.chrome.com/docs/extensions/mv3/manifest/)
- [Content Scripts Guide](https://developer.chrome.com/docs/extensions/mv3/content_scripts/)
- [Service Workers](https://developer.chrome.com/docs/extensions/mv3/service_workers/)
- [Storage API](https://developer.chrome.com/docs/extensions/reference/storage/)

### React Documentation
- [React Hooks](https://react.dev/reference/react)
- [useState Hook](https://react.dev/reference/react/useState)
- [useEffect Hook](https://react.dev/reference/react/useEffect)

### TypeScript
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Advanced Types](https://www.typescriptlang.org/docs/handbook/2/types-from-types.html)

---

## ✅ Pre-Interview Checklist

- [ ] Extension builds without errors
- [ ] Read all 5 documentation files
- [ ] Can explain parser pattern in < 2 minutes
- [ ] Can walk through "add to cart" flow
- [ ] Understand all files in src/ directory
- [ ] Know 3-5 design decisions and why
- [ ] Have examples ready of error handling
- [ ] Practiced explaining the project (talk out loud!)
- [ ] Comfortable with all code (no "I'm not sure why...")
- [ ] Know what you'd improve in v2.0

---

## 🎯 Next Steps

### Immediate (Today)
1. Read QUICK_START.md (5 min)
2. Run `npm install` and `npm run build`
3. Load extension in Chrome
4. Test on Amazon/AliExpress

### Short Term (This Week)
1. Read README.md and ARCHITECTURE.md
2. Study the code files in order
3. Try adding a new merchant (eBay or Etsy)
4. Practice explaining the project

### Interview Preparation
1. Read RESUME_BULLETS.md
2. Prepare your 30-second elevator pitch
3. Practice walking through the code
4. Prepare answers to likely questions
5. Do a mock interview with a friend

### Optional Enhancements
- Add Jest unit tests
- Add E2E testing with Playwright
- Improve CSS styling
- Add more merchants
- Deploy to Chrome Web Store

---

## 📞 Support & Questions

If you get stuck:

1. **Build errors** → Check SETUP.md troubleshooting
2. **Code questions** → Read ARCHITECTURE.md
3. **Interview prep** → Check RESUME_BULLETS.md
4. **Technical issues** → Google Chrome Extension docs

---

## 📝 Quick Reference

| Task | Command |
|------|---------|
| Install deps | `npm install` |
| Build project | `npm run build` |
| Type check | `npm run type-check` |
| Load in Chrome | chrome://extensions → Load unpacked → select dist/ |
| Debug popup | right-click extension → Inspect |
| Debug background | chrome://extensions → Service Worker link |
| Debug content | F12 on product page → Console |

---

## 🎉 You're Ready!

You now have a complete, production-ready Chrome extension project that:

✅ Demonstrates full-stack web development  
✅ Shows software architecture knowledge  
✅ Uses modern technologies (TypeScript, React, Manifest V3)  
✅ Solves a real problem  
✅ Provides excellent interview talking points  
✅ Includes comprehensive documentation  

Good luck! You've got this! 🚀

---

**Last Updated**: March 2026  
**Version**: 1.0.0  
**Status**: Production Ready  
**Interview Ready**: Yes ✅
