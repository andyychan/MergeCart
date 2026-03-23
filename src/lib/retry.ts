/**
 * Retry logic for parsing content that renders late
 * Some merchants (especially SPAs like Etsy, IKEA) load product data via JavaScript after DOM ready
 */

/**
 * Retry a parsing function until it returns a non-null result or max retries reached
 */
export async function extractWithRetry<T>(
  fn: () => T | null,
  options: {
    maxRetries?: number;
    delayMs?: number;
    shouldRetry?: (result: T | null) => boolean;
  } = {}
): Promise<T | null> {
  const maxRetries = options.maxRetries ?? 3;
  const delayMs = options.delayMs ?? 200;
  const shouldRetry = options.shouldRetry ?? ((result) => result === null);

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    const result = fn();

    // If we got a result and don't need to retry, return it
    if (!shouldRetry(result)) {
      console.log(
        `[Retry] Success on attempt ${attempt + 1}/${maxRetries + 1}`
      );
      return result;
    }

    // Don't delay after the last attempt
    if (attempt < maxRetries) {
      await sleep(delayMs);
    }
  }

  console.log(
    `[Retry] Failed after ${maxRetries + 1} attempts, returning null`
  );
  return null;
}

/**
 * Sleep for a given number of milliseconds
 */
export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Wait for an element to appear in the DOM
 */
export async function waitForElement(
  selector: string,
  options: { timeout?: number; checkInterval?: number } = {}
): Promise<Element | null> {
  const timeout = options.timeout ?? 3000;
  const checkInterval = options.checkInterval ?? 100;
  const startTime = Date.now();

  while (Date.now() - startTime < timeout) {
    const element = document.querySelector(selector);
    if (element) {
      return element;
    }
    await sleep(checkInterval);
  }

  return null;
}

/**
 * Wait for a condition to be true
 */
export async function waitForCondition(
  condition: () => boolean,
  options: { timeout?: number; checkInterval?: number } = {}
): Promise<boolean> {
  const timeout = options.timeout ?? 3000;
  const checkInterval = options.checkInterval ?? 100;
  const startTime = Date.now();

  while (Date.now() - startTime < timeout) {
    if (condition()) {
      return true;
    }
    await sleep(checkInterval);
  }

  return false;
}
