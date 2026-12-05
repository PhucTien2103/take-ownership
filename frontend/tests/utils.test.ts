import { describe, it, expect } from "vitest";
import { formatVND, calcShipping } from "../src/utils";

describe("formatVND", () => {
  it("formats 190000 as 190.000 ₫", () => {
    expect(formatVND(190_000)).toBe("190.000 ₫");
  });
  it("formats 14900000 as 14.900.000 ₫", () => {
    expect(formatVND(14_900_000)).toBe("14.900.000 ₫");
  });
  it("formats 0 as 0 ₫", () => {
    expect(formatVND(0)).toBe("0 ₫");
  });
});

describe("calcShipping", () => {
  it("is free at 500000", () => {
    expect(calcShipping(500_000)).toBe(0);
  });
  it("is free above 500000", () => {
    expect(calcShipping(1_000_000)).toBe(0);
  });
  it("charges 30000 below 500000", () => {
    expect(calcShipping(499_999)).toBe(30_000);
  });
  it("charges 30000 at 0", () => {
    expect(calcShipping(0)).toBe(30_000);
  });
});
