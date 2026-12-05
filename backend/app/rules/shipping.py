"""Shipping fee calculation — single source of truth."""

SHIPPING_FEE = 30_000
FREE_SHIPPING_THRESHOLD = 500_000


def calculate_shipping(subtotal: int) -> int:
    """Return 0 if subtotal >= 500_000, else 30_000."""
    return 0 if subtotal >= FREE_SHIPPING_THRESHOLD else SHIPPING_FEE
