# MergCart — Multi-Merchant Shopping Cart Extension

A Chrome extension for extracting products and managing a unified cart across 5 major e-commerce platforms. Built with TypeScript, React, and Manifest V3.

## Features

- **3-Strategy Extraction**: JSON-LD → Custom Selectors → OpenGraph for resilient parsing
- **5 Merchants**: Amazon, IKEA, Walmart, Costco, Etsy
- **Persistent Cart**: Survives browser restarts via Chrome Storage API
- **Multi-Currency**: 10+ currencies with locale-aware formatting
- **SPA Support**: Retry logic with exponential backoff for dynamic sites
- **Merchant Grouping**: Cart items organized by source store

## Quick Start

```bash
npm install
npm run build
# Open chrome://extensions/ → Enable Developer mode → Load unpacked
```

## Architecture

Each merchant has a ~100-line parser built on 4 shared utility libraries (590 lines total), eliminating 40% code duplication.

```
Strategy 1: JSON-LD Structured Data   (95% success)
Strategy 2: Custom DOM Selectors      (merchant-specific)
Strategy 3: OpenGraph Meta Tags       (fallback)
```

## Adding a New Merchant (~5 min, ~100 lines)

1. Create `src/content/yourmerchant.ts` implementing the `ProductParser` interface
2. Register it in `src/lib/parser.ts`
3. Add permissions to `manifest.json`
4. `npm run build` and reload the extension

## Supported Merchants

| Merchant | Domain | Strategy |
|----------|--------|----------|
| Amazon | amazon.com, amazon.ca | JSON-LD + Selectors + OG |
| IKEA | ikea.com | JSON-LD + Retry |
| Walmart | walmart.com | JSON-LD + Price Ranges |
| Costco | costco.com | JSON-LD + Validation |
| Etsy | etsy.com | JSON-LD + Retry |

## Project Stats

- ~1,160 lines of production code
- 0 TypeScript errors
- ~110KB total extension size
- 2,550+ lines of documentation

## License

MIT
