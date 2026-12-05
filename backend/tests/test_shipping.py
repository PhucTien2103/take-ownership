"""Tests for shipping fee calculation."""
from backend.app.rules.shipping import calculate_shipping


def test_free_at_threshold():
    assert calculate_shipping(500_000) == 0


def test_free_above_threshold():
    assert calculate_shipping(1_000_000) == 0


def test_charged_just_below():
    assert calculate_shipping(499_999) == 30_000


def test_charged_at_zero():
    assert calculate_shipping(0) == 30_000


def test_charged_mid():
    assert calculate_shipping(190_000) == 30_000
