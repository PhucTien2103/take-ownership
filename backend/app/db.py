"""Database engine, table definitions, and auto-seed on first run."""
import json
import os
from datetime import datetime, timezone
from pathlib import Path

from sqlalchemy import (
    Column,
    DateTime,
    ForeignKey,
    Integer,
    MetaData,
    String,
    Table,
    Text,
    create_engine,
    func,
    select,
)

DB_PATH = os.environ.get(
    "DB_PATH",
    str(Path(__file__).parent.parent.parent / "data" / "shop.db"),
)

if DB_PATH != ":memory:":
    os.makedirs(Path(DB_PATH).parent, exist_ok=True)

engine = create_engine(
    f"sqlite:///{DB_PATH}",
    connect_args={"check_same_thread": False},
)
metadata = MetaData()

products_table = Table(
    "products",
    metadata,
    Column("id", String, primary_key=True),
    Column("name", String, nullable=False),
    Column("category", String, nullable=False),
    Column("grade", String, nullable=False),
    Column("battery", Integer, nullable=True),
    Column("price", Integer, nullable=False),
    Column("stock", Integer, nullable=False, default=0),
    Column("description", Text, nullable=True),
    Column("image", String, nullable=True),
)

orders_table = Table(
    "orders",
    metadata,
    Column("id", Integer, primary_key=True, autoincrement=True),
    Column("order_code", String, nullable=False, unique=True),
    Column("customer_name", String, nullable=False),
    Column("customer_phone", String, nullable=False),
    Column("customer_email", String, nullable=False),
    Column("customer_address", Text, nullable=False),
    Column("shipping_fee", Integer, nullable=False),
    Column("total", Integer, nullable=False),
    Column("status", String, nullable=False, default="New"),
    Column("created_at", String, nullable=True),
)

order_lines_table = Table(
    "order_lines",
    metadata,
    Column("id", Integer, primary_key=True, autoincrement=True),
    Column("order_id", Integer, ForeignKey("orders.id"), nullable=False),
    Column("product_id", String, ForeignKey("products.id"), nullable=False),
    Column("quantity", Integer, nullable=False),
    Column("unit_price", Integer, nullable=False),
)


def init_db(seed: bool = True) -> None:
    """Create tables and optionally auto-seed from seed-products.json."""
    metadata.create_all(engine)
    if seed:
        _auto_seed()


def _auto_seed() -> None:
    seed_path = Path(__file__).parent.parent.parent / "seed" / "seed-products.json"
    if not seed_path.exists():
        return
    with engine.connect() as conn:
        count = conn.execute(
            select(func.count()).select_from(products_table)
        ).scalar()
        if count == 0:
            _load_products(conn, seed_path)
            conn.commit()


def _load_products(conn, seed_path: Path) -> None:
    data = json.loads(seed_path.read_text(encoding="utf-8"))
    for p in data["products"]:
        conn.execute(
            products_table.insert().values(
                id=p["id"],
                name=p["name"],
                category=p["category"],
                grade=p["grade"],
                battery=p.get("battery"),
                price=p["price"],
                stock=p["stock"],
                description=p.get("description", ""),
                image=p.get("image"),
            )
        )


def reset_db() -> None:
    """Drop all data and reload the seed — used by seed.py."""
    seed_path = Path(__file__).parent.parent.parent / "seed" / "seed-products.json"
    metadata.create_all(engine)
    with engine.connect() as conn:
        conn.execute(order_lines_table.delete())
        conn.execute(orders_table.delete())
        conn.execute(products_table.delete())
        _load_products(conn, seed_path)
        conn.commit()
