import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCart } from "../cart";
import { placeOrder } from "../api";
import { Money } from "../components/Money";

function calcShipping(subtotal: number) {
  return subtotal >= 500_000 ? 0 : 30_000;
}

export default function Checkout() {
  const navigate = useNavigate();
  const { items, clearCart } = useCart();
  const [form, setForm] = useState({ name: "", phone: "", email: "", address: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [apiError, setApiError] = useState("");
  const [loading, setLoading] = useState(false);

  const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);
  const shipping = calcShipping(subtotal);
  const total = subtotal + shipping;

  function validate() {
    const e: Record<string, string> = {};
    if (!form.name.trim()) e.name = "Vui lòng nhập họ tên.";
    if (!form.phone.trim()) e.phone = "Vui lòng nhập số điện thoại.";
    if (!form.email.trim()) e.email = "Vui lòng nhập email.";
    if (!form.address.trim()) e.address = "Vui lòng nhập địa chỉ.";
    return e;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const e2 = validate();
    setErrors(e2);
    if (Object.keys(e2).length > 0) return;
    if (items.length === 0) { setApiError("Giỏ hàng trống."); return; }

    setLoading(true);
    setApiError("");
    try {
      const result = await placeOrder({
        customer_name: form.name,
        customer_phone: form.phone,
        customer_email: form.email,
        customer_address: form.address,
        lines: items.map((i) => ({ product_id: i.productId, quantity: i.quantity })),
      });
      clearCart();
      navigate("/confirmation", { state: { order_code: result.order_code, total: result.total } });
    } catch (err: any) {
      setApiError(err?.response?.data?.detail ?? "Đặt hàng thất bại. Vui lòng thử lại.");
    } finally {
      setLoading(false);
    }
  }

  function field(key: keyof typeof form, label: string, type = "text") {
    return (
      <div className="form-group">
        <label>{label}</label>
        <input type={type} className={`form-control${errors[key] ? " error" : ""}`} value={form[key]}
          onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))} />
        {errors[key] && <div className="field-error">{errors[key]}</div>}
      </div>
    );
  }

  return (
    <div>
      <h1 className="page-title">Thanh toán</h1>
      {apiError && <div className="alert alert--error">{apiError}</div>}
      <div className="checkout-layout">
        <form onSubmit={handleSubmit} noValidate>
          <div className="card" style={{ padding: 24 }}>
            <h2 style={{ fontSize: "1rem", fontWeight: 700, marginBottom: 16 }}>Thông tin giao hàng</h2>
            {field("name", "Họ tên")}
            {field("phone", "Số điện thoại", "tel")}
            {field("email", "Email", "email")}
            {field("address", "Địa chỉ")}
          </div>
          <button className="btn btn--primary btn--lg" style={{ width: "100%", marginTop: 16 }} type="submit" disabled={loading}>
            {loading ? "Đang xử lý..." : "Đặt hàng"}
          </button>
        </form>
        <div>
          <div className="cart-summary">
            <div style={{ fontWeight: 700, marginBottom: 12 }}>Đơn hàng ({items.length} sản phẩm)</div>
            {items.map((i) => (
              <div key={i.productId} className="summary-row" style={{ fontSize: "0.85rem" }}>
                <span>{i.name} × {i.quantity}</span>
                <Money amount={i.price * i.quantity} />
              </div>
            ))}
            <div className="summary-row" style={{ marginTop: 8 }}><span>Vận chuyển</span>{shipping === 0 ? <span style={{ color: "var(--color-primary-dark)", fontWeight: 600 }}>Miễn phí</span> : <Money amount={shipping} />}</div>
            <div className="summary-row summary-row--total"><span>Tổng cộng</span><Money amount={total} /></div>
          </div>
        </div>
      </div>
    </div>
  );
}
