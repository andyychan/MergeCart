# Contributing to MergCart

Thank you for your interest in contributing to MergCart! This document provides guidelines and instructions for contributing.

## Code of Conduct

Be respectful, inclusive, and professional in all interactions.

## Ways to Contribute

### 1. Report Bugs
Found an issue? Please create a GitHub issue with:
- Clear description of the bug
- Steps to reproduce
- Expected vs actual behavior
- Browser/version information

### 2. Suggest Features
Want a new merchant? See [Adding Support for a New Merchant](README.md#adding-a-6th-merchant) in the README.

### 3. Improve Documentation
- Fix typos or unclear sections
- Add examples
- Improve diagrams

### 4. Add Support for New Merchants

#### Requirements
- Merchant must be major e-commerce site (>1M monthly users)
- Must have standard product page format
- Should have structured data (JSON-LD or OpenGraph)

#### Process
1. **Create issue** describing the merchant
2. **Check patterns**: Analyze 5+ product pages for common patterns
3. **Implement parser**: Follow [Adding Support for a New Merchant](README.md#adding-a-6th-merchant)
4. **Create tests**: Add test cases to `TESTING_GUIDE.md`
5. **Update docs**: Add merchant to README.md table
6. **Test thoroughly**: Test on 10+ products, verify no regressions
7. **Submit PR**: Include testing results

## Development Setup

```bash
# Clone repository
git clone https://github.com/andychan/MergCart.git
cd MergCart

# Install dependencies
npm install

# Start development build
npm run dev

# Load in Chrome:
# 1. Go to chrome://extensions/
# 2. Enable "Developer mode"
# 3. Click "Load unpacked"
# 4. Select the 'dist' folder
```

## Code Style

- **TypeScript**: Strict mode, no `any` types
- **Naming**: camelCase for variables/functions, PascalCase for types
- **Comments**: Add JSDoc for public APIs
- **Testing**: Manual test on product pages before submitting

## Adding a Merchant - Detailed Walkthrough

### Step 1: Analyze the Target Site

Pick 5+ representative products and answer:

```
Site: [name]
Sample URLs:
1. [url1]
2. [url2]
...

DOM Analysis:
- Product title selector(s): [selector1], [selector2]
- Price selector(s): [selector1], [selector2]
- Image selector(s): [selector1], [selector2]
- Has JSON-LD? [yes/no]
- Has OpenGraph meta tags? [yes/no]

Special considerations:
- SPA (single-page app)? [yes/no]
- Dynamic prices? [yes/no]
- Multiple SKUs on same page? [yes/no]
```

### Step 2: Create Parser Implementation

1. Create `src/content/[merchant].ts`
2. Export `merchantParser` object
3. Implement all methods in `ProductParser` interface
4. Test extraction methods manually in DevTools

### Step 3: Register Parser

1. Edit `src/lib/parser.ts`
2. Import your parser
3. Add to `parserRegistry` array
4. Update manifest.json with domain and content_scripts

### Step 4: Test Thoroughly

1. `npm run build`
2. Load extension in Chrome
3. Test on 10+ real products:
   - Verify title extraction
   - Verify price extraction
   - Verify image extraction
   - Check quantity handling
   - Test edge cases

### Step 5: Document

1. Add merchant to README.md table
2. Add test cases to TESTING_GUIDE.md
3. Update CHANGELOG.md

## Testing Checklist

Before submitting PR:

- [ ] `npm run build` succeeds
- [ ] `npm run type-check` passes
- [ ] No errors in Chrome DevTools Console
- [ ] Test on 10+ real products
- [ ] Verify no regressions on existing 5 merchants
- [ ] Documentation updated
- [ ] Code follows TypeScript strict mode
- [ ] No `any` types added
- [ ] Edge cases tested (price ranges, special chars, etc.)

## PR Process

1. **Fork** the repository
2. **Create branch**: `feature/add-[merchant]` or `fix/[issue-name]`
3. **Make changes** following guidelines above
4. **Test thoroughly**: Run full test suite
5. **Commit**: Clear, descriptive commit messages
6. **Push** to your fork
7. **Submit PR**: Include:
   - Description of changes
   - Links to related issues
   - Testing results
   - Screenshots if applicable

## Questions?

- **Technical questions**: See [QUICK_REFERENCE.md](docs/QUICK_REFERENCE.md)
- **Architecture**: See [REFACTOR_IMPLEMENTATION.md](docs/REFACTOR_IMPLEMENTATION.md)
- **Testing**: See [MANUAL_TESTING_GUIDE.md](docs/MANUAL_TESTING_GUIDE.md)

## License

By contributing, you agree that your contributions will be licensed under the MIT License.

Thank you for making MergCart better!
