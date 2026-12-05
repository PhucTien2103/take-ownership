import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../cart";
import { Money } from "../components/Money";
import { imageUrl } from "../api";
import { calcShipping } from "../utils";

export default function Cart() {
  const navigate = useNavigate();
  const { items, updateQty, removeItem } = useCart();

  const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);
  const shipping = calcShipping(subtotal);
  const total = subtotal + shipping;

  if (items.length === 0) {
    return (
      <div className="empty-state">
        <p>Giỏ hàng trống.</p>
        <Link to="/" className="btn btn--primary" style={{ marginTop: 16 }}>
          Tiếp tục mua sắm
        </Link>
      </div>
    );
  }

  return (
    <div>
      <h1 className="page-title">Giỏ hàng</h1>
      <div className="cart-layout">
        {/* Item list */}
        <div className="card" style={{ padding: "0 20px" }}>
          {items.map((item) => {
            const src = item.image ? imageUrl(item.image) : null;
            return (
              <div key={item.productId} className="cart-item">
                {src ? (
                  <img className="cart-item__img" src={src} alt={item.name} />
                ) : (
                  <div className="cart-item__img" style={{ background: "var(--color-bg)" }} />
                )}

                <div>
                  <div style={{ fontWeight: 600, marginBottom: 4 }}>{item.name}</div>
                  <div style={{ fontSize: "0.88rem", color: "var(--color-text-muted)" }}>
                    <Money amount={item.price} /> / cái
                  </div>
                  <div style={{ marginTop: 8, display: "flex", alignItems: "center", gap: 8 }}>
                    <input
                      type="number"
                      min={1}
                      max={item.stock}
                      value={item.quantity}
                      style={{
                        width: 60,
                        padding: "4px 6px",
                        border: "1.5px solid var(--color-border)",
                        borderRadius: "var(--radius-sm)",
                        fontFamily: "var(--font-mono)",
                        fontSize: "0.9rem",
                      }}
                      onChange={(e) => {
                        const v = Math.max(1, Math.min(item.stock, Number(e.target.value)));
                        updateQty(item.productId, v);
                      }}
                    />
                    <button
                      className="btn btn--ghost btn--sm"
                      onClick={() => removeItem(item.productId)}
                    >
                      Xóa
                    </button>
                  </div>
                </div>

                <div style={{ fontFamily: "var(--font-mono)", fontWeight: 600, whiteSpace: "nowrap" }}>
                  <Money amount={item.price * item.quantity} />
                </div>
              </div>
            );
          })}
        </div>

        {/* Summary + CTA */}
        <div>
          <div className="cart-summary">
            <div className="summary-row">
              <span>Tạm tính</span>
              <Money amount={subtotal} />
            </div>
            <div className="summary-row">
              <span>Phí vận chuyển</span>
              {shipping === 0 ? (
                <span style={{ color: "var(--color-primary-dark)", fontWeight: 600 }}>Miễn phí</span>
              ) : (
                <Money amount={shipping} />
              )}
            </div>
            <div className="summary-row summary-row--total">
              <span>Tổng cộng</span>
              <Money amount={total} />
            </div>
          </div>
          <button
            className="btn btn--primary btn--lg"
            style={{ width: "100%", marginTop: 14 }}
            onClick={() => navigate("/checkout")}
          >
            Tiến hành đặt hàng
          </button>
        </div>
      </div>
    </div>
  );
}
