import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCart } from "../cart";
import { createOrder } from "../api";
import { Money } from "../components/Money";
import { calcShipping } from "../utils";

interface FormState {
  customer_name: string;
  customer_phone: string;
  customer_email: string;
  customer_address: string;
}

type FieldErrors = Partial<Record<keyof FormState, string>>;

const EMPTY_FORM: FormState = {
  customer_name: "",
  customer_phone: "",
  customer_email: "",
  customer_address: "",
};

export default function Checkout() {
  const navigate = useNavigate();
  const { items, clearCart } = useCart();

  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [apiError, setApiError] = useState("");
  const [loading, setLoading] = useState(false);

  const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);
  const shipping = calcShipping(subtotal);
  const total = subtotal + shipping;

  function validate(): FieldErrors {
    const e: FieldErrors = {};
    if (!form.customer_name.trim()) e.customer_name = "Vui lòng nhập họ tên.";
    if (!form.customer_phone.trim()) e.customer_phone = "Vui lòng nhập số điện thoại.";
    if (!form.customer_email.trim()) e.customer_email = "Vui lòng nhập email.";
    if (!form.customer_address.trim()) e.customer_address = "Vui lòng nhập địa chỉ.";
    return e;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const fieldErrors = validate();
    setErrors(fieldErrors);
    if (Object.keys(fieldErrors).length > 0) return;
    if (items.length === 0) {
      setApiError("Giỏ hàng trống.");
      return;
    }

    setLoading(true);
    setApiError("");
    try {
      const result = await createOrder({
        ...form,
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

  function field(
    key: keyof FormState,
    label: string,
    type: string = "text"
  ) {
    return (
      <div className="form-group">
        <label htmlFor={key}>{label}</label>
        <input
          id={key}
          type={type}
          className={`form-control${errors[key] ? " error" : ""}`}
          value={form[key]}
          onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
        />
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
            <h2 style={{ fontSize: "1rem", fontWeight: 700, marginBottom: 16 }}>
              Thông tin giao hàng
            </h2>
            {field("customer_name", "Họ tên")}
            {field("customer_phone", "Số điện thoại", "tel")}
            {field("customer_email", "Email", "email")}
            {field("customer_address", "Địa chỉ")}
          </div>
          <button
            className="btn btn--primary btn--lg"
            style={{ width: "100%", marginTop: 16 }}
            type="submit"
            disabled={loading}
          >
            {loading ? "Đang xử lý..." : "Đặt hàng"}
          </button>
        </form>

        {/* Order summary */}
        <div>
          <div className="cart-summary">
            <div style={{ fontWeight: 700, marginBottom: 12 }}>
              Đơn hàng ({items.length} sản phẩm)
            </div>
            {items.map((i) => (
              <div key={i.productId} className="summary-row" style={{ fontSize: "0.85rem" }}>
                <span>
                  {i.name} × {i.quantity}
                </span>
                <Money amount={i.price * i.quantity} />
              </div>
            ))}
            <div className="summary-row" style={{ marginTop: 8 }}>
              <span>Vận chuyển</span>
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
        </div>
      </div>
    </div>
  );
}
