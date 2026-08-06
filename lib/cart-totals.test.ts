import { describe, expect, it } from "vitest";
import { calculateCartSummary } from "@/lib/cart-totals";

describe("calculateCartSummary", () => {
  it("adds flat shipping below the threshold", () => expect(calculateCartSummary(5000)).toMatchObject({ shippingCents: 1299, totalCents: 6299 }));
  it("uses free shipping at the threshold", () => expect(calculateCartSummary(15000)).toMatchObject({ shippingCents: 0, totalCents: 15000 }));
  it("validates and caps the bootstrap discount", () => expect(calculateCartSummary(100000, "lab10")).toMatchObject({ discountCents: 5000, totalCents: 95000, eligible: true }));
  it("rejects the discount below its minimum", () => expect(calculateCartSummary(4999, "LAB10")).toMatchObject({ discountCents: 0, eligible: false }));
});

