"""Smoke tests for API endpoints — verifies bước 5 spec."""
import pytest
from fastapi.testclient import TestClient
from backend.app.main import app

client = TestClient(app)


# ── Products ──────────────────────────────────────────────────────────

def test_list_products_returns_10():
    r = client.get("/api/products")
    assert r.status_code == 200
    assert len(r.json()) == 10


def test_search_case_insensitive():
    r = client.get("/api/products?search=macbook")
    assert r.status_code == 200
    results = r.json()
    assert len(results) == 1
    assert "MacBook" in results[0]["name"]


def test_filter_by_category():
    r = client.get("/api/products?category=laptop")
    assert r.status_code == 200
    for p in r.json():
        assert p["category"] == "laptop"


def test_filter_by_grade():
    r = client.get("/api/products?grade=A")
    assert r.status_code == 200
    for p in r.json():
        assert p["grade"] == "A"


def test_get_product_by_id():
    r = client.get("/api/products/d01")
    assert r.status_code == 200
    assert r.json()["id"] == "d01"


def test_get_product_404():
    r = client.get("/api/products/nonexistent")
    assert r.status_code == 404


def test_create_product():
    r = client.post("/api/products", json={
        "name": "Test Product",
        "category": "phu-kien",
        "grade": "A",
        "battery": None,
        "price": 100000,
        "stock": 5,
        "description": "Test",
        "image": None,
    })
    assert r.status_code == 201
    assert r.json()["name"] == "Test Product"


def test_update_product():
    r = client.put("/api/products/d01", json={
        "name": "MacBook Air M1 Updated",
        "category": "laptop",
        "grade": "A",
        "battery": 90,
        "price": 15000000,
        "stock": 3,
        "description": "Updated",
        "image": "images/macbook-air-m1.jpg",
    })
    assert r.status_code == 200
    assert r.json()["name"] == "MacBook Air M1 Updated"
    assert r.json()["price"] == 15000000


def test_update_product_404():
    r = client.put("/api/products/nonexistent", json={
        "name": "X", "category": "laptop", "grade": "A",
        "battery": None, "price": 1, "stock": 1,
        "description": "", "image": None,
    })
    assert r.status_code == 404


# ── Orders ────────────────────────────────────────────────────────────

def test_create_order_success():
    r = client.post("/api/orders", json={
        "customer_name": "Nguyen Van A",
        "customer_phone": "0901234567",
        "customer_email": "a@example.com",
        "customer_address": "123 Nguyen Hue",
        "lines": [{"product_id": "d01", "quantity": 1}],
    })
    assert r.status_code == 201
    data = r.json()
    assert data["order_code"].startswith("TO-")
    assert "total" in data


def test_create_order_deducts_stock():
    before = client.get("/api/products/d01").json()["stock"]
    client.post("/api/orders", json={
        "customer_name": "A", "customer_phone": "0901234567",
        "customer_email": "a@a.com", "customer_address": "addr",
        "lines": [{"product_id": "d01", "quantity": 2}],
    })
    after = client.get("/api/products/d01").json()["stock"]
    assert after == before - 2


def test_create_order_out_of_stock():
    # d03 stock=0
    r = client.post("/api/orders", json={
        "customer_name": "A", "customer_phone": "0901234567",
        "customer_email": "a@a.com", "customer_address": "addr",
        "lines": [{"product_id": "d03", "quantity": 1}],
    })
    assert r.status_code == 400
    assert "out of stock" in r.json()["detail"]


def test_create_order_exceeds_stock():
    r = client.post("/api/orders", json={
        "customer_name": "A", "customer_phone": "0901234567",
        "customer_email": "a@a.com", "customer_address": "addr",
        "lines": [{"product_id": "d01", "quantity": 999}],
    })
    assert r.status_code == 400


def test_create_order_free_shipping():
    # d01 price=14900000 >= 500000 → shipping=0 → total=14900000
    r = client.post("/api/orders", json={
        "customer_name": "A", "customer_phone": "0901234567",
        "customer_email": "a@a.com", "customer_address": "addr",
        "lines": [{"product_id": "d01", "quantity": 1}],
    })
    assert r.status_code == 201
    assert r.json()["total"] == 14900000


def test_create_order_paid_shipping():
    # d09 price=190000 < 500000 → shipping=30000 → total=220000
    r = client.post("/api/orders", json={
        "customer_name": "A", "customer_phone": "0901234567",
        "customer_email": "a@a.com", "customer_address": "addr",
        "lines": [{"product_id": "d09", "quantity": 1}],
    })
    assert r.status_code == 201
    assert r.json()["total"] == 190000 + 30000


def test_list_orders_newest_first():
    for _ in range(2):
        client.post("/api/orders", json={
            "customer_name": "A", "customer_phone": "0901234567",
            "customer_email": "a@a.com", "customer_address": "addr",
            "lines": [{"product_id": "d09", "quantity": 1}],
        })
    r = client.get("/api/orders")
    assert r.status_code == 200
    orders = r.json()
    assert len(orders) == 2
    assert orders[0]["id"] > orders[1]["id"]
