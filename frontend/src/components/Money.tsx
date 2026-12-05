export function formatMoney(amount: number): string {
  return amount.toLocaleString("vi-VN") + " ₫";
}

export function Money({ amount }: { amount: number }) {
  return <span className="money">{formatMoney(amount)}</span>;
}
