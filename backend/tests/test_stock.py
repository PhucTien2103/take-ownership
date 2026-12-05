"""Tests for stock checking."""
import pytest
from backend.app.rules.stock import check_stock


def test_out_of_stock_raises():
    with pytest.raises(ValueError, match="out of stock"):
        check_stock(0, 1)


def test_exceeds_stock_raises():
    with pytest.raises(ValueError):
        check_stock(5, 6)


def test_exact_stock_ok():
    check_stock(5, 5)  # should not raise


def test_partial_stock_ok():
    check_stock(5, 1)  # should not raise
