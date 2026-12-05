"""Order placement and listing endpoints."""
import random
import string
from datetime import datetime, timezone
from typing import List

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from sqlalchemy import select

from backend.app.db import engine, order_lines_table, orders_table, products_table
from backend.app.rules.shipping import calculate_shipping
from backend.app.rules.stock import check_stock

router = APIRouter(prefix="/api/orders", tags=["orders"])


class OrderLineIn(BaseModel):
    product_id: str
    quantity: int


class OrderIn(BaseModel):
    customer_name: str
    customer_phone: str
    customer_email: str
    customer_address: str
    lines: List[OrderLineIn]


def _gen_code() -> str:
    chars = string.ascii_uppercase + string.digits
    return "TO-" + "".join(random.choices(chars, k=6))


def _build_order(conn, order_row) -> dict:
    lines = conn.execute(
        select(order_lines_table).where(
            order_lines_table.c.order_id == order_row.id
        )
    ).fetchall()
    # fetch product names for lines
    result_lines = []
    for ln in lines:
        p = conn.execute(
            select(products_table).where(products_table.c.id == ln.product_id)
        ).fetchone()
        result_lines.append(
            {
                "product_id": ln.product_id,
                "product_name": p.name if p else ln.product_id,
                "quantity": ln.quantity,
                "unit_price": ln.unit_price,
            }
        )
    return {
        "id": order_row.id,
        "order_code": order_row.order_code,
        "customer_name": order_row.customer_name,
        "customer_phone": order_row.customer_phone,
        "customer_email": order_row.customer_email,
        "customer_address": order_row.customer_address,
        "lines": result_lines,
        "shipping_fee": order_row.shipping_fee,
        "total": order_row.total,
        "status": order_row.status,
        "created_at": order_row.created_at,
    }


@router.get("")
def list_orders():
    with engine.connect() as conn:
        rows = conn.execute(
            select(orders_table).order_by(orders_table.c.id.desc())
        ).fetchall()
        return [_build_order(conn, r) for r in rows]


@router.post("", status_code=201)
def create_order(data: OrderIn):
    if not data.lines:
        raise HTTPException(status_code=400, detail="Order must have at least one line")

    with engine.connect() as conn:
        subtotal = 0
        resolved = []
        for line in data.lines:
            product_row = conn.execute(
                select(products_table).where(
                    products_table.c.id == line.product_id
                )
            ).fetchone()
            if product_row is None:
                raise HTTPException(
                    status_code=404, detail=f"Product {line.product_id} not found"
                )
            try:
                check_stock(product_row.stock, line.quantity)
            except ValueError as e:
                raise HTTPException(status_code=400, detail=str(e))

            subtotal += product_row.price * line.quantity
            resolved.append(
                {
                    "product_id": line.product_id,
                    "quantity": line.quantity,
                    "unit_price": product_row.price,
                }
            )

        shipping_fee = calculate_shipping(subtotal)
        total = subtotal + shipping_fee
        order_code = _gen_code()
        now = datetime.now(timezone.utc).isoformat()

        result = conn.execute(
            orders_table.insert().values(
                order_code=order_code,
                customer_name=data.customer_name,
                customer_phone=data.customer_phone,
                customer_email=data.customer_email,
                customer_address=data.customer_address,
                shipping_fee=shipping_fee,
                total=total,
                status="New",
                created_at=now,
            )
        )
        order_id = result.inserted_primary_key[0]

        for ln in resolved:
            conn.execute(
                order_lines_table.insert().values(order_id=order_id, **ln)
            )
            conn.execute(
                products_table.update()
                .where(products_table.c.id == ln["product_id"])
                .values(stock=products_table.c.stock - ln["quantity"])
            )

        conn.commit()

        order_row = conn.execute(
            select(orders_table).where(orders_table.c.id == order_id)
        ).fetchone()
        return {"order_code": order_code, "total": total}
