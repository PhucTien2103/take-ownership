export function formatVND(amount: number): string {
  return amount.toLocaleString("vi-VN") + " ₫";
}

export function calcShipping(subtotal: number): number {
  return subtotal >= 500_000 ? 0 : 30_000;
}
