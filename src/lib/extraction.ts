/**
 * Shared DOM extraction utilities for robust product parsing
 * Used across all merchant parsers
 */

/**
 * Query text content from an element using multiple fallback selectors
 * Returns the first non-empty match
 */
export function queryText(
  selectors: string[],
  document: Document
): string | null {
  for (const selector of selectors) {
    try {
      const element = document.querySelector(selector);
      const text = element?.textContent?.trim();
      if (text && text.length > 0) {
        return text;
      }
    } catch (e) {
      // Invalid selector, continue to next
      continue;
    }
  }
  return null;
}

/**
 * Query attribute value from an element using multiple fallback selectors
 * Returns the first non-empty match
 */
export function queryAttr(
  selectors: string[],
  attr: string,
  document: Document
): string | null {
  for (const selector of selectors) {
    try {
      const element = document.querySelector(selector);
      const value = element?.getAttribute(attr);
      if (value && value.trim().length > 0) {
        return value.trim();
      }
    } catch (e) {
      continue;
    }
  }
  return null;
}

/**
 * Query image URL from elements using multiple fallback selectors
 * Prefers srcset for modern responsive images
 */
export function queryImage(
  selectors: string[],
  document: Document
): string | null {
  for (const selector of selectors) {
    try {
      const img = document.querySelector(selector) as HTMLImageElement;
      if (!img) continue;

      // Try srcset first (modern responsive images)
      if (img.srcset) {
        const urls = img.srcset.split(',').map((s) => s.trim().split(' ')[0]);
        const largestUrl = urls[urls.length - 1];
        if (largestUrl && !isPlaceholderImage(largestUrl)) {
          return makeAbsoluteUrl(largestUrl, document);
        }
      }

      // Fall back to src
      if (img.src && !isPlaceholderImage(img.src)) {
        return makeAbsoluteUrl(img.src, document);
      }

      // Try data-src (lazy loading)
      const dataSrc = img.getAttribute('data-src');
      if (dataSrc && !isPlaceholderImage(dataSrc)) {
        return makeAbsoluteUrl(dataSrc, document);
      }
    } catch (e) {
      continue;
    }
  }
  return null;
}

/**
 * Check if a URL is a placeholder/data image
 */
export function isPlaceholderImage(url: string): boolean {
  if (!url) return true;
  // Skip data URIs, 1x1 images, common placeholder patterns
  return (
    url.startsWith('data:') ||
    url.includes('placeholder') ||
    url.includes('blank') ||
    url.includes('loading') ||
    url.length < 20
  );
}

/**
 * Convert relative URLs to absolute URLs
 */
export function makeAbsoluteUrl(url: string, document: Document): string {
  if (!url) return '';

  try {
    // Already absolute
    if (url.startsWith('http://') || url.startsWith('https://')) {
      return url;
    }

    // Create from document base
    const base = new URL(document.location.href);
    if (url.startsWith('/')) {
      // Absolute path
      return new URL(url, base.origin).href;
    } else {
      // Relative path
      return new URL(url, base).href;
    }
  } catch (e) {
    return url;
  }
}

/**
 * Extract all text nodes from an element recursively
 * Useful for finding text in complex nested structures
 */
export function extractAllText(element: Element | null): string {
  if (!element) return '';

  const walker = document.createTreeWalker(
    element,
    NodeFilter.SHOW_TEXT,
    null
  );

  let text = '';
  let node: Node | null;
  while ((node = walker.nextNode())) {
    const nodeText = node.textContent?.trim();
    if (nodeText && nodeText.length > 0) {
      text += ' ' + nodeText;
    }
  }

  return text.trim().substring(0, 500); // Cap at 500 chars
}

/**
 * Safe JSON parse with fallback
 */
export function safeJsonParse<T>(json: string, fallback: T): T {
  try {
    return JSON.parse(json);
  } catch (e) {
    return fallback;
  }
}

/**
 * Normalize whitespace and clean up text
 */
export function normalizeText(text: string | null): string | null {
  if (!text) return null;
  // Remove extra whitespace, line breaks, etc.
  return text
    .replace(/\s+/g, ' ')
    .trim()
    .substring(0, 1000); // Cap at 1000 chars
}

/**
 * Extract all JSON-LD scripts from document
 */
export function getJsonLdScripts(document: Document): object[] {
  const scripts: object[] = [];
  const scriptElements = document.querySelectorAll(
    'script[type="application/ld+json"]'
  );

  scriptElements.forEach((script) => {
    try {
      const data = JSON.parse(script.textContent || '');
      scripts.push(data);
    } catch (e) {
      // Invalid JSON, skip
    }
  });

  return scripts;
}

/**
 * Recursively search for a property in JSON-LD array or object
 */
export function findInJsonLd(
  data: any,
  targetType: string
): any | null {
  if (!data) return null;

  // Check if this is the target type
  if (Array.isArray(data['@type'])) {
    if (data['@type'].includes(targetType)) {
      return data;
    }
  } else if (data['@type'] === targetType) {
    return data;
  }

  // Recursively search in arrays
  if (Array.isArray(data)) {
    for (const item of data) {
      const result = findInJsonLd(item, targetType);
      if (result) return result;
    }
  }

  // Recursively search in objects
  if (typeof data === 'object') {
    for (const key in data) {
      const result = findInJsonLd(data[key], targetType);
      if (result) return result;
    }
  }

  return null;
}
