import { describe, it, expect } from "vitest";

function calcShipping(subtotal: number): number {
  return subtotal >= 500_000 ? 0 : 30_000;
}

describe("shipping", () => {
  it("charges 30000 below threshold", () => {
    expect(calcShipping(0)).toBe(30_000);
    expect(calcShipping(499_999)).toBe(30_000);
  });
  it("is free at threshold", () => {
    expect(calcShipping(500_000)).toBe(0);
  });
  it("is free above threshold", () => {
    expect(calcShipping(600_000)).toBe(0);
  });
});
