/**
 * Indian GST Engine for Clothing
 *
 * Rules (as of current Indian tax law):
 *   - Clothing ≤ ₹999 base price → 5% GST
 *   - Clothing > ₹999 base price → 12% GST
 *
 * All prices stored in paise (₹ × 100) — never floats.
 * 99900 paise = ₹999.00
 */

export interface GstResult {
  /** GST rate as percentage (5 or 12) */
  gstRate: number;
  /** GST amount in paise */
  gstAmount: number;
  /** Total price including GST in paise */
  totalWithGst: number;
}

/**
 * Calculate GST for a single item based on its base price.
 * @param basePricePaise — base price in paise (integer)
 */
export function calculateGST(basePricePaise: number): GstResult {
  const gstRate = basePricePaise <= 99900 ? 5 : 12; // 99900 paise = ₹999
  const gstAmount = Math.round((basePricePaise * gstRate) / 100);
  return {
    gstRate,
    gstAmount,
    totalWithGst: basePricePaise + gstAmount,
  };
}

/**
 * Calculate total GST for an array of order items.
 * Each item has a unit price (in paise) and quantity.
 */
export function calculateOrderGST(
  items: { unitPrice: number; quantity: number }[],
): number {
  return items.reduce((sum, item) => {
    const { gstAmount } = calculateGST(item.unitPrice);
    return sum + gstAmount * item.quantity;
  }, 0);
}
