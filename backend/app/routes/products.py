"""Product CRUD endpoints."""
import uuid
from typing import Optional

from fastapi import APIRouter, HTTPException, Query
from pydantic import BaseModel
from sqlalchemy import select

from backend.app.db import engine, products_table

router = APIRouter(prefix="/api/products", tags=["products"])


class ProductIn(BaseModel):
    name: str
    category: str
    grade: str
    battery: Optional[int] = None
    price: int
    stock: int
    description: Optional[str] = None
    image: Optional[str] = None


def _row(r) -> dict:
    return {
        "id": r.id,
        "name": r.name,
        "category": r.category,
        "grade": r.grade,
        "battery": r.battery,
        "price": r.price,
        "stock": r.stock,
        "description": r.description,
        "image": r.image,
    }


@router.get("")
def list_products(
    search: Optional[str] = Query(None),
    category: Optional[str] = Query(None),
    grade: Optional[str] = Query(None),
):
    stmt = select(products_table)
    with engine.connect() as conn:
        rows = conn.execute(stmt).fetchall()
    result = [_row(r) for r in rows]
    if search:
        q = search.lower()
        result = [p for p in result if q in p["name"].lower()]
    if category:
        result = [p for p in result if p["category"] == category]
    if grade:
        result = [p for p in result if p["grade"] == grade]
    return result


@router.get("/{product_id}")
def get_product(product_id: str):
    with engine.connect() as conn:
        row = conn.execute(
            select(products_table).where(products_table.c.id == product_id)
        ).fetchone()
    if row is None:
        raise HTTPException(status_code=404, detail="Product not found")
    return _row(row)


@router.post("", status_code=201)
def create_product(data: ProductIn):
    product_id = f"p{uuid.uuid4().hex[:8]}"
    with engine.connect() as conn:
        conn.execute(
            products_table.insert().values(
                id=product_id,
                name=data.name,
                category=data.category,
                grade=data.grade,
                battery=data.battery,
                price=data.price,
                stock=data.stock,
                description=data.description,
                image=data.image,
            )
        )
        conn.commit()
        row = conn.execute(
            select(products_table).where(products_table.c.id == product_id)
        ).fetchone()
    return _row(row)


@router.put("/{product_id}")
def update_product(product_id: str, data: ProductIn):
    with engine.connect() as conn:
        existing = conn.execute(
            select(products_table).where(products_table.c.id == product_id)
        ).fetchone()
        if existing is None:
            raise HTTPException(status_code=404, detail="Product not found")
        conn.execute(
            products_table.update()
            .where(products_table.c.id == product_id)
            .values(
                name=data.name,
                category=data.category,
                grade=data.grade,
                battery=data.battery,
                price=data.price,
                stock=data.stock,
                description=data.description,
                image=data.image,
            )
        )
        conn.commit()
        row = conn.execute(
            select(products_table).where(products_table.c.id == product_id)
        ).fetchone()
    return _row(row)
