import { describe, it, expect } from "vitest";
import { calcShipping } from "../utils";

describe("calcShipping", () => {
  it("charges 30000 below threshold", () => {
    expect(calcShipping(0)).toBe(30_000);
    expect(calcShipping(499_999)).toBe(30_000);
  });
  it("is free at threshold", () => {
    expect(calcShipping(500_000)).toBe(0);
  });
  it("is free above threshold", () => {
    expect(calcShipping(1_000_000)).toBe(0);
  });
});
