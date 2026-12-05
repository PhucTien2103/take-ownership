import { describe, it, expect } from "vitest";
import { formatMoney } from "../components/Money";

describe("formatMoney", () => {
  it("formats 190000 as 190.000 ₫", () => {
    expect(formatMoney(190_000)).toBe("190.000 ₫");
  });
  it("formats 1500000 as 1.500.000 ₫", () => {
    expect(formatMoney(1_500_000)).toBe("1.500.000 ₫");
  });
  it("formats 0", () => {
    expect(formatMoney(0)).toBe("0 ₫");
  });
});
