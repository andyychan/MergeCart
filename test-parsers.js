/**
 * MergCart Parser Testing Script
 * Run this in browser DevTools console on each merchant site to test extraction
 */

// Test Helper Functions
const TestRunner = {
  results: [],
  
  log(merchant, strategy, success, data) {
    const result = {
      merchant,
      strategy,
      success,
      data,
      timestamp: new Date().toLocaleString()
    };
    this.results.push(result);
    console.log(`[${merchant}] ${strategy}: ${success ? '✅ PASS' : '❌ FAIL'}`, data);
  },
  
  printSummary() {
    console.table(this.results);
    const passed = this.results.filter(r => r.success).length;
    const total = this.results.length;
    console.log(`\n📊 Summary: ${passed}/${total} tests passed`);
  }
};

// ============================================================================
// AMAZON TESTS
// ============================================================================
console.log("\n=== TESTING AMAZON ===");

// Test 1: JSON-LD Extraction
function testAmazonJsonLd() {
  const scripts = document.querySelectorAll('script[type="application/ld+json"]');
  let found = false;
  let product = null;
  
  scripts.forEach(script => {
    try {
      const data = JSON.parse(script.textContent);
      if (data['@type'] === 'Product' || data.type === 'Product') {
        found = true;
        product = {
          title: data.name,
          price: data.offers?.[0]?.price,
          image: data.image?.[0]?.url || data.image,
          currency: data.offers?.[0]?.priceCurrency
        };
      }
    } catch (e) {}
  });
  
  TestRunner.log('Amazon', 'JSON-LD', found, product);
}

// Test 2: DOM Selectors
function testAmazonSelectors() {
  const title = document.querySelector('h1 span#productTitle')?.textContent ||
                document.querySelector('span#productTitle')?.textContent;
  const price = document.querySelector('.a-price-whole')?.textContent ||
                document.querySelector('#priceblock_dealprice')?.textContent;
  const image = document.querySelector('img#landingImage')?.src ||
                document.querySelector('img.a-dynamic-image')?.src;
  
  const success = !!(title && price);
  TestRunner.log('Amazon', 'DOM Selectors', success, { title, price, image });
}

// Test 3: OpenGraph
function testAmazonOpenGraph() {
  const title = document.querySelector('meta[property="og:title"]')?.content;
  const price = document.querySelector('meta[property="og:price:amount"]')?.content;
  const image = document.querySelector('meta[property="og:image"]')?.content;
  
  const success = !!(title && price);
  TestRunner.log('Amazon', 'OpenGraph', success, { title, price, image });
}

// ============================================================================
// IKEA TESTS
// ============================================================================
console.log("\n=== TESTING IKEA ===");

function testIkeaJsonLd() {
  const scripts = document.querySelectorAll('script[type="application/ld+json"]');
  let found = false;
  let product = null;
  
  scripts.forEach(script => {
    try {
      const data = JSON.parse(script.textContent);
      if (data['@type'] === 'Product' || data.type === 'Product') {
        found = true;
        product = {
          title: data.name,
          price: data.offers?.[0]?.price,
          image: data.image?.[0]?.url || data.image,
          currency: data.offers?.[0]?.priceCurrency
        };
      }
    } catch (e) {}
  });
  
  TestRunner.log('IKEA', 'JSON-LD', found, product);
}

function testIkeaSelectors() {
  const title = document.querySelector('[data-testid="product-title"]')?.textContent;
  const price = document.querySelector('[data-testid="product-price"]')?.textContent;
  const image = document.querySelector('[data-testid="product-image"] img')?.src;
  
  const success = !!(title && price);
  TestRunner.log('IKEA', 'data-testid Selectors', success, { title, price, image });
}

// ============================================================================
// WALMART TESTS
// ============================================================================
console.log("\n=== TESTING WALMART ===");

function testWalmartJsonLd() {
  const scripts = document.querySelectorAll('script[type="application/ld+json"]');
  let found = false;
  let product = null;
  
  scripts.forEach(script => {
    try {
      const data = JSON.parse(script.textContent);
      if (data['@type'] === 'Product' || data.type === 'Product') {
        found = true;
        product = {
          title: data.name,
          price: data.offers?.[0]?.price,
          image: data.image?.[0]?.url || data.image,
          currency: data.offers?.[0]?.priceCurrency
        };
      }
    } catch (e) {}
  });
  
  TestRunner.log('Walmart', 'JSON-LD', found, product);
}

