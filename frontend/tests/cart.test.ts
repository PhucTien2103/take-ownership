import { describe, it, expect } from "vitest";
import type { CartItem } from "../src/cart";

/** Mirror the totalItems logic from CartProvider */
function totalItems(items: CartItem[]): number {
  return items.reduce((sum, i) => sum + i.quantity, 0);
}

const makeItem = (productId: string, quantity: number): CartItem => ({
  productId,
  name: "Test",
  price: 100_000,
  stock: 10,
  image: null,
  quantity,
});

describe("totalItems", () => {
  it("returns 0 for empty cart", () => {
    expect(totalItems([])).toBe(0);
  });

  it("returns quantity of a single item", () => {
    expect(totalItems([makeItem("1", 3)])).toBe(3);
  });

  it("sums quantities of multiple items", () => {
    // 2 items: qty 3 and qty 2 → 5
    expect(totalItems([makeItem("1", 3), makeItem("2", 2)])).toBe(5);
  });

  it("sums quantities of many items", () => {
    const items = [makeItem("1", 1), makeItem("2", 4), makeItem("3", 2)];
    expect(totalItems(items)).toBe(7);
  });
});
