const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

const inrExactFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/**
 * Format integer paise as Indian Rupee display string.
 * Shows decimals only when paise is not a whole rupee.
 */
export function formatINR(paise) {
  const safePaise = Number.isFinite(Number(paise)) ? Math.round(Number(paise)) : 0;
  const rupees = safePaise / 100;
  return safePaise % 100 === 0
    ? inrFormatter.format(rupees)
    : inrExactFormatter.format(rupees);
}

/**
 * Calculate discount percentage between MRP (paise) and selling price (paise).
 */
export function calculateDiscountPercent(mrpPaise, sellingPricePaise) {
  if (!mrpPaise || !sellingPricePaise || mrpPaise <= sellingPricePaise) {
    return 0;
  }
  return Math.round(((mrpPaise - sellingPricePaise) / mrpPaise) * 100);
}

/**
 * Convert integer paise to whole/decimal rupees number.
 */
export function paiseToRupees(paise) {
  return Math.round(Number(paise || 0)) / 100;
}

/**
 * Convert rupees input to integer paise.
 */
export function rupeesToPaise(rupees) {
  return Math.round(Number(rupees || 0) * 100);
}