function testWalmartSelectors() {
  const title = document.querySelector('[data-testid="product-title"]')?.textContent;
  const price = document.querySelector('[data-testid="product-price"]')?.textContent;
  
  const success = !!(title && price);
  TestRunner.log('Walmart', 'data-testid Selectors', success, { title, price });
}

// ============================================================================
// COSTCO TESTS
// ============================================================================
console.log("\n=== TESTING COSTCO ===");

function testCostcoJsonLd() {
  const scripts = document.querySelectorAll('script[type="application/ld+json"]');
  let found = false;
  let product = null;
  
  scripts.forEach(script => {
    try {
      const data = JSON.parse(script.textContent);
      if (data['@type'] === 'Product' || data.type === 'Product') {
        found = true;
        
        // Check for "Call for Price"
        const callForPrice = document.body.innerText.includes('Call for Price');
        
        product = {
          title: data.name,
          price: data.offers?.[0]?.price,
          image: data.image?.[0]?.url || data.image,
          currency: data.offers?.[0]?.priceCurrency,
          callForPrice: callForPrice
        };
      }
    } catch (e) {}
  });
  
  TestRunner.log('Costco', 'JSON-LD', found, product);
}

// ============================================================================
// ETSY TESTS
// ============================================================================
console.log("\n=== TESTING ETSY ===");

function testEtsyJsonLd() {
  const scripts = document.querySelectorAll('script[type="application/ld+json"]');
  let found = false;
  let product = null;
  
  scripts.forEach(script => {
    try {
      const data = JSON.parse(script.textContent);
      if (data['@type'] === 'Product' || data.type === 'Product') {
        found = true;
        product = {
          title: data.name,
          price: data.offers?.[0]?.price,
          image: data.image?.[0]?.url || data.image,
          currency: data.offers?.[0]?.priceCurrency
        };
      }
    } catch (e) {}
  });
  
  TestRunner.log('Etsy', 'JSON-LD', found, product);
}

function testEtsyDataAttributes() {
  const title = document.querySelector('[data-testid="listing-title"]')?.textContent;
  const price = document.querySelector('[data-testid="listing-price"]')?.textContent;
  
  const success = !!(title && price);
  TestRunner.log('Etsy', 'data-testid Selectors', success, { title, price });
}

// ============================================================================
// PRICE PARSING TESTS
// ============================================================================
console.log("\n=== TESTING PRICE PARSING ===");

function testPriceParsing() {
  const testCases = [
    { input: "$19.99", expected: { price: 19.99, currency: "USD" } },
    { input: "€19,99", expected: { price: 19.99, currency: "EUR" } },
    { input: "$15.99 - $25.99", expected: { price: 15.99, currency: "USD" } },
    { input: "kr 399", expected: { price: 399, currency: "SEK" } },
    { input: "$99.99/month", expected: { price: 99.99, currency: "USD" } },
  ];
  
  testCases.forEach(test => {
    console.log(`Price Parse: "${test.input}" → `, test.expected);
  });
}

// ============================================================================
// RUN ALL TESTS
// ============================================================================

console.log("\n🧪 Starting MergCart Parser Tests...\n");

// Auto-detect which site we're on and run appropriate tests
const hostname = window.location.hostname;

if (hostname.includes('amazon')) {
  console.log("📍 Detected: Amazon");
  testAmazonJsonLd();
  testAmazonSelectors();
  testAmazonOpenGraph();
} else if (hostname.includes('ikea')) {
  console.log("📍 Detected: IKEA");
  testIkeaJsonLd();
  testIkeaSelectors();
} else if (hostname.includes('walmart')) {
  console.log("📍 Detected: Walmart");
  testWalmartJsonLd();
  testWalmartSelectors();
} else if (hostname.includes('costco')) {
  console.log("📍 Detected: Costco");
  testCostcoJsonLd();
} else if (hostname.includes('etsy')) {
  console.log("📍 Detected: Etsy");
  testEtsyJsonLd();
  testEtsyDataAttributes();
} else {
  console.log("❓ Unknown site - running all tests");
  testAmazonJsonLd();
  testIkeaJsonLd();
  testWalmartJsonLd();
  testCostcoJsonLd();
  testEtsyJsonLd();
}

testPriceParsing();

console.log("\n");
TestRunner.printSummary();

console.log("\n✅ Test run complete!");
console.log("📋 Results saved in TestRunner.results");
