/**
 * Money & total utilities using integer paise arithmetic (₹1 = 100 paise)
 * to eliminate IEEE-754 floating-point errors (e.g. 0.1 + 0.2 !== 0.3).
 */

export function sanitizePositiveNumber(value, fallback = 0) {
  if (value === '' || value === null || value === undefined) return fallback;
  const num = typeof value === 'number' ? value : Number(String(value).trim());
  if (!Number.isFinite(num) || num < 0) return fallback;
  return num;
}

/**
 * Converts a rupee amount (number or numeric string) into integer paise.
 * Negative or invalid inputs clamp safely to 0.
 */
export function rupeesToPaise(rupees) {
  const num = sanitizePositiveNumber(rupees, 0);
  return Math.round(Number((num + Number.EPSILON).toFixed(4)) * 100);
}

/**
 * Converts integer paise back to a clean rupee number (max 2 decimals).
 */
export function paiseToRupees(paise) {
  if (!Number.isFinite(paise)) return 0;
  return Math.round(paise) / 100;
}

/**
 * Computes line total in integer paise for an item.
 * Supports either `pricePaise` (integer paise) or `price` (rupees).
 */
export function calculateLineTotalPaise(item) {
  if (!item || typeof item !== 'object') return 0;

  const rawQuantity = sanitizePositiveNumber(item.quantity, 0);
  const scaledQty = Math.round(rawQuantity * 1000);

  let unitPaise = 0;
  if (typeof item.pricePaise === 'number' && Number.isFinite(item.pricePaise)) {
    unitPaise = Math.max(0, Math.round(item.pricePaise));
  } else {
    unitPaise = rupeesToPaise(item.price);
  }

  return Math.round((unitPaise * scaledQty) / 1000);
}

/**
 * Computes the total in integer paise across an array of items.
 * @param {Array} items
 * @param {{ onlyBought?: boolean }} [options]
 */
export function calculateTotalPaise(items, options = {}) {
  if (!Array.isArray(items) || items.length === 0) return 0;
  const { onlyBought = false } = options;

  return items.reduce((sum, item) => {
    if (!item) return sum;
    if (onlyBought && !item.bought) return sum;
    return sum + calculateLineTotalPaise(item);
  }, 0);
}

/**
 * Computes the total in rupees (exact to 2 decimal places) for an array of items.
 * @param {Array} items
 * @param {{ onlyBought?: boolean }} [options]
 */
export function calculateTotal(items, options = {}) {
  return paiseToRupees(calculateTotalPaise(items, options));
}

/**
 * Formats integer paise in Indian Rupee notation with 2 decimal places (e.g. ₹1,234.50).
 */
export function formatINRFromPaise(paise) {
  const rupees = paiseToRupees(Math.max(0, Math.round(Number(paise) || 0)));
  return `₹${rupees.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

/**
 * Formats a rupee amount in Indian Rupee notation with 2 decimal places.
 */
export function formatINR(rupees) {
  return formatINRFromPaise(rupeesToPaise(rupees));
}
