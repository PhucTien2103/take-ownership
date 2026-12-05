"""Stock validation — single source of truth."""


def check_stock(stock: int, qty: int) -> None:
    """Raise ValueError if the order quantity cannot be fulfilled."""
    if stock == 0:
        raise ValueError("out of stock")
    if qty > stock:
        raise ValueError(f"only {stock} units available")
