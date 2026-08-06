export const commerceDefaults = {
  currency: "usd",
  flatShippingCents: 1299,
  freeShippingThresholdCents: 15000,
  bootstrapDiscount: { code: "LAB10", percentage: 10, minimumCents: 5000, maximumCents: 5000 },
} as const;

export function calculateCartSummary(subtotalCents: number, discountCode = "") {
  const discount = commerceDefaults.bootstrapDiscount;
  const eligible = discountCode.trim().toUpperCase() === discount.code && subtotalCents >= discount.minimumCents;
  const discountCents = eligible ? Math.min(Math.round(subtotalCents * discount.percentage / 100), discount.maximumCents) : 0;
  const discountedSubtotal = subtotalCents - discountCents;
  const shippingCents = subtotalCents > 0 && discountedSubtotal < commerceDefaults.freeShippingThresholdCents ? commerceDefaults.flatShippingCents : 0;
  const taxCents = 0;
  return { subtotalCents, discountCents, shippingCents, taxCents, totalCents: Math.max(0, discountedSubtotal + shippingCents + taxCents), eligible };
}

