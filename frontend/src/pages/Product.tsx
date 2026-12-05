import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { getProduct, imageUrl } from "../api";
import { GradeBadge } from "../components/GradeBadge";
import { BatteryBar } from "../components/BatteryBar";
import { Money } from "../components/Money";
import { useCart } from "../cart";

export default function ProductDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { addItem } = useCart();

  const { data: product, isLoading, error } = useQuery({
    queryKey: ["product", id],
    queryFn: () => getProduct(id!),
  });

  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  if (isLoading) return <div className="empty-state">Đang tải...</div>;
  if (error || !product) return <div className="empty-state">Không tìm thấy sản phẩm.</div>;

  const src = product.image ? imageUrl(product.image) : null;
  const soldOut = product.stock === 0;

  function handleAdd() {
    addItem(
      {
        productId: product!.id,
        name: product!.name,
        price: product!.price,
        stock: product!.stock,
        image: product!.image,
      },
      qty
    );
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  }

  return (
    <div>
      <button
        className="btn btn--ghost btn--sm"
        style={{ marginBottom: 20 }}
        onClick={() => navigate(-1)}
      >
        ← Quay lại
      </button>

      <div className="product-detail">
        {/* Image */}
        <div>
          {src ? (
            <img className="product-detail__img" src={src} alt={product.name} />
          ) : (
            <div
              style={{
                height: 300,
                background: "var(--color-bg)",
                borderRadius: "var(--radius)",
              }}
            />
          )}
        </div>

        {/* Info */}
        <div className="product-detail__info">
          <h1 style={{ fontSize: "1.4rem", fontWeight: 700 }}>{product.name}</h1>

          {/* Grade with full meaning */}
          <GradeBadge grade={product.grade} showLabel />

          {/* Battery bar — hidden when null */}
          {product.battery !== null && <BatteryBar battery={product.battery} />}

          <div className="product-detail__price">
            <Money amount={product.price} />
          </div>

          {product.description && (
            <p style={{ color: "var(--color-text-muted)", lineHeight: 1.6 }}>
              {product.description}
            </p>
          )}

          <p style={{ fontSize: "0.88rem", color: "var(--color-text-muted)" }}>
            {soldOut ? (
              <span style={{ color: "var(--color-alert)", fontWeight: 600 }}>Hết hàng</span>
            ) : (
              `Còn ${product.stock} sản phẩm`
            )}
          </p>

          {/* Quantity picker — hidden when sold out */}
          {!soldOut && (
            <div className="qty-picker">
              <label style={{ fontSize: "0.85rem", fontWeight: 600 }}>Số lượng:</label>
              <input
                type="number"
                min={1}
                max={product.stock}
                value={qty}
                onChange={(e) =>
                  setQty(Math.max(1, Math.min(product.stock, Number(e.target.value))))
                }
              />
            </div>
          )}

          <button
            className="btn btn--primary btn--lg"
            disabled={soldOut}
            onClick={handleAdd}
          >
            {soldOut ? "Hết hàng" : added ? "Đã thêm vào giỏ ✓" : "Thêm vào giỏ hàng"}
          </button>
        </div>
      </div>
    </div>
  );
}
